// Tên file: thuong-nhan-bang-chinh.js
// Chức năng: File tổng điều phối Bảng Chính Thương Nhân - Gọi 3 module con:
//   1. thuong-nhan-khung-giao-dien.js (Dựng khung Viewport & bảng cố định)
//   2. thuong-nhan-thanh-nhom-con.js (Vẽ thanh chuyển nhóm con A, B, C...)
//   3. thuong-nhan-dong-tai-khoan.js (Vẽ từng dòng tài khoản 8 slot)

function renderMerchantMainUI() {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    // Chặn tự động đá về Team A khi đang đứng ở Tab Tổng Hợp
    if (window.isMerchantSummaryTabActive) {
        if (typeof injectMerchantSummaryTabButton === 'function') injectMerchantSummaryTabButton();
        if (typeof renderMerchantSummaryTable === 'function') renderMerchantSummaryTable();
        if (typeof setupGoldRateLiveSync === 'function') setupGoldRateLiveSync();
        if (typeof renderMerchantCardModal === 'function') renderMerchantCardModal();
        return;
    }

    let dataTeams = systemDatabase.teams.filter(t => t.type === 'data');
    if (dataTeams.length === 0) return;

    if (!activeMerchantTeamId || !dataTeams.find(t => t.id === activeMerchantTeamId)) {
        activeMerchantTeamId = dataTeams[0].id;
    }

    if (typeof renderMerchantSubTabs === 'function') {
        renderMerchantSubTabs(dataTeams);
    }

    renderMerchantTableBody();
    if (typeof injectMerchantSummaryTabButton === 'function') injectMerchantSummaryTabButton();
    if (typeof setupGoldRateLiveSync === 'function') setupGoldRateLiveSync();
    if (typeof renderMerchantCardModal === 'function') renderMerchantCardModal();
}

function renderMerchantTableBody() {
    // Chặn tự động vẽ đè Team A lên bảng Tổng Hợp
    if (window.isMerchantSummaryTabActive) {
        if (typeof renderMerchantSummaryTable === 'function') renderMerchantSummaryTable();
        return;
    }

    let tbody = document.getElementById('merchant-members-table-body');
    if (!tbody) return;

    let team = systemDatabase.teams.find(t => t.id === activeMerchantTeamId);
    if (!team) {
        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-6 text-gray-500 italic">Chưa chọn nhóm tài khoản.</td></tr>`;
        return;
    }

    let allDataTeams = systemDatabase.teams.filter(t => t.type === 'data');
    let currentHour = new Date().getHours();
    let html = "";

    for (let i = 0; i < 8; i++) {
        let memberId = team.memberIds[i];
        let m = memberId ? systemDatabase.members[memberId] : null;
        if (typeof buildMerchantMemberRowHtml === 'function') {
            html += buildMerchantMemberRowHtml(m, i, team, allDataTeams, currentHour);
        }
    }

    tbody.innerHTML = html;
}

window.renderMerchantMainUI = renderMerchantMainUI;
window.renderMerchantTableBody = renderMerchantTableBody;
