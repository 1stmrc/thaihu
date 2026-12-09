// Tên file: sat-thu-bang-danh-sach.js
// Chức năng duy nhất: Render danh sách thành viên, thanh tiến độ chia màu Thành Công/Thất Bại và cột nút +1 Thất Bại.
// Con của file: quan-ly-sat-thu.js

function renderSatThuTableRows() {
    let tbody = document.getElementById('sat-thu-table-body-rows');
    if (!tbody || typeof systemDatabase === 'undefined') return;

    let team = systemDatabase.teams.find(t => t.id === window.activeSatThuTeamId);
    if (!team) return;

    let allDataTeams = systemDatabase.teams.filter(t => t.type === 'data');
    let rowsHtml = "";

    team.memberIds.forEach((mId, index) => {
        let m = systemDatabase.members[mId];
        if (!m) return;

        let successRuns = parseInt(m.satThuRuns) || 0;
        let failedRuns = parseInt(m.satThuFailedRuns) || 0;
        let totalUsed = successRuns + failedRuns;
        let isLocked = m.satThuLocked === true || m.satThuLocked === "true";

        let fullTitle = (typeof getMemberFullDisplayTitle === 'function') ? getMemberFullDisplayTitle(m, team) : (m.name || `Tài khoản ${index + 1}`);
        let pureCoreName = (typeof getPureCoreAccountName === 'function') ? getPureCoreAccountName(m.name) : (m.name || '');
        let safeAttrName = pureCoreName.replace(/"/g, '&quot;');

        // Đèn báo Copy Cam / Vàng Nhạt độc lập cho tab Sát Thủ
        let copyHighlightClass = (pureCoreName && typeof getCopyButtonHighlightClass === 'function')
            ? getCopyButtonHighlightClass(pureCoreName, 'satthu')
            : '';

        // Cột giờ check xHy
        let timeBadgeHtml = "";
        if (totalUsed === 0) {
            timeBadgeHtml = `
                <span class="inline-block py-1 px-2 rounded-lg bg-gray-900/80 border border-gray-800 text-gray-500 font-mono text-[11px] font-bold">0h</span>
            `;
        } else {
            let clockStr = m.satThuCheckTime || "0h";
            timeBadgeHtml = `
                <span class="inline-block py-1 px-2 rounded-lg bg-emerald-600 border border-emerald-400 text-white font-mono font-black text-xs shadow-[0_0_8px_rgba(16,185,129,0.4)] tracking-wide">${clockStr}</span>
            `;
        }

        // VẼ 3 ĐỐT TIẾN ĐỘ PHÂN MÀU RÕ RÀNG: XANH NGỌC (THÀNH CÔNG) - ĐỎ (THẤT BẠI) - TỐI (CHƯA ĐI)
        let segmentsHtml = "";
        for (let i = 1; i <= 3; i++) {
            let segClass = "bg-gray-955/90";
            if (i <= successRuns) {
                segClass = "bg-emerald-500 shadow-[inset_0_0_6px_rgba(255,255,255,0.25)]";
            } else if (i <= successRuns + failedRuns) {
                segClass = "bg-rose-600 shadow-[inset_0_0_6px_rgba(0,0,0,0.4)]";
            }
            let borderRight = i < 3 ? "border-r border-black/50" : "";
            segmentsHtml += `<div class="h-full flex-1 ${segClass} ${borderRight} transition-all duration-300"></div>`;
        }

        // Nhãn hiển thị trực quan: nếu có thất bại thì ghi rõ "2 TC · 1 TB", nếu không thì "2 / 3"
        let statusLabel = failedRuns > 0
            ? `<span class="text-emerald-200">${successRuns} TC</span> <span class="text-white/60">·</span> <span class="text-rose-200">${failedRuns} TB</span>`
            : `${successRuns} / 3`;

        let teamOptions = allDataTeams.map(t => `
            <option value="${t.id}" ${t.id === team.id ? 'selected' : ''} class="bg-gray-900 text-white">- ${t.name.toUpperCase()} -</option>
        `).join('');

        rowsHtml += `
            <tr class="border-b border-rose-950/40 hover:bg-rose-950/20 transition text-xs select-none ${isLocked ? 'opacity-35 grayscale' : ''}">
                <td class="p-2 text-center font-mono text-rose-400/80 font-bold">${index + 1}</td>
                <td class="p-2 font-bold text-gray-100 truncate max-w-[240px]">${fullTitle}</td>
                
                <!-- CỘT GIỜ CHECK -->
                <td class="p-2 text-center">
                    ${timeBadgeHtml}
                </td>

                <!-- CỘT TIẾN ĐỘ THÀNH CÔNG (XANH NGỌC) & HIỂN THỊ TỔNG HỢP -->
                <td class="p-2 text-center">
                    <div class="flex items-center justify-center gap-1.5 bg-[#100508] p-1 rounded-lg border border-rose-900/60 w-[215px] mx-auto shadow-inner">
                        <button onclick="changeSatThuRunProgress('${m.id}', -1)" ${isLocked || successRuns === 0 ? 'disabled' : ''} class="w-6 h-6 rounded bg-rose-950 hover:bg-rose-800 text-rose-300 font-bold flex items-center justify-center cursor-pointer disabled:opacity-20 transition shrink-0" title="Trừ 1 lượt thành công">-</button>
                        
                        <div onclick="${isLocked || totalUsed >= 3 ? '' : `changeSatThuRunProgress('${m.id}', 1)`}" class="relative flex-1 h-6 rounded overflow-hidden bg-gray-955 border border-rose-950 flex items-center justify-center font-mono font-bold text-[11px] cursor-pointer hover:border-emerald-500 transition select-none" title="Click để +1 lượt THÀNH CÔNG">
                            <div class="absolute inset-0 flex w-full h-full">
                                ${segmentsHtml}
                            </div>
                            <span class="relative z-10 text-white font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] pointer-events-none">${statusLabel}</span>
                        </div>

                        <button onclick="changeSatThuRunProgress('${m.id}', 1)" ${isLocked || totalUsed >= 3 ? 'disabled' : ''} class="w-6 h-6 rounded bg-emerald-950 hover:bg-emerald-700 text-emerald-300 font-bold flex items-center justify-center cursor-pointer disabled:opacity-20 transition shrink-0" title="Cộng 1 lượt thành công">+</button>
                    </div>
                </td>

                <!-- CỘT THẤT BẠI (+1 THẤT BẠI KHÔNG CỘNG THƯỞNG) -->
                <td class="p-2 text-center">
                    <div class="flex items-center justify-center gap-1 bg-[#1b070c] p-1 rounded-lg border border-rose-800/60 w-[92px] mx-auto">
                        <button onclick="changeSatThuFailedProgress('${m.id}', -1)" ${isLocked || failedRuns === 0 ? 'disabled' : ''} class="w-5 h-6 rounded bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white font-bold flex items-center justify-center cursor-pointer disabled:opacity-20 transition shrink-0" title="Giảm 1 lượt thất bại">-</button>
                        <button onclick="changeSatThuFailedProgress('${m.id}', 1)" ${isLocked || totalUsed >= 3 ? 'disabled' : ''} class="flex-1 h-6 rounded bg-rose-700 hover:bg-rose-600 text-white font-black text-[10px] flex items-center justify-center gap-0.5 cursor-pointer disabled:opacity-20 transition shadow" title="Cộng 1 lượt THẤT BẠI (Không cộng NP/Vàng/NL)">
                            <span>+1 TB</span>
                        </button>
                    </div>
                </td>

                <!-- CỘT KHÓA -->
                <td class="p-2 text-center">
                    <button onclick="toggleSatThuLockMember('${m.id}')" class="text-gray-400 hover:text-white transition cursor-pointer">
                        <i class="fa-solid ${isLocked ? 'fa-lock text-rose-500' : 'fa-lock-open text-gray-500'} text-xs"></i>
                    </button>
                </td>

                <!-- CỘT COPY -->
                <td class="p-2 text-center">
                    <button type="button" data-global-copy-name="${safeAttrName}" data-copy-tab="satthu" onclick="globalCopyAccountName(this, event, 'satthu')" class="w-6 h-6 rounded bg-rose-950/80 hover:bg-rose-700 text-rose-300 hover:text-white border border-rose-800 transition flex items-center justify-center mx-auto cursor-pointer ${copyHighlightClass}" title="Copy tên nhân vật: ${safeAttrName}">
                        <i class="fa-regular fa-copy text-[11px]"></i>
                    </button>
                </td>

                <!-- CỘT CHUYỂN NHÓM -->
                <td class="p-2 text-center">
                    <select onchange="moveSatThuMemberToOtherTeam('${m.id}', this.value)" class="bg-[#240e15] border border-rose-900/80 text-rose-200 rounded px-1 py-1 text-[11px] font-mono outline-none cursor-pointer w-full">
                        ${teamOptions}
                    </select>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = rowsHtml;
}

window.renderSatThuTableRows = renderSatThuTableRows;
