// Tên file: thuong-nhan-tong-hop.js
// Chức năng: Quản lý Tab Tổng Hợp cho Thương Nhân - Lọc toàn bộ TK chưa xong (0/3, 1/3, 2/3) từ tất cả các team,
// bật sắp xếp 2 chiều (Theo Team + A-Z, Giờ Check, Tiến Độ) và hỗ trợ nút bấm Check giờ thủ công.

let isMerchantSummaryTabActive = false;
let merchantSummarySortState = {
    field: 'team_name', // 'team_name' | 'time' | 'progress'
    asc: true
};

// 1. HÀM TỰ ĐỘNG GẮN NÚT "TỔNG HỢP" VÀO CUỐI HÀNG TAB TEAM THƯƠNG NHÂN
function injectMerchantSummaryTabButton() {
    // Tìm vùng chứa các sub-tabs team của Thương Nhân
    let container = document.getElementById('merchant-sub-tabs-holder') || 
                    document.querySelector('#tab-content-thuong-nhan .flex.items-center.gap-1\\.5') ||
                    document.querySelector('[id*="merchant"][id*="tab"]');
    
    // Nếu giao diện Thương Nhân dùng chung holder sub-tabs-data-team-holder khi đang active
    if (!container && typeof isMerchantTabActive !== 'undefined' && isMerchantTabActive) {
        container = document.getElementById('sub-tabs-data-team-holder');
    }
    if (!container) return;

    // Ép container trải đều co dãn (flex-1 w-full) giống bên tab Sát Thủ
    container.classList.remove('min-w-max');
    container.classList.add('w-full', 'flex', 'items-center', 'gap-1.5');
    if (container.parentElement) {
        container.parentElement.classList.remove('overflow-x-auto');
        container.parentElement.classList.add('w-full');
    }

    // Cho tất cả các nút team hiện tại co dãn đều nhau (flex-1 justify-center)
    Array.from(container.children).forEach(child => {
        if (child.id !== 'btn-merchant-summary-tab') {
            child.classList.add('flex-1', 'justify-center');
            // Tắt active nếu đang đứng ở tab Tổng Hợp
            if (isMerchantSummaryTabActive) {
                child.className = child.className
                    .replace(/bg-amber-500|bg-amber-600|text-white|text-gray-900|border-amber-400/g, '')
                    + ' bg-gray-800/80 text-gray-400 border-gray-700 hover:bg-gray-700';
            }
        }
    });

    // Tạo hoặc cập nhật nút Tab Tổng Hợp ở cuối cùng
    let sumBtn = document.getElementById('btn-merchant-summary-tab');
    if (!sumBtn) {
        sumBtn = document.createElement('button');
        sumBtn.id = 'btn-merchant-summary-tab';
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

// 2. MỞ TAB TỔNG HỢP
function openMerchantSummaryTab() {
    isMerchantSummaryTabActive = true;
    if (typeof activeMerchantTeamId !== 'undefined') {
        activeMerchantTeamId = 'SUMMARY_ALL_INCOMPLETE';
    }
    injectMerchantSummaryTabButton();
    renderMerchantSummaryTable();
}

// 3. TẮT TRẠNG THÁI TAB TỔNG HỢP KHI BẤM SANG TEAM A, B, C...
function closeMerchantSummaryTab() {
    isMerchantSummaryTabActive = false;
    injectMerchantSummaryTabButton();
}

// 4. TÍNH NĂNG CHECK GIỜ THỦ CÔNG (BẤM VÀO NÚT GIỜ ĐỂ GHI NHẬN GIỜ HIỆN TẠI MÀ KHÔNG +1 TIẾN ĐỘ)
function manualCheckMerchantTime(memberId, teamId) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    let now = typeof getNowGMT7 === 'function' ? getNowGMT7() : new Date();
    let hourStr = now.getHours() + 'h';

    for (let t of systemDatabase.teams) {
        if (teamId && t.id !== teamId) continue;
        if (!t.members) continue;
        let mem = t.members.find(m => m.id === memberId);
        if (mem) {
            mem.merchantCheckHour = hourStr;
            mem.merchantLastCheck = hourStr;
            mem.checkTime = hourStr;

            // Lưu database & kích hoạt auto-save nếu có
            if (typeof saveSystemDatabase === 'function') saveSystemDatabase();
            if (typeof triggerAutoSaveToFile === 'function') triggerAutoSaveToFile();
            break;
        }
    }

    // Render lại đúng giao diện đang đứng
    if (isMerchantSummaryTabActive) {
        renderMerchantSummaryTable();
    } else if (typeof renderMerchantMainUI === 'function') {
        renderMerchantMainUI();
    } else if (typeof renderMerchantWorkspace === 'function') {
        renderMerchantWorkspace();
    }
}

// 5. ĐẢO CHIỀU SẮP XẾP Ở TAB TỔNG HỢP
function toggleMerchantSummarySort(field) {
    if (merchantSummarySortState.field === field) {
        merchantSummarySortState.asc = !merchantSummarySortState.asc;
    } else {
        merchantSummarySortState.field = field;
        merchantSummarySortState.asc = true;
    }
    renderMerchantSummaryTable();
}

// Hàm phụ trợ trích xuất số giờ để sắp xếp (ví dụ "18h" -> 18, "0h" hoặc "--" -> -1)
function parseCheckHourValue(str) {
    if (!str) return -1;
    let match = String(str).match(/(\d+)/);
    return match ? parseInt(match[1], 10) : -1;
}

// 6. VẼ BẢNG DỮ LIỆU TAB TỔNG HỢP (Y CHANG GIAO DIỆN TEAM + SẮP XẾP 2 CHIỀU)
function renderMerchantSummaryTable() {
    if (!isMerchantSummaryTabActive) return;
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    // Tìm tbody của bảng Thương Nhân hiện tại
    let tbody = document.getElementById('merchant-table-body-rows') ||
                document.getElementById('merchant-team-table-body') ||
                document.querySelector('#active-panel-view-viewport tbody');
    if (!tbody) return;

    let table = tbody.closest('table');
    if (table) {
        let theadRow = table.querySelector('thead tr');
        if (theadRow) {
            // Tạo icon mũi tên chỉ hướng sắp xếp
            let getSortIcon = (f) => {
                if (merchantSummarySortState.field !== f) return '<i class="fa-solid fa-sort text-gray-600 ml-1"></i>';
                return merchantSummarySortState.asc
                    ? '<i class="fa-solid fa-sort-up text-amber-400 ml-1"></i>'
                    : '<i class="fa-solid fa-sort-down text-amber-400 ml-1"></i>';
            };

            // Cập nhật tiêu đề cột CÓ BẬT SẮP XẾP (chỉ áp dụng ở Tab Tổng Hợp)
            theadRow.innerHTML = `
                <th class="p-2.5 w-12 text-center text-gray-500">TEAM</th>
                <th class="p-2.5 w-12 text-center">STT</th>
                <th onclick="toggleMerchantSummarySort('team_name')" class="p-2.5 cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp A-Z theo từng Team">
                    TÊN TÀI KHOẢN ${getSortIcon('team_name')}
                </th>
                <th onclick="toggleMerchantSummarySort('time')" class="p-2.5 w-24 text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp theo giờ Check">
                    CHECK ${getSortIcon('time')}
                </th>
                <th onclick="toggleMerchantSummarySort('progress')" class="p-2.5 w-[240px] text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp theo tiến độ">
                    TIẾN ĐỘ THƯƠNG NHÂN ${getSortIcon('progress')}
                </th>
                <th class="p-2.5 w-16 text-center">KHÓA</th>
                <th class="p-2.5 w-16 text-center">COPY</th>
                <th class="p-2.5 w-36 text-center">CHUYỂN NHÓM</th>
            `;
        }
    }

    // Gom toàn bộ tài khoản CHƯA XONG từ các Data Team
    let dataTeams = systemDatabase.teams.filter(t => t.type === 'data' || !t.type);
    let incompleteList = [];

    dataTeams.forEach((team, tIdx) => {
        let teamLabel = team.name || String.fromCharCode(65 + tIdx);
        (team.members || []).forEach((mem, mIdx) => {
            if (!mem || !mem.name || mem.name.trim() === '') return;
            if (mem.isLocked || mem.merchantLocked) return; // Bỏ qua acc khóa

            let runs = Number(mem.merchantRuns || 0);
            if (runs < 3) { // Chỉ lấy acc chưa xong (0/3, 1/3, 2/3)
                incompleteList.push({
                    teamId: team.id,
                    teamIndex: tIdx,
                    teamLabel: teamLabel,
                    memberIndex: mIdx,
                    member: mem,
                    runs: runs,
                    checkStr: mem.merchantCheckHour || mem.merchantLastCheck || mem.checkTime || '0h'
                });
            }
        });
    });

    // Thực hiện sắp xếp 2 chiều theo đúng yêu cầu
    let dir = merchantSummarySortState.asc ? 1 : -1;
    incompleteList.sort((a, b) => {
        if (merchantSummarySortState.field === 'team_name') {
            // Ưu tiên gom theo Team trước (A -> B -> C...), sau đó mới xếp chữ cái tên TK trong từng Team
            if (a.teamIndex !== b.teamIndex) {
                return (a.teamIndex - b.teamIndex) * dir;
            }
            return a.member.name.localeCompare(b.member.name, 'vi', { numeric: true }) * dir;
        }
        if (merchantSummarySortState.field === 'time') {
            let ha = parseCheckHourValue(a.checkStr);
            let hb = parseCheckHourValue(b.checkStr);
            if (ha !== hb) return (ha - hb) * dir;
            return a.teamIndex - b.teamIndex;
        }
        if (merchantSummarySortState.field === 'progress') {
            if (a.runs !== b.runs) return (a.runs - b.runs) * dir;
            return a.teamIndex - b.teamIndex;
        }
        return 0;
    });

    // Vẽ từng dòng ra bảng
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

        // Nút CHECK giờ thủ công: Bấm trực tiếp vào giờ để cập nhật giờ hiện tại
        let checkBtnClass = hasChecked
            ? 'bg-gray-800 text-amber-300 border-amber-500/50 hover:bg-amber-600 hover:text-white'
            : 'bg-gray-900 text-gray-400 border-gray-700 hover:bg-gray-700 hover:text-white';

        // Kiểm tra màu nút Copy nếu có module copy dùng chung
        let copyColorClass = 'bg-gray-800/80 text-gray-300 border-gray-700 hover:bg-gray-700';
        if (typeof getAccountCopyHighlightClass === 'function') {
            copyColorClass = getAccountCopyHighlightClass('merchant', mem.id) || copyColorClass;
        }

        return `
            <tr class="border-b border-gray-800/80 hover:bg-gray-800/40 transition">
                <td class="p-2.5 text-center">
                    <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-black text-[11px]">${item.teamLabel}</span>
                </td>
                <td class="p-2.5 text-center text-gray-400 font-mono">${idx + 1}</td>
                <td class="p-2.5 font-bold text-gray-100 truncate">${mem.name}</td>
                <td class="p-2.5 text-center">
                    <button onclick="manualCheckMerchantTime('${mem.id}', '${item.teamId}')" 
                            class="px-2.5 py-1 rounded text-xs font-mono font-bold border transition cursor-pointer ${checkBtnClass}"
                            title="Bấm để check giờ hiện tại thủ công (không cộng lượt)">
                        ${item.checkStr}
                    </button>
                </td>
                <td class="p-2.5">
                    <div class="flex items-center justify-center gap-1">
                        <button onclick="updateMerchantMemberRuns('${mem.id}', -1, '${item.teamId}'); setTimeout(renderMerchantSummaryTable, 30);" 
                                class="w-7 h-7 rounded bg-gray-900 hover:bg-rose-900/60 text-rose-400 font-black border border-gray-700 transition cursor-pointer">-</button>
                        <div onclick="updateMerchantMemberRuns('${mem.id}', 1, '${item.teamId}'); setTimeout(renderMerchantSummaryTable, 30);"
                             class="flex-1 h-7 rounded bg-gray-955 border border-gray-700 relative overflow-hidden flex items-center justify-center cursor-pointer select-none">
                            <div class="absolute left-0 top-0 bottom-0 bg-amber-500/30 transition-all duration-200" style="width: ${pct}%"></div>
                            <span class="relative z-10 font-mono font-black text-xs text-white">${item.runs} / 3</span>
                        </div>
                        <button onclick="updateMerchantMemberRuns('${mem.id}', 1, '${item.teamId}'); setTimeout(renderMerchantSummaryTable, 30);" 
                                class="w-7 h-7 rounded bg-gray-900 hover:bg-emerald-900/60 text-emerald-400 font-black border border-gray-700 transition cursor-pointer">+</button>
                    </div>
                </td>
                <td class="p-2.5 text-center">
                    <button onclick="toggleMerchantMemberLock('${mem.id}', '${item.teamId}'); setTimeout(renderMerchantSummaryTable, 30);" 
                            class="text-gray-400 hover:text-amber-400 transition cursor-pointer" title="Khóa tài khoản">
                        <i class="fa-solid fa-lock-open"></i>
                    </button>
                </td>
                <td class="p-2.5 text-center">
                    <button onclick="if(typeof copyAccountNameWithSync==='function'){copyAccountNameWithSync('merchant','${mem.id}','${mem.name}');}else{navigator.clipboard.writeText('${mem.name}');} setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-7 h-7 rounded border transition flex items-center justify-center mx-auto cursor-pointer ${copyColorClass}" title="Copy tên tài khoản">
                        <i class="fa-regular fa-copy text-xs"></i>
                    </button>
                </td>
                <td class="p-2.5 text-center">
                    <select onchange="moveMerchantMemberToTeam('${mem.id}', '${item.teamId}', this.value); setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 font-bold focus:outline-none cursor-pointer">
                        <option value="${item.teamId}" selected>- ${item.teamLabel} -</option>
                        ${teamOptionsHtml}
                    </select>
                </td>
            </tr>
        `;
    }).join('');
}

