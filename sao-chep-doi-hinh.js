// Tên file: sao-chep-doi-hinh.js
// Chức năng: File độc lập chuyên xử lý nút [Copy Team] và [Xóa Tất Cả TK] cho bất kỳ đội hình xếp (Lineup) nào.

function clearAllMembersInCurrentLineup() {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams || !activeTeamId) return;

    let currentTeam = systemDatabase.teams.find(t => t.id === activeTeamId);
    if (!currentTeam || currentTeam.type !== 'lineup') return;

    currentTeam.memberIds = Array(8).fill("");

    if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
    if (typeof refreshUserInterfaceLayout === 'function') {
        refreshUserInterfaceLayout();
    } else {
        if (typeof renderNavigationSubTabs === 'function') renderNavigationSubTabs();
        if (typeof renderActiveWorkspacePanel === 'function') renderActiveWorkspacePanel();
    }
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

    showLineupCopyToast("Đã làm trống toàn bộ 8 ô của đội hình [" + currentTeam.name.toUpperCase() + "]");
}

function toggleCopyLineupDropdown(btnElement) {
    let existingMenu = document.getElementById('lineup-copy-dropdown-menu');
    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    let otherLineupTeams = systemDatabase.teams.filter(t => t.type === 'lineup' && t.id !== activeTeamId);

    let menu = document.createElement('div');
    menu.id = 'lineup-copy-dropdown-menu';
    menu.className = "absolute right-0 mt-1.5 w-52 bg-gray-900 border border-purple-500/70 rounded-lg shadow-2xl z-50 py-1 text-xs overflow-hidden";

    if (otherLineupTeams.length === 0) {
        menu.innerHTML = `<div class="px-3 py-2 text-gray-500 italic text-[11px]">Không có đội hình nào khác để copy</div>`;
    } else {
        let header = `<div class="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-400 border-b border-gray-800 bg-gray-950/80">Chọn đội hình cần copy đè:</div>`;
        let itemsHtml = otherLineupTeams.map(sourceTeam => {
            let count = (sourceTeam.memberIds || []).filter(id => id && id.trim() !== "").length;
            return `
                <button type="button"
                    onclick="executeOverwriteCopyLineup('${sourceTeam.id}')"
                    class="w-full text-left px-3 py-2 hover:bg-purple-600/30 text-gray-200 hover:text-white flex items-center justify-between transition cursor-pointer">
                    <span class="font-bold truncate"><i class="fa-solid fa-shuffle text-purple-400 mr-1.5 text-[10px]"></i>${sourceTeam.name.toUpperCase()}</span>
                    <span class="text-[10px] text-gray-400 font-mono bg-gray-800 px-1.5 py-0.5 rounded">${count}/8</span>
                </button>
            `;
        }).join('');
        menu.innerHTML = header + itemsHtml;
    }

    btnElement.parentElement.appendChild(menu);

    setTimeout(() => {
        document.addEventListener('click', function closeMenuOnOutsideClick(e) {
            if (!menu.contains(e.target) && e.target !== btnElement && !btnElement.contains(e.target)) {
                menu.remove();
                document.removeEventListener('click', closeMenuOnOutsideClick);
            }
        });
    }, 10);
}

function executeOverwriteCopyLineup(sourceTeamId) {
    let menu = document.getElementById('lineup-copy-dropdown-menu');
    if (menu) menu.remove();

    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams || !activeTeamId) return;

    let targetTeam = systemDatabase.teams.find(t => t.id === activeTeamId);
    let sourceTeam = systemDatabase.teams.find(t => t.id === sourceTeamId);

    if (!targetTeam || !sourceTeam || targetTeam.type !== 'lineup') return;

    let copiedSlots = [...(sourceTeam.memberIds || [])];
    while (copiedSlots.length < 8) {
        copiedSlots.push("");
    }
    targetTeam.memberIds = copiedSlots.slice(0, 8);

    if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
    if (typeof refreshUserInterfaceLayout === 'function') {
        refreshUserInterfaceLayout();
    } else {
        if (typeof renderNavigationSubTabs === 'function') renderNavigationSubTabs();
        if (typeof renderActiveWorkspacePanel === 'function') renderActiveWorkspacePanel();
    }
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

    showLineupCopyToast(`Đã copy nguyên đội hình [${sourceTeam.name.toUpperCase()}] sang [${targetTeam.name.toUpperCase()}]`);
}

function renderLineupActionButtonsHtml() {
    return `
        <div id="lineup-copy-clear-toolbar" class="inline-flex items-center gap-1.5 relative">
            <button type="button" onclick="toggleCopyLineupDropdown(this)"
                class="bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/60 px-2.5 py-1 rounded-md text-[11px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm"
                title="Copy toàn bộ đội hình từ team khác đè vào team này">
                <i class="fa-solid fa-copy"></i> Copy Team
            </button>
            <button type="button" onclick="clearAllMembersInCurrentLineup()"
                class="bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/60 px-2.5 py-1 rounded-md text-[11px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm"
                title="Xóa trống tất cả 8 tài khoản trong đội hình này">
                <i class="fa-solid fa-eraser"></i> Xóa Tất Cả TK
            </button>
        </div>
    `;
}

function showLineupCopyToast(msg) {
    if (typeof showSystemToastNotification === 'function') {
        showSystemToastNotification(msg, 'success');
        return;
    }
    let toast = document.createElement('div');
    toast.className = "fixed bottom-16 left-1/2 -translate-x-1/2 bg-purple-600 text-white font-bold px-3.5 py-1.5 rounded-lg text-[11px] z-50 shadow-2xl";
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
}

window.clearAllMembersInCurrentLineup = clearAllMembersInCurrentLineup;
window.toggleCopyLineupDropdown = toggleCopyLineupDropdown;
window.executeOverwriteCopyLineup = executeOverwriteCopyLineup;
window.renderLineupActionButtonsHtml = renderLineupActionButtonsHtml;

// TỰ ĐỘNG GẮN 2 NÚT VÀO CỘT LẮP ĐỘI HÌNH MỖI KHI BẢNG ĐƯỢC VẼ
(function autoInjectLineupButtons() {
    function injectButtonsToHeader() {
        let viewport = document.getElementById('active-panel-view-viewport');
        if (!viewport) return;
        if (document.getElementById('lineup-copy-clear-toolbar')) return;

        let thList = viewport.querySelectorAll('thead th');
        thList.forEach(function(th) {
            if (th.textContent && th.textContent.toUpperCase().includes('LẮP ĐỘI HÌNH')) {
                th.classList.remove('w-[190px]', 'w-[210px]');
                th.classList.add('w-[330px]');
                th.innerHTML = 
                    '<div class="flex items-center justify-between gap-2">' +
                        '<span class="whitespace-nowrap">LẮP ĐỘI HÌNH</span>' +
                        renderLineupActionButtonsHtml() +
                    '</div>';
            }
        });
    }

    let observer = new MutationObserver(injectButtonsToHeader);
    document.addEventListener('DOMContentLoaded', function() {
        let vp = document.getElementById('active-panel-view-viewport');
        if (vp) {
            observer.observe(vp, { childList: true, subtree: true });
            injectButtonsToHeader();
        }
    });
    setInterval(injectButtonsToHeader, 400);
})();
