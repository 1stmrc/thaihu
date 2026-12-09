// Tên file: bo-nho-reset-ngay-toan-dien.js
// Chức năng duy nhất: Reset toàn bộ tiến độ ngày (Thái Hư + Thương Nhân + Sát Thủ), tự động sao lưu Drive (nếu bật) & chống đá văng tab.

function resetDailyRunsOnly() {
    if (confirm("Xác nhận RESET toàn bộ tiến độ ngày hôm nay (Bao gồm Thái Hư, Thương Nhân và Sát Thủ)?")) {
        // 1. Chốt sổ snapshot local & tự động đẩy lên Google Drive (nếu đang bật chế độ sao lưu trước khi Reset)
        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
        if (typeof getSavedGDriveConfig === 'function' && getSavedGDriveConfig().syncMode === 'daily_reset') {
            if (typeof pushBackupToGoogleDrive === 'function') pushBackupToGoogleDrive(true);
        }

        // 2. Quét qua toàn bộ danh sách thành viên để xóa sạch lượt
        if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
            Object.keys(systemDatabase.members).forEach(id => {
                let m = systemDatabase.members[id];
                if (!m) return;

                // Reset tiến độ Thái Hư
                m.currentRuns = 0;
                m.freeRun2 = false;
                m.freeRun3 = false;
                m.failures = {};

                // Reset tiến độ Thương Nhân
                m.merchantRuns = 0;

                // Reset triệt để tiến độ thành công, thất bại, lịch sử thứ tự & mốc giờ Sát Thủ
                m.satThuRuns = 0;
                m.satThuFailedRuns = 0;
                m.satThuRunHistory = [];
                delete m.satThuCheckTime;
                delete m.satThuTimestamp;
                delete m.satThuCompletedTimestamp;
            });
        }

        // 3. NHẬN DIỆN THÔNG MINH TAB HIỆN TẠI ĐỂ VẼ LẠI - CHỐNG BỊ ĐÁ VĂNG TAB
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

        // Luôn cập nhật Popup Thống Kê Sát Thủ nếu nó đang hiển thị
        if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();

        // 4. Lưu trạng thái đã reset vào bộ nhớ & tính toán lại lợi nhuận
        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
        if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
        if (typeof calculateComprehensiveProfitsRealtime === 'function') calculateComprehensiveProfitsRealtime();

        if (typeof showSystemToastNotification === 'function') {
            showSystemToastNotification("Đã Reset thành công tiến độ Thái Hư, Thương Nhân và Sát Thủ!", "success");
        }
    }
}

function executeDailyResetPipeline() {
    resetDailyRunsOnly();
}

window.resetDailyRunsOnly = resetDailyRunsOnly;
window.executeDailyResetPipeline = executeDailyResetPipeline;