// 7. TỰ ĐỘNG ĐỒNG BỘ KHI GIAO DIỆN THƯƠNG NHÂN RENDER
setInterval(() => {
    let merchantTabBtn = document.getElementById('btn-main-tab-merchant') || document.getElementById('main-nav-tab-thuong-nhan');
    let isMerchantActiveNow = (typeof isMerchantTabActive !== 'undefined' && isMerchantTabActive) ||
                              (merchantTabBtn && merchantTabBtn.className.includes('bg-amber-500'));

    if (isMerchantActiveNow) {
        injectMerchantSummaryTabButton();
        if (isMerchantSummaryTabActive) {
            // Đảm bảo giữ nguyên bảng Tổng Hợp nếu bị render đè
            let thead = document.querySelector('#active-panel-view-viewport thead tr');
            if (thead && !thead.innerHTML.includes('TEAM')) {
                renderMerchantSummaryTable();
            }
        }
    }
}, 400);

window.openMerchantSummaryTab = openMerchantSummaryTab;
window.closeMerchantSummaryTab = closeMerchantSummaryTab;
window.manualCheckMerchantTime = manualCheckMerchantTime;
window.toggleMerchantSummarySort = toggleMerchantSummarySort;
window.renderMerchantSummaryTable = renderMerchantSummaryTable;
