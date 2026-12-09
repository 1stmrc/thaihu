// Tên file: quan-ly-sat-thu.js
// Chức năng: File mẹ điều phối Tab Sát Thủ (Gọi về các module con: khung giao diện, thanh tab team, bảng danh sách và tính toán tiến độ).
// Con của file: index.html

window.activeSatThuTeamId = null;

function switchToSatThuTab() {
    if (typeof setActiveMainTabUI === 'function') {
        setActiveMainTabUI('satthu');
    }

    let subNavZone = document.getElementById('sub-navbar-container-zone');
    if (subNavZone) subNavZone.classList.add('hidden');

    let viewport = document.getElementById('active-panel-view-viewport');
    if (viewport) {
        Array.from(viewport.children).forEach(child => child.classList.add('hidden'));
    }

    if (typeof initSatThuTableWorkspace === 'function') {
        initSatThuTableWorkspace();
    }

    let satThuPanel = document.getElementById('tab-content-quan-ly-sat-thu');
    if (satThuPanel) {
        satThuPanel.classList.remove('hidden');
        renderSatThuMainUI();
    }

    if (typeof showSatThuStatsPopup === 'function') {
        showSatThuStatsPopup();
    }
}

function renderSatThuMainUI() {
    if (typeof renderSatThuSubTabs === 'function') {
        renderSatThuSubTabs();
    }
    if (typeof renderSatThuTableRows === 'function') {
        renderSatThuTableRows();
    }
    if (typeof updateSatThuStatsDashboardUI === 'function') {
        updateSatThuStatsDashboardUI();
    }
}

window.switchToSatThuTab = switchToSatThuTab;
window.renderSatThuMainUI = renderSatThuMainUI;
