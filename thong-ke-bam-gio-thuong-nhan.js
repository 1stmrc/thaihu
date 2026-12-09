// Tên file: thong-ke-bam-gio-thuong-nhan.js
// Chức năng: Vẽ Modal Bảng Thống Kê Hiệu Suất Thời Gian Thương Nhân, danh sách các phiên hôm nay và lịch sử tổng hợp theo ngày.
// Con của file: index.html (Nạp sau widget-bam-gio-thuong-nhan.js).

function openMerchantPerformanceStatsModal() {
    let existing = document.getElementById('merchant-stats-modal-overlay');
    if (existing) existing.remove();

    if (typeof catchUpMerchantSessionChunks === 'function') catchUpMerchantSessionChunks();
    if (typeof recalculateTodayTotalSeconds === 'function') recalculateTodayTotalSeconds();
    if (typeof refreshAccountStatsForToday === 'function') refreshAccountStatsForToday();

    let db = getMerchantTimerDatabase();
    let todayStr = getTodayStringGMT7();
    let todayData = db.dailyHistory[todayStr] || ensureTodayHistoryRecord();

    let yesterdayDate = getNowGMT7();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    let yY = yesterdayDate.getFullYear();
    let yM = String(yesterdayDate.getMonth() + 1).padStart(2, '0');
    let yD = String(yesterdayDate.getDate()).padStart(2, '0');
    let yesterdayStr = `${yY}-${yM}-${yD}`;
    let yesterdayData = db.dailyHistory[yesterdayStr] || null;

    let dates = Object.keys(db.dailyHistory || {}).sort().reverse();
    let totalDays = dates.length || 1;
    let avgDailySecs = totalDays > 0 ? Math.round((db.totalAllSeconds || 0) / totalDays) : 0;

    let isRunning = (typeof merchantTimerState !== 'undefined' && merchantTimerState.isRunning);
    let currentOrLastEndToday = isRunning ? getTimeStringGMT7() : (todayData.lastEndTime || todayData.firstStartTime);
    let spanSecondsToday = calculateSpanSeconds(todayData.firstStartTime, currentOrLastEndToday, todayData.totalSeconds);

    let todayCompleted = todayData.completedAccounts || 0;
    let avgTimePerAccToday = todayCompleted > 0 ? Math.round(todayData.totalSeconds / todayCompleted) : (todayData.totalRuns > 0 ? Math.round(todayData.totalSeconds / (todayData.totalRuns / 3)) : 0);

    let compareYesterdayBadge = "";
    if (yesterdayData && yesterdayData.totalSeconds > 0 && todayData.totalSeconds > 0) {
        let diff = todayData.totalSeconds - yesterdayData.totalSeconds;
        if (diff < 0) {
            compareYesterdayBadge = `<span class="bg-emerald-955 border border-emerald-500/40 text-emerald-300 px-2 py-0.5 rounded text-[10px] font-bold">⚡ Nhanh hơn hôm qua (${formatTimerDigits(Math.abs(diff))})</span>`;
        } else if (diff > 0) {
            compareYesterdayBadge = `<span class="bg-rose-955 border border-rose-500/40 text-rose-300 px-2 py-0.5 rounded text-[10px] font-bold">🐢 Chậm hơn hôm qua (+${formatTimerDigits(diff)})</span>`;
        }
    } else {
        compareYesterdayBadge = `<span class="bg-gray-800 text-gray-500 px-2 py-0.5 rounded text-[10px]">Chưa có dữ liệu so sánh</span>`;
    }

    let todaySessionsHtml = "";
    if (!todayData.sessions || todayData.sessions.length === 0) {
        todaySessionsHtml = `<div class="text-gray-500 italic text-center py-2 text-[11px]">Hôm nay chưa chốt phiên nào.</div>`;
    } else {
        todaySessionsHtml = todayData.sessions.map((sess, idx) => {
            let mins = Math.floor(sess.seconds / 60);
            let secs = sess.seconds % 60;
            return `
                <div class="flex items-center justify-between bg-gray-900 border border-gray-800 hover:border-amber-500/40 p-2 rounded-lg font-mono text-[11px] transition">
                    <div class="flex items-center gap-2">
                        <span class="bg-amber-950 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-black text-[10px]">Phiên #${idx + 1}</span>
                        <span class="text-gray-400 text-[10px] font-sans">${sess.startTime} → ${sess.endTime}</span>
                        <strong class="text-amber-300 font-bold">${mins}p ${secs.toString().padStart(2, '0')}s</strong>
                    </div>
                    <div class="flex items-center gap-1.5">
                        <button onclick="editMerchantSessionPrompt('${sess.id}', ${mins})" class="bg-gray-800 hover:bg-blue-600 text-blue-300 hover:text-white px-2 py-1 rounded text-[10px] font-bold border border-gray-700 transition cursor-pointer" title="Chỉnh sửa số phút">
                            <i class="fa-solid fa-pen"></i> Sửa Phút
                        </button>
                        <button onclick="deleteMerchantSessionConfirm('${sess.id}')" class="bg-gray-800 hover:bg-rose-700 text-rose-400 hover:text-white px-2 py-1 rounded text-[10px] font-bold border border-gray-700 transition cursor-pointer" title="Xóa phiên">
                            <i class="fa-solid fa-trash-can"></i> Xóa
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    let summaryRowsHtml = "";
    dates.forEach(dStr => {
        let item = db.dailyHistory[dStr];
        let isToday = (dStr === todayStr);
        let avgAcc = item.completedAccounts > 0 ? formatTimerDigits(Math.round(item.totalSeconds / item.completedAccounts)) : '--';
        
        let endStr = isToday && isRunning ? getTimeStringGMT7() : (item.lastEndTime || item.firstStartTime);
        let itemSpanSec = calculateSpanSeconds(item.firstStartTime, endStr, item.totalSeconds);

        summaryRowsHtml += `
            <tr class="border-b border-gray-800/80 ${isToday ? 'bg-amber-955/20 font-bold text-amber-300' : 'text-gray-300 hover:bg-gray-800/40'}">
                <td class="py-2 px-3 font-mono">${isToday ? `<span class="text-emerald-400 font-black">Hôm nay (${dStr})</span>` : dStr}</td>
                <td class="py-2 px-2 text-center text-gray-300 font-mono text-[11px]">${item.firstStartTime || '--:--'} → ${item.lastEndTime || '--:--'}</td>
                <td class="py-2 px-2 text-center font-mono font-bold text-amber-300">${formatTimerDigits(item.totalSeconds)} <span class="text-[10px] text-gray-400 font-normal">(${formatDurationReadable(itemSpanSec)})</span></td>
                <td class="py-2 px-2 text-center font-mono">${item.completedAccounts || 0} / 60 acc</td>
                <td class="py-2 px-2 text-center font-mono text-cyan-300">${avgAcc}</td>
                <td class="py-2 px-2 text-center text-gray-400 font-mono">${item.sessionsCount || 0} phiên</td>
            </tr>
        `;
    });

    let overlay = document.createElement('div');
    overlay.id = 'merchant-stats-modal-overlay';
    overlay.className = "fixed inset-0 bg-black/80 backdrop-blur-sm z-[99999] flex items-center justify-center p-3 font-sans select-none";
    overlay.onclick = function(e) { if (e.target === overlay) overlay.remove(); };

    overlay.innerHTML = `
        <div onclick="event.stopPropagation()" style="width: 660px; max-height: 90vh;" class="bg-gray-900 border-2 border-amber-500/80 rounded-2xl p-4 shadow-2xl text-xs font-sans relative flex flex-col gap-3 overflow-hidden">
            <div class="flex items-center justify-between border-b border-gray-800 pb-2 shrink-0">
                <span class="font-black text-amber-400 text-sm uppercase flex items-center gap-2">
                    <i class="fa-solid fa-chart-line text-amber-400"></i> THỐNG KÊ HIỆU SUẤT THỜI GIAN THƯƠNG NHÂN
                </span>
                <button onclick="document.getElementById('merchant-stats-modal-overlay').remove()" class="text-rose-500 hover:text-rose-400 font-black text-lg cursor-pointer leading-none">&times;</button>
            </div>

            <div class="overflow-y-auto custom-scrollbar flex-1 flex flex-col gap-3 pr-1">
                <div class="grid grid-cols-3 gap-2.5 bg-gray-955 p-3 rounded-xl border border-gray-800 font-mono shrink-0">
                    <div class="flex flex-col">
                        <span class="text-gray-400 text-[10px] font-sans">Thời Gian Bấm Máy Hôm Nay:</span>
                        <strong class="text-amber-300 text-base font-black mt-0.5">${formatTimerDigits(todayData.totalSeconds)}</strong>
                        <div class="text-[10px] text-cyan-300 font-sans mt-0.5">Trải dài: <b>${formatDurationReadable(spanSecondsToday)}</b> (${todayData.firstStartTime || '--'} → ${todayData.lastEndTime || '--'})</div>
                        <div class="mt-1">${compareYesterdayBadge}</div>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-gray-400 text-[10px] font-sans">Trung Bình 1 Tài Khoản:</span>
                        <strong class="text-cyan-300 text-base font-black mt-0.5">${avgTimePerAccToday > 0 ? formatTimerDigits(avgTimePerAccToday) : '--'}</strong>
                        <span class="text-[10px] text-gray-400 font-sans mt-1">Đã xong: <b class="text-emerald-400">${todayCompleted} / 60 acc</b></span>
                    </div>
                    <div class="flex flex-col">
                        <span class="text-gray-400 text-[10px] font-sans">TB Toàn Thời Gian:</span>
                        <strong class="text-purple-300 text-base font-black mt-0.5">${formatTimerDigits(avgDailySecs)} / ngày</strong>
                        <span class="text-[10px] text-gray-500 font-sans mt-1">Chu kỳ 15p/phiên</span>
                    </div>
                </div>

                <div class="bg-gray-955 p-3 rounded-xl border border-gray-800 flex flex-col gap-2 shrink-0">
                    <div class="flex items-center justify-between border-b border-gray-800/80 pb-1">
                        <span class="font-bold text-amber-300 uppercase text-[11px] flex items-center gap-1.5">
                            <i class="fa-solid fa-clock-rotate-left text-amber-400"></i> CÁC PHIÊN HÔM NAY (${todayData.sessions ? todayData.sessions.length : 0} phiên)
                        </span>
                        <span class="text-[10px] text-gray-400">Tự động chốt 15p/phiên • Có thể sửa/xóa</span>
                    </div>
                    <div class="flex flex-col gap-1.5 max-h-[160px] overflow-y-auto custom-scrollbar">
                        ${todaySessionsHtml}
                    </div>
                </div>

                <div class="rounded-xl border border-gray-800 overflow-hidden shrink-0">
                    <div class="bg-gray-955 px-3 py-1.5 border-b border-gray-800 text-[11px] font-bold text-gray-300 uppercase flex items-center gap-1.5">
                        <i class="fa-solid fa-calendar-days text-purple-400"></i> LỊCH SỬ TỔNG HỢP THEO NGÀY (GMT+7)
                    </div>
                    <table class="w-full text-left text-xs border-collapse font-mono">
                        <thead class="bg-gray-955 text-gray-400 uppercase font-sans text-[10px] border-b border-gray-800">
                            <tr>
                                <th class="py-2 px-3">Ngày Làm</th>
                                <th class="py-2 px-2 text-center">Khung Giờ</th>
                                <th class="py-2 px-2 text-center">Tổng Giờ</th>
                                <th class="py-2 px-2 text-center">Hoàn Thành</th>
                                <th class="py-2 px-2 text-center">TB / 1 ACC</th>
                                <th class="py-2 px-2 text-center">Số Phiên</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${summaryRowsHtml}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="flex justify-between items-center pt-2 border-t border-gray-800 shrink-0">
                <span class="text-[10px] text-gray-500 font-mono">Cơ chế Timestamp Diff siêu nhẹ • Chống mất dữ liệu 100%</span>
                <button onclick="document.getElementById('merchant-stats-modal-overlay').remove()" class="bg-gray-800 hover:bg-gray-700 text-white font-bold px-4 py-1.5 rounded-lg border border-gray-700 transition cursor-pointer text-xs">Đóng</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);
}

window.openMerchantPerformanceStatsModal = openMerchantPerformanceStatsModal;
