// Tên file: sat-thu-thanh-tab-team.js
// Chức năng duy nhất: Render thanh chọn sub-tab các Team tự động co giãn tràn ngang.
// Con của file: quan-ly-sat-thu.js

function renderSatThuSubTabs() {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;

    let dataTeams = systemDatabase.teams.filter(t => t.type === 'data');
    if (dataTeams.length === 0) return;

    if (!window.activeSatThuTeamId || !dataTeams.find(t => t.id === window.activeSatThuTeamId)) {
        window.activeSatThuTeamId = dataTeams[0].id;
    }

    let holder = document.getElementById('sat-thu-sub-tabs-holder');
    if (!holder) return;

    holder.innerHTML = dataTeams.map(t => {
        let isActive = t.id === window.activeSatThuTeamId;
        return `
            <button onclick="selectSatThuSubTeam('${t.id}')" class="flex-1 min-w-[42px] px-2 py-2 rounded-lg font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 overflow-hidden ${isActive ? 'bg-rose-600 text-white shadow-md border border-rose-400/50' : 'bg-[#220d14] text-rose-300/70 border border-rose-950 hover:text-white hover:bg-rose-900/50'}">
                <i class="fa-solid fa-users text-[11px] shrink-0"></i>
                <span class="truncate">${t.name.toUpperCase()}</span>
                ${isActive ? '<i class="fa-solid fa-caret-down text-sm ml-0.5 text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-bounce shrink-0"></i>' : ''}
            </button>
        `;
    }).join('');
}

function selectSatThuSubTeam(tId) {
    window.activeSatThuTeamId = tId;
    if (typeof renderSatThuMainUI === 'function') {
        renderSatThuMainUI();
    }
}

window.renderSatThuSubTabs = renderSatThuSubTabs;
window.selectSatThuSubTeam = selectSatThuSubTeam;
