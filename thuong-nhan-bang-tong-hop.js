// Tên file: thuong-nhan-bang-tong-hop.js
// Chức năng duy nhất: Lọc toàn bộ tài khoản chưa xong (< 3/3) từ mọi Team và vẽ giao diện bảng Tab Tổng Hợp.

window.merchantSummaryOrderedIds = window.merchantSummaryOrderedIds || null;
window.merchantSummaryShouldSortOnce = window.merchantSummaryShouldSortOnce !== undefined ? window.merchantSummaryShouldSortOnce : true;

// Tắt tự động sắp xếp realtime khi người dùng chỉ thao tác check giờ / cộng trừ tiến độ
if (typeof window.toggleMerchantSummarySort === 'function' && !window.toggleMerchantSummarySort.__snapshotHooked) {
    let origToggleSort = window.toggleMerchantSummarySort;
    window.toggleMerchantSummarySort = function (field) {
        window.merchantSummaryShouldSortOnce = true;
        origToggleSort(field);
    };
    window.toggleMerchantSummarySort.__snapshotHooked = true;
}

function renderMerchantSummaryTable(forceResort) {
    if (!window.isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;
    if (typeof systemDatabase === 'undefined') return;

    if (forceResort === true) {
        window.merchantSummaryShouldSortOnce = true;
    }

    // Đảm bảo tắt màu active của các tab Team A, B, C... khi đang đứng ở Tab Tổng Hợp
    let subTabsHolder = document.getElementById('merchant-sub-tabs-holder');
    if (subTabsHolder) {
        Array.from(subTabsHolder.children).forEach(btn => {
            if (btn.id === 'btn-merchant-summary-tab') return;
            btn.className = "flex-1 px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer flex items-center justify-center bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border border-gray-700/60";
        });
    }

    let table = merchantPanel.querySelector('table');
    if (!table) return;

    // Mở khóa cuộn dọc (overflow-y-auto) cho khung chứa bảng và chừa đáy tránh widget góc 7h che
    let tableWrapper = table.parentElement;
    if (tableWrapper) {
        tableWrapper.classList.remove('overflow-hidden');
        tableWrapper.classList.add('overflow-y-auto', 'custom-scrollbar', 'pb-20');
    }

    let theadRow = table.querySelector('thead tr');
    let tbody = table.querySelector('tbody');
    if (!tbody) return;

    if (theadRow && !theadRow.__originalHtml) {
        theadRow.__originalHtml = theadRow.innerHTML;
    }

    let iconFn = typeof getMerchantSummarySortIcon === 'function' ? getMerchantSummarySortIcon : () => '';

    if (theadRow) {
        theadRow.innerHTML = `
            <th class="p-2.5 w-14 text-center text-gray-400 sticky top-0 bg-gray-900 z-20">TEAM</th>
            <th class="p-2.5 w-12 text-center sticky top-0 bg-gray-900 z-20">STT</th>
            <th onclick="toggleMerchantSummarySort('team_name')" class="p-2.5 text-left cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần (A-Z theo từng Team)">
                TÊN TÀI KHOẢN ${iconFn('team_name')}
            </th>
            <th onclick="toggleMerchantSummarySort('time')" class="p-2.5 w-24 text-center cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần theo giờ Check">
                CHECK ${iconFn('time')}
            </th>
            <th onclick="toggleMerchantSummarySort('progress')" class="p-2.5 w-[240px] text-center cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần theo tiến độ">
                TIẾN ĐỘ THƯƠNG NHÂN ${iconFn('progress')}
            </th>
            <th class="p-2.5 w-16 text-center sticky top-0 bg-gray-900 z-20">KHÓA</th>
            <th class="p-2.5 w-16 text-center sticky top-0 bg-gray-900 z-20">COPY</th>
            <th class="p-2.5 w-36 text-center sticky top-0 bg-gray-900 z-20">CHUYỂN NHÓM</th>
        `;
    }

    let dataTeams = (systemDatabase.teams || []).filter(t => t.type === 'data' || !t.type);
    let incompleteList = [];
    let currentHour = new Date().getHours();

    dataTeams.forEach((team, tIdx) => {
        let teamLabel = team.name || String.fromCharCode(65 + tIdx);
        let memberIds = team.memberIds || (team.members ? team.members.map(m => m.id) : []);

        memberIds.forEach(mId => {
            let mem = (systemDatabase.members && systemDatabase.members[mId]) ||
                      (team.members && team.members.find(m => m.id === mId));
            if (!mem || !mem.name || mem.name.trim() === '') return;
            if (mem.isLocked || mem.merchantLocked) return;

            let runs = parseInt(mem.merchantRuns) || 0;
            if (runs < 3) {
                // Giữ nguyên tên đầy đủ có mã Team giống hệt các tab Team khác (vd: A.01 dgc 1stmrc)
                let fullDisplayName = (typeof getMemberFullDisplayTitle === 'function')
                    ? getMemberFullDisplayTitle(mem, team)
                    : mem.name;
                let pureCoreName = (typeof getPureCoreAccountName === 'function')
                    ? getPureCoreAccountName(mem.name)
                    : mem.name;

                let rawHour = (mem.merchantLastHour !== undefined && mem.merchantLastHour !== null && mem.merchantLastHour !== '')
                    ? (String(mem.merchantLastHour).endsWith('h') ? mem.merchantLastHour : mem.merchantLastHour + 'h')
                    : (mem.merchantCheckTime || mem.merchantCheckHour || mem.merchantLastCheck || '0h');

                incompleteList.push({
                    memberId: mem.id || mId,
                    teamId: team.id,
                    teamIndex: tIdx,
                    teamLabel: teamLabel,
                    member: mem,
                    fullDisplayName: fullDisplayName,
                    pureCoreName: pureCoreName,
                    runs: runs,
                    checkStr: rawHour
                });
            }
        });
    });

    // CHỈ sắp xếp đúng 1 lần khi mới mở tab hoặc khi người dùng chủ động click tiêu đề cột sắp xếp
    if (window.merchantSummaryShouldSortOnce || !Array.isArray(window.merchantSummaryOrderedIds)) {
        if (typeof sortMerchantSummaryList === 'function') {
            incompleteList = sortMerchantSummaryList(incompleteList);
        }
        window.merchantSummaryOrderedIds = incompleteList.map(item => item.memberId);
        window.merchantSummaryShouldSortOnce = false;
    } else {
        // Giữ nguyên vị trí đứng yên tại chỗ khi người dùng thao tác Check giờ / +1 / -1
        let orderMap = new Map();
        window.merchantSummaryOrderedIds.forEach((id, idx) => orderMap.set(id, idx));
        incompleteList.sort((a, b) => {
            let ia = orderMap.has(a.memberId) ? orderMap.get(a.memberId) : 999999;
            let ib = orderMap.has(b.memberId) ? orderMap.get(b.memberId) : 999999;
            return ia - ib;
        });
    }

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

    let teamOptionsHtml = dataTeams.map(t => `<option value="${t.id}">- ${t.name.toUpperCase()} -</option>`).join('');

    tbody.innerHTML = incompleteList.map((item, idx) => {
        let mem = item.member;
        let pct = Math.min(100, Math.round((item.runs / 3) * 100));

        // Đồng bộ màu nút giờ giống bên bảng chính
        let checkBtnClass = "bg-gray-800/60 text-gray-500 border border-gray-700/50 hover:bg-gray-700 hover:text-white";
        if (mem.merchantLastHour !== undefined && mem.merchantLastHour !== null && mem.merchantLastHour !== '') {
            let lastHour = parseInt(mem.merchantLastHour);
            let diffHour = currentHour - lastHour;
            if (diffHour < 0) diffHour += 24;

            if (diffHour === 0) {
                checkBtnClass = "bg-emerald-600 text-white font-black shadow-md border border-emerald-400 hover:bg-emerald-500";
            } else if (diffHour === 1) {
                checkBtnClass = "bg-amber-500 text-white font-black shadow-md border border-amber-400 hover:bg-amber-400";
            } else {
                checkBtnClass = "bg-gray-800 text-gray-300 font-bold border border-gray-700 hover:bg-amber-600 hover:text-white";
            }
        }

        let copyHighlight = (typeof getCopyButtonHighlightClass === 'function')
            ? getCopyButtonHighlightClass(item.pureCoreName, 'merchant')
            : '';

        return `
            <tr class="border-b border-gray-800/80 hover:bg-gray-800/40 transition">
                <td class="p-2.5 text-center">
                    <span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/40 font-black text-[11px]">${item.teamLabel.toUpperCase()}</span>
                </td>
                <td class="p-2.5 text-center text-gray-400 font-mono">${idx + 1}</td>
                <td class="p-2.5 font-bold text-gray-100 truncate" title="${item.fullDisplayName}">${item.fullDisplayName}</td>
                <td class="p-2.5 text-center">
                    <button type="button" onclick="manualCheckMerchantTime('${item.memberId}')" 
                            class="px-2.5 py-1 rounded text-xs font-mono font-bold border transition cursor-pointer ${checkBtnClass}"
                            title="Bấm để check giờ hiện tại thủ công (đứng yên tại chỗ, không cộng lượt)">
                        ${item.checkStr}
                    </button>
                </td>
                <td class="p-2.5">
                    <div class="flex items-center justify-center gap-1">
                        <button type="button" onclick="changeMerchantProgress('${item.memberId}', -1); setTimeout(renderMerchantSummaryTable, 30);" 
                                class="w-7 h-7 rounded bg-gray-900 hover:bg-rose-900/60 text-rose-400 font-black border border-gray-700 transition cursor-pointer">-</button>
                        <div onclick="tapIncrementMerchantProgress('${item.memberId}'); setTimeout(renderMerchantSummaryTable, 30);"
                             class="flex-1 h-7 rounded bg-gray-950 border border-gray-700 relative overflow-hidden flex items-center justify-center cursor-pointer select-none">
                            <div class="absolute left-0 top-0 bottom-0 bg-emerald-600/80 transition-all duration-200" style="width: ${pct}%"></div>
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
                            data-global-copy-name="${item.pureCoreName}"
                            data-copy-tab="merchant"
                            onclick="if(typeof globalCopyAccountName==='function'){globalCopyAccountName(this, event);}else if(typeof copyMerchantMemberName==='function'){copyMerchantMemberName('${item.pureCoreName}');} setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-7 h-7 rounded bg-gray-800/80 text-gray-300 border border-gray-700 hover:bg-gray-700 transition flex items-center justify-center mx-auto cursor-pointer ${copyHighlight}" title="Copy tên TK gốc: ${item.pureCoreName}">
                        <i class="fa-regular fa-copy text-xs"></i>
                    </button>
                </td>
                <td class="p-2.5 text-center">
                    <select onchange="moveMerchantMemberToTeam('${item.memberId}', this.value); setTimeout(renderMerchantSummaryTable, 30);" 
                            class="w-full bg-gray-900 border border-gray-700 rounded px-2 py-1 text-xs text-gray-300 font-bold focus:outline-none cursor-pointer">
                        <option value="${item.teamId}" selected>- ${item.teamLabel.toUpperCase()} -</option>
                        ${teamOptionsHtml}
                    </select>
                </td>
            </tr>
        `;
    }).join('');
}

window.renderMerchantSummaryTable = renderMerchantSummaryTable;
