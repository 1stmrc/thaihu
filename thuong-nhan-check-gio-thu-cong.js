// Tên file: thuong-nhan-check-gio-thu-cong.js
// Chức năng duy nhất: Bấm trực tiếp vào nút giờ (18h, 0h...) để check giờ hiện tại thủ công mà không cộng lượt tiến độ.

function manualCheckMerchantTime(memberId) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;

    let now = new Date();
    let currentHour = now.getHours();
    let hourStr = currentHour + 'h';

    let mem = systemDatabase.members[memberId];
    if (!mem && Array.isArray(systemDatabase.teams)) {
        for (let t of systemDatabase.teams) {
            if (t.members) {
                let found = t.members.find(m => m.id === memberId);
                if (found) { mem = found; break; }
            }
        }
    }

    if (mem) {
        mem.merchantLastHour = currentHour;
        mem.merchantCheckTime = hourStr;
        mem.merchantCheckHour = hourStr;
        mem.merchantLastCheck = hourStr;
        mem.merchantTimestamp = Date.now();

        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
        if (typeof triggerAutoSaveToFile === 'function') triggerAutoSaveToFile();
        if (typeof logUserAction === 'function') {
            logUserAction(`Check giờ thủ công Thương Nhân [ ${mem.name} ]: ${hourStr}`);
        }
    }

    if (window.isMerchantSummaryTabActive && typeof renderMerchantSummaryTable === 'function') {
        renderMerchantSummaryTable();
    } else if (typeof renderMerchantTableBody === 'function') {
        renderMerchantTableBody();
    } else if (typeof renderMerchantMainUI === 'function') {
        renderMerchantMainUI();
    }
}

function enhanceStandardTeamCheckTimeButtons() {
    if (window.isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;

    let rows = merchantPanel.querySelectorAll('tbody tr');
    rows.forEach(tr => {
        let actionBtn = tr.querySelector('[onclick*="changeMerchantProgress"], [onclick*="tapIncrementMerchantProgress"], [onclick*="toggleMerchantMemberLock"]');
        if (!actionBtn) return;

        let onclickStr = actionBtn.getAttribute('onclick') || '';
        let idMatch = onclickStr.match(/['"]([^'"]+)['"]/);
        if (!idMatch) return;
        let memberId = idMatch[1];

        let cells = tr.querySelectorAll('td');
        if (cells.length >= 4) {
            let checkCell = cells[3];
            let badge = checkCell.querySelector('span, button, div') || checkCell;
            if (badge && !badge.__manualCheckBound) {
                badge.style.cursor = 'pointer';
                badge.title = 'Bấm trực tiếp để check giờ hiện tại thủ công (không cộng lượt)';
                badge.classList.add('hover:bg-amber-600', 'hover:text-white', 'hover:border-amber-400', 'transition');
                badge.onclick = function (e) {
                    e.stopPropagation();
                    manualCheckMerchantTime(memberId);
                };
                badge.__manualCheckBound = true;
            }
        }
    });
}

window.manualCheckMerchantTime = manualCheckMerchantTime;
window.enhanceStandardTeamCheckTimeButtons = enhanceStandardTeamCheckTimeButtons;
