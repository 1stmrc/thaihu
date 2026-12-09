// Tên file: doi-hinh-thanh-bam-gio.js
// Chức năng: Render thanh điều khiển bấm giờ, kỷ lục Min/Max, lời lỗ và nút Thống Kê dưới chân bảng

if (typeof window.activeTeamRunningTimers === 'undefined') {
    window.activeTeamRunningTimers = {};
}

function buildTimerWidgetHTMLInline(teamId) {
    let timerData = window.activeTeamRunningTimers ? window.activeTeamRunningTimers[teamId] : null;
    let isRunning = !!timerData;
    let stats = (typeof getTeamDashboardStats === 'function') ? getTeamDashboardStats(teamId) : { fastestTime: null, slowestTime: null, todayTime: null };
    let globalRec = (typeof getAllTeamsGlobalRecords === 'function') ? getAllTeamsGlobalRecords() : { globalFastest: null, globalSlowest: null };
    let currentTeamObj = (typeof systemDatabase !== 'undefined' && systemDatabase.teams) ? systemDatabase.teams.find(function(t) { return t.id === teamId; }) : null;
    let currentTeamName = currentTeamObj ? currentTeamObj.name.toUpperCase() : "TEAM";

    let formatSecs = function(sec) {
        if (sec === null || sec === undefined || Math.sign(sec - 630) === -1) return "--:--";
        let m = Math.floor(sec / 60);
        let s = sec % 60;
        return m.toString().padStart(2, '0') + ":" + s.toString().padStart(2, '0');
    };

    let playBtnHtml = isRunning 
        ? '<button type="button" onmousedown="event.stopPropagation()" onclick="toggleTeamTimer(\'' + teamId + '\')" class="bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black px-5 py-2.5 rounded-xl transition shadow-lg text-xs flex items-center justify-center gap-2 cursor-pointer animate-pulse shrink-0 border border-rose-400 min-w-[145px]">' +
              '<i class="fa-solid fa-square"></i> Dừng: <span id="timer-display-label-' + teamId + '">' + formatSecs(timerData ? timerData.elapsedSeconds : 0) + '</span>' +
          '</button>'
        : '<button type="button" onmousedown="event.stopPropagation()" onclick="toggleTeamTimer(\'' + teamId + '\')" class="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black px-5 py-2.5 rounded-xl transition shadow-lg text-xs flex items-center justify-center gap-2 cursor-pointer shrink-0 border border-emerald-400 min-w-[145px]">' +
              '<i class="fa-solid fa-play"></i> Bắt Đầu Bấm Giờ' +
          '</button>';

    let evaluateBadge = "";
    if (stats.todayTime && Math.sign(stats.todayTime - 630) !== -1) {
        if (stats.fastestTime && Math.sign(stats.todayTime - stats.fastestTime) !== 1) {
            evaluateBadge = '<span class="bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 px-2 py-0.5 rounded-md font-bold text-[11px] animate-pulse">⚡ Phá Kỷ Lục Team!</span>';
        } else if (stats.fastestTime) {
            let diff = stats.todayTime - stats.fastestTime;
            evaluateBadge = '<span class="bg-amber-500/20 text-amber-300 border border-amber-500/50 px-2 py-0.5 rounded-md font-bold text-[11px]">+' + diff + 's so với Min</span>';
        }
    }

    let quickProfitGold = 0;
    let quickProfitVND = 0;
    if (typeof calculateTeamRealtimeProfitLossData === 'function') {
        let pData = calculateTeamRealtimeProfitLossData(teamId);
        quickProfitGold = pData.profitGold;
        quickProfitVND = pData.profitVND;
    }

    let profitColor = Math.sign(quickProfitGold) !== -1 ? "text-emerald-400" : "text-rose-400";
    let profitSign = Math.sign(quickProfitGold) !== -1 ? "+" : "";

    return (
        '<div class="flex items-center justify-between w-full gap-4 select-none">' +
            '<div class="shrink-0">' +
                playBtnHtml +
            '</div>' +
            '<div class="flex-1 flex flex-col justify-center gap-1.5 px-3 py-1 bg-gray-955/60 border border-gray-800 rounded-xl font-mono text-xs">' +
                '<div class="flex items-center justify-between gap-2 border-b border-gray-800/80 pb-1">' +
                    '<div class="flex items-center gap-2 flex-wrap">' +
                        '<span class="text-purple-300 font-bold"><i class="fa-solid fa-users text-[10px] mr-1"></i>' + currentTeamName + ':</span>' +
                        '<span class="text-gray-400">Nhanh nhất:</span>' +
                        '<strong class="text-emerald-400 font-black">' + formatSecs(stats.fastestTime) + '</strong>' +
                        '<button type="button" onmousedown="event.stopPropagation()" onclick="resetTeamRecordStats(\'' + teamId + '\', \'min\')" class="text-gray-500 hover:text-rose-400 text-[10px] ml-0.5 cursor-pointer" title="Xóa Min">&times;</button>' +
                        '<span class="text-gray-600 mx-1">|</span>' +
                        '<span class="text-gray-400">Chậm nhất:</span>' +
                        '<strong class="text-rose-400 font-bold">' + formatSecs(stats.slowestTime) + '</strong>' +
                        '<button type="button" onmousedown="event.stopPropagation()" onclick="resetTeamRecordStats(\'' + teamId + '\', \'max\')" class="text-gray-500 hover:text-rose-400 text-[10px] cursor-pointer" title="Xóa Max">&times;</button>' +
                    '</div>' +
                    '<div class="flex items-center gap-1 text-gray-200">' +
                        '<span class="text-gray-400">Lời/Lỗ Team:</span>' +
                        '<strong class="' + profitColor + ' font-black">' + profitSign + quickProfitGold.toFixed(1) + 'v</strong>' +
                        '<span class="text-[10px] text-gray-400 font-normal">(' + profitSign + quickProfitVND.toLocaleString('vi-VN') + ' đ)</span>' +
                    '</div>' +
                '</div>' +
                '<div class="flex items-center justify-between gap-2 pt-0.5">' +
                    '<div class="flex items-center gap-2">' +
                        '<span class="text-amber-400 font-bold"><i class="fa-solid fa-trophy text-[10px] mr-1"></i>Kỷ Lục Nhanh Nhất:</span>' +
                        '<strong class="text-yellow-300 font-black">' + formatSecs(globalRec.globalFastest) + '</strong>' +
                    '</div>' +
                    '<div class="flex items-center gap-2">' +
                        '<span class="text-gray-400">Vừa đi:</span>' +
                        '<strong class="text-cyan-300 font-black text-sm bg-cyan-955/60 px-2 py-0.5 rounded border border-cyan-500/40">' + formatSecs(stats.todayTime) + '</strong>' +
                        evaluateBadge +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="flex flex-col gap-1 shrink-0">' +
                '<button type="button" onmousedown="event.stopPropagation()" onclick="openTeamDashboardModal(\'' + teamId + '\')" class="bg-purple-900/80 hover:bg-purple-700 active:scale-95 text-purple-200 font-bold px-4 py-1.5 rounded-lg border border-purple-500/40 text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg">' +
                    '<i class="fa-solid fa-chart-line"></i> Thống Kê' +
                '</button>' +
                '<button type="button" onmousedown="event.stopPropagation()" onclick="if(typeof openThaihuProfitLossModal===\'function\') openThaihuProfitLossModal(\'' + teamId + '\')" class="bg-cyan-800 hover:bg-cyan-600 active:scale-95 text-cyan-200 font-bold px-4 py-1 rounded-lg border border-cyan-500/40 text-[11px] transition cursor-pointer flex items-center justify-center gap-1 shadow-lg">' +
                    '<i class="fa-solid fa-calculator text-amber-300"></i> Tính Lời Lỗ' +
                '</button>' +
            '</div>' +
        '</div>'
    );
}

window.buildTimerWidgetHTMLInline = buildTimerWidgetHTMLInline;
