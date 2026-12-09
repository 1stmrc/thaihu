// Tên file: thuong-nhan-dong-bang-tong-hop.js
// Chức năng duy nhất: Render mã HTML cho từng dòng tài khoản chưa xong trong bảng Tab Tổng Hợp.

function buildMerchantSummaryRowHtml(item, idx, currentHour, teamOptionsHtml) {
    let mem = item.member;
    let pct = Math.min(100, Math.round((item.runs / 3) * 100));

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
}

window.buildMerchantSummaryRowHtml = buildMerchantSummaryRowHtml;
