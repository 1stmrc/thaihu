// Tên file: sao-chep-doi-hinh.js
// Chức năng: File độc lập chuyên xử lý nút [Copy Team] (hiển thị bảng lưới ô kiểu Rubik chọn thẳng, không bị che, không cần cuộn) và [Xóa Tất Cả TK] cho Đội Hình Xếp.

/**
 * 1. Xóa sạch tất cả tài khoản trong team Lineup đang mở (đưa về 8 ô trống)
 */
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

/**
 * 2. Bật/Tắt bảng lưới kiểu Rubik hiển thị toàn bộ các team đội hình để bấm chọn ngay
 */
function toggleCopyLineupDropdown(btnElement) {
    let existingOverlay = document.getElementById('lineup-rubik-copy-overlay');
    if (existingOverlay) {
        existingOverlay.remove();
        return;
    }

    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    // Lọc tất cả các team Lineup khác (ngoại trừ team đang đứng hiện tại)
    let otherLineupTeams = systemDatabase.teams.filter(t => t.type === 'lineup' && t.id !== activeTeamId);
    let currentTeam = systemDatabase.teams.find(t => t.id === activeTeamId);
    let currentName = currentTeam ? currentTeam.name.toUpperCase() : "HIỆN TẠI";

    // Tính tọa độ ngay dưới nút bấm để bảng nổi lên trên cùng, không bao giờ bị khung bảng che khuất
    let rect = btnElement.getBoundingClientRect();
    let topPos = Math.min(rect.bottom + 8, window.innerHeight - 280);
    let leftPos = Math.max(16, Math.min(rect.left, window.innerWidth - 440));

    let overlay = document.createElement('div');
    overlay.id = 'lineup-rubik-copy-overlay';
    overlay.className = "fixed inset-0 z-[99999] bg-black/40 backdrop-blur-[1px]";
    overlay.onclick = function(e) {
        if (e.target === overlay) overlay.remove();
    };

    let board = document.createElement('div');
    board.style.top = topPos + 'px';
    board.style.left = leftPos + 'px';
    board.className = "fixed w-[420px] max-w-[94vw] bg-gray-950 border-2 border-purple-500 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] p-3.5 text-xs select-none";

    let gridContentHtml = "";
    if (otherLineupTeams.length === 0) {
        gridContentHtml = `<div class="py-6 text-center text-gray-500 italic">Không có đội hình nào khác để copy</div>`;
    } else {
        let cellsHtml = otherLineupTeams.map(sourceTeam => {
            let count = (sourceTeam.memberIds || []).filter(id => id && id.trim() !== "").length;
            let badgeColor = count === 8
                ? "text-emerald-400 bg-emerald-950/80 border-emerald-500/40"
                : (count > 0 ? "text-amber-300 bg-amber-950/80 border-amber-500/40" : "text-gray-500 bg-gray-900 border-gray-800");

            return `
                <button type="button"
                    onclick="executeOverwriteCopyLineup('${sourceTeam.id}')"
                    class="group flex flex-col items-center justify-center p-2 rounded-xl bg-gray-900 hover:bg-purple-600 border border-gray-700 hover:border-purple-300 transition-all cursor-pointer shadow active:scale-95">
                    <div class="flex items-center gap-1 font-black text-gray-100 group-hover:text-white text-xs truncate max-w-full">
                        <i class="fa-solid fa-shuffle text-purple-400 group-hover:text-white text-[10px]"></i>
                        <span class="truncate">${sourceTeam.name.toUpperCase()}</span>
                    </div>
                    <span class="mt-1 text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border ${badgeColor} group-hover:bg-purple-800 group-hover:text-white group-hover:border-purple-300">
                        ${count}/8
                    </span>
                </button>
            `;
        }).join('');

        gridContentHtml = `<div class="grid grid-cols-4 gap-2">${cellsHtml}</div>`;
    }

    board.innerHTML = `
        <div class="flex items-center justify-between pb-2.5 mb-2.5 border-b border-gray-800">
            <div class="flex items-center gap-1.5 font-black text-purple-300 uppercase tracking-wide text-[11px]">
                <i class="fa-solid fa-table-cells text-amber-400"></i>
                <span>Chọn đội hình nguồn đổ vào [${currentName}]</span>
            </div>
            <button type="button" onclick="document.getElementById('lineup-rubik-copy-overlay').remove()"
                class="w-6 h-6 rounded-lg bg-gray-800 hover:bg-rose-600 text-gray-400 hover:text-white flex items-center justify-center transition cursor-pointer">
                <i class="fa-solid fa-xmark text-xs"></i>
            </button>
        </div>
        ${gridContentHtml}
    `;

    overlay.appendChild(board);
    document.body.appendChild(overlay);
}

