// Tên file: quan-ly-an-hien-popup.js
// Chức năng: Bộ điều phối tổng (Top Layer) nhận diện Tab đang mở và áp dụng ma trận Ẩn/Hiện Popup từ các module con.
// Con của file: index.html (Nạp sau danh-sach-popup-he-thong.js, bo-nho-ma-tran-popup.js, cum-nut-an-hien-popup.js)

/* ==========================================================================
   KHỐI 1: NHẬN DIỆN TAB ĐANG MỞ & ÉP TRẠNG THÁI HIỂN THỊ DOM
   ========================================================================== */
function detectCurrentActiveTabKey() {
    let tabsList = window.SYSTEM_MAIN_TABS_LIST || [];
    for (let i = 0; i < tabsList.length; i++) {
        let tab = tabsList[i];
        let btn = document.getElementById(tab.btnId);
        if (btn && btn.classList.contains(tab.activeClass)) {
            return tab.key;
        }
    }
    return 'thaihu';
}

function setElementForceVisible(el, shouldShow) {
    if (!el) return;
    if (shouldShow) {
        el.classList.remove('hidden');
        if (el.style.display === 'none') {
            el.style.removeProperty('display');
        }
    } else {
        el.style.setProperty('display', 'none', 'important');
    }
}

/* ==========================================================================
   KHỐI 2: ENGINE ĐIỀU PHỐI LAYER CAO NHẤT (GỌI VỀ TỪ CÁC MODULE CON)
   ========================================================================== */
function applyMasterFloatingPopupsEngine(forcedTabKey) {
    if (typeof mountOrSyncPopupSplitControlButton === 'function') {
        mountOrSyncPopupSplitControlButton();
    }

    let isAllHidden = (typeof isMasterPopupsHiddenState === 'function') ? isMasterPopupsHiddenState() : false;
    let currentTab = forcedTabKey || detectCurrentActiveTabKey();
    let matrix = (typeof getPopupTabMatrixConfig === 'function') ? getPopupTabMatrixConfig() : {};
    let allowedIdsForCurrentTab = Array.isArray(matrix[currentTab]) ? matrix[currentTab] : [];
    let popupsRegistry = window.SYSTEM_FLOATING_POPUPS_REGISTRY || [];

    // Đảm bảo khung cha ở góc dưới phải luôn mở nếu có ít nhất 1 trong 4 nút con được bật
    let rightBarContainer = document.getElementById('floating-bubble-profit-container');
    if (rightBarContainer) {
        const rightButtonIds = [
            'floating-bubble-changelog-button',
            'floating-bubble-failed-button',
            'floating-bubble-merchant-button',
            'floating-bubble-profit-button'
        ];
        let hasAnyRightButtonAllowed = !isAllHidden && rightButtonIds.some(btnId => allowedIdsForCurrentTab.includes(btnId));
        setElementForceVisible(rightBarContainer, hasAnyRightButtonAllowed);
    }

    // Đảm bảo widget Thống kê Sát Thủ đã được tạo DOM nếu tab hiện tại cho phép hiện
    if (!isAllHidden && allowedIdsForCurrentTab.includes('sat-thu-stats-floating-widget')) {
        let satThuEl = document.getElementById('sat-thu-stats-floating-widget');
        if (!satThuEl && typeof injectSatThuStatsPopupComponent === 'function') {
            injectSatThuStatsPopupComponent();
        }
    }

    popupsRegistry.forEach(item => {
        let el = document.getElementById(item.id);
        if (!el) return;

        if (isAllHidden) {
            setElementForceVisible(el, false);
        } else {
            let isAllowedInThisTab = allowedIdsForCurrentTab.includes(item.id);
            setElementForceVisible(el, isAllowedInThisTab);

            if (isAllowedInThisTab && item.id === 'sat-thu-stats-floating-widget') {
                // Đảm bảo 2 thẻ con bên trong không bị kẹt class hidden khi mở/đóng popup khác
                let mainCard = document.getElementById('sat-thu-stats-main-card');
                let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
                let isCollapsed = (typeof window.isSatThuStatsCollapsed !== 'undefined') ? window.isSatThuStatsCollapsed : false;

                if (mainCard && toggleBtn) {
                    if (isCollapsed) {
                        mainCard.classList.add('hidden');
                        toggleBtn.classList.remove('hidden');
                    } else {
                        mainCard.classList.remove('hidden');
                        toggleBtn.classList.add('hidden');
                    }
                }

                if (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') {
                    el.style.top = SAT_THU_POPUP_TOP_POSITION;
                }
            }
        }
    });
}

function toggleMasterFloatingPopups() {
    let currentHidden = (typeof isMasterPopupsHiddenState === 'function') ? isMasterPopupsHiddenState() : false;
    if (typeof setMasterPopupsHiddenState === 'function') {
        setMasterPopupsHiddenState(!currentHidden);
    }
    applyMasterFloatingPopupsEngine();
}

/* ==========================================================================
   KHỐI 3: LỚP BẢO VỆ CHỐNG FILE CŨ GHI ĐÈ & TỰ ĐỘNG ĐỒNG BỘ KHI ĐỔI TAB
   ========================================================================== */
function installTopLayerPopupGuards() {
    window.applyAllFloatingPopupsVisibility = function () {
        applyMasterFloatingPopupsEngine();
    };
    window.toggleAllFloatingPopups = function () {
        toggleMasterFloatingPopups();
    };
    window.applyMerchantPopupVisibility = function () {
        applyMasterFloatingPopupsEngine();
    };
    window.syncMerchantTimerWidgetVisibility = function () {
        applyMasterFloatingPopupsEngine();
    };

    if (typeof window.setActiveMainTabUI === 'function' && !window.setActiveMainTabUI.__masterPopupWrapped) {
        let origSetActiveTab = window.setActiveMainTabUI;
        window.setActiveMainTabUI = function (activeKey) {
            origSetActiveTab.apply(this, arguments);
            applyMasterFloatingPopupsEngine(activeKey);
        };
        window.setActiveMainTabUI.__masterPopupWrapped = true;
    }

    let debounceTimer = null;
    const topLayerObserver = new MutationObserver(() => {
        if (debounceTimer) return;
        debounceTimer = setTimeout(() => {
            debounceTimer = null;
            applyMasterFloatingPopupsEngine();
        }, 120);
    });

    if (document.body) {
        topLayerObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
}

window.addEventListener('DOMContentLoaded', () => {
    installTopLayerPopupGuards();
    applyMasterFloatingPopupsEngine();
});

window.addEventListener('load', () => {
    installTopLayerPopupGuards();
    setTimeout(() => {
        applyMasterFloatingPopupsEngine();
    }, 60);
});

window.detectCurrentActiveTabKey = detectCurrentActiveTabKey;
window.applyMasterFloatingPopupsEngine = applyMasterFloatingPopupsEngine;
window.toggleMasterFloatingPopups = toggleMasterFloatingPopups;
