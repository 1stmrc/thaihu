// Tên file: thuong-nhan-tong-hop.js
// Chức năng độc lập:
//   1. Trải đều co dãn các tab Team Thương Nhân (giống Sát Thủ) + chèn tab "TỔNG HỢP" ở cuối cùng.
//   2. Biến ô giờ (18h, 0h...) ở CẢ tab Team thường lẫn tab Tổng Hợp thành nút bấm check giờ hiện tại thủ công (giữ nguyên tính năng tự check khi bấm +1).
//   3. Tab TỔNG HỢP: Lọc toàn bộ tài khoản chưa xong (0/3, 1/3, 2/3) từ tất cả các team.
//   4. Bật sắp xếp 2 chiều DUY NHẤT ở Tab Tổng Hợp (Tên TK xếp A-Z gom theo Team, Giờ Check, Tiến Độ).

let isMerchantSummaryTabActive = false;
let merchantSummarySortState = {
    field: 'team_name', // 'team_name' | 'time' | 'progress'
    asc: true
};

// 1. HÀM TỰ ĐỘNG GẮN NÚT "TỔNG HỢP" & ÉP CO DÃN ĐỀU CÁC TAB TEAM THƯƠNG NHÂN
function injectMerchantSummaryTabButton() {
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;

    // Tìm thanh chứa các nút Team A, B, C... bên trong panel Thương Nhân
    let container = document.getElementById('merchant-sub-tabs-container') ||
                    document.getElementById('merchant-team-tabs-holder') ||
                    merchantPanel.querySelector('.flex.items-center.gap-1\\.5') ||
                    merchantPanel.querySelector('.flex.flex-wrap.gap-1\\.5') ||
                    merchantPanel.querySelector('.flex.gap-1\\.5');

    if (!container) return;

    // Trải đều co dãn (w-full flex) giống hệt bên tab Sát Thủ
    container.classList.remove('min-w-max', 'flex-wrap');
    container.classList.add('w-full', 'flex', 'items-center', 'gap-1.5');
    if (container.parentElement) {
        container.parentElement.classList.remove('overflow-x-auto');
        container.parentElement.classList.add('w-full');
    }

    // Cho từng tab team A, B, C... co dãn đều (flex-1) và gắn sự kiện thoát tab Tổng Hợp khi click
    Array.from(container.children).forEach(btn => {
        if (btn.id === 'btn-merchant-summary-tab') return;
        btn.classList.add('flex-1', 'justify-center');

        if (!btn.__summaryHooked) {
            btn.addEventListener('click', () => {
                isMerchantSummaryTabActive = false;
                injectMerchantSummaryTabButton();
            });
            btn.__summaryHooked = true;
        }

        // Nếu đang đứng ở Tab Tổng Hợp thì tắt màu active của các team con
        if (isMerchantSummaryTabActive) {
            btn.className = btn.className
                .replace(/bg-amber-500|bg-amber-600|text-gray-950|text-gray-900|text-white|border-amber-400/g, '')
                + ' bg-gray-800/80 text-gray-400 border-gray-700 hover:bg-gray-700';
        }
    });

    // Tạo hoặc cập nhật nút TỔNG HỢP ở vị trí cuối cùng
    let sumBtn = document.getElementById('btn-merchant-summary-tab');
    if (!sumBtn) {
        sumBtn = document.createElement('button');
        sumBtn.id = 'btn-merchant-summary-tab';
        sumBtn.type = 'button';
        sumBtn.onclick = function () {
            openMerchantSummaryTab();
        };
        container.appendChild(sumBtn);
    }

    let activeClass = isMerchantSummaryTabActive
        ? 'bg-amber-500 text-gray-950 border-amber-400 font-black shadow-lg'
        : 'bg-gray-800/90 text-amber-300 border-amber-500/40 hover:bg-gray-700 font-bold';

    sumBtn.className = `flex-1 px-3 py-1.5 rounded-lg text-xs border transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${activeClass}`;
    sumBtn.innerHTML = `<i class="fa-solid fa-layer-group"></i> <span>TỔNG HỢP</span>`;
}

// 2. HÀM CHECK GIỜ HIỆN TẠI THỦ CÔNG (KHI BẤM TRỰC TIẾP VÀO Ô GIỜ 18h / 0h...)
function manualCheckMerchantTime(memberId) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;

    let now = typeof getNowGMT7 === 'function' ? getNowGMT7() : new Date();
    let hourStr = now.getHours() + 'h';

    let mem = systemDatabase.members[memberId];
    if (!mem && Array.isArray(systemDatabase.teams)) {
        for (let t of systemDatabase.teams) {
            if (t.members) {
                let found = t.members.find(m => m.id === memberId);
                if (found) { mem = found; break; }
            }
        }
    }

    if (mem) {
        mem.merchantCheckTime = hourStr;
        mem.merchantCheckHour = hourStr;
        mem.merchantLastCheck = hourStr;
        mem.merchantTimestamp = Date.now();

        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
        if (typeof triggerAutoSaveToFile === 'function') triggerAutoSaveToFile();
    }

    if (isMerchantSummaryTabActive) {
        renderMerchantSummaryTable();
    } else if (typeof renderMerchantMainUI === 'function') {
        renderMerchantMainUI();
    } else if (typeof renderMerchantTableBody === 'function') {
        renderMerchantTableBody();
    }
}

