// Tên file: bo-nho-ma-tran-popup.js
// Chức năng: Đọc/ghi localStorage cho trạng thái Ẩn/Hiện tổng và ma trận cấu hình Popup được phép hiển thị theo từng Tab.
// Con của file: index.html

const POPUP_MASTER_VISIBILITY_KEY = 'MASTER_HIDE_ALL_POPUPS_V2';
const POPUP_TAB_MATRIX_CONFIG_KEY = 'MASTER_POPUP_TAB_MATRIX_V3';

function getDefaultPopupTabMatrixConfig() {
    const standardBubbles = [
        'floating-bubble-deo-container',
        'floating-bubble-changelog-button',
        'floating-bubble-failed-button',
        'floating-bubble-merchant-button',
        'floating-bubble-profit-button',
        'injection-deo-card-holder',
        'injection-profit-card-holder',
        'injection-merchant-card-holder',
        'injection-failed-card-holder',
        'injection-changelog-card-holder'
    ];

    return {
        thaihu: [
            ...standardBubbles,
            'thai-hu-floating-timer-bar'
        ],
        merchant: [
            'floating-bubble-changelog-button',
            'floating-bubble-failed-button',
            'floating-bubble-merchant-button',
            'floating-bubble-profit-button',
            'merchant-bottom-left-timer-widget-zone',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ],
        satthu: [
            'sat-thu-stats-floating-widget'
        ],
        optimize: [...standardBubbles],
        deo: [...standardBubbles],
        logs: [...standardBubbles]
    };
}

function getPopupTabMatrixConfig() {
    try {
        let raw = localStorage.getItem(POPUP_TAB_MATRIX_CONFIG_KEY);
        if (raw) {
            let parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return parsed;
            }
        }
    } catch (e) {
        console.error("Lỗi đọc cấu hình ma trận popup:", e);
    }
    return getDefaultPopupTabMatrixConfig();
}

function savePopupTabMatrixConfig(matrixObj) {
    try {
        localStorage.setItem(POPUP_TAB_MATRIX_CONFIG_KEY, JSON.stringify(matrixObj));
    } catch (e) {
        console.error("Lỗi lưu cấu hình ma trận popup:", e);
    }
}

function isMasterPopupsHiddenState() {
    return localStorage.getItem(POPUP_MASTER_VISIBILITY_KEY) === 'true';
}

function setMasterPopupsHiddenState(isHidden) {
    localStorage.setItem(POPUP_MASTER_VISIBILITY_KEY, isHidden ? 'true' : 'false');
}

window.getDefaultPopupTabMatrixConfig = getDefaultPopupTabMatrixConfig;
window.getPopupTabMatrixConfig = getPopupTabMatrixConfig;
window.savePopupTabMatrixConfig = savePopupTabMatrixConfig;
window.isMasterPopupsHiddenState = isMasterPopupsHiddenState;
window.setMasterPopupsHiddenState = setMasterPopupsHiddenState;
