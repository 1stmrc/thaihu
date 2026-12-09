// Tên file: thuong-nhan-tong-hop.js
// Chức năng: File tổng điều phối cụm Tab Tổng Hợp Thương Nhân - Gọi 4 module con:
//   1. thuong-nhan-check-gio-thu-cong.js (Bấm nút giờ để check giờ hiện tại thủ công)
//   2. thuong-nhan-thanh-tab-team.js (Trải đều co dãn các tab Team + nút Tổng Hợp ở cuối)
//   3. thuong-nhan-sap-xep-tong-hop.js (Sắp xếp 2 chiều riêng cho Tab Tổng Hợp)
//   4. thuong-nhan-bang-tong-hop.js (Lọc tài khoản chưa xong & vẽ bảng Tổng Hợp)

window.isMerchantSummaryTabActive = window.isMerchantSummaryTabActive || false;

function openMerchantSummaryTab() {
    window.isMerchantSummaryTabActive = true;
    if (typeof injectMerchantSummaryTabButton === 'function') injectMerchantSummaryTabButton();
    if (typeof renderMerchantSummaryTable === 'function') renderMerchantSummaryTable();
}

if (typeof window.selectMerchantTeam === 'function' && !window.selectMerchantTeam.__summaryHooked) {
    let origSelectTeam = window.selectMerchantTeam;
    window.selectMerchantTeam = function (teamId) {
        window.isMerchantSummaryTabActive = false;
        let theadRow = document.querySelector('#tab-content-quan-ly-thuong-nhan table thead tr');
        if (theadRow && theadRow.__originalHtml) {
            theadRow.innerHTML = theadRow.__originalHtml;
        }
        origSelectTeam(teamId);
        if (typeof injectMerchantSummaryTabButton === 'function') injectMerchantSummaryTabButton();
        if (typeof enhanceStandardTeamCheckTimeButtons === 'function') enhanceStandardTeamCheckTimeButtons();
    };
    window.selectMerchantTeam.__summaryHooked = true;
}

setInterval(() => {
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (merchantPanel && !merchantPanel.classList.contains('hidden')) {
        if (typeof injectMerchantSummaryTabButton === 'function') injectMerchantSummaryTabButton();
        if (window.isMerchantSummaryTabActive) {
            let theadRow = merchantPanel.querySelector('table thead tr');
            if (theadRow && !theadRow.innerHTML.includes('TEAM')) {
                if (typeof renderMerchantSummaryTable === 'function') renderMerchantSummaryTable();
            }
        } else {
            if (typeof enhanceStandardTeamCheckTimeButtons === 'function') enhanceStandardTeamCheckTimeButtons();
        }
    }
}, 300);

window.openMerchantSummaryTab = openMerchantSummaryTab;
