// Tên file: bang-doi-hinh-xep.js
// Chức năng: Cầu nối tổng điều phối Bảng Đội Hình Xếp - Gom 5 module con và gọi kết nối về file mẹ giao-dien-thai-hu.js
// Con của file: giao-dien-thai-hu.js

(function initLineupDispatcherBridge() {
    // 1. Khởi tạo bộ nhớ timer toàn cục nếu chưa có
    if (typeof window.activeTeamRunningTimers === 'undefined') {
        window.activeTeamRunningTimers = {};
    }

    // 2. Xác nhận các hàm từ 5 file con đã sẵn sàng trên window để file mẹ (giao-dien-thai-hu.js) gọi về
    if (typeof copyLineupMemberName === 'function') window.copyLineupMemberName = copyLineupMemberName;
    if (typeof buildTimerWidgetHTMLInline === 'function') window.buildTimerWidgetHTMLInline = buildTimerWidgetHTMLInline;
    if (typeof handleLineupMemberPayModeChange === 'function') window.handleLineupMemberPayModeChange = handleLineupMemberPayModeChange;
    if (typeof adjustRunsCounter === 'function') window.adjustRunsCounter = adjustRunsCounter;
    if (typeof toggleCustomCascadeDropdown === 'function') window.toggleCustomCascadeDropdown = toggleCustomCascadeDropdown;
    if (typeof selectMemberFromCascade === 'function') window.selectMemberFromCascade = selectMemberFromCascade;
    if (typeof incrementAllLineupTeamRuns === 'function') window.incrementAllLineupTeamRuns = incrementAllLineupTeamRuns;
    if (typeof handleLineupSelectChange === 'function') window.handleLineupSelectChange = handleLineupSelectChange;
    if (typeof renderLineupViewTableLayout === 'function') window.renderLineupViewTableLayout = renderLineupViewTableLayout;

    // 3. Đăng ký trạng thái kết nối lên file mẹ giao-dien-thai-hu.js
    window.lineupModulesStatus = {
        parentFile: 'giao-dien-thai-hu.js',
        modulesLoaded: [
            'doi-hinh-sao-chep-ten.js',
            'doi-hinh-thanh-bam-gio.js',
            'doi-hinh-thanh-toan-ve.js',
            'doi-hinh-xu-ly-luot-va-menu.js',
            'doi-hinh-giao-dien-bang.js'
        ],
        isReady: (typeof window.renderLineupViewTableLayout === 'function')
    };

    // 4. Đồng bộ gọi ngược lại file mẹ giao-dien-thai-hu.js nếu đang đứng ở tab Đội Hình Xếp
    if (typeof systemDatabase !== 'undefined' && typeof activeTeamId !== 'undefined' && activeTeamId) {
        let currentTeam = systemDatabase.teams ? systemDatabase.teams.find(function(t) { return t.id === activeTeamId; }) : null;
        if (currentTeam && currentTeam.type === 'lineup' && typeof renderActiveWorkspacePanel === 'function') {
            renderActiveWorkspacePanel();
        }
    }
})();
