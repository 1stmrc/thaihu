// Tên file: quan-ly-an-hien-popup.js
// Chức năng: Bộ điều khiển Ẩn/Hiện Popup độc lập hoàn toàn (Top Layer), tích hợp cụm nút liền khối [Ẩn/Hiện Popup | ⚙️] và áp dụng ma trận hiển thị theo từng Tab đã cấu hình.
// Con của file: index.html

const POPUP_MASTER_VISIBILITY_KEY = 'MASTER_HIDE_ALL_POPUPS_V2';
const POPUP_TAB_MATRIX_CONFIG_KEY = 'MASTER_POPUP_TAB_MATRIX_V2';

// Danh sách 6 Tab chính của hệ thống
const SYSTEM_MAIN_TABS_LIST = [
    { key: 'thaihu', label: 'Thái Hư', btnId: 'btn-main-tab-thaihu', activeClass: 'bg-blue-600' },
    { key: 'merchant', label: 'Thương Nhân', btnId: 'btn-main-tab-merchant', activeClass: 'bg-amber-600' },
    { key: 'satthu', label: 'Sát Thủ', btnId: 'btn-main-tab-satthu', activeClass: 'bg-rose-600' },
    { key: 'optimize', label: 'So Sánh', btnId: 'btn-main-tab-optimize', activeClass: 'bg-emerald-600' },
    { key: 'deo', label: 'Đoài', btnId: 'btn-main-tab-deo', activeClass: 'bg-purple-600' },
    { key: 'logs', label: 'Lịch Sử', btnId: 'btn-main-tab-logs', activeClass: 'bg-cyan-600' }
];

