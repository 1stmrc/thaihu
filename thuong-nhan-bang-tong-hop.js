// Tên file: thuong-nhan-bang-tong-hop.js
// Chức năng duy nhất: Lọc toàn bộ tài khoản chưa xong (< 3/3) từ mọi Team và vẽ giao diện bảng Tab Tổng Hợp.

function renderMerchantSummaryTable() {
    if (!window.isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;
    if (typeof systemDatabase === 'undefined') return;

    let table = merchantPanel.querySelector('table');
    if (!table) return;
    let theadRow = table.querySelector('thead tr');
    let tbody = table.querySelector('tbody');
    if (!tbody) return;

    if (theadRow && !theadRow.__originalHtml) {
        theadRow.__originalHtml = theadRow.innerHTML;
    }

    let iconFn = typeof getMerchantSummarySortIcon === 'function' ? getMerchantSummarySortIcon : () => '';

    if (theadRow) {
        theadRow.innerHTML = `
            <th class="p-2.5 w-14 text-center text-gray-400">TEAM</th>
            <th class="p-2.5 w-12 text-center">STT</th>
            <th onclick="toggleMerchantSummarySort('team_name')" class="p-2.5 text-left cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp 2 chiều chữ cái theo từng Team">
                TÊN TÀI KHOẢN ${iconFn('team_name')}
            </th>
            <th onclick="toggleMerchantSummarySort('time')" class="p-2.5 w-24 text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp 2 chiều theo giờ Check">
                CHECK ${iconFn('time')}
            </th>
            <th onclick="toggleMerchantSummarySort('progress')" class="p-2.5 w-[240px] text-center cursor-pointer hover:text-amber-300 transition select-none" title="Sắp xếp 2 chiều theo tiến độ">
                TIẾN ĐỘ THƯƠNG NHÂN ${iconFn('progress')}
            </th>
            <th class="p-2.5 w-16 text-center">KHÓA</th>
            <th class="p-2.5 w-16 text-center">COPY</th>
            <th class="p-2.5 w-36 text-center">CHUYỂN NHÓM</th>
        `;
    }

    let dataTeams = (systemDatabase.teams || []).filter(t => t.type === 'data' || !t.type);
    let incompleteList = [];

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
                let rawHour = (mem.merchantLastHour !== undefined && mem.merchantLastHour !== null && mem.merchantLastHour !== '')
                    ? (String(mem.merchantLastHour).endsWith('h') ? mem.merchantLastHour : mem.merchantLastHour + 'h')
                    : (mem.merchantCheckTime || mem.merchantCheckHour || mem.merchantLastCheck || '0h');

                incompleteList.push({
                    memberId: mem.id || mId,
                    teamId: team.id,
                    teamIndex: tIdx,
                    teamLabel: teamLabel,
                    member: mem,
                    runs: runs,
                    checkStr: rawHour
                });
            }
        });
    });

    if (typeof sortMerchantSummaryList === 'function') {
        incompleteList = sortMerchantSummaryList(incompleteList);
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

window.renderMerchantSummaryTable = renderMerchantSummaryTable;
