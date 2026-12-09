// Tên file: cai-dat-an-hien-popup.js
// Chức năng: Giao diện Modal Cài Đặt Ẩn/Hiện Popup độc lập - Cho phép tích chọn chi tiết từng Popup/Bong bóng được phép hiển thị ở mỗi Tab (Thái Hư, Thương Nhân, Sát Thủ, So Sánh, Đoài, Lịch Sử).
// Con của file: index.html (Kích hoạt bởi nút Bánh răng ⚙️ liền kề nút Ẩn/Hiện Popup).

let currentEditingPopupConfigTab = 'thaihu';
let draftPopupTabMatrix = null;

/* ==========================================================================
   KHỐI 1: MỞ / ĐÓNG MODAL CÀI ĐẶT ẨN HIỆN POPUP
   ========================================================================== */
function openPopupVisibilitySettingsModal() {
    let activeTab = (typeof detectCurrentActiveTabKey === 'function') ? detectCurrentActiveTabKey() : 'thaihu';
    currentEditingPopupConfigTab = activeTab;

    // Tạo bản nháp từ cấu hình đã lưu
    let currentSaved = (typeof getPopupTabMatrixConfig === 'function') ? getPopupTabMatrixConfig() : {};
    draftPopupTabMatrix = JSON.parse(JSON.stringify(currentSaved));

    let modal = document.getElementById('popup-visibility-settings-modal');
    if (!modal) {
        injectPopupVisibilitySettingsModal();
        modal = document.getElementById('popup-visibility-settings-modal');
    }

    if (modal) {
        renderPopupSettingsModalContent();
        modal.classList.remove('hidden');
    }
}

