// Tên file: sat-thu-cai-dat-popup.js
// Chức năng: Quản lý cài đặt riêng cho Popup Hiệu Suất Sát Thủ (6 tính năng).
// Popup chỉ có 2 trạng thái khi đang ở tab Sát thủ: sổ bảng (#sat-thu-stats-main-card) hoặc thu vào nút nhỏ (#sat-thu-stats-toggle-btn).

(function () {
    const STORAGE_KEY = 'sat_thu_popup_settings_v1';

    const DEFAULT_SETTINGS = {
        width: 245,
        top: (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') ? SAT_THU_POPUP_TOP_POSITION : '180px',
        right: '10px',
        customPos: false,
        hideEventSeason: false,
        bgColor: '#030d14',
        bgAlpha: 0.95,
        autoShowOnKillerTab: true
    };

    let currentSettings = loadSettings();
    let isSettingsOpen = false;
    let isKillerTabActive = true;
    let manualCardOpen = false;

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
        } catch (e) {
            return { ...DEFAULT_SETTINGS };
        }
    }

    function saveSettings(nextCfg) {
        currentSettings = { ...DEFAULT_SETTINGS, ...nextCfg };
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
        } catch (e) {}
        applyVisualStyles();
    }

    function hexToRgba(hex, alpha) {
        const clean = (hex || '#030d14').replace('#', '');
        if (clean.length !== 6) return `rgba(3, 13, 20, ${alpha})`;
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function getEventSeasonBox() {
        const card = document.getElementById('sat-thu-stats-main-card');
        if (!card) return null;
        const blocks = card.querySelectorAll(':scope > div');
        return blocks.length >= 5 ? blocks[4] : null;
    }

    function checkIsOnKillerTab() {
        const tableMarker = Array.from(document.querySelectorAll('th, div, span')).some((el) =>
            /TIẾN ĐỘ SÁT THỦ|THẤT BẠI/i.test((el.textContent || '').trim()) && el.offsetParent !== null
        );
        if (tableMarker) return true;

        const tabs = Array.from(document.querySelectorAll('button, a, [role="tab"], div, span'));
        for (const el of tabs) {
            const txt = (el.textContent || '').replace(/\s+/g, ' ').trim().toUpperCase();
            if (!txt || txt.length > 22 || !txt.includes('SÁT THỦ')) continue;
            const cls = (el.className || '').toLowerCase();
            const bg = window.getComputedStyle(el).backgroundColor;
            const active =
                cls.includes('active') ||
                cls.includes('selected') ||
                el.getAttribute('aria-selected') === 'true' ||
                (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent' && !cls.includes('text-gray-400'));
            if (active && el.offsetParent !== null) return true;
        }
        return false;
    }

    function ensureSettingsPanel() {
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

            <button type="button" onclick="resetAndRecallSatThuPopup()" class="w-full py-1.5 px-2 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/70 text-rose-200 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer transition">
                <i class="fa-solid fa-rotate-left"></i> Tạo mới rồi gọi về
            </button>

            <div class="flex flex-col gap-1 border-t border-cyan-900/50 pt-1.5">
                <div class="flex justify-between text-[11px]">
                    <span class="text-gray-300 font-bold">Kích thước ngang:</span>
                    <span id="st-set-width-val" class="font-mono font-black text-cyan-300">${currentSettings.width}px</span>
                </div>
                <input id="st-set-width" type="range" min="200" max="380" step="5" value="${currentSettings.width}" oninput="onSatThuSettingChange()" class="w-full accent-cyan-400 cursor-pointer">
            </div>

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

            <label class="flex items-center justify-between border-t border-cyan-900/50 pt-1.5 cursor-pointer">
                <span class="text-[11px] text-gray-300 font-bold">Ẩn cả đợt sự kiện</span>
                <input id="st-set-hide-event" type="checkbox" ${currentSettings.hideEventSeason ? 'checked' : ''} onchange="onSatThuSettingChange()" class="accent-emerald-400 w-3.5 h-3.5 cursor-pointer">
            </label>

            <div class="flex flex-col gap-1 border-t border-cyan-900/50 pt-1.5">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] text-gray-300 font-bold">Màu nền popup:</span>
                    <div class="flex items-center gap-1.5">
                        <input id="st-set-bg-color" type="color" value="${currentSettings.bgColor}" oninput="onSatThuSettingChange()" class="w-6 h-5 bg-transparent border-0 cursor-pointer">
                        <input id="st-set-bg-alpha" type="range" min="0.35" max="1" step="0.05" value="${currentSettings.bgAlpha}" oninput="onSatThuSettingChange()" class="w-16 accent-cyan-400 cursor-pointer" title="Độ đậm nền">
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-0.5 border-t border-cyan-900/50 pt-1.5">
                <label class="flex items-center justify-between cursor-pointer">
                    <span class="text-[11px] text-amber-300 font-bold">Tự hiện khi vào tab Sát thủ</span>
                    <input id="st-set-auto-tab" type="checkbox" ${currentSettings.autoShowOnKillerTab ? 'checked' : ''} onchange="onSatThuSettingChange()" class="accent-amber-400 w-3.5 h-3.5 cursor-pointer">
                </label>
                <span class="text-[9px] text-gray-400 leading-tight">
                    Bật: tự sổ bảng khi vào tab Sát thủ. Tắt: thu sẵn vào nút nhỏ, bấm nút mới sổ bảng.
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

    function syncInputs() {
        const map = {
            'st-set-width': currentSettings.width,
            'st-set-top': currentSettings.top,
            'st-set-right': currentSettings.right
        };
        Object.keys(map).forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = map[id];
        });
        const wVal = document.getElementById('st-set-width-val');
        if (wVal) wVal.textContent = `${currentSettings.width}px`;
        const hideEv = document.getElementById('st-set-hide-event');
        if (hideEv) hideEv.checked = !!currentSettings.hideEventSeason;
        const bgCol = document.getElementById('st-set-bg-color');
        if (bgCol) bgCol.value = currentSettings.bgColor;
        const bgAlp = document.getElementById('st-set-bg-alpha');
        if (bgAlp) bgAlp.value = currentSettings.bgAlpha;
        const autoTab = document.getElementById('st-set-auto-tab');
        if (autoTab) autoTab.checked = !!currentSettings.autoShowOnKillerTab;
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
        const wVal = document.getElementById('st-set-width-val');
        if (wVal) wVal.textContent = `${nextWidth}px`;

        const nextTop = topEl && topEl.value.trim() ? topEl.value.trim() : DEFAULT_SETTINGS.top;
        const nextRight = rightEl && rightEl.value.trim() ? rightEl.value.trim() : DEFAULT_SETTINGS.right;
        const isPosChanged = nextTop !== DEFAULT_SETTINGS.top || nextRight !== DEFAULT_SETTINGS.right;

        saveSettings({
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

    // Áp dụng vị trí, kích thước, màu nền, ẩn đợt sự kiện và 2 trạng thái sổ / nút nhỏ
    function applyVisualStyles() {
        const widget = document.getElementById('sat-thu-stats-floating-widget');
        const card = document.getElementById('sat-thu-stats-main-card');
        const toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
        if (!widget || !card) return;

        ensureSettingsPanel();

        if (!isKillerTabActive) {
            widget.classList.add('hidden');
            return;
        }

        // Luôn hiện widget khi đang ở tab Sát thủ (chỉ có 2 trạng thái: sổ bảng hoặc thu vào nút nhỏ)
        widget.classList.remove('hidden');

        if (currentSettings.customPos) {
            widget.style.top = currentSettings.top;
            widget.style.right = currentSettings.right;
        } else if (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') {
            widget.style.top = SAT_THU_POPUP_TOP_POSITION;
            widget.style.right = '';
        }

        card.style.backgroundColor = hexToRgba(currentSettings.bgColor, currentSettings.bgAlpha);

        const eventBox = getEventSeasonBox();
        if (eventBox) {
            eventBox.style.display = currentSettings.hideEventSeason ? 'none' : '';
        }

        if (window.isSatThuStatsCollapsed) {
            card.classList.add('hidden');
            if (toggleBtn) toggleBtn.classList.remove('hidden');
        } else {
            card.classList.remove('hidden');
            if (toggleBtn) toggleBtn.classList.add('hidden');
            if (currentSettings.width) {
                card.style.width = `${currentSettings.width}px`;
            }
        }
    }

    function resetAndRecallSatThuPopup() {
        localStorage.removeItem(STORAGE_KEY);
        currentSettings = {
            ...DEFAULT_SETTINGS,
            top: (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') ? SAT_THU_POPUP_TOP_POSITION : '180px',
            right: '10px',
            customPos: false
        };
        isKillerTabActive = true;
        manualCardOpen = true;
        window.isSatThuStatsCollapsed = false;
        saveSettings(currentSettings);
        syncInputs();
        toggleSatThuSettingsPanel(false);
        if (typeof updateSatThuPopupPositionAndWidth === 'function') updateSatThuPopupPositionAndWidth();
        if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
        applyVisualStyles();
    }

    function toggleSatThuSettingsPanel(forceState) {
        const card = document.getElementById('sat-thu-stats-main-card');
        if (!card) return;
        const panel = ensureSettingsPanel();
        if (!panel) return;

        isSettingsOpen = (typeof forceState === 'boolean') ? forceState : !isSettingsOpen;
        syncInputs();

        Array.from(card.children).forEach((el, idx) => {
            if (idx === 0) return;
            el.classList.toggle('hidden', el === panel ? !isSettingsOpen : isSettingsOpen);
        });
    }

    function handleSatThuTabVisibility(tabNameOrEl) {
        let label = '';
        if (typeof tabNameOrEl === 'string') {
            label = tabNameOrEl;
        } else if (tabNameOrEl && tabNameOrEl.textContent) {
            label = tabNameOrEl.textContent;
        }

        const wasKiller = isKillerTabActive;
        isKillerTabActive = label ? /sát thủ|sat thu|killer/i.test(label) : checkIsOnKillerTab();

        if (!isKillerTabActive) {
            manualCardOpen = false;
            applyVisualStyles();
            return;
        }

        // Khi vừa bước vào tab Sát thủ
        if (!wasKiller || manualCardOpen === false) {
            if (currentSettings.autoShowOnKillerTab) {
                window.isSatThuStatsCollapsed = false;
            } else if (!manualCardOpen) {
                window.isSatThuStatsCollapsed = true;
            }
        }

        applyVisualStyles();
        if (!window.isSatThuStatsCollapsed && typeof updateSatThuStatsDashboardUI === 'function') {
            updateSatThuStatsDashboardUI();
        }
    }

    // Chốt chặn trạng thái sổ / thu gọn khi bấm nút < hoặc nút x
    window.toggleSatThuStatsCollapse = function () {
        window.isSatThuStatsCollapsed = !window.isSatThuStatsCollapsed;
        manualCardOpen = !window.isSatThuStatsCollapsed;
        if (window.isSatThuStatsCollapsed) {
            isSettingsOpen = false;
            toggleSatThuSettingsPanel(false);
        }
        applyVisualStyles();
        if (!window.isSatThuStatsCollapsed) {
            if (typeof updateSatThuPopupPositionAndWidth === 'function') updateSatThuPopupPositionAndWidth();
            if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
        }
    };

    const origInject = window.injectSatThuStatsPopupComponent;
    if (typeof origInject === 'function') {
        window.injectSatThuStatsPopupComponent = function () {
            origInject.apply(this, arguments);
            isKillerTabActive = checkIsOnKillerTab();
            if (!currentSettings.autoShowOnKillerTab && !manualCardOpen) {
                window.isSatThuStatsCollapsed = true;
            }
            applyVisualStyles();
        };
    }

    const origUpdateUI = window.updateSatThuStatsDashboardUI;
    if (typeof origUpdateUI === 'function') {
        window.updateSatThuStatsDashboardUI = function () {
            origUpdateUI.apply(this, arguments);
            applyVisualStyles();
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
        const tabBtn = e.target.closest('button, a, [role="tab"]');
        if (tabBtn && tabBtn.id !== 'sat-thu-stats-toggle-btn' && !tabBtn.closest('#sat-thu-stats-floating-widget')) {
            setTimeout(() => handleSatThuTabVisibility(tabBtn), 50);
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            isKillerTabActive = checkIsOnKillerTab();
            if (!currentSettings.autoShowOnKillerTab) window.isSatThuStatsCollapsed = true;
            applyVisualStyles();
        });
    } else {
        isKillerTabActive = checkIsOnKillerTab();
        if (!currentSettings.autoShowOnKillerTab) window.isSatThuStatsCollapsed = true;
        applyVisualStyles();
    }

    window.toggleSatThuSettingsPanel = toggleSatThuSettingsPanel;
    window.onSatThuSettingChange = onSatThuSettingChange;
    window.resetAndRecallSatThuPopup = resetAndRecallSatThuPopup;
    window.handleSatThuTabVisibility = handleSatThuTabVisibility;
    window.applySatThuPopupSettings = applyVisualStyles;
})();
