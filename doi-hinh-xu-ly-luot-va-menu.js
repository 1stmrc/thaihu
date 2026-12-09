// Tên file: doi-hinh-xu-ly-luot-va-menu.js
// Chức năng: Tăng giảm tiến độ (+4 NP/lượt), điều phối +1 Team / -1 Team và xử lý chọn/đóng/mở menu bot

function adjustRunsCounter(memberId, step) {
    let m = systemDatabase.members[memberId];
    if (!m) return;
    let oldRuns = m.currentRuns;
    let targetValue = oldRuns + step;
    if (Math.sign(targetValue) === -1) return;
    if (Math.sign(targetValue - m.maxRuns) === 1 && Math.sign(step) === 1) {
        if (typeof logUserAction === 'function') {
            logUserAction('Tài khoản [ ' + m.name + ' ] đã chạm giới hạn ' + m.maxRuns + ' lượt Thái Hư/ngày!');
        } else {
            alert('Đã chạm giới hạn ' + m.maxRuns + ' lượt cấu hình ngày!');
        }
        return;
    }

    let actualStep = targetValue - oldRuns;
    let currentNP = (m.nganPhieu !== undefined && m.nganPhieu !== null) ? parseInt(m.nganPhieu) || 0 : 0;
    currentNP += (actualStep * 4);

    if (Math.sign(targetValue - oldRuns) === 1) {
        for (let r = oldRuns + 1; r !== targetValue + 1; r++) {
            if (r === 2 && (m.payModeL2 || 'np50') === 'np50') currentNP -= 50;
            if (r === 3 && (m.payModeL3 || 'np50') === 'np50') currentNP -= 50;
        }
    } else if (Math.sign(targetValue - oldRuns) === -1) {
        for (let r = oldRuns; r !== targetValue; r--) {
            if (r === 2 && (m.payModeL2 || 'np50') === 'np50') currentNP += 50;
            if (r === 3 && (m.payModeL3 || 'np50') === 'np50') currentNP += 50;
        }
    }

    m.nganPhieu = currentNP;
    m.currentRuns = targetValue;
    if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
    if (typeof renderNavigationSubTabs === 'function') renderNavigationSubTabs();
    renderActiveWorkspacePanel();
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

    if (typeof logUserAction === 'function') {
        logUserAction('Tiến độ Thái Hư [ ' + m.name + ' ]: ' + m.currentRuns + '/' + m.maxRuns + ' lượt (Ngân Phiếu: ' + m.nganPhieu + ')');
    }
}

function toggleCustomCascadeDropdown(e, key) {
    e.stopPropagation();
    let menu = document.getElementById('cascade_dropdown_' + key);
    let allMenus = document.querySelectorAll('.cascade-menu-root');
    allMenus.forEach(function(m) {
        if (m !== menu) m.classList.add('hidden');
    });
    if (menu) menu.classList.toggle('hidden');
}

function selectMemberFromCascade(teamId, slotIndex, selectedMemberId) {
    let allMenus = document.querySelectorAll('.cascade-menu-root');
    allMenus.forEach(function(m) { m.classList.add('hidden'); });

    if (typeof handleLineupSelectChange === 'function') {
        handleLineupSelectChange(teamId, slotIndex, selectedMemberId);
    }
}

document.addEventListener('click', function() {
    let allMenus = document.querySelectorAll('.cascade-menu-root');
    allMenus.forEach(function(m) { m.classList.add('hidden'); });
});

function incrementAllLineupTeamRuns(teamId) {
    let team = systemDatabase.teams.find(function(t) { return t.id === teamId; });
    if (!team || !team.memberIds) return;

    let updatedCount = 0;
    team.memberIds.forEach(function(mId) {
        if (!mId) return;
        let m = systemDatabase.members[mId];
        if (m && m.currentRuns !== m.maxRuns && Math.sign(m.currentRuns - m.maxRuns) === -1) {
            adjustRunsCounter(m.id, 1);
            updatedCount++;
        }
    });

    if (updatedCount !== 0) {
        if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
        if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout();
        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

        if (typeof logUserAction === 'function') {
            logUserAction('Đã +1 lượt đi cho toàn bộ [ ' + team.name.toUpperCase() + ' ] (' + updatedCount + ' tài khoản)');
        }
    }
}

function decrementAllLineupTeamRuns(teamId) {
    let team = systemDatabase.teams.find(function(t) { return t.id === teamId; });
    if (!team || !team.memberIds) return;

    let updatedCount = 0;
    team.memberIds.forEach(function(mId) {
        if (!mId) return;
        let m = systemDatabase.members[mId];
        if (m && Math.sign(m.currentRuns) === 1) {
            adjustRunsCounter(m.id, -1);
            updatedCount++;
        }
    });

    if (updatedCount !== 0) {
        if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
        if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout();
        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();

        if (typeof logUserAction === 'function') {
            logUserAction('Đã -1 lượt đi cho toàn bộ [ ' + team.name.toUpperCase() + ' ] (' + updatedCount + ' tài khoản)');
        }
    }
}

function handleLineupSelectChange(teamId, slotIndex, selectedMemberId) {
    if (typeof bindSelectionToLineupIndexSlot === 'function') {
        bindSelectionToLineupIndexSlot(teamId, slotIndex, selectedMemberId);
    }

    if (typeof logUserAction === 'function') {
        let m = systemDatabase && systemDatabase.members ? systemDatabase.members[selectedMemberId] : null;
        let teamObj = systemDatabase && systemDatabase.teams ? systemDatabase.teams.find(function(x) { return x.id === teamId; }) : null;
        let teamName = teamObj ? teamObj.name.toUpperCase() : "ĐỘI HÌNH XẾP";

        if (m && m.name) {
            logUserAction('Gán tài khoản [ ' + m.name + ' ] vào ' + teamName + ' (Vị trí ' + (slotIndex + 1) + ')');
        } else {
            logUserAction('Bỏ gán tài khoản khỏi ' + teamName + ' (Vị trí ' + (slotIndex + 1) + ')');
        }
    }
}

window.adjustRunsCounter = adjustRunsCounter;
window.toggleCustomCascadeDropdown = toggleCustomCascadeDropdown;
window.selectMemberFromCascade = selectMemberFromCascade;
window.incrementAllLineupTeamRuns = incrementAllLineupTeamRuns;
window.decrementAllLineupTeamRuns = decrementAllLineupTeamRuns;
window.handleLineupSelectChange = handleLineupSelectChange;
