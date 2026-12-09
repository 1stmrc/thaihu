// Tên file: cai-dat-moc-luot.js
// Chức năng duy nhất: Render và lưu cấu hình Mốc Lượt đi của từng thành viên theo nhóm.

function renderModalMembersConfigRows() {
    let picker = document.getElementById('modal-team-filter-picker');
    let targetWrapper = document.getElementById('modal-members-config-scroll-area');
    if (!picker || !targetWrapper || typeof systemDatabase === 'undefined') return;
    
    let teamId = picker.value;
    targetWrapper.innerHTML = ""; 
    let team = systemDatabase.teams.find(x => x.id === teamId); 
    if (!team) return;
    
    team.memberIds.forEach(mId => { 
        let m = systemDatabase.members[mId]; 
        if (!m) return; 
        
        let fullTitle = (typeof getMemberFullDisplayTitle === 'function') ? getMemberFullDisplayTitle(m, team) : m.name;

        let block = document.createElement('div'); 
        block.className = "flex items-center justify-between bg-gray-900 p-2 rounded-lg border border-gray-750 gap-2 text-xs mt-1 shadow-sm"; 
        block.innerHTML = `
            <div class="truncate font-bold text-gray-200 flex-1 pr-2">
                <span class="truncate">${fullTitle}</span>
            </div>
            <select data-target-mid="${m.id}" class="modal-inner-max-run-select bg-gray-800 border border-gray-600 rounded p-1 text-[11px] text-yellow-400 font-bold focus:outline-none shrink-0 cursor-pointer">
                <option value="1" ${m.maxRuns === 1 ? 'selected' : ''}>Max 1 Lượt</option>
                <option value="2" ${m.maxRuns === 2 ? 'selected' : ''}>Max 2 Lượt</option>
                <option value="3" ${m.maxRuns === 3 ? 'selected' : ''}>Max 3 Lượt</option>
            </select>
        `; 
        targetWrapper.appendChild(block); 
    });
}

function saveModalMaxRunsConfiguration() {
    document.querySelectorAll('.modal-inner-max-run-select').forEach(box => { 
        let mId = box.getAttribute('data-target-mid'), maxVal = parseInt(box.value) || 3; 
        let m = systemDatabase.members[mId];
        if (m) { 
            m.maxRuns = maxVal; 
            if (m.currentRuns > maxVal) m.currentRuns = maxVal; 
        } 
    }); 
    return "Đã lưu cài đặt Mốc Lượt đi cho các tài khoản.";
}

window.renderModalMembersConfigRows = renderModalMembersConfigRows;
window.saveModalMaxRunsConfiguration = saveModalMaxRunsConfiguration;