function closePopupVisibilitySettingsModal() {
    let modal = document.getElementById('popup-visibility-settings-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
    draftPopupTabMatrix = null;
}

/* ==========================================================================
   KHỐI 2: TẠO KHUNG MODAL HTML ĐỘC LẬP (Z-INDEX CAO NHẤT)
   ========================================================================== */
function injectPopupVisibilitySettingsModal() {
    if (document.getElementById('popup-visibility-settings-modal')) return;

    let wrapper = document.createElement('div');
    wrapper.innerHTML = `
        <div id="popup-visibility-settings-modal" onclick="if(event.target === this) closePopupVisibilitySettingsModal()" class="fixed inset-0 bg-black/80 backdrop-blur-sm z-[10000] flex items-center justify-center p-4 hidden font-sans select-none">
            <div onclick="event.stopPropagation()" class="bg-gray-900 border-2 border-amber-500/80 rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col overflow-hidden text-xs">
                
                <!-- TIÊU ĐỀ MODAL -->
                <div class="flex items-center justify-between px-4 py-3 bg-gray-955 border-b border-gray-800">
                    <div class="flex items-center gap-2">
                        <div class="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-400">
                            <i class="fa-solid fa-eye"></i>
                        </div>
                        <div>
                            <h3 class="text-amber-400 font-black text-sm uppercase tracking-wide">CÀI ĐẶT HIỂN THỊ POPUP THEO TỪNG TAB</h3>
                            <p class="text-[11px] text-gray-400">Chọn danh sách Popup / Bong bóng được phép bật khi nhấn <b class="text-amber-300">Hiện Popup</b> tại mỗi Tab</p>
                        </div>
                    </div>
                    <button type="button" onclick="closePopupVisibilitySettingsModal()" class="text-rose-500 hover:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 w-7 h-7 rounded-full flex items-center justify-center font-black text-lg transition cursor-pointer">&times;</button>
                </div>

                <!-- THANH CHỌN TAB CẦN CẤU HÌNH -->
                <div class="px-4 pt-3 bg-gray-900 border-b border-gray-800">
                    <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5" id="popup-settings-tab-selector-bar"></div>
                </div>

                <!-- THANH CÔNG CỤ CHỌN NHANH -->
                <div class="flex items-center justify-between px-4 py-2 bg-gray-800/50 border-b border-gray-800">
                    <span id="popup-settings-current-tab-label" class="text-gray-300 font-bold text-xs"></span>
                    <div class="flex items-center gap-1.5">
                        <button type="button" onclick="toggleAllPopupsForEditingTab(true)" class="bg-emerald-700/80 hover:bg-emerald-600 text-white px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer">
                            <i class="fa-solid fa-check-double mr-1"></i>Chọn Tất Cả
                        </button>
                        <button type="button" onclick="toggleAllPopupsForEditingTab(false)" class="bg-rose-800/80 hover:bg-rose-700 text-white px-2.5 py-1 rounded text-[11px] font-bold transition cursor-pointer">
                            <i class="fa-solid fa-ban mr-1"></i>Ẩn Tất Cả
                        </button>
                    </div>
                </div>

                <!-- DANH SÁCH CHECKBOX CÁC POPUP -->
                <div id="popup-settings-checklist-body" class="p-4 max-h-[380px] overflow-y-auto custom-scrollbar flex flex-col gap-3 bg-gray-900"></div>

                <!-- CHÂN MODAL: KHÔI PHỤC / HỦY / LƯU -->
                <div class="flex items-center justify-between px-4 py-3 bg-gray-955 border-t border-gray-800">
                    <button type="button" onclick="resetPopupMatrixToDefault()" class="bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600 px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer">
                        <i class="fa-solid fa-rotate-left mr-1 text-amber-400"></i>Mặc Định
                    </button>
                    <div class="flex items-center gap-2">
                        <button type="button" onclick="closePopupVisibilitySettingsModal()" class="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer">
                            Đóng
                        </button>
                        <button type="button" onclick="saveAndApplyPopupMatrixSettings()" class="bg-amber-600 hover:bg-amber-500 text-white px-5 py-1.5 rounded-lg font-black text-xs shadow-lg transition cursor-pointer flex items-center gap-1.5">
                            <i class="fa-solid fa-floppy-disk"></i> Lưu Cấu Hình
                        </button>
                    </div>
                </div>

            </div>
        </div>
    `;
    document.body.appendChild(wrapper.firstElementChild);
}

/* ==========================================================================
   KHỐI 3: RENDER NỘI DUNG TAB & DANH SÁCH POPUP TÍCH CHỌN
   ========================================================================== */
function selectEditingPopupConfigTab(tabKey) {
    currentEditingPopupConfigTab = tabKey;
    renderPopupSettingsModalContent();
}

function renderPopupSettingsModalContent() {
    let tabsList = window.SYSTEM_MAIN_TABS_LIST || [];
    let popupsList = window.SYSTEM_FLOATING_POPUPS_REGISTRY || [];

    // 1. Render hàng nút 6 Tab
    let tabBar = document.getElementById('popup-settings-tab-selector-bar');
    if (tabBar) {
        tabBar.innerHTML = tabsList.map(t => {
            let isSelected = (t.key === currentEditingPopupConfigTab);
            let allowedCount = Array.isArray(draftPopupTabMatrix[t.key]) ? draftPopupTabMatrix[t.key].length : 0;
            let btnClass = isSelected
                ? "bg-amber-600 text-white border-amber-400 shadow font-black"
                : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700 font-bold";

            return `
                <button type="button" onclick="selectEditingPopupConfigTab('${t.key}')" class="${btnClass} px-3 py-1.5 rounded-lg border text-xs transition cursor-pointer flex items-center gap-1.5 shrink-0">
                    <span>${t.label}</span>
                    <span class="px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-black/30 text-amber-200' : 'bg-gray-700 text-gray-400'}">${allowedCount}/${popupsList.length}</span>
                </button>
            `;
        }).join('');
    }

    // 2. Cập nhật nhãn Tab đang sửa
    let activeTabObj = tabsList.find(t => t.key === currentEditingPopupConfigTab);
    let tabLabelEl = document.getElementById('popup-settings-current-tab-label');
    if (tabLabelEl && activeTabObj) {
        tabLabelEl.innerHTML = `Cấu hình cho Tab: <span class="text-amber-400 uppercase font-black">${activeTabObj.label}</span>`;
    }

    // 3. Render danh sách Popup chia theo nhóm
    let bodyEl = document.getElementById('popup-settings-checklist-body');
    if (!bodyEl) return;

    let allowedIds = Array.isArray(draftPopupTabMatrix[currentEditingPopupConfigTab])
        ? draftPopupTabMatrix[currentEditingPopupConfigTab]
        : [];

    let groups = {};
    popupsList.forEach(item => {
        if (!groups[item.group]) groups[item.group] = [];
        groups[item.group].push(item);
    });

    bodyEl.innerHTML = Object.keys(groups).map(groupName => {
        let itemsHTML = groups[groupName].map(item => {
            let isChecked = allowedIds.includes(item.id);
            let rowBorder = isChecked ? 'border-emerald-500/60 bg-emerald-950/20' : 'border-gray-800 bg-gray-850/60 hover:bg-gray-800/70';

            return `
                <label class="flex items-center justify-between p-2.5 rounded-xl border ${rowBorder} cursor-pointer transition">
                    <div class="flex items-center gap-2.5">
                        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSinglePopupInDraft('${item.id}', this.checked)" class="w-4 h-4 accent-amber-500 rounded cursor-pointer">
                        <div>
                            <div class="font-bold text-gray-100 text-xs">${item.name}</div>
                            <div class="text-[10px] text-gray-500 font-mono">#${item.id}</div>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-black ${isChecked ? 'bg-emerald-600/30 text-emerald-300 border border-emerald-500/40' : 'bg-gray-800 text-gray-500 border border-gray-700'}">
                        ${isChecked ? 'CHO PHÉP HIỆN' : 'LUÔN ẨN'}
                    </span>
                </label>
            `;
        }).join('');

        return `
            <div class="flex flex-col gap-1.5">
                <div class="text-[11px] font-black uppercase tracking-wider text-cyan-400 px-1">${groupName}</div>
                <div class="flex flex-col gap-1.5">${itemsHTML}</div>
            </div>
        `;
    }).join('');
}

/* ==========================================================================
   KHỐI 4: XỬ LÝ TÍCH CHỌN & LƯU CẤU HÌNH
   ========================================================================== */
function toggleSinglePopupInDraft(popupId, isChecked) {
    if (!draftPopupTabMatrix[currentEditingPopupConfigTab]) {
        draftPopupTabMatrix[currentEditingPopupConfigTab] = [];
    }
    let list = draftPopupTabMatrix[currentEditingPopupConfigTab];
    let idx = list.indexOf(popupId);

    if (isChecked && idx === -1) {
        list.push(popupId);
    } else if (!isChecked && idx !== -1) {
        list.splice(idx, 1);
    }
    renderPopupSettingsModalContent();
}

function toggleAllPopupsForEditingTab(selectAll) {
    let popupsList = window.SYSTEM_FLOATING_POPUPS_REGISTRY || [];
    if (selectAll) {
        draftPopupTabMatrix[currentEditingPopupConfigTab] = popupsList.map(p => p.id);
    } else {
        draftPopupTabMatrix[currentEditingPopupConfigTab] = [];
    }
    renderPopupSettingsModalContent();
}

function resetPopupMatrixToDefault() {
    if (typeof getDefaultPopupTabMatrixConfig === 'function') {
        draftPopupTabMatrix = getDefaultPopupTabMatrixConfig();
        renderPopupSettingsModalContent();
    }
}

function saveAndApplyPopupMatrixSettings() {
    if (typeof savePopupTabMatrixConfig === 'function' && draftPopupTabMatrix) {
        savePopupTabMatrixConfig(draftPopupTabMatrix);
    }
    closePopupVisibilitySettingsModal();

    // Áp dụng ngay lập tức ra màn hình hiện tại
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }

    if (typeof showSystemToastNotification === 'function') {
        showSystemToastNotification("Đã lưu cấu hình hiển thị Popup theo từng Tab!", "success");
    }
}

// Xuất ra Global
window.openPopupVisibilitySettingsModal = openPopupVisibilitySettingsModal;
window.closePopupVisibilitySettingsModal = closePopupVisibilitySettingsModal;
window.selectEditingPopupConfigTab = selectEditingPopupConfigTab;
window.toggleSinglePopupInDraft = toggleSinglePopupInDraft;
window.toggleAllPopupsForEditingTab = toggleAllPopupsForEditingTab;
window.resetPopupMatrixToDefault = resetPopupMatrixToDefault;
window.saveAndApplyPopupMatrixSettings = saveAndApplyPopupMatrixSettings;
