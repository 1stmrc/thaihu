// Tên file: danh-sach-popup-he-thong.js
// Chức năng: Lưu trữ danh mục cố định gồm 6 Tab chính và danh sách toàn bộ Popup / Nút bong bóng nổi trên hệ thống.
// Con của file: index.html

// Danh sách 6 Tab chính của hệ thống
const SYSTEM_MAIN_TABS_LIST = [
    { key: 'thaihu', label: 'Thái Hư', btnId: 'btn-main-tab-thaihu', activeClass: 'bg-blue-600' },
    { key: 'merchant', label: 'Thương Nhân', btnId: 'btn-main-tab-merchant', activeClass: 'bg-amber-600' },
    { key: 'satthu', label: 'Sát Thủ', btnId: 'btn-main-tab-satthu', activeClass: 'bg-rose-600' },
    { key: 'optimize', label: 'So Sánh', btnId: 'btn-main-tab-optimize', activeClass: 'bg-emerald-600' },
    { key: 'deo', label: 'Đoài', btnId: 'btn-main-tab-deo', activeClass: 'bg-purple-600' },
    { key: 'logs', label: 'Lịch Sử', btnId: 'btn-main-tab-logs', activeClass: 'bg-cyan-600' }
];

// Danh sách toàn bộ Popup & Từng nút Bong bóng nổi tách riêng trên toàn trang
const SYSTEM_FLOATING_POPUPS_REGISTRY = [
    {
        id: 'floating-bubble-deo-container',
        name: 'Nút Nhập Đoài (Góc dưới trái)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'floating-bubble-changelog-button',
        name: 'Nút Nhật Ký (Góc dưới phải)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'floating-bubble-failed-button',
        name: 'Nút Báo Thất Bại (Góc dưới phải)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'floating-bubble-merchant-button',
        name: 'Nút Thương Nhân (Góc dưới phải)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'floating-bubble-profit-button',
        name: 'Nút Lợi Nhuận (Góc dưới phải)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'merchant-bottom-left-timer-widget-zone',
        name: 'Thanh Bấm Giờ Thương Nhân (Góc dưới trái)',
        group: 'Widget Chức Năng',
        isCardHolder: false
    },
    {
        id: 'sat-thu-stats-floating-widget',
        name: 'Bảng Thống Kê Sát Thủ (Góc phải)',
        group: 'Widget Chức Năng',
        isCardHolder: false
    },
    {
        id: 'thai-hu-floating-timer-bar',
        name: 'Thanh Bấm Giờ Nổi Thái Hư',
        group: 'Widget Chức Năng',
        isCardHolder: false
    },
    {
        id: 'injection-deo-card-holder',
        name: 'Khung Popup Nhập Đoài',
        group: 'Khung Thẻ Popup',
        isCardHolder: true
    },
    {
        id: 'injection-profit-card-holder',
        name: 'Khung Popup Lợi Nhuận',
        group: 'Khung Thẻ Popup',
        isCardHolder: true
    },
    {
        id: 'injection-merchant-card-holder',
        name: 'Khung Popup Thu Nhập Thương Nhân',
        group: 'Khung Thẻ Popup',
        isCardHolder: true
    },
    {
        id: 'injection-failed-card-holder',
        name: 'Khung Popup Báo Thất Bại',
        group: 'Khung Thẻ Popup',
        isCardHolder: true
    },
    {
        id: 'injection-changelog-card-holder',
        name: 'Khung Popup Nhật Ký Cập Nhật',
        group: 'Khung Thẻ Popup',
        isCardHolder: true
    }
];

window.SYSTEM_MAIN_TABS_LIST = SYSTEM_MAIN_TABS_LIST;
window.SYSTEM_FLOATING_POPUPS_REGISTRY = SYSTEM_FLOATING_POPUPS_REGISTRY;
