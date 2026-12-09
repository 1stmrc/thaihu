// Tên file: thuong-nhan-thanh-nhom-con.js
// Chức năng duy nhất: Render thanh nút chuyển đổi các nhóm con (Team A, B, C...) trong tab Thương Nhân.

function renderMerchantSubTabs(dataTeams) {
    let subTabsHolder = document.getElementById('merchant-sub-tabs-holder');
    if (!subTabsHolder || !Array.isArray(dataTeams)) return;

    subTabsHolder.innerHTML = dataTeams.map(t => {
        let isActive = t.id === activeMerchantTeamId;
        return `
            <button onclick="selectMerchantTeam('${t.id}')" class="px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer ${isActive ? 'bg-amber-600 text-white shadow-md' : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'}">
                <i class="fa-solid fa-users text-[10px] mr-1"></i>${t.name.toUpperCase()}
            </button>
        `;
    }).join('');
}

window.renderMerchantSubTabs = renderMerchantSubTabs;