// 3. TỰ ĐỘNG BIẾN CÁC Ô GIỜ Ở TAB TEAM THƯỜNG THÀNH NÚT CHECK THỦ CÔNG (KHÔNG SỬA FILE CŨ)
function enhanceStandardTeamCheckTimeButtons() {
    if (isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;

    let rows = merchantPanel.querySelectorAll('tbody tr');
    rows.forEach(tr => {
        // Tìm memberId từ các nút bấm có sẵn trên cùng hàng
        let actionBtn = tr.querySelector('[onclick*="changeMerchantProgress"], [onclick*="tapIncrementMerchantProgress"], [onclick*="toggleMerchantMemberLock"]');
        if (!actionBtn) return;

        let onclickStr = actionBtn.getAttribute('onclick') || '';
        let idMatch = onclickStr.match(/['"]([^'"]+)['"]/);
        if (!idMatch) return;
        let memberId = idMatch[1];

        // Tìm ô CHECK (cột thứ 4 chứa text dạng "18h", "0h"...)
        let cells = tr.querySelectorAll('td');
        if (cells.length >= 4) {
            let checkCell = cells[3];
            let badge = checkCell.querySelector('span, button, div') || checkCell;
            if (badge && !badge.__manualCheckBound) {
                badge.style.cursor = 'pointer';
                badge.title = 'Bấm trực tiếp để check giờ hiện tại thủ công (không cộng lượt)';
                badge.classList.add('hover:bg-amber-600', 'hover:text-white', 'hover:border-amber-400', 'transition');
                badge.onclick = function (e) {
                    e.stopPropagation();
                    manualCheckMerchantTime(memberId);
                };
                badge.__manualCheckBound = true;
            }
        }
    });
}

// 4. MỞ TAB TỔNG HỢP
function openMerchantSummaryTab() {
    isMerchantSummaryTabActive = true;
    injectMerchantSummaryTabButton();
    renderMerchantSummaryTable();
}

// 5. ĐẢO CHIỀU SẮP XẾP 2 CHIỀU Ở TAB TỔNG HỢP
function toggleMerchantSummarySort(field) {
    if (merchantSummarySortState.field === field) {
        merchantSummarySortState.asc = !merchantSummarySortState.asc;
    } else {
        merchantSummarySortState.field = field;
        merchantSummarySortState.asc = true;
    }
    renderMerchantSummaryTable();
}

function parseMerchantHourNum(str) {
    if (!str) return -1;
    let m = String(str).match(/(\d+)/);
    return m ? parseInt(m[1], 10) : -1;
}

// 6. VẼ BẢNG DỮ LIỆU TAB TỔNG HỢP
function renderMerchantSummaryTable() {
    if (!isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;
    if (typeof systemDatabase === 'undefined') return;

    let table = merchantPanel.querySelector('table');
    if (!table) return;
    let theadRow = table.querySelector('thead tr');
    let tbody = table.querySelector('tbody');
    if (!tbody) return;

    // Lưu lại tiêu đề bảng gốc của tab team thường để khôi phục khi quay lại Team A, B, C...
    if (theadRow && !theadRow.__originalHtml) {
        theadRow.__originalHtml = theadRow.innerHTML;
    }

    if (theadRow) {
        let getSortIcon = (f) => {
            if (merchantSummarySortState.field !== f) return '<i class="fa-solid fa-sort text-gray-600 ml-1"></i>';
            return merchantSummarySortState.asc
                ? '<i class="fa-solid fa-sort-up text-amber-400 ml-1"></i>'
                : '<i class="fa-solid fa-sort-down text-amber-400 ml-1"></i>';
        };

        theadRow.innerHTML = `
            <th class="p-2.5 w-14 text-center text-gray-400">TEAM</th>
            <th class="p-2.5 w-12 text-center">STT</th>
            <th onclick="toggleMerchantSummarySort('team_name')" class="p-2.5 text-left cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp A-Z theo từng Team">
                TÊN TÀI KHOẢN ${getSortIcon('team_name')}
            </th>
            <th onclick="toggleMerchantSummarySort('time')" class="p-2.5 w-24 text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp 2 chiều theo giờ Check">
                CHECK ${getSortIcon('time')}
            </th>
            <th onclick="toggleMerchantSummarySort('progress')" class="p-2.5 w-[240px] text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp 2 chiều theo tiến độ">
                TIẾN ĐỘ THƯƠNG NHÂN ${getSortIcon('progress')}
            </th>
            <th class="p-2.5 w-16 text-center">KHÓA</th>
            <th class="p-2.5 w-16 text-center">COPY</th>
            <th class="p-2.5 w-36 text-center">CHUYỂN NHÓM</th>
        `;
    }

    // Lấy danh sách Data Teams (A, B, C, D, E, G, H, L, I...)
    let dataTeams = (systemDatabase.teams || []).filter(t => t.type === 'data' || !t.type);
    let incompleteList = [];

    dataTeams.forEach((team, tIdx) => {
        let teamLabel = team.name || String.fromCharCode(65 + tIdx);
        let memberIds = team.memberIds || (team.members ? team.members.map(m => m.id) : []);

        memberIds.forEach(mId => {
            let mem = (systemDatabase.members && systemDatabase.members[mId]) ||
                      (team.members && team.members.find(m => m.id === mId));
            if (!mem || !mem.name || mem.name.trim() === '') return;
            if (mem.isLocked || mem.merchantLocked) return; // Bỏ qua acc bị khóa

            let runs = parseInt(mem.merchantRuns) || 0;
            if (runs < 3) { // Chỉ lấy tài khoản chưa xong (0/3, 1/3, 2/3)
                incompleteList.push({
                    memberId: mem.id || mId,
                    teamId: team.id,
                    teamIndex: tIdx,
                    teamLabel: teamLabel,
                    member: mem,
                    runs: runs,
                    checkStr: mem.merchantCheckTime || mem.merchantCheckHour || mem.merchantLastCheck || '0h'
                });
            }
        });
    });

    // Sắp xếp 2 chiều theo đúng quy tắc
    let dir = merchantSummarySortState.asc ? 1 : -1;
    incompleteList.sort((a, b) => {
        if (merchantSummarySortState.field === 'team_name') {
            // Ưu tiên gom theo từng Team (A -> B -> C...) trước, sau đó mới xếp chữ cái tên TK trong từng Team
            if (a.teamIndex !== b.teamIndex) {
                return (a.teamIndex - b.teamIndex) * dir;
            }
            return a.member.name.localeCompare(b.member.name, 'vi', { numeric: true }) * dir;
        }
        if (merchantSummarySortState.field === 'time') {
            let ha = parseMerchantHourNum(a.checkStr);
            let hb = parseMerchantHourNum(b.checkStr);
            if (ha !== hb) return (ha - hb) * dir;
            return a.teamIndex - b.teamIndex;
        }
        if (merchantSummarySortState.field === 'progress') {
            if (a.runs !== b.runs) return (a.runs - b.runs) * dir;
            return a.teamIndex - b.teamIndex;
        }
        return 0;
    });

    if (incompleteList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="p-8 text-center text-emerald-400 font-bold text-sm">
                    <i class="fa-solid fa-circle-check text-xl mb-1 block"></i>
                    Tất cả tài khoản ở mọi Team đều đã hoàn thành 3/3 Thương Nhân!
                </td>
            </tr>
        `;
        return;
    }

    let teamOptionsHtml = dataTeams.map(t => `<option value="${t.id}">- ${t.name} -</option>`).join('');

    tbody.innerHTML = incompleteList.map((item, idx) => {
        let mem = item.member;
        let pct = Math.min(100, Math.round((item.runs / 3) * 100));
        let hasChecked = item.checkStr && item.checkStr !== '0h' && item.checkStr !== '--';

        let checkBtnClass = hasChecked
            ? 'bg-gray-800 text-amber-300 border-amber-500/50 hover:bg-amber-600 hover:text-white'
            : 'bg-gray-900 text-gray-400 border-gray-700 hover:bg-gray-700 hover:text-white';

        let copyHighlight = (typeof getCopyButtonHighlightClass === 'function')
            ? getCopyButtonHighlightClass(mem.name, 'merchant')
            : '';

        return `
            <tr class="border-b border-gray-800/80 hover:bg-gray-800/40 transition">
                <td class="p-2.5 text-center">
                    <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-black text-[11px]">${item.teamLabel}</span>
                </td>
                <td class="p-2.5 text-center text-gray-400 font-mono">${idx + 1}</td>
                <td class="p-2.5 font-bold text-gray-100 truncate">${mem.name}</td>
                <td class="p-2.5 text-center">
                    <button type="button" onclick="manualCheckMerchantTime('${item.memberId}')" 
                            class="px-2.5 py-1 rounded text-xs font-mono font-bold border transition cursor-pointer ${checkBtnClass}"
                            title="Bấm để check giờ hiện tại thủ công (không cộng lượt)">
                        ${item.checkStr}
                    </button>
                </td>
                <td class="p-2.5">
                    <div class="flex items-center justify-center gap-1">
                        <button type="button" onclick="changeMerchantProgress('${item.memberId}', -1); setTimeout(renderMerchantSummaryTable, 30);" 
                                class="w-7 h-7 rounded bg-gray-900 hover:bg-rose-900/60 text-rose-400 font-black border border-gray-700 transition cursor-pointer">-</button>
                        <div onclick="tapIncrementMerchantProgress('${item.memberId}'); setTimeout(renderMerchantSummaryTable, 30);"
                             class="flex-1 h-7 rounded bg-gray-950 border border-gray-700 relative overflow-hidden flex items-center justify-center cursor-pointer select-none">
                            <div class="absolute left-0 top-0 bottom-0 bg-amber-500/30 transition-all duration-200" style="width: ${pct}%"></div>
                            <span class="relative z-10 font-mono font-black text-xs text-white">${item.runs} / 3</span>
                        </div>
                        <button type="button" onclick="changeMerchantProgress('${item.memberId}', 1); setTimeout(renderMerchantSummaryTable, 30);" 
                                class="w-7 h-7 rounded bg-gray-900 hover:bg-emerald-900/60 text-emerald-400 font-black border border-gray-700 transition cursor-pointer">+</button>
                    </div>
                </td>
                <td class="p-2.5 text-center">
                    <button type="button" onclick="toggleMerchantMemberLock('${item.memberId}'); setTimeout(renderMerchantSummaryTable, 30);" 
                            class="text-gray-400 hover:text-amber-400 transition cursor-pointer" title="Khóa tài khoản">
                        <i class="fa-solid fa-lock-open"></i>
                    </button>
                </td>
                <td class="p-2.5 text-center">
                    <button type="button"
                            data-global-copy-name="${mem.name}"
                            data-copy-tab="merchant"
                            onclick="if(typeof globalCopyAccountName==='function'){globalCopyAccountName(this, event);}else if(typeof copyMerchantMemberName==='function'){copyMerchantMemberName('${item.memberId}');} setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-7 h-7 rounded bg-gray-800/80 text-gray-300 border border-gray-700 hover:bg-gray-700 transition flex items-center justify-center mx-auto cursor-pointer ${copyHighlight}" title="Copy tên tài khoản">
                        <i class="fa-regular fa-copy text-xs"></i>
                    </button>
                </td>
                <td class="p-2.5 text-center">
                    <select onchange="moveMerchantMemberToTeam('${item.memberId}', '${item.teamId}', this.value); setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 font-bold focus:outline-none cursor-pointer">
                        <option value="${item.teamId}" selected>- ${item.teamLabel} -</option>
                        ${teamOptionsHtml}
                    </select>
                </td>
            </tr>
        `;
    }).join('');
}

// 7. HOOK VÀO HÀM CHỌN TEAM CỦA HỆ THỐNG ĐỂ KHÔI PHỤC TIÊU ĐỀ BẢNG KHI RỜI TAB TỔNG HỢP
if (typeof window.selectMerchantTeam === 'function' && !window.selectMerchantTeam.__summaryHooked) {
    let origSelectTeam = window.selectMerchantTeam;
    window.selectMerchantTeam = function (teamId) {
        isMerchantSummaryTabActive = false;
        let theadRow = document.querySelector('#tab-content-quan-ly-thuong-nhan table thead tr');
        if (theadRow && theadRow.__originalHtml) {
            theadRow.innerHTML = theadRow.__originalHtml;
        }
        origSelectTeam(teamId);
        injectMerchantSummaryTabButton();
        enhanceStandardTeamCheckTimeButtons();
    };
    window.selectMerchantTeam.__summaryHooked = true;
}

// 8. ĐỒNG BỘ LIÊN TỤC KHI TAB THƯƠNG NHÂN ĐANG MỞ
setInterval(() => {
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (merchantPanel && !merchantPanel.classList.contains('hidden')) {
        injectMerchantSummaryTabButton();
        if (isMerchantSummaryTabActive) {
            let theadRow = merchantPanel.querySelector('table thead tr');
            if (theadRow && !theadRow.innerHTML.includes('TEAM')) {
                renderMerchantSummaryTable();
            }
        } else {
            enhanceStandardTeamCheckTimeButtons();
        }
    }
}, 300);

window.openMerchantSummaryTab = openMerchantSummaryTab;
window.manualCheckMerchantTime = manualCheckMerchantTime;
window.toggleMerchantSummarySort = toggleMerchantSummarySort;
window.renderMerchantSummaryTable = renderMerchantSummaryTable;