/**
 * 3. Đổ toàn bộ đội hình nguồn vào team hiện tại (Ghi đè thẳng, giữ nguyên ô trống, không hỏi)
 */
function executeOverwriteCopyLineup(sourceTeamId) {
    let overlay = document.getElementById('lineup-rubik-copy-overlay');
    if (overlay) overlay.remove();

    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams || !activeTeamId) return;

    let targetTeam = systemDatabase.teams.find(t => t.id === activeTeamId);
    let sourceTeam = systemDatabase.teams.find(t => t.id === sourceTeamId);

    if (!targetTeam || !sourceTeam || targetTeam.type !== 'lineup') return;

    // Sao chép mảng độc lập để sửa team mới không làm thay đổi team nguồn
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

/**
 * 4. Tạo cụm HTML 2 nút bấm gọn gàng (không bị cắt chữ trên cột Lắp Đội Hình)
 */
function renderLineupActionButtonsHtml() {
    return `
        <div id="lineup-copy-clear-toolbar" class="inline-flex items-center gap-1 shrink-0">
            <button type="button" onclick="toggleCopyLineupDropdown(this)"
                class="bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/70 px-2 py-0.5 rounded text-[10px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm whitespace-nowrap"
                title="Mở bảng chọn đội hình khác để copy đè vào team này">
                <i class="fa-solid fa-table-cells"></i> Copy Team
            </button>
            <button type="button" onclick="clearAllMembersInCurrentLineup()"
                class="bg-rose-600/30 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/70 px-2 py-0.5 rounded text-[10px] font-bold transition flex items-center gap-1 cursor-pointer shadow-sm whitespace-nowrap"
                title="Xóa trống tất cả 8 tài khoản trong đội hình này">
                <i class="fa-solid fa-eraser"></i> Xóa Hết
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
    toast.className = "fixed bottom-16 left-1/2 -translate-x-1/2 bg-purple-600 text-white font-bold px-3.5 py-1.5 rounded-lg text-[11px] z-[100000] shadow-2xl";
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
}

window.clearAllMembersInCurrentLineup = clearAllMembersInCurrentLineup;
window.toggleCopyLineupDropdown = toggleCopyLineupDropdown;
window.executeOverwriteCopyLineup = executeOverwriteCopyLineup;
window.renderLineupActionButtonsHtml = renderLineupActionButtonsHtml;

// Tự động gắn 2 nút vào cột LẮP ĐỘI HÌNH và nới rộng cột cho vừa vặn
(function autoInjectLineupButtons() {
    function injectButtonsToHeader() {
        let viewport = document.getElementById('active-panel-view-viewport');
        if (!viewport) return;
        if (document.getElementById('lineup-copy-clear-toolbar')) return;

        let thList = viewport.querySelectorAll('thead th');
        thList.forEach(function(th) {
            if (th.textContent && th.textContent.toUpperCase().includes('LẮP ĐỘI HÌNH')) {
                th.classList.remove('w-[190px]', 'w-[210px]');
                th.classList.add('w-[285px]');
                th.innerHTML =
                    '<div class="flex items-center justify-between gap-1.5">' +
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