// Danh sách toàn bộ Popup & Bong bóng nổi trên toàn trang
const SYSTEM_FLOATING_POPUPS_REGISTRY = [
    {
        id: 'floating-bubble-deo-container',
        name: 'Bong bóng Nhập Đoài (Góc dưới trái)',
        group: 'Nút Bong Bóng',
        isCardHolder: false
    },
    {
        id: 'floating-bubble-profit-container',
        name: 'Cụm 4 nút Nhật Ký / Thất Bại / TN / Lợi Nhuận (Góc dưới phải)',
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

/* ==========================================================================
   KHỐI 1: CẤU HÌNH MẶC ĐỊNH & ĐỌC/GHI MA TRẬN POPUP THEO TAB
   ========================================================================== */
function getDefaultPopupTabMatrixConfig() {
    return {
        thaihu: [
            'floating-bubble-deo-container',
            'floating-bubble-profit-container',
            'thai-hu-floating-timer-bar',
            'injection-deo-card-holder',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ],
        merchant: [
            'floating-bubble-profit-container',
            'merchant-bottom-left-timer-widget-zone',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ],
        satthu: [
            'sat-thu-stats-floating-widget'
        ],
        optimize: [
            'floating-bubble-deo-container',
            'floating-bubble-profit-container',
            'injection-deo-card-holder',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ],
        deo: [
            'floating-bubble-deo-container',
            'floating-bubble-profit-container',
            'injection-deo-card-holder',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ],
        logs: [
            'floating-bubble-deo-container',
            'floating-bubble-profit-container',
            'injection-deo-card-holder',
            'injection-profit-card-holder',
            'injection-merchant-card-holder',
            'injection-failed-card-holder',
            'injection-changelog-card-holder'
        ]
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

/* ==========================================================================
   KHỐI 2: NHẬN DIỆN TAB ĐANG MỞ & TẠO CỤM NÚT LIỀN KHỐI [ẨN/HIỆN | ⚙️]
   ========================================================================== */
function detectCurrentActiveTabKey() {
    for (let i = 0; i < SYSTEM_MAIN_TABS_LIST.length; i++) {
        let tab = SYSTEM_MAIN_TABS_LIST[i];
        let btn = document.getElementById(tab.btnId);
        if (btn && btn.classList.contains(tab.activeClass)) {
            return tab.key;
        }
    }
    return 'thaihu';
}

function isMasterPopupsHiddenState() {
    return localStorage.getItem(POPUP_MASTER_VISIBILITY_KEY) === 'true';
}

function buildPopupSplitControlButtonHTML() {
    let isHidden = isMasterPopupsHiddenState();

    let mainBtnStyle = isHidden
        ? "bg-amber-600 hover:bg-amber-500 text-white border-amber-400/70"
        : "bg-gray-700/90 hover:bg-gray-600 text-amber-300 border-gray-600/70";

    let gearBtnStyle = isHidden
        ? "bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-400/70"
        : "bg-gray-800 hover:bg-gray-600 text-gray-300 hover:text-amber-300 border-gray-600/70";

    return `
        <div id="master-popup-split-control-group" class="inline-flex items-stretch rounded overflow-hidden shadow-sm select-none" onclick="event.stopPropagation()">
            <!-- NỬA TRÁI: NÚT ẨN / HIỆN POPUP -->
            <button type="button" id="btn-master-toggle-popups" onclick="toggleMasterFloatingPopups()" class="${mainBtnStyle} px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer" title="Ẩn toàn bộ popup hoặc hiện các popup được phép ở Tab này">
                <i id="master-toggle-popups-icon" class="fa-solid ${isHidden ? 'fa-eye' : 'fa-eye-slash'}"></i>
                <span id="master-toggle-popups-text">${isHidden ? 'Hiện Popup' : 'Ẩn Popup'}</span>
            </button>
            <!-- NỬA PHẢI DÍNH LIỀN: NÚT BÁNH RĂNG CÀI ĐẶT ẨN HIỆN POPUP -->
            <button type="button" id="btn-master-popup-settings" onclick="openPopupVisibilitySettingsModal()" class="${gearBtnStyle} px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer" title="Cài đặt chọn Popup được phép hiện theo từng Tab">
                <i class="fa-solid fa-gear"></i>
            </button>
        </div>
    `;
}

function mountOrSyncPopupSplitControlButton() {
    // 1. Nếu đã có cụm nút mới trên Header -> cập nhật trạng thái màu & chữ
    let existingGroup = document.getElementById('master-popup-split-control-group');
    if (existingGroup) {
        let isHidden = isMasterPopupsHiddenState();
        let mainBtn = document.getElementById('btn-master-toggle-popups');
        let gearBtn = document.getElementById('btn-master-popup-settings');
        let icon = document.getElementById('master-toggle-popups-icon');
        let text = document.getElementById('master-toggle-popups-text');

        if (mainBtn && gearBtn && icon && text) {
            if (isHidden) {
                mainBtn.className = "bg-amber-600 hover:bg-amber-500 text-white border-amber-400/70 px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer";
                gearBtn.className = "bg-amber-700 hover:bg-amber-600 text-amber-100 border-amber-400/70 px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer";
                icon.className = "fa-solid fa-eye";
                text.textContent = "Hiện Popup";
            } else {
                mainBtn.className = "bg-gray-700/90 hover:bg-gray-600 text-amber-300 border-gray-600/70 px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer";
                gearBtn.className = "bg-gray-800 hover:bg-gray-600 text-gray-300 hover:text-amber-300 border-gray-600/70 px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer";
                icon.className = "fa-solid fa-eye-slash";
                text.textContent = "Ẩn Popup";
            }
        }
        return;
    }

    // 2. Tự động thế chỗ nút #btn-toggle-all-popups cũ nếu chưa dọn HTML Header
    let legacyBtn = document.getElementById('btn-toggle-all-popups');
    if (legacyBtn && legacyBtn.parentElement) {
        let wrapper = document.createElement('div');
        wrapper.innerHTML = buildPopupSplitControlButtonHTML().trim();
        legacyBtn.parentElement.replaceChild(wrapper.firstChild, legacyBtn);
    }
}

/* ==========================================================================
   KHỐI 3: ENGINE ĐIỀU PHỐI LAYER CAO NHẤT (ĐỘC LẬP HOÀN TOÀN)
   ========================================================================== */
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

function applyMasterFloatingPopupsEngine(forcedTabKey) {
    mountOrSyncPopupSplitControlButton();

    let isAllHidden = isMasterPopupsHiddenState();
    let currentTab = forcedTabKey || detectCurrentActiveTabKey();
    let matrix = getPopupTabMatrixConfig();
    let allowedIdsForCurrentTab = Array.isArray(matrix[currentTab]) ? matrix[currentTab] : [];

    // Đảm bảo widget Thống kê Sát Thủ đã được tạo DOM nếu tab Sát Thủ cho phép hiện
    if (!isAllHidden && allowedIdsForCurrentTab.includes('sat-thu-stats-floating-widget')) {
        let satThuEl = document.getElementById('sat-thu-stats-floating-widget');
        if (!satThuEl && typeof injectSatThuStatsPopupComponent === 'function') {
            injectSatThuStatsPopupComponent();
        }
    }

    SYSTEM_FLOATING_POPUPS_REGISTRY.forEach(item => {
        let el = document.getElementById(item.id);
        if (!el) return;

        if (isAllHidden) {
            // Đang bấm "Ẩn Popup": Ẩn sạch 100% bất kể đang mở tab nào
            setElementForceVisible(el, false);
        } else {
            // Đang bấm "Hiện Popup": Chỉ hiện đúng những popup được cho phép ở Tab hiện tại
            let isAllowedInThisTab = allowedIdsForCurrentTab.includes(item.id);
            setElementForceVisible(el, isAllowedInThisTab);

            // Riêng widget Thống kê Sát Thủ cần cập nhật vị trí và số liệu khi được phép hiện
            if (isAllowedInThisTab && item.id === 'sat-thu-stats-floating-widget') {
                if (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') {
                    el.style.top = SAT_THU_POPUP_TOP_POSITION;
                }
                if (typeof updateSatThuStatsDashboardUI === 'function') {
                    updateSatThuStatsDashboardUI();
                }
            }
        }
    });
}

function toggleMasterFloatingPopups() {
    let nextHideState = !isMasterPopupsHiddenState();
    localStorage.setItem(POPUP_MASTER_VISIBILITY_KEY, nextHideState ? 'true' : 'false');
    applyMasterFloatingPopupsEngine();
}

/* ==========================================================================
   KHỐI 4: LỚP BẢO VỆ CHỐNG FILE CŨ GHI ĐÈ & TỰ ĐỘNG ĐỒNG BỘ KHI ĐỔI TAB
   ========================================================================== */
function installTopLayerPopupGuards() {
    // 1. Khóa cứng các hàm cũ nếu vẫn còn tồn tại trong hệ thống để tránh xung đột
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

    // 2. Bắt sự kiện chuyển tab từ thanh-dieu-huong-tab.js
    if (typeof window.setActiveMainTabUI === 'function' && !window.setActiveMainTabUI.__masterPopupWrapped) {
        let origSetActiveTab = window.setActiveMainTabUI;
        window.setActiveMainTabUI = function (activeKey) {
            origSetActiveTab.apply(this, arguments);
            applyMasterFloatingPopupsEngine(activeKey);
        };
        window.setActiveMainTabUI.__masterPopupWrapped = true;
    }

    // 3. Theo dõi DOM nhẹ để tự động áp dụng khi Header hoặc Popup động vừa được render
    let debounceTimer = null;
    const topLayerObserver = new MutationObserver(() => {
        if (debounceTimer) return;
        debounceTimer = setTimeout(() => {
            debounceTimer = null;
            applyMasterFloatingPopupsEngine();
        }, 40);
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

// Xuất ra Global
window.SYSTEM_MAIN_TABS_LIST = SYSTEM_MAIN_TABS_LIST;
window.SYSTEM_FLOATING_POPUPS_REGISTRY = SYSTEM_FLOATING_POPUPS_REGISTRY;
window.getDefaultPopupTabMatrixConfig = getDefaultPopupTabMatrixConfig;
window.getPopupTabMatrixConfig = getPopupTabMatrixConfig;
window.savePopupTabMatrixConfig = savePopupTabMatrixConfig;
window.detectCurrentActiveTabKey = detectCurrentActiveTabKey;
window.buildPopupSplitControlButtonHTML = buildPopupSplitControlButtonHTML;
window.applyMasterFloatingPopupsEngine = applyMasterFloatingPopupsEngine;
window.toggleMasterFloatingPopups = toggleMasterFloatingPopups;
