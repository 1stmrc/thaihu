// Tên file: sat-thu-toa-do-khung.js
// Chức năng: Căn chỉnh tọa độ độ cao (style.top) và tự động đo độ rộng bảng Thống Kê Sát Thủ theo cột bảng.
// Con của file: index.html

// THÔNG SỐ ĐỘ CAO (CÁCH MÉP TRÊN MÀN HÌNH) - TÙY CHỈNH TẠI ĐÂY
const SAT_THU_POPUP_TOP_POSITION = "180px";

function updateSatThuPopupPositionAndWidth() {
    let widget = document.getElementById('sat-thu-stats-floating-widget');
    if (widget) {
        widget.style.top = SAT_THU_POPUP_TOP_POSITION;
    }

    let card = document.getElementById('sat-thu-stats-main-card');
    if (!card || window.isSatThuStatsCollapsed) return;

    let copyTh = document.querySelector('th:nth-child(5)') || document.querySelector('th:nth-last-child(2)');
    if (copyTh) {
        let rect = copyTh.getBoundingClientRect();
        let targetWidth = window.innerWidth - rect.left - 12;
        if (targetWidth > 180 && targetWidth < 420) {
            card.style.width = targetWidth + 'px';
        }
    }
}

window.addEventListener('resize', updateSatThuPopupPositionAndWidth);
window.SAT_THU_POPUP_TOP_POSITION = SAT_THU_POPUP_TOP_POSITION;
window.updateSatThuPopupPositionAndWidth = updateSatThuPopupPositionAndWidth;
