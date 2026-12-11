// Tên file: giao-dien-cai-dat.js
// Chức năng: File tổng điều phối Cài Đặt Hệ Thống - Mở/đóng modal, chuyển tab và gọi về các module con chuyên biệt.
// Con của file: index.html

let currentActiveSettingsTabId = 'modal-tab-runs';

function openSettingsModal() { 
    if (typeof injectSettingsModalComponent === 'function') {
        injectSettingsModalComponent();
    }

    let modal = document.getElementById('settings-modal');
    if (modal) {
        modal.classList.remove('hidden'); 
    }
    
    if (typeof injectFactionSettingsTabUI === 'function') injectFactionSettingsTabUI();

    setTimeout(() => {
        let picker = document.getElementById('modal-team-filter-picker');
        if (picker && typeof systemDatabase !== 'undefined' && systemDatabase.teams) {
            let dataTeams = systemDatabase.teams.filter(x => x.type === 'data');
            picker.innerHTML = dataTeams.map(x => `<option value="${x.id}">${x.name.toUpperCase()}</option>`).join(''); 
        }

        if (typeof syncEventDataFromManager === 'function') syncEventDataFromManager();
        switchModalTab('modal-tab-runs'); 
    }, 60);
}

function closeSettingsModal() { 
    let modal = document.getElementById('settings-modal');
    if (modal) modal.classList.add('hidden'); 
}

function switchModalTab(tabId) {
    let cleanId = tabId.replace('btn-', '').replace('view-', '');
    currentActiveSettingsTabId = cleanId;

    document.querySelectorAll('.modal-tab-panel').forEach(el => el.classList.add('hidden'));
    
    let activeView = document.getElementById('view-' + cleanId) || document.getElementById(cleanId);
    if (activeView) activeView.classList.remove('hidden');
    
    document.querySelectorAll('[id^="btn-modal-tab-"]').forEach(btn => {
        btn.className = "px-3 py-1.5 text-gray-400 cursor-pointer text-center font-bold text-xs hover:text-amber-300 transition shrink-0 whitespace-nowrap flex items-center gap-1";
    });
    
    let activeBtn = document.getElementById('btn-' + cleanId);
    if (activeBtn) {
        let activeColorClass = "text-amber-400 border-amber-500";
        if (cleanId === 'modal-tab-ai') activeColorClass = "text-cyan-400 border-cyan-500";
        if (cleanId === 'modal-tab-gdrive') activeColorClass = "text-emerald-400 border-emerald-500";
        if (cleanId === 'modal-tab-lineup-header') activeColorClass = "text-purple-400 border-purple-500";

        activeBtn.className = `px-3 py-1.5 ${activeColorClass} border-b-2 cursor-pointer text-center font-bold text-xs shrink-0 whitespace-nowrap flex items-center gap-1`;
    }

    // Ẩn/hiện nút Lưu Cấu Hình ở footer nếu tab tự lưu tức thì (như Tiêu Đề Đội Hình)
    let mainCommitBtn = document.getElementById('btn-commit-settings-main');
    if (mainCommitBtn) {
        if (cleanId === 'modal-tab-lineup-header') {
            mainCommitBtn.classList.add('hidden');
        } else {
            mainCommitBtn.classList.remove('hidden');
        }
    }
    
    if (cleanId === 'modal-tab-runs' && typeof renderModalMembersConfigRows === 'function') { 
        renderModalMembersConfigRows(); 
    }
    if (cleanId === 'modal-tab-faction' && typeof renderModalFactionConfigRows === 'function') { 
        renderModalFactionConfigRows(); 
    }
    if (cleanId === 'modal-tab-colors' && typeof renderModalTeamColorsConfig === 'function') { 
        renderModalTeamColorsConfig(); 
    }
    if (cleanId === 'modal-tab-event' && typeof syncEventDataFromManager === 'function') { 
        syncEventDataFromManager(); 
    }
    if (cleanId === 'modal-tab-ai' && typeof renderModalTabAISettings === 'function') {
        renderModalTabAISettings();
    }
    if (cleanId === 'modal-tab-gdrive' && typeof renderModalTabGDriveSettings === 'function') {
        renderModalTabGDriveSettings();
    }
    if (cleanId === 'modal-tab-lineup-header' && typeof renderLineupHeaderSettingsTab === 'function') {
        renderLineupHeaderSettingsTab('modal-tab-lineup-header');
    }
}

function commitModalMaxRunBoundSettings() { 
    let noticeText = "";
    let eventView = document.getElementById('view-modal-tab-event');
    let isEventTabVisible = eventView && !eventView.classList.contains('hidden');

    if (currentActiveSettingsTabId === 'modal-tab-event' || isEventTabVisible) {
        if (typeof saveModalEventConfiguration === 'function') {
            let res = saveModalEventConfiguration();
            if (!res) return;
            noticeText = res;
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-runs') {
        if (typeof saveModalMaxRunsConfiguration === 'function') {
            noticeText = saveModalMaxRunsConfiguration();
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-faction') {
        if (typeof saveFactionSettingsConfiguration === 'function') {
            let factionLogs = saveFactionSettingsConfiguration();
            let count = factionLogs.length;
            noticeText = count > 0 ? `Đã cập nhật môn phái cho ${count} tài khoản.` : `Đã lưu cài đặt Môn Phái.`;
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-colors') {
        if (typeof saveModalTeamColorsConfiguration === 'function') {
            noticeText = saveModalTeamColorsConfiguration();
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-ai') {
        if (typeof saveAIConfigSettings === 'function') {
            saveAIConfigSettings();
            closeSettingsModal();
            return;
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-gdrive') {
        if (typeof saveGDriveConfigSettings === 'function') {
            saveGDriveConfigSettings();
            closeSettingsModal();
            return;
        }
    }
    else if (currentActiveSettingsTabId === 'modal-tab-lineup-header') {
        closeSettingsModal();
        return;
    }

    closeSettingsModal(); 

    if (typeof calculateRealtimeProfits === 'function') { calculateRealtimeProfits(); }
    if (typeof updateDeoStatisticsDisplays === 'function') { updateDeoStatisticsDisplays(); }
    if (typeof evaluateLineupsDynamicCapacity === 'function') { evaluateLineupsDynamicCapacity(); }
    if (typeof refreshUserInterfaceLayout === 'function') { refreshUserInterfaceLayout(); }
    if (typeof saveStateToMemoryCache === 'function') { saveStateToMemoryCache(); }

    if (noticeText) {
        if (typeof logUserAction === 'function') logUserAction(noticeText);
        if (typeof showSystemToastNotification === 'function') {
            showSystemToastNotification(`⚙️ ${noticeText}`, 'success');
        }
    }
}

window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;
window.switchModalTab = switchModalTab;
window.commitModalMaxRunBoundSettings = commitModalMaxRunBoundSettings;
