// Tên file: sat-thu-dieu-khien-hien-thi.js
// Chức năng: Điều khiển trạng thái đóng/mở, thu gọn vào mép phải và đồng bộ với hệ thống quản lý popup tổng.
// Con của file: index.html (Nạp sau cùng trong nhóm Sát Thủ)

window.isSatThuStatsCollapsed = false;

function showSatThuStatsPopup() {
    let widget = document.getElementById('sat-thu-stats-floating-widget');
    if (!widget && typeof injectSatThuStatsPopupComponent === 'function') {
        injectSatThuStatsPopupComponent();
        widget = document.getElementById('sat-thu-stats-floating-widget');
    }
    if (widget) {
        if (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') {
            widget.style.top = SAT_THU_POPUP_TOP_POSITION;
        }
        let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
        let mainCard = document.getElementById('sat-thu-stats-main-card');
        if (window.isSatThuStatsCollapsed) {
            if (toggleBtn) toggleBtn.classList.remove('hidden');
            if (mainCard) mainCard.classList.add('hidden');
        } else {
            if (toggleBtn) toggleBtn.classList.add('hidden');
            if (mainCard) mainCard.classList.remove('hidden');
        }
        if (typeof updateSatThuPopupPositionAndWidth === 'function') updateSatThuPopupPositionAndWidth();
        if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
    }
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function toggleSatThuStatsCollapse() {
    window.isSatThuStatsCollapsed = !window.isSatThuStatsCollapsed;
    let mainCard = document.getElementById('sat-thu-stats-main-card');
    let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
    if (mainCard && toggleBtn) {
        if (window.isSatThuStatsCollapsed) {
            mainCard.classList.add('hidden');
            toggleBtn.classList.remove('hidden');
        } else {
            mainCard.classList.remove('hidden');
            toggleBtn.classList.add('hidden');
            if (typeof updateSatThuPopupPositionAndWidth === 'function') updateSatThuPopupPositionAndWidth();
            if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
        }
    }
}

function hideSatThuStatsPopup() {
    let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
    if (toggleBtn) toggleBtn.classList.add('hidden');
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function initSatThuPopupModule() {
    if (typeof injectSatThuStatsPopupComponent === 'function') {
        injectSatThuStatsPopupComponent();
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSatThuPopupModule);
} else {
    initSatThuPopupModule();
}

window.showSatThuStatsPopup = showSatThuStatsPopup;
window.hideSatThuStatsPopup = hideSatThuStatsPopup;
window.toggleSatThuStatsCollapse = toggleSatThuStatsCollapse;
