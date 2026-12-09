// Tên file: sat-thu-tinh-toan-tien-do.js
// Chức năng duy nhất: Xử lý logic tiến độ thành công/thất bại, khóa acc, chuyển nhóm và tính doanh thu Sát Thủ.
// Con của file: quan-ly-sat-thu.js

function changeSatThuRunProgress(mId, delta) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;
    let m = systemDatabase.members[mId];
    if (!m) return;

    let successRuns = parseInt(m.satThuRuns) || 0;
    let failedRuns = parseInt(m.satThuFailedRuns) || 0;

    // Tổng lượt (Thành công + Thất bại) không được vượt quá 3
    let maxAllowedSuccess = Math.max(0, 3 - failedRuns);
    let nextSuccess = Math.max(0, Math.min(maxAllowedSuccess, successRuns + delta));

    if (nextSuccess !== successRuns) {
        let diff = nextSuccess - successRuns;
        m.satThuRuns = nextSuccess;

        // Chỉ lượt THÀNH CÔNG mới cộng Ngân Phiếu (+1 NP / lượt)
        m.nganPhieu = Math.max(0, (parseInt(m.nganPhieu) || 0) + diff);

        updateSatThuTimestampState(m, nextSuccess + failedRuns);
        syncSatThuDataAndRefreshUI();
    }
}

function changeSatThuFailedProgress(mId, delta) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;
    let m = systemDatabase.members[mId];
    if (!m) return;

    let successRuns = parseInt(m.satThuRuns) || 0;
    let failedRuns = parseInt(m.satThuFailedRuns) || 0;

    // Tổng lượt (Thành công + Thất bại) không được vượt quá 3
    let maxAllowedFailed = Math.max(0, 3 - successRuns);
    let nextFailed = Math.max(0, Math.min(maxAllowedFailed, failedRuns + delta));

    if (nextFailed !== failedRuns) {
        m.satThuFailedRuns = nextFailed;

        // Lượt THẤT BẠI tuyệt đối KHÔNG cộng Ngân Phiếu, Vàng hay Nguyên liệu
        updateSatThuTimestampState(m, successRuns + nextFailed);
        syncSatThuDataAndRefreshUI();
    }
}

function updateSatThuTimestampState(m, totalUsedRuns) {
    let now = new Date();
    let nowMs = now.getTime();

    if (totalUsedRuns === 0) {
        delete m.satThuCheckTime;
        delete m.satThuTimestamp;
        delete m.satThuCompletedTimestamp;
    } else {
        let hh = now.getHours();
        let mm = String(now.getMinutes()).padStart(2, '0');
        m.satThuCheckTime = `${hh}h${mm}`;
        if (!m.satThuTimestamp) m.satThuTimestamp = nowMs;

        if (totalUsedRuns === 3) {
            m.satThuCompletedTimestamp = nowMs;
        } else {
            delete m.satThuCompletedTimestamp;
        }
    }
}

function toggleSatThuLockMember(mId) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;
    let m = systemDatabase.members[mId];
    if (!m) return;

    m.satThuLocked = !(m.satThuLocked === true || m.satThuLocked === "true");
    syncSatThuDataAndRefreshUI();
}

function moveSatThuMemberToOtherTeam(mId, targetTeamId) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.teams) return;
    let fromTeam = systemDatabase.teams.find(t => t.id === window.activeSatThuTeamId);
    let toTeam = systemDatabase.teams.find(t => t.id === targetTeamId);

    if (fromTeam && toTeam && fromTeam.id !== toTeam.id) {
        fromTeam.memberIds = fromTeam.memberIds.filter(id => id !== mId);
        if (!toTeam.memberIds.includes(mId)) {
            toTeam.memberIds.push(mId);
        }
        if (typeof renderSatThuTableRows === 'function') renderSatThuTableRows();
        if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    }
}

function syncSatThuDataAndRefreshUI() {
    if (typeof renderSatThuTableRows === 'function') renderSatThuTableRows();
    if (typeof updateSatThuStatsDashboardUI === 'function') updateSatThuStatsDashboardUI();
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
    if (typeof calculateComprehensiveProfitsRealtime === 'function') calculateComprehensiveProfitsRealtime();
}

function getRealtimeSatThuMetrics() {
    let matPrice = (typeof systemDatabase !== 'undefined' && systemDatabase.materialPrice) ? parseFloat(systemDatabase.materialPrice) : 0.3;
    let isEvent = (typeof EventManager !== 'undefined' && typeof EventManager.isEventCurrentlyActiveGMT7 === 'function')
        ? EventManager.isEventCurrentlyActiveGMT7()
        : (typeof isEventCurrentlyActiveGMT7 === 'function' ? isEventCurrentlyActiveGMT7() : false);

    let totalSuccessRuns = 0;
    let totalFailedRuns = 0;
    let totalNganPhieu = 0;

    if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
        Object.values(systemDatabase.members).forEach(m => {
            if (!m || !m.name) return;
            if (m.satThuLocked === true || m.satThuLocked === "true") return;

            // Chỉ tính doanh thu dựa trên số lượt THÀNH CÔNG (satThuRuns)
            let sRuns = parseInt(m.satThuRuns) || 0;
            let fRuns = parseInt(m.satThuFailedRuns) || 0;

            totalSuccessRuns += sRuns;
            totalFailedRuns += fRuns;
            totalNganPhieu += sRuns;
        });
    }

    let directGold = totalSuccessRuns * 1.2;
    let totalMaterials = isEvent ? (totalSuccessRuns * 18) : 0;
    let materialGold = totalMaterials * matPrice;
    let totalGold = directGold + materialGold;

    return {
        runs: totalSuccessRuns,
        failedRuns: totalFailedRuns,
        directGold: directGold,
        materials: totalMaterials,
        materialGold: materialGold,
        totalGold: totalGold,
        nganPhieu: totalNganPhieu
    };
}

window.changeSatThuRunProgress = changeSatThuRunProgress;
window.changeSatThuFailedProgress = changeSatThuFailedProgress;
window.toggleSatThuLockMember = toggleSatThuLockMember;
window.moveSatThuMemberToOtherTeam = moveSatThuMemberToOtherTeam;
window.getRealtimeSatThuMetrics = getRealtimeSatThuMetrics;
