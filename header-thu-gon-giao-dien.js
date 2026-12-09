// Tên file: header-thu-gon-giao-dien.js
// Chức năng: Quản lý đóng/mở (Collapse/Expand) thanh Header và lưu trạng thái vào localStorage.

function isHeaderCollapsedState() {
    return localStorage.getItem('HEADER_COLLAPSED_STATE') === 'true';
}

function toggleHeaderCollapseState() {
    let contentWrapper = document.getElementById('header-main-collapsible-wrapper');
    let toggleBtnText = document.getElementById('header-toggle-button-text');
    let toggleIcon = document.getElementById('header-toggle-icon');
    let preview = document.getElementById('header-mini-status-preview');

    if (!contentWrapper || !toggleBtnText || !toggleIcon) return;

    let isHidden = contentWrapper.classList.toggle('hidden');
    if (!isHidden) {
        contentWrapper.classList.add('flex');
    } else {
        contentWrapper.classList.remove('flex');
    }

    if (isHidden) {
        toggleBtnText.textContent = "Mở Rộng";
        toggleIcon.className = "fa-solid fa-chevron-down text-cyan-400";
        if (preview) preview.classList.remove('hidden');
        localStorage.setItem('HEADER_COLLAPSED_STATE', 'true');
    } else {
        toggleBtnText.textContent = "Thu Gọn";
        toggleIcon.className = "fa-solid fa-chevron-up text-cyan-400";
        if (preview) preview.classList.add('hidden');
        localStorage.setItem('HEADER_COLLAPSED_STATE', 'false');
    }
}

window.isHeaderCollapsedState = isHeaderCollapsedState;
window.toggleHeaderCollapseState = toggleHeaderCollapseState;
