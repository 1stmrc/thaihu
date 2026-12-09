// Tên file: doi-hinh-giao-dien-bang.js
// Chức năng: Render giao diện Bảng Đội Hình Xếp, nút +1/-1 Team, nút Copy có đèn Cam/Vàng Nhạt, phân đoạn tiến độ từng lượt, huy hiệu TN, menu tầng 222px và hiệu ứng CSS

if (!document.getElementById('shimmer-progress-style')) {
    let styleTag = document.createElement('style');
    styleTag.id = 'shimmer-progress-style';
    styleTag.innerHTML = 
        '@keyframes shimmerWaveSmooth { ' +
            '0% { background-position: 200% 0; } ' +
            '100% { background-position: -200% 0; } ' +
        '} ' +
        '@keyframes fastFlashRedAlert { ' +
            '0%, 100% { background-color: #f43f5e; opacity: 1; filter: brightness(1.3); } ' +
            '50% { background-color: #881337; opacity: 0.35; filter: brightness(0.7); } ' +
        '}';
    document.head.appendChild(styleTag);
}

function renderLineupViewTableLayout(team, targetWrapper) {
    let html = 
        '<table class="w-full text-left border-collapse text-xs table-fixed">' +
            '<thead>' +
                '<tr class="bg-gray-900 border-b border-gray-700 text-gray-400 text-[11px] uppercase font-bold tracking-wider">' +
                    '<th class="py-1.5 px-2 text-center w-10">STT</th>' +
                    '<th class="py-1.5 px-2 w-[190px]">LẮP ĐỘI HÌNH</th>' +
                    '<th class="py-1.5 px-1 text-center w-9 text-cyan-400" title="Sao chép tên nhân vật"><i class="fa-regular fa-copy"></i></th>' +
                    '<th class="py-1.5 px-2 text-center w-[75px] text-amber-400 whitespace-nowrap"><i class="fa-solid fa-scroll mr-1"></i>NP</th>' +
                    '<th class="py-1.5 px-2 text-center w-auto">' +
                        '<div class="flex items-center justify-center gap-1.5">' +
                            '<span>TIẾN ĐỘ</span>' +
                            '<button onclick="incrementAllLineupTeamRuns(\'' + team.id + '\')" class="bg-purple-600 hover:bg-purple-500 text-white font-bold px-1.5 py-0.5 rounded transition shadow text-[10px] inline-flex items-center gap-0.5 cursor-pointer border border-purple-400/50 normal-case" title="+1 Lượt cho toàn team">' +
                                '<i class="fa-solid fa-angles-up"></i> +1 Team' +
                            '</button>' +
                            '<button onclick="decrementAllLineupTeamRuns(\'' + team.id + '\')" class="bg-rose-800 hover:bg-rose-600 text-white font-bold px-1.5 py-0.5 rounded transition shadow text-[10px] inline-flex items-center gap-0.5 cursor-pointer border border-rose-400/50 normal-case" title="-1 Lượt cho toàn team">' +
                                '<i class="fa-solid fa-angles-down"></i> -1 Team' +
                            '</button>' +
                        '</div>' +
                    '</th>' +
                    '<th class="py-1.5 px-2 text-center w-[110px]">LẦN 2</th>' +
                    '<th class="py-1.5 px-2 text-center w-[110px]">LẦN 3</th>' +
                '</tr>' +
            '</thead>' +
            '<tbody class="divide-y divide-gray-700">';

    let visibleRowCounter = 1;

    team.memberIds.forEach(function(selectedMemberId, index) {
        let boundMember = systemDatabase.members[selectedMemberId];
        let isMaxRuns = boundMember && Math.sign(boundMember.currentRuns - boundMember.maxRuns) !== -1;
        let rowWaveDelay = (index * 0.35).toFixed(2) + 's';

        let slotTempCapacityMap = {};
        Object.keys(systemDatabase.members).forEach(function(id) {
            let mb = systemDatabase.members[id];
            if (mb) {
                let maxR = parseInt(mb.maxRuns) || 3;
                let curR = parseInt(mb.currentRuns) || 0;
                slotTempCapacityMap[id] = Math.max(0, maxR - curR);
            }
        });

        let srcTeam = boundMember ? systemDatabase.teams.find(function(t) { return t.memberIds && t.memberIds.includes(boundMember.id); }) : null;
        let selectedNameDisplay = boundMember ? ((typeof getMemberFullDisplayTitle === 'function') ? getMemberFullDisplayTitle(boundMember, srcTeam) : boundMember.name) : "-- Chọn bot --";

        let isDropUp = index >= 4;
        let rootPositionClass = isDropUp ? "bottom-0" : "top-0";

        let customDropdownHtml = 
            '<div class="relative inline-block w-full group/dropdown" onmousedown="event.stopPropagation()">' +
                '<button type="button" onclick="toggleCustomCascadeDropdown(event, \'' + team.id + '_' + index + '\')" class="w-full bg-gray-700 border border-gray-600 rounded-lg p-1.5 text-xs font-bold text-white text-left flex items-center justify-between shadow-sm cursor-pointer hover:bg-gray-650 overflow-hidden">' +
                    '<span class="truncate block flex-1 pr-1">' + selectedNameDisplay + '</span>' +
                    '<i class="fa-solid fa-chevron-down text-[10px] text-gray-400 shrink-0"></i>' +
                '</button>' +
                '<div id="cascade_dropdown_' + team.id + '_' + index + '" class="cascade-menu-root hidden absolute left-0 ' + rootPositionClass + ' w-60 h-[222px] bg-gray-955 border-2 border-purple-500 rounded-xl shadow-2xl z-[9999] py-1 font-bold select-none overflow-visible flex flex-col justify-between">' +
                    '<div onclick="selectMemberFromCascade(\'' + team.id + '\', ' + index + ', \'\')" class="px-3.5 py-1 hover:bg-rose-900/60 text-rose-300 cursor-pointer text-xs border-b border-gray-800 flex items-center gap-2 shrink-0">' +
                        '<i class="fa-solid fa-ban"></i> -- Bỏ chọn vị trí này --' +
                    '</div>' +
                    '<div class="flex-1 flex flex-col justify-around py-0.5">';

        let dataTeams = systemDatabase.teams.filter(function(x) { return x.type === 'data'; });

        dataTeams.forEach(function(sTeam) {
            let validMembersInGroup = [];
            sTeam.memberIds.forEach(function(mId) {
                let m = systemDatabase.members[mId];
                if (!m || !m.name) return;

                let isAlreadyInAnotherSlot = team.memberIds.some(function(otherId, otherIdx) { return otherIdx !== index && otherId === mId; });
                if (isAlreadyInAnotherSlot) return;

                let capacityLeft = slotTempCapacityMap[mId] !== undefined ? slotTempCapacityMap[mId] : 0;
                
                if (mId === selectedMemberId || capacityLeft !== 0) {
                    validMembersInGroup.push({ member: m, cap: capacityLeft });
                }
            });

            if (validMembersInGroup.length !== 0) {
                customDropdownHtml += 
                    '<div class="group/subitem px-3.5 py-0.5 hover:bg-amber-600 hover:text-white text-gray-100 cursor-pointer flex items-center justify-between text-xs transition-colors rounded-lg mx-1">' +
                        '<span class="font-black leading-tight"><i class="fa-solid fa-folder text-amber-400 mr-2 group-hover/subitem:text-white"></i>' + sTeam.name.toUpperCase() + '</span>' +
                        '<i class="fa-solid fa-chevron-right text-[10px] opacity-70"></i>' +
                        '<div class="hidden group-hover/subitem:flex flex-col absolute left-[calc(100%-2px)] top-0 w-72 h-[222px] bg-gray-955 border-2 border-amber-500 rounded-xl shadow-2xl py-1 overflow-y-auto custom-scrollbar z-[10000] before:absolute before:-left-4 before:top-0 before:bottom-0 before:w-4 before:content-[\'\']">';

                validMembersInGroup.forEach(function(item) {
                    let m = item.member;
                    let cap = item.cap;
                    let isSelected = m.id === selectedMemberId;
                    let capText = cap !== 0 ? ('(Còn ' + cap + '/' + m.maxRuns + ' lượt)') : '(Đã max)';
                    let fullTitle = (typeof getMemberFullDisplayTitle === 'function') ? getMemberFullDisplayTitle(m, sTeam) : m.name;

                    customDropdownHtml += 
                        '<div onclick="selectMemberFromCascade(\'' + team.id + '\', ' + index + ', \'' + m.id + '\')" class="px-3.5 py-1 hover:bg-purple-600 hover:text-white cursor-pointer flex items-center justify-between text-xs ' + (isSelected ? 'bg-purple-900 text-emerald-300 font-black' : 'text-gray-100 font-semibold') + ' border-b border-gray-800/40 shrink-0">' +
                            '<span class="truncate pr-2">' + fullTitle + '</span>' +
                            '<span class="text-[10px] text-amber-300 font-bold shrink-0">' + capText + '</span>' +
                        '</div>';
                });

                customDropdownHtml += 
                        '</div>' +
                    '</div>';
            }
        });

        customDropdownHtml += 
                    '</div>' +
                '</div>' +
            '</div>';

        // NÚT COPY GỌI VỀ ENGINE CHUNG (ĐÈN CAM / VÀNG NHẠT ĐỒNG BỘ TOÀN TAB THÁI HƯ)
        let copyHighlightClass = (boundMember && boundMember.name && typeof getCopyButtonHighlightClass === 'function')
            ? getCopyButtonHighlightClass(boundMember.name, 'thaihu')
            : '';
        let safeAttrName = (boundMember && boundMember.name) ? boundMember.name.replace(/"/g, '&quot;') : '';
        let copyBtnHtml = (boundMember && boundMember.name)
            ? '<button type="button" data-global-copy-name="' + safeAttrName + '" data-copy-tab="thaihu" onmousedown="event.stopPropagation()" onclick="globalCopyAccountName(this, event, \'thaihu\')" class="w-7 h-7 bg-gray-700 hover:bg-cyan-600 text-gray-300 hover:text-white rounded-lg flex items-center justify-center transition border border-gray-600 cursor-pointer shadow mx-auto ' + copyHighlightClass + '" title="Copy tên: ' + safeAttrName + '"><i class="fa-regular fa-copy text-xs"></i></button>'
            : '<span class="text-gray-600 text-xs block text-center">-</span>';

        let progressBarMeter = '<span class="text-gray-600 italic text-[11px] px-4 block text-center">- Trống -</span>';
        if (boundMember) {
            let maxRuns = parseInt(boundMember.maxRuns) || 3;
            let curRuns = parseInt(boundMember.currentRuns) || 0;
            let isAllCompleted = Math.sign(curRuns - maxRuns) !== -1;

            let segmentsHtml = "";
            for (let r = 1; r !== maxRuns + 1; r++) {
                if (Math.sign(r - curRuns) !== 1) {
                    let f = (boundMember.failures && boundMember.failures[r]) ? boundMember.failures[r] : null;

                    if (f && (f.type === 'zero' || f.nl === 0)) {
                        segmentsHtml += '<div class="flex-1 h-full bg-rose-600" style="animation: fastFlashRedAlert 0.5s infinite ease-in-out;" title="Lượt ' + r + ': Thất bại từ đầu (0 NL)"></div>';
                    } else if (f && (f.type === 'half' || f.nl !== 0)) {
                        segmentsHtml += '<div class="flex-1 h-full bg-rose-600" title="Lượt ' + r + ': Thất bại ở cuối (' + f.nl + ' NL)"></div>';
                    } else {
                        let greenBg = isAllCompleted ? "bg-emerald-500" : "bg-teal-500";
                        let glow = !isAllCompleted ? ('background: linear-gradient(90deg, #0d9488 0%, #14b8a6 25%, #2dd4bf 50%, #5eead4 75%, #0d9488 100%); background-size: 200% 100%; animation: shimmerWaveSmooth 2.8s infinite linear; animation-delay: ' + rowWaveDelay + ';') : "";
                        segmentsHtml += '<div class="flex-1 h-full ' + greenBg + '" style="' + glow + '" title="Lượt ' + r + ': Thành công"></div>';
                    }
                } else {
                    segmentsHtml += '<div class="flex-1 h-full bg-transparent" title="Lượt ' + r + ': Chưa thực hiện"></div>';
                }
            }

            let rawMemberObj = systemDatabase.members[selectedMemberId] || boundMember;
            let mRuns = parseInt(rawMemberObj.merchantRuns) || 0;
            let isMerchantDone = (mRuns === 3 || mRuns === 4);

            let merchantBadgeHtml = isMerchantDone
                ? '<span class="absolute left-1.5 top-1/2 -translate-y-1/2 bg-amber-955 text-amber-300 border border-amber-400 px-1 py-0.5 rounded text-[9px] font-black inline-flex items-center gap-0.5 shadow-md shrink-0 pointer-events-none z-20" title="Đã hoàn thành 3/3 lượt Thương Nhân"><i class="fa-solid fa-gem text-[8px] text-amber-400"></i> TN</span>'
                : "";

            progressBarMeter = 
                '<div class="flex items-center gap-1.5 justify-center w-full mx-auto" onmousedown="event.stopPropagation()">' +
                    '<button onclick="adjustRunsCounter(\'' + boundMember.id + '\', -1)" class="w-7 h-7 bg-gray-700 border border-gray-600 text-gray-300 hover:bg-rose-955 hover:text-rose-400 rounded-lg flex items-center justify-center font-black transition cursor-pointer shrink-0 text-xs">&minus;</button>' +
                    '<div onclick="adjustRunsCounter(\'' + boundMember.id + '\', 1)" class="relative flex-1 h-7 rounded-lg border border-gray-600 overflow-hidden shadow-inner bg-gray-955 flex items-center justify-center font-bold font-mono cursor-pointer select-none" title="Tap trực tiếp để tăng lượt">' +
                        '<div class="absolute inset-0 flex divide-x divide-gray-900/90 transition-all duration-300">' +
                            segmentsHtml +
                        '</div>' +
                        merchantBadgeHtml +
                        '<div class="z-10 flex items-center justify-center text-[11px] text-white font-black drop-shadow pointer-events-none">' +
                            '<span>' + boundMember.currentRuns + '/' + boundMember.maxRuns + '</span>' +
                        '</div>' +
                    '</div>' +
                '</div>';
        }

        let nganPhieuCellHtml = (typeof window.renderNganPhieuCellComponent === 'function') 
            ? window.renderNganPhieuCellComponent(selectedMemberId) 
            : '<div class="text-gray-600 text-center font-mono text-[11px]">-</div>';

        let modeL2 = boundMember ? (boundMember.payModeL2 || 'np50') : 'np50';
        let modeL3 = boundMember ? (boundMember.payModeL3 || 'np50') : 'np50';

        let colL2Html = '<div class="text-gray-600 text-center text-xs">-</div>';
        let colL3Html = '<div class="text-gray-600 text-center text-xs">-</div>';

        if (boundMember) {
            if (Math.sign(boundMember.maxRuns - 2) !== -1) {
                colL2Html = 
                    '<div class="flex items-center justify-center" onmousedown="event.stopPropagation()">' +
                        '<select id="select-lineup-paymode-' + boundMember.id + '-2" onchange="handleLineupMemberPayModeChange(\'' + boundMember.id + '\', 2, this.value)" class="bg-gray-900 border border-gray-700 text-purple-300 font-bold rounded px-2 py-1.5 text-[11px] focus:outline-none cursor-pointer w-[110px] text-center shadow-inner">' +
                            '<option value="np50" ' + (modeL2 === 'np50' ? 'selected' : '') + '>-50 NP</option>' +
                            '<option value="ticket" ' + (modeL2 === 'ticket' ? 'selected' : '') + '>-Vé</option>' +
                            '<option value="xu40" ' + (modeL2 === 'xu40' ? 'selected' : '') + '>-40 Xu</option>' +
                        '</select>' +
                    '</div>';
            }
            if (Math.sign(boundMember.maxRuns - 3) !== -1) {
                colL3Html = 
                    '<div class="flex items-center justify-center" onmousedown="event.stopPropagation()">' +
                        '<select id="select-lineup-paymode-' + boundMember.id + '-3" onchange="handleLineupMemberPayModeChange(\'' + boundMember.id + '\', 3, this.value)" class="bg-gray-900 border border-gray-700 text-cyan-300 font-bold rounded px-2 py-1.5 text-[11px] focus:outline-none cursor-pointer w-[110px] text-center shadow-inner">' +
                            '<option value="np50" ' + (modeL3 === 'np50' ? 'selected' : '') + '>-50 NP</option>' +
                            '<option value="ticket" ' + (modeL3 === 'ticket' ? 'selected' : '') + '>-Vé</option>' +
                            '<option value="xu40" ' + (modeL3 === 'xu40' ? 'selected' : '') + '>-40 Xu</option>' +
                        '</select>' +
                    '</div>';
            }
        }

        html += 
            '<tr draggable="true" ondragstart="onRowDragStart(event, ' + index + ')" ondragover="onRowDragOver(event)" ondragleave="onRowDragLeave(event)" ondrop="onRowDrop(event, ' + index + ')" class="hover:bg-gray-800/40 transition border-l-2 border-transparent hover:border-purple-500">' +
                '<td class="p-2 text-center font-mono text-gray-500 font-bold align-middle cursor-move whitespace-nowrap ' + (isMaxRuns ? 'opacity-50' : '') + '">' +
                    '<span class="inline-flex items-center justify-center gap-1"><i class="fa-solid fa-bars text-[10px] opacity-40"></i>' + (visibleRowCounter++) + '</span>' +
                '</td>' +
                '<td class="p-2 align-middle overflow-visible">' + customDropdownHtml + '</td>' +
                '<td class="p-1 align-middle text-center">' + copyBtnHtml + '</td>' +
                '<td class="p-1 align-middle text-center">' + nganPhieuCellHtml + '</td>' +
                '<td class="p-2 align-middle text-center">' + progressBarMeter + '</td>' +
                '<td class="p-2 align-middle text-center">' + colL2Html + '</td>' +
                '<td class="p-2 align-middle text-center">' + colL3Html + '</td>' +
            '</tr>';
    });

    html += '</tbody></table>';

    let timerWidgetHtml = (typeof buildTimerWidgetHTMLInline === 'function') ? buildTimerWidgetHTMLInline(team.id) : '';
    let bottomTimerBarHtml = 
        '<div class="mt-3 p-3 bg-gray-900 border-2 border-purple-500/80 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-2xl" id="team-timer-slot-holder-' + team.id + '">' +
            timerWidgetHtml +
        '</div>';

    targetWrapper.innerHTML = html + bottomTimerBarHtml;
}

window.renderLineupViewTableLayout = renderLineupViewTableLayout;
