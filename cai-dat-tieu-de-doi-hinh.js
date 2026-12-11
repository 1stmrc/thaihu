// Tên file: cai-dat-tieu-de-doi-hinh.js
// Chức năng: Quản lý tab cài đặt kích thước (độ rộng, min 10px) và văn bản/icon của các cột & nút trên thanh tiêu đề bảng Đội Hình Xếp.
// Con của file: index.html (Gọi trong giao-dien-cai-dat.js)

const LINEUP_HEADER_CONFIG_STORAGE_KEY = 'THAI_HU_LINEUP_HEADER_UI_CONFIG_V1';

const DEFAULT_LINEUP_HEADER_ITEMS = [
    { key: 'stt',        labelName: 'Cột STT',           defaultText: 'STT',          text: 'STT',          width: 48,  minW: 10, maxW: 160, iconHtml: '',                                          targetType: 'col' },
    { key: 'lineup',     labelName: 'Cột Đội Hình',      defaultText: 'LẮP ĐỘI HÌNH', text: 'LẮP ĐỘI HÌNH', width: 150, minW: 10, maxW: 600, iconHtml: '',                                          targetType: 'col' },
    { key: 'copyTeam',   labelName: 'Nút Copy Team',     defaultText: 'Copy Team',    text: 'Copy Team',    width: 96,  minW: 10, maxW: 240, iconHtml: '<i class="fa-solid fa-table-cells"></i>',   targetType: 'btn' },
    { key: 'clearAll',   labelName: 'Nút Xóa Hết',       defaultText: 'Xóa Hết',      text: 'Xóa Hết',      width: 82,  minW: 10, maxW: 240, iconHtml: '<i class="fa-solid fa-house-chimney"></i>', targetType: 'btn' },
    { key: 'copyCol',    labelName: 'Cột Icon Copy',     defaultText: '',             text: '',             width: 40,  minW: 10, maxW: 160, iconHtml: '<i class="fa-regular fa-copy"></i>',        targetType: 'col' },
    { key: 'np',         labelName: 'Cột Ngân Phiếu',    defaultText: 'NP',           text: 'NP',           width: 68,  minW: 10, maxW: 200, iconHtml: '<i class="fa-solid fa-scroll"></i>',        targetType: 'col' },
    { key: 'progress',   labelName: 'Chữ Tiến Độ',       defaultText: 'TIẾN ĐỘ',      text: 'TIẾN ĐỘ',      width: 72,  minW: 10, maxW: 240, iconHtml: '',                                          targetType: 'col' },
    { key: 'plusTeam',   labelName: 'Nút +1 Team',       defaultText: '+1 Team',      text: '+1 Team',      width: 78,  minW: 10, maxW: 220, iconHtml: '<i class="fa-solid fa-angles-up"></i>',     targetType: 'btn' },
    { key: 'minusTeam',  labelName: 'Nút -1 Team',       defaultText: '-1 Team',      text: '-1 Team',      width: 78,  minW: 10, maxW: 220, iconHtml: '<i class="fa-solid fa-angles-down"></i>',   targetType: 'btn' },
    { key: 'run2',       labelName: 'Cột Lần 2',         defaultText: 'LẦN 2',        text: 'LẦN 2',        width: 105, minW: 10, maxW: 260, iconHtml: '',                                          targetType: 'col' },
    { key: 'run3',       labelName: 'Cột Lần 3',         defaultText: 'LẦN 3',        text: 'LẦN 3',        width: 105, minW: 10, maxW: 260, iconHtml: '',                                          targetType: 'col' }
];

function getLineupHeaderConfig() {
    let savedMap = {};
    try {
        let raw = localStorage.getItem(LINEUP_HEADER_CONFIG_STORAGE_KEY);
        if (raw) savedMap = JSON.parse(raw);
    } catch (e) {}

    return DEFAULT_LINEUP_HEADER_ITEMS.map(item => {
        let s = savedMap[item.key];
        let parsedWidth = (s && typeof s.width === 'number') ? s.width : item.width;
        return {
            ...item,
            minW: 10,
            text: (s && typeof s.text === 'string') ? s.text : item.defaultText,
            width: Math.max(10, Math.min(item.maxW, parsedWidth))
        };
    });
}

function saveLineupHeaderConfig(configList) {
    let mapToSave = {};
    configList.forEach(item => {
        mapToSave[item.key] = {
            text: item.text,
            width: item.width
        };
    });
    localStorage.setItem(LINEUP_HEADER_CONFIG_STORAGE_KEY, JSON.stringify(mapToSave));
    applyLineupHeaderCustomizations();
}

