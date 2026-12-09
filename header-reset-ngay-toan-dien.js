// Tên file: header-reset-ngay-toan-dien.js
// Chức năng: Thực thi Reset tiến độ ngày cho cả 3 phân hệ (Thái Hư, Thương Nhân, Sát Thủ) và giữ nguyên tab đang đứng.

function executeDailyResetPipeline() {
    if (!confirm("Xác nhận RESET toàn bộ tiến độ ngày hôm nay (Bao gồm Thái Hư, Thương Nhân và Sát Thủ)?")) {
        return;
    }

    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

    if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
        Object.keys(systemDatabase.members).forEach(id => {
            let m = systemDatabase.members[id];
            if (!m) return;

            // 1. Reset Thái Hư
            m.currentRuns = 0;
            m.freeRun2 = false;
            m.freeRun3 = false;
            m.failures = {};

            // 2. Reset Thương Nhân
            m.merchantRuns = 0;

            // 3. Reset Sát Thủ (Reset cả lượt thành công, lượt thất bại & lịch sử thứ tự lượt)
            m.satThuRuns = 0;
            m.satThuFailedRuns = 0;
            m.satThuRunHistory = [];
            delete m.satThuCheckTime;
            delete m.satThuTimestamp;
            delete m.satThuCompletedTimestamp;
        });
    }

    // Nhận diện tab hiện tại để render tại chỗ, chống bị đá văng về Thái Hư
    let satThuView = document.getElementById('tab-content-quan-ly-sat-thu');
    let isCurrentlyAtSatThu = satThuView && !satThuView.classList.contains('hidden');

    let merchantView = document.getElementById('tab-content-quan-ly-thuong-nhan');
    let isCurrentlyAtMerchant = merchantView && !merchantView.classList.contains('hidden');

    if (isCurrentlyAtSatThu) {
        if (typeof renderSatThuTableRows === 'function') renderSatThuTableRows();
        if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
    } else if (isCurrentlyAtMerchant) {
        if (typeof renderMerchantMainUI === 'function') renderMerchantMainUI();
        else if (typeof renderMerchantTableBody === 'function') renderMerchantTableBody();
    } else {
        if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
        if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout();
        if (typeof renderThaiHuMainView === 'function') renderThaiHuMainView();
    }

    if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();

    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
    if (typeof calculateComprehensiveProfitsRealtime === 'function') calculateComprehensiveProfitsRealtime();

    if (typeof showSystemToastNotification === 'function') {
        showSystemToastNotification("Đã Reset thành công tiến độ Thái Hư, Thương Nhân và Sát Thủ!", "success");
    }
}

window.executeDailyResetPipeline = executeDailyResetPipeline;
