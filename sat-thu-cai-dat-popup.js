// Tên file: sat-thu-cai-dat-popup.js
// Chức năng: Quản lý toàn bộ cài đặt riêng cho Popup Hiệu Suất Sát Thủ (6 tính năng).
// Con của file: index.html (Nạp sau nhóm 7B)

(function () {
    const STORAGE_KEY = 'sat_thu_popup_settings_v1';

    const DEFAULT_SETTINGS = {
        width: 245,                 // 2. Cài đặt kích thước (px)
        top: (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') ? SAT_THU_POPUP_TOP_POSITION : '180px', // 3. Vị trí top
        right: '10px',              // 3. Vị trí right
        customPos: false,           // 3. Có đang dùng vị trí tùy chỉnh không
        hideEventSeason: false,     // 4. Ẩn cả đợt sự kiện khi hết sự kiện
        bgColor: '#030d14',         // 5. Màu background popup
        bgAlpha: 0.95,              // 5. Độ đậm nền (0.35 -> 1)
        autoShowOnKillerTab: true   // 6. Bật: tự hiện bảng khi vào tab Sát thủ | Tắt: chỉ hiện nút thu nhỏ, bấm mới mở bảng
    };

    let currentSettings = loadSatThuPopupSettings();
    let isSettingsViewOpen = false;
    let isOnKillerTab = false;
    let userOpenedCardManually = false;

    function loadSatThuPopupSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...DEFAULT_SETTINGS };
            return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
        } catch (e) {
            return { ...DEFAULT_SETTINGS };
        }
    }

    function saveSatThuPopupSettings(nextCfg) {
        currentSettings = { ...DEFAULT_SETTINGS, ...nextCfg };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
        } catch (e) {}
        applySatThuPopupSettings();
    }

    function detectKillerTabActive() {
        // Kiểm tra các nút/tab có chữ SÁT THỦ đang ở trạng thái active/nổi bật
        const candidates = Array.from(document.querySelectorAll('button, a, [role="tab"], [data-tab], div, span'));
        for (const el of candidates) {
            const txt = (el.textContent || '').trim().toUpperCase();
            if (!txt || txt.length > 25 || !txt.includes('SÁT THỦ')) continue;
            const cls = (el.className || '').toLowerCase();
            const bg = window.getComputedStyle(el).backgroundColor;
            const isHighlighted =
                cls.includes('active') ||
                cls.includes('selected') ||
                el.getAttribute('aria-selected') === 'true' ||
                (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && !cls.includes('text-gray-400'));
            if (isHighlighted && el.offsetParent !== null) {
                return true;
            }
        }

        // Dự phòng: bảng danh sách tài khoản Sát Thủ đang hiển thị trên màn hình
        const killerHeaders = Array.from(document.querySelectorAll('th, div')).some((el) =>
            (el.textContent || '').includes('TIẾN ĐỘ SÁT THỦ') && el.offsetParent !== null
        );
        return killerHeaders;
    }

    function getEventSeasonBox() {
        const card = document.getElementById('sat-thu-stats-main-card');
        if (!card) return null;
        const blocks = card.querySelectorAll(':scope > div');
        return blocks.length >= 5 ? blocks[4] : null;
    }

    function hexToRgba(hex, alpha) {
        const clean = (hex || '#030d14').replace('#', '');
        if (clean.length !== 6) return `rgba(3, 13, 20, ${alpha})`;
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function ensureSettingsPanelInCard() {
        const card = document.getElementById('sat-thu-stats-main-card');
        if (!card) return null;

        let panel = document.getElementById('sat-thu-settings-inner-panel');
        if (panel) return panel;

        panel = document.createElement('div');
        panel.id = 'sat-thu-settings-inner-panel';
        panel.className = 'hidden flex flex-col gap-2 bg-[#061824] border border-cyan-700/80 rounded-xl p-2.5 text-xs font-sans';
        panel.innerHTML = `
            <div class="flex items-center justify-between border-b border-cyan-900/70 pb-1.5">
                <span class="text-[11px] font-black text-cyan-300 uppercase tracking-wider">
                    <i class="fa-solid fa-sliders text-cyan-400"></i> CÀI ĐẶT POPUP
                </span>
                <button type="button" onclick="toggleSatThuSettingsPanel(false)" class="text-[10px] font-bold text-cyan-300 hover:text-white bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-700 cursor-pointer">
                    Quay lại
                </button>
            </div>

            <!-- 1. TẠO MỚI RỒI GỌI VỀ -->
            <button type="button" onclick="resetAndRecallSatThuPopup()" class="w-full py-1.5 px-2 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/70 text-rose-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition">
                <i class="fa-solid fa-rotate-left"></i> Tạo mới rồi gọi về
            </button>

            <!-- 2. CÀI ĐẶT KÍCH THƯỚC -->
            <div class="flex flex-col gap-1 border-t border-cyan-900/50 pt-1.5">
                <div class="flex justify-between text-[11px]">
                    <span class="text-gray-300 font-bold">Kích thước ngang:</span>
                    <span id="st-set-width-val" class="font-mono font-black text-cyan-300">${currentSettings.width}px</span>
                </div>
                <input id="st-set-width" type="range" min="200" max="380" step="5" value="${currentSettings.width}" oninput="onSatThuSettingChange()" class="w-full accent-cyan-400 cursor-pointer">
            </div>

            <!-- 3. CÀI ĐẶT VỊ TRÍ HIỂN THỊ -->
            <div class="flex flex-col gap-1 border-t border-cyan-900/50 pt-1.5">
                <span class="text-[11px] text-gray-300 font-bold">Vị trí hiển thị:</span>
                <div class="grid grid-cols-2 gap-1.5">
                    <label class="flex items-center justify-between bg-[#030d14] px-1.5 py-1 rounded border border-cyan-900 text-[10px]">
                        <span class="text-gray-400">Top:</span>
                        <input id="st-set-top" type="text" value="${currentSettings.top}" onchange="onSatThuSettingChange()" class="w-14 bg-transparent text-right font-mono text-cyan-200 focus:outline-none">
                    </label>
                    <label class="flex items-center justify-between bg-[#030d14] px-1.5 py-1 rounded border border-cyan-900 text-[10px]">
                        <span class="text-gray-400">Right:</span>
                        <input id="st-set-right" type="text" value="${currentSettings.right}" onchange="onSatThuSettingChange()" class="w-14 bg-transparent text-right font-mono text-cyan-200 focus:outline-none">
                    </label>
                </div>
            </div>

            <!-- 4. ẨN CẢ ĐỢT SỰ KIỆN KHI HẾT SỰ KIỆN -->
            <label class="flex items-center justify-between border-t border-cyan-900/50 pt-1.5 cursor-pointer">
                <span class="text-[11px] text-gray-300 font-bold">Ẩn cả đợt sự kiện</span>
                <input id="st-set-hide-event" type="checkbox" ${currentSettings.hideEventSeason ? 'checked' : ''} onchange="onSatThuSettingChange()" class="accent-emerald-400 w-3.5 h-3.5 cursor-pointer">
            </label>

            <!-- 5. CÀI ĐẶT MÀU BACKGROUND POPUP -->
            <div class="flex flex-col gap-1 border-t border-cyan-900/50 pt-1.5">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] text-gray-300 font-bold">Màu nền popup:</span>
                    <div class="flex items-center gap-1.5">
                        <input id="st-set-bg-color" type="color" value="${currentSettings.bgColor}" oninput="onSatThuSettingChange()" class="w-6 h-5 bg-transparent border-0 cursor-pointer">
                        <input id="st-set-bg-alpha" type="range" min="0.35" max="1" step="0.05" value="${currentSettings.bgAlpha}" oninput="onSatThuSettingChange()" class="w-16 accent-cyan-400 cursor-pointer" title="Độ đậm nền">
                    </div>
                </div>
            </div>

            <!-- 6. TỰ ĐỘNG HIỆN / ẨN THEO TAB SÁT THỦ -->
            <div class="flex flex-col gap-0.5 border-t border-cyan-900/50 pt-1.5">
                <label class="flex items-center justify-between cursor-pointer">
                    <span class="text-[11px] text-amber-300 font-bold">Tự hiện khi vào tab Sát thủ</span>
                    <input id="st-set-auto-tab" type="checkbox" ${currentSettings.autoShowOnKillerTab ? 'checked' : ''} onchange="onSatThuSettingChange()" class="accent-amber-400 w-3.5 h-3.5 cursor-pointer">
                </label>
                <span class="text-[9px] text-gray-400 leading-tight">
                    Bật: tự mở bảng khi vào tab Sát thủ. Tắt: chỉ hiện nút thu nhỏ, bấm vào mới mở bảng.
                </span>
            </div>
        `;

        const headerEl = card.firstElementChild;
        if (headerEl && headerEl.nextSibling) {
            card.insertBefore(panel, headerEl.nextSibling);
        } else {
            card.appendChild(panel);
        }
        return panel;
    }

    function syncInputsFromSettings() {
        const wEl = document.getElementById('st-set-width');
        const wValEl = document.getElementById('st-set-width-val');
        const topEl = document.getElementById('st-set-top');
        const rightEl = document.getElementById('st-set-right');
        const hideEvEl = document.getElementById('st-set-hide-event');
        const bgColEl = document.getElementById('st-set-bg-color');
        const bgAlpEl = document.getElementById('st-set-bg-alpha');
        const autoTabEl = document.getElementById('st-set-auto-tab');

        if (wEl) wEl.value = currentSettings.width;
        if (wValEl) wValEl.textContent = `${currentSettings.width}px`;
        if (topEl) topEl.value = currentSettings.top;
        if (rightEl) rightEl.value = currentSettings.right;
        if (hideEvEl) hideEvEl.checked = !!currentSettings.hideEventSeason;
        if (bgColEl) bgColEl.value = currentSettings.bgColor;
        if (bgAlpEl) bgAlpEl.value = currentSettings.bgAlpha;
        if (autoTabEl) autoTabEl.checked = !!currentSettings.autoShowOnKillerTab;
    }

    function onSatThuSettingChange() {
        const wEl = document.getElementById('st-set-width');
        const topEl = document.getElementById('st-set-top');
        const rightEl = document.getElementById('st-set-right');
        const hideEvEl = document.getElementById('st-set-hide-event');
        const bgColEl = document.getElementById('st-set-bg-color');
        const bgAlpEl = document.getElementById('st-set-bg-alpha');
        const autoTabEl = document.getElementById('st-set-auto-tab');

        const nextWidth = wEl ? parseInt(wEl.value, 10) : currentSettings.width;
        const wValEl = document.getElementById('st-set-width-val');
        if (wValEl) wValEl.textContent = `${nextWidth}px`;

        const nextTop = topEl && topEl.value.trim() ? topEl.value.trim() : DEFAULT_SETTINGS.top;
        const nextRight = rightEl && rightEl.value.trim() ? rightEl.value.trim() : DEFAULT_SETTINGS.right;
        const isPosChanged = nextTop !== DEFAULT_SETTINGS.top || nextRight !== DEFAULT_SETTINGS.right;

        saveSatThuPopupSettings({
            width: nextWidth,
            top: nextTop,
            right: nextRight,
            customPos: isPosChanged,
            hideEventSeason: hideEvEl ? hideEvEl.checked : false,
            bgColor: bgColEl ? bgColEl.value : DEFAULT_SETTINGS.bgColor,
            bgAlpha: bgAlpEl ? parseFloat(bgAlpEl.value) : DEFAULT_SETTINGS.bgAlpha,
            autoShowOnKillerTab: autoTabEl ? autoTabEl.checked : true
        });
    }

    function applySatThuPopupSettings() {
        const widget = document.getElementById('sat-thu-stats-floating-widget');
        const card = document.getElementById('sat-thu-stats-main-card');
        const toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
        if (!widget || !card) return;

        ensureSettingsPanelInCard();

        // 3. Vị trí
        if (currentSettings.customPos) {
            widget.style.top = currentSettings.top;
            widget.style.right = currentSettings.right;
        } else if (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') {
            widget.style.top = SAT_THU_POPUP_TOP_POSITION;
            widget.style.right = '';
        }

        // 2. Kích thước
        if (!window.isSatThuStatsCollapsed && currentSettings.width) {
            card.style.width = `${currentSettings.width}px`;
        }

        // 5. Màu background popup
        card.style.backgroundColor = hexToRgba(currentSettings.bgColor, currentSettings.bgAlpha);

        // 4. Ẩn / hiện khối CẢ ĐỢT SỰ KIỆN
        const eventBox = getEventSeasonBox();
        if (eventBox) {
            eventBox.style.display = currentSettings.hideEventSeason ? 'none' : '';
        }

        // 6. Không tự mở sẵn bảng khi tắt autoShowOnKillerTab -> giữ nút thu nhỏ hiện để bấm mở
        if (!currentSettings.autoShowOnKillerTab && !userOpenedCardManually) {
            window.isSatThuStatsCollapsed = true;
            card.classList.add('hidden');
            if (toggleBtn && isOnKillerTab) {
                widget.classList.remove('hidden');
                toggleBtn.classList.remove('hidden');
            }
        }
    }

    // 1. Tạo mới rồi gọi về
    function resetAndRecallSatThuPopup() {
        localStorage.removeItem(STORAGE_KEY);
        currentSettings = {
            ...DEFAULT_SETTINGS,
            top: (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') ? SAT_THU_POPUP_TOP_POSITION : '180px',
            right: '10px',
            customPos: false
        };
        saveSatThuPopupSettings(currentSettings);
        syncInputsFromSettings();

        window.isSatThuStatsCollapsed = false;
        userOpenedCardManually = true;

        const widget = document.getElementById('sat-thu-stats-floating-widget');
        const card = document.getElementById('sat-thu-stats-main-card');
        const toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');

        if (widget) {
            widget.classList.remove('hidden');
            widget.style.top = currentSettings.top;
            widget.style.right = '';
        }
        if (card) {
            card.classList.remove('hidden');
            card.style.width = '';
        }
        if (toggleBtn) {
            toggleBtn.classList.add('hidden');
        }

        if (typeof updateSatThuPopupPositionAndWidth === 'function') {
            updateSatThuPopupPositionAndWidth();
        }
        if (typeof updateSatThuStatsDashboardUI === 'function') {
            updateSatThuStatsDashboardUI();
        }
        toggleSatThuSettingsPanel(false);
    }

    function toggleSatThuSettingsPanel(forceState) {
        const card = document.getElementById('sat-thu-stats-main-card');
        if (!card) return;
        const panel = ensureSettingsPanelInCard();
        if (!panel) return;

        isSettingsViewOpen = (typeof forceState === 'boolean') ? forceState : !isSettingsViewOpen;
        syncInputsFromSettings();

        const children = Array.from(card.children);
        children.forEach((el, idx) => {
            if (idx === 0) return;
            if (el === panel) {
                el.classList.toggle('hidden', !isSettingsViewOpen);
            } else {
                el.classList.toggle('hidden', isSettingsViewOpen);
            }
        });
    }

    // 6. Xử lý khi chuyển tab
    function handleSatThuTabVisibility(tabNameOrEl) {
        let label = '';
        if (typeof tabNameOrEl === 'string') {
            label = tabNameOrEl;
        } else if (tabNameOrEl && tabNameOrEl.textContent) {
            label = tabNameOrEl.textContent;
        }

        isOnKillerTab = label ? /sát thủ|sat thu|killer/i.test(label) : detectKillerTabActive();
        const widget = document.getElementById('sat-thu-stats-floating-widget');
        const card = document.getElementById('sat-thu-stats-main-card');
        const toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
        if (!widget) return;

        if (!isOnKillerTab) {
            userOpenedCardManually = false;
            widget.classList.add('hidden');
            return;
        }

        // Đang vào tab Sát thủ
        widget.classList.remove('hidden');
        if (currentSettings.autoShowOnKillerTab) {
            window.isSatThuStatsCollapsed = false;
            if (card) card.classList.remove('hidden');
            if (toggleBtn) toggleBtn.classList.add('hidden');
            if (typeof updateSatThuPopupPositionAndWidth === 'function') updateSatThuPopupPositionAndWidth();
            if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
        } else {
            // Không mở sẵn bảng -> hiện nút thu nhỏ để người dùng bấm mở khi cần
            if (!userOpenedCardManually) {
                window.isSatThuStatsCollapsed = true;
                if (card) card.classList.add('hidden');
                if (toggleBtn) toggleBtn.classList.remove('hidden');
            }
        }
        applySatThuPopupSettings();
    }

    // Khi bấm nút thu nhỏ / mở lại ở mép phải
    const origToggleCollapse = window.toggleSatThuStatsCollapse;
    if (typeof origToggleCollapse === 'function') {
        window.toggleSatThuStatsCollapse = function () {
            origToggleCollapse.apply(this, arguments);
            if (!window.isSatThuStatsCollapsed) {
                userOpenedCardManually = true;
                const widget = document.getElementById('sat-thu-stats-floating-widget');
                if (widget) widget.classList.remove('hidden');
            } else {
                userOpenedCardManually = false;
            }
            applySatThuPopupSettings();
        };
    }

    const origInject = window.injectSatThuStatsPopupComponent;
    if (typeof origInject === 'function') {
        window.injectSatThuStatsPopupComponent = function () {
            origInject.apply(this, arguments);
            ensureSettingsPanelInCard();
            isOnKillerTab = detectKillerTabActive();
            applySatThuPopupSettings();
        };
    }

    const origUpdateUI = window.updateSatThuStatsDashboardUI;
    if (typeof origUpdateUI === 'function') {
        window.updateSatThuStatsDashboardUI = function () {
            origUpdateUI.apply(this, arguments);
            applySatThuPopupSettings();
        };
    }

    const origUpdatePos = window.updateSatThuPopupPositionAndWidth;
    if (typeof origUpdatePos === 'function') {
        window.updateSatThuPopupPositionAndWidth = function () {
            origUpdatePos.apply(this, arguments);
            const card = document.getElementById('sat-thu-stats-main-card');
            if (card && !window.isSatThuStatsCollapsed && currentSettings.width) {
                card.style.width = `${currentSettings.width}px`;
            }
            if (currentSettings.customPos) {
                const widget = document.getElementById('sat-thu-stats-floating-widget');
                if (widget) {
                    widget.style.top = currentSettings.top;
                    widget.style.right = currentSettings.right;
                }
            }
        };
    }

    document.addEventListener('click', function (e) {
        const tabBtn = e.target.closest('[data-tab], .tab-btn, nav button, [role="tab"], button');
        if (tabBtn) {
            setTimeout(() => handleSatThuTabVisibility(tabBtn), 40);
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            ensureSettingsPanelInCard();
            isOnKillerTab = detectKillerTabActive();
            applySatThuPopupSettings();
        });
    } else {
        ensureSettingsPanelInCard();
        isOnKillerTab = detectKillerTabActive();
        applySatThuPopupSettings();
    }

    window.toggleSatThuSettingsPanel = toggleSatThuSettingsPanel;
    window.onSatThuSettingChange = onSatThuSettingChange;
    window.resetAndRecallSatThuPopup = resetAndRecallSatThuPopup;
    window.handleSatThuTabVisibility = handleSatThuTabVisibility;
    window.applySatThuPopupSettings = applySatThuPopupSettings;
})();