function renderLineupHeaderSettingsTab(containerId) {
    let container = document.getElementById(containerId || 'modal-tab-lineup-header');
    if (!container) return;

    let prevScrollEl = document.getElementById('lineup-header-settings-scroll-list');
    let savedScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;

    let configs = getLineupHeaderConfig();

    let rowsHtml = configs.map(item => {
        let safeText = item.text.replace(/"/g, '&quot;');
        let iconPreview = item.iconHtml
            ? `<span class="text-amber-400 text-xs w-4 text-center shrink-0">${item.iconHtml}</span>`
            : `<span class="text-gray-600 text-[10px] w-4 text-center shrink-0">-</span>`;

        return `
            <div class="flex items-center justify-between gap-2 bg-gray-900/90 border border-gray-800 hover:border-gray-700 p-2 rounded-xl text-xs">
                <div class="flex items-center gap-2 w-36 shrink-0">
                    ${iconPreview}
                    <span class="font-bold text-gray-200 truncate" title="${item.labelName}">${item.labelName}</span>
                </div>

                <div class="flex-1 flex items-center gap-1 min-w-[120px]">
                    <input type="text"
                        value="${safeText}"
                        placeholder="(Chỉ hiện icon)"
                        onchange="updateLineupHeaderItemText('${item.key}', this.value)"
                        class="w-full bg-gray-950 border border-gray-700 focus:border-amber-500 rounded-lg px-2 py-1 text-xs text-amber-300 font-bold focus:outline-none"
                    />
                    <button type="button" onclick="updateLineupHeaderItemText('${item.key}', '')" title="Xóa chữ (chỉ giữ icon)" class="bg-gray-800 hover:bg-rose-900/60 text-gray-400 hover:text-rose-300 border border-gray-700 px-1.5 py-1 rounded-lg text-[10px] cursor-pointer shrink-0">
                        <i class="fa-solid fa-eraser"></i>
                    </button>
                </div>

                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="adjustLineupHeaderItemWidth('${item.key}', -4)" class="w-6 h-6 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 font-black border border-gray-700 flex items-center justify-center cursor-pointer">-</button>
                    <div class="relative flex items-center">
                        <input type="number"
                            value="${item.width}"
                            min="10"
                            max="${item.maxW}"
                            onchange="setLineupHeaderItemWidth('${item.key}', this.value)"
                            class="w-14 bg-gray-950 border border-gray-700 focus:border-cyan-500 rounded-lg py-1 px-1 text-center font-mono text-xs font-bold text-cyan-300 focus:outline-none"
                        />
                        <span class="text-[9px] text-gray-500 ml-0.5">px</span>
                    </div>
                    <button type="button" onclick="adjustLineupHeaderItemWidth('${item.key}', 4)" class="w-6 h-6 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 font-black border border-gray-700 flex items-center justify-center cursor-pointer">+</button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="flex flex-col gap-2 h-full">
            <div class="flex items-center justify-between bg-gray-950 border border-gray-800 p-2 rounded-xl shrink-0">
                <div class="text-[11px] text-gray-300">
                    <i class="fa-solid fa-circle-info text-cyan-400 mr-1"></i>
                    Độ rộng từ 10px. Xóa trắng ô chữ để chỉ hiển thị biểu tượng. Thay đổi lưu ngay lập tức.
                </div>
                <button type="button" onclick="resetAllLineupHeaderSettings()" class="bg-rose-950/80 hover:bg-rose-700 text-rose-300 hover:text-white border border-rose-600/60 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer shrink-0 flex items-center gap-1">
                    <i class="fa-solid fa-rotate-left text-[10px]"></i> Mặc Định
                </button>
            </div>

            <div id="lineup-header-settings-scroll-list" class="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar bg-gray-955 p-2 rounded-xl border border-gray-800 max-h-[450px]">
                ${rowsHtml}
            </div>
        </div>
    `;

    let nextScrollEl = document.getElementById('lineup-header-settings-scroll-list');
    if (nextScrollEl && savedScrollTop > 0) {
        nextScrollEl.scrollTop = savedScrollTop;
    }
}

function updateLineupHeaderItemText(key, newText) {
    let configs = getLineupHeaderConfig();
    let target = configs.find(x => x.key === key);
    if (!target) return;
    target.text = newText;
    saveLineupHeaderConfig(configs);
    renderLineupHeaderSettingsTab('modal-tab-lineup-header');
}

function adjustLineupHeaderItemWidth(key, delta) {
    let configs = getLineupHeaderConfig();
    let target = configs.find(x => x.key === key);
    if (!target) return;
    let nextVal = Math.max(10, Math.min(target.maxW, (parseInt(target.width) || 10) + delta));
    target.width = nextVal;
    saveLineupHeaderConfig(configs);
    renderLineupHeaderSettingsTab('modal-tab-lineup-header');
}

function setLineupHeaderItemWidth(key, rawVal) {
    let configs = getLineupHeaderConfig();
    let target = configs.find(x => x.key === key);
    if (!target) return;
    let parsed = parseInt(rawVal);
    if (isNaN(parsed)) parsed = target.width;
    target.width = Math.max(10, Math.min(target.maxW, parsed));
    saveLineupHeaderConfig(configs);
    renderLineupHeaderSettingsTab('modal-tab-lineup-header');
}

function resetAllLineupHeaderSettings() {
    if (!confirm('Khôi phục toàn bộ kích thước và tên cột tiêu đề Đội Hình về mặc định?')) return;
    localStorage.removeItem(LINEUP_HEADER_CONFIG_STORAGE_KEY);
    applyLineupHeaderCustomizations();
    renderLineupHeaderSettingsTab('modal-tab-lineup-header');
}

function applyTextAndIconToElement(el, textValue, fallbackIconHtml) {
    if (!el) return;
    let cleanText = (textValue || '').trim();
    let existingIcon = el.querySelector('i, svg');
    let iconStr = existingIcon ? existingIcon.outerHTML : (fallbackIconHtml || '');

    if (cleanText === '') {
        el.innerHTML = iconStr ? iconStr : '';
    } else {
        el.innerHTML = iconStr ? `${iconStr} <span>${cleanText}</span>` : `<span>${cleanText}</span>`;
    }
}

function applyExactPixelBox(el, widthPx) {
    if (!el) return;
    let w = Math.max(10, parseInt(widthPx) || 10);
    el.style.setProperty('width', w + 'px', 'important');
    el.style.setProperty('min-width', w + 'px', 'important');
    el.style.setProperty('max-width', w + 'px', 'important');
    if (w <= 36) {
        el.style.setProperty('padding-left', '2px', 'important');
        el.style.setProperty('padding-right', '2px', 'important');
    } else {
        el.style.removeProperty('padding-left');
        el.style.removeProperty('padding-right');
    }
}

function applyLineupHeaderCustomizations() {
    let viewport = document.getElementById('active-panel-view-viewport');
    if (!viewport) return;

    let table = viewport.querySelector('table');
    if (!table) return;

    let thead = table.querySelector('thead');
    if (!thead) return;

    // Nhận diện bảng Đội Hình Xếp bằng hàm đặc trưng (không bị mất nhận diện khi xóa chữ tiêu đề)
    let theadHtml = thead.innerHTML;
    let isLineupTable = theadHtml.includes('incrementAllLineupTeamRuns') ||
                        theadHtml.includes('lineup-copy-clear-toolbar') ||
                        thead.textContent.toUpperCase().includes('LẮP ĐỘI HÌNH');
    if (!isLineupTable) return;

    let configs = getLineupHeaderConfig();
    let cfgMap = {};
    configs.forEach(c => { cfgMap[c.key] = c; });

    let ths = thead.querySelectorAll('th');
    let rows = table.querySelectorAll('tbody tr');

    const setColumnWidth = (colIdx, widthPx) => {
        if (ths[colIdx]) {
            applyExactPixelBox(ths[colIdx], widthPx);
        }
        rows.forEach(tr => {
            let tds = tr.querySelectorAll('td');
            if (tds[colIdx]) {
                applyExactPixelBox(tds[colIdx], widthPx);
            }
        });
    };

    // 1. Cột STT
    if (ths[0] && cfgMap.stt) {
        setColumnWidth(0, cfgMap.stt.width);
        applyTextAndIconToElement(ths[0], cfgMap.stt.text, cfgMap.stt.iconHtml);
    }

    // 2. Cột Đội Hình + Nút Copy Team + Nút Xóa Hết
    if (ths[1] && cfgMap.lineup) {
        let btnsInTh1 = ths[1].querySelectorAll('button');
        let extraBtnsWidth = btnsInTh1.length > 0 ? (cfgMap.copyTeam.width + cfgMap.clearAll.width + 12) : 0;
        setColumnWidth(1, cfgMap.lineup.width + extraBtnsWidth);

        let spans = ths[1].querySelectorAll('span');
        spans.forEach(sp => {
            if (!sp.closest('button')) {
                sp.style.display = 'inline-flex';
                sp.style.alignItems = 'center';
                sp.style.width = cfgMap.lineup.width + 'px';
                applyTextAndIconToElement(sp, cfgMap.lineup.text, cfgMap.lineup.iconHtml);
            }
        });

        btnsInTh1.forEach((btn, idx) => {
            let fnAttr = (btn.getAttribute('onclick') || '').toLowerCase();
            let titleAttr = (btn.getAttribute('title') || '').toLowerCase();
            if (fnAttr.includes('copy') || fnAttr.includes('rubik') || titleAttr.includes('copy') || idx === 0) {
                applyExactPixelBox(btn, cfgMap.copyTeam.width);
                btn.style.justifyContent = 'center';
                applyTextAndIconToElement(btn, cfgMap.copyTeam.text, cfgMap.copyTeam.iconHtml);
            } else {
                applyExactPixelBox(btn, cfgMap.clearAll.width);
                btn.style.justifyContent = 'center';
                applyTextAndIconToElement(btn, cfgMap.clearAll.text, cfgMap.clearAll.iconHtml);
            }
        });
    }

    // 3. Cột Icon Copy
    if (ths[2] && cfgMap.copyCol) {
        setColumnWidth(2, cfgMap.copyCol.width);
        applyTextAndIconToElement(ths[2], cfgMap.copyCol.text, cfgMap.copyCol.iconHtml);
    }

    // 4. Cột NP
    if (ths[3] && cfgMap.np) {
        setColumnWidth(3, cfgMap.np.width);
        applyTextAndIconToElement(ths[3], cfgMap.np.text, cfgMap.np.iconHtml);
    }

    // 5. Cột Tiến Độ + Nút +1 Team + Nút -1 Team
    if (ths[4] && cfgMap.progress) {
        let totalProgressColWidth = Math.max(20, cfgMap.progress.width + cfgMap.plusTeam.width + cfgMap.minusTeam.width + 12);
        setColumnWidth(4, totalProgressColWidth);

        let spans = ths[4].querySelectorAll('span');
        spans.forEach(sp => {
            if (!sp.closest('button')) {
                sp.style.display = 'inline-flex';
                sp.style.alignItems = 'center';
                sp.style.justifyContent = 'center';
                applyExactPixelBox(sp, cfgMap.progress.width);
                applyTextAndIconToElement(sp, cfgMap.progress.text, cfgMap.progress.iconHtml);
            }
        });

        let btnsInTh4 = ths[4].querySelectorAll('button');
        btnsInTh4.forEach(btn => {
            let fnAttr = (btn.getAttribute('onclick') || '').toLowerCase();
            if (fnAttr.includes('increment')) {
                applyExactPixelBox(btn, cfgMap.plusTeam.width);
                btn.style.justifyContent = 'center';
                applyTextAndIconToElement(btn, cfgMap.plusTeam.text, cfgMap.plusTeam.iconHtml);
            } else if (fnAttr.includes('decrement')) {
                applyExactPixelBox(btn, cfgMap.minusTeam.width);
                btn.style.justifyContent = 'center';
                applyTextAndIconToElement(btn, cfgMap.minusTeam.text, cfgMap.minusTeam.iconHtml);
            }
        });
    }

    // 6. Cột Lần 2
    if (ths[5] && cfgMap.run2) {
        setColumnWidth(5, cfgMap.run2.width);
        applyTextAndIconToElement(ths[5], cfgMap.run2.text, cfgMap.run2.iconHtml);
    }

    // 7. Cột Lần 3
    if (ths[6] && cfgMap.run3) {
        setColumnWidth(6, cfgMap.run3.width);
        applyTextAndIconToElement(ths[6], cfgMap.run3.text, cfgMap.run3.iconHtml);
    }
}

(function initLineupHeaderObserver() {
    const startObserve = () => {
        let viewport = document.getElementById('active-panel-view-viewport');
        if (!viewport) {
            setTimeout(startObserve, 500);
            return;
        }
        applyLineupHeaderCustomizations();
        let observer = new MutationObserver(() => {
            applyLineupHeaderCustomizations();
        });
        observer.observe(viewport, { childList: true });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', startObserve);
    } else {
        startObserve();
    }
})();

window.renderLineupHeaderSettingsTab = renderLineupHeaderSettingsTab;
window.updateLineupHeaderItemText = updateLineupHeaderItemText;
window.adjustLineupHeaderItemWidth = adjustLineupHeaderItemWidth;
window.setLineupHeaderItemWidth = setLineupHeaderItemWidth;
window.resetAllLineupHeaderSettings = resetAllLineupHeaderSettings;
window.applyLineupHeaderCustomizations = applyLineupHeaderCustomizations;
