// Tên file: sua-xoa-phien-thuong-nhan.js
// Chức năng: Xử lý thao tác chỉnh sửa số phút thực tế và xóa bỏ từng phiên làm việc Thương Nhân trong ngày.
// Con của file: index.html (Nạp sau thong-ke-bam-gio-thuong-nhan.js).

function editMerchantSessionPrompt(sessionId, currentMins) {
    let input = prompt(`Nhập số phút thực tế cho phiên này (hiện tại: ${currentMins} phút):`, currentMins);
    if (input === null || input.trim() === "") return;

    let newMins = parseFloat(input);
    if (isNaN(newMins) || newMins < 0) {
        alert("Số phút không hợp lệ!");
        return;
    }

    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();
    let dayData = db.dailyHistory[todayStr];
    if (!dayData || !dayData.sessions) return;

    let targetSess = dayData.sessions.find(s => s.id === sessionId);
    if (targetSess) {
        targetSess.seconds = Math.round(newMins * 60);
        if (typeof recalculateTodayTotalSeconds === 'function') recalculateTodayTotalSeconds();
        if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
        if (typeof openMerchantPerformanceStatsModal === 'function') openMerchantPerformanceStatsModal();
        if (typeof logUserAction === 'function') logUserAction(`Đã sửa phiên Thương Nhân thành ${newMins} phút.`);
    }
}

function deleteMerchantSessionConfirm(sessionId) {
    if (!confirm("Xác nhận xóa bỏ phiên này? Thời gian phiên sẽ bị trừ khỏi tổng ngày.")) return;

    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();
    let dayData = db.dailyHistory[todayStr];
    if (!dayData || !dayData.sessions) return;

    dayData.sessions = dayData.sessions.filter(s => s.id !== sessionId);
    dayData.sessionsCount = dayData.sessions.length;

    if (typeof recalculateTodayTotalSeconds === 'function') recalculateTodayTotalSeconds();
    if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
    if (typeof openMerchantPerformanceStatsModal === 'function') openMerchantPerformanceStatsModal();

    if (typeof logUserAction === 'function') logUserAction(`Đã xóa 1 phiên làm việc Thương Nhân.`);
}

window.editMerchantSessionPrompt = editMerchantSessionPrompt;
window.deleteMerchantSessionConfirm = deleteMerchantSessionConfirm;
