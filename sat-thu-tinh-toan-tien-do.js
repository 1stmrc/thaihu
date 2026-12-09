// Tên file: sat-thu-tinh-toan-tien-do.js
// Chức năng duy nhất: Xử lý logic tiến độ thành công/thất bại theo thứ tự từng lượt, khóa acc, chuyển nhóm và tính doanh thu Sát Thủ.
// Con của file: quan-ly-sat-thu.js

function getNormalizedSatThuHistory(m) {
    if (!m) return [];
    if (Array.isArray(m.satThuRunHistory)) {
        return m.satThuRunHistory.slice(0, 3);
    }

    // Đồng bộ ngược từ dữ liệu cũ nếu chưa có mảng lịch sử thứ tự
    let s = Math.max(0, Math.min(3, parseInt(m.satThuRuns) || 0));
    let f = Math.max(0, Math.min(3 - s, parseInt(m.satThuFailedRuns) || 0));
    let history = [];
    for (let i = 0; i < s; i++) history.push('success');
    for (let i = 0; i < f; i++) history.push('fail');
    m.satThuRunHistory = history;
    return history;
}

function syncSatThuCountsFromHistory(m, history) {
    let successCount = history.filter(item => item === 'success').length;
    let failCount = history.filter(item => item === 'fail').length;
    m.satThuRunHistory = history;
    m.satThuRuns = successCount;
    m.satThuFailedRuns = failCount;
    return {
        successCount,
        failCount,
        totalUsed: history.length
    };
}

// Xử lý nút + (delta = 1: thêm lượt THÀNH CÔNG) và nút - (delta = -1: xóa lượt gần nhất bất kể TC hay TB)
function changeSatThuRunProgress(mId, delta) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;
    let m = systemDatabase.members[mId];
    if (!m) return;

    let history = getNormalizedSatThuHistory(m);

    if (delta > 0) {
        if (history.length >= 3) return;
        history.push('success');
        // Chỉ lượt THÀNH CÔNG mới cộng +1 Ngân Phiếu
        m.nganPhieu = Math.max(0, (parseInt(m.nganPhieu) || 0) + 1);
    } else if (delta < 0) {
        if (history.length === 0) return;
        let removedRun = history.pop();
        // Nếu lượt vừa xóa gần nhất là THÀNH CÔNG thì trừ lại 1 Ngân Phiếu
        if (removedRun === 'success') {
            m.nganPhieu = Math.max(0, (parseInt(m.nganPhieu) || 0) - 1);
        }
    } else {
        return;
    }

    let counts = syncSatThuCountsFromHistory(m, history);
    updateSatThuTimestampState(m, counts.totalUsed);
    syncSatThuDataAndRefreshUI();
}

// Xử lý nút +1 TB (thêm 1 lượt THẤT BẠI nối tiếp, KHÔNG cộng Ngân Phiếu/Vàng/Nguyên liệu)
function changeSatThuFailedProgress(mId, delta = 1) {
    if (typeof systemDatabase === 'undefined' || !systemDatabase.members) return;
    let m = systemDatabase.members[mId];
    if (!m) return;

    let history = getNormalizedSatThuHistory(m);

    if (delta > 0) {
        if (history.length >= 3) return;
        history.push('fail');
    } else if (delta < 0) {
        // Hỗ trợ lùi thất bại gần nhất nếu được gọi với delta < 0
        let lastFailIdx = history.lastIndexOf('fail');
        if (lastFailIdx === -1) return;
        history.splice(lastFailIdx, 1);
    } else {
        return;
    }

    let counts = syncSatThuCountsFromHistory(m, history);
    updateSatThuTimestampState(m, counts.totalUsed);
    syncSatThuDataAndRefreshUI();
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

            let history = getNormalizedSatThuHistory(m);
            let sRuns = history.filter(item => item === 'success').length;
            let fRuns = history.filter(item => item === 'fail').length;

            // Chỉ tính doanh thu, vàng, nguyên liệu và ngân phiếu dựa trên số lượt THÀNH CÔNG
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
        totalUsedRuns: totalSuccessRuns + totalFailedRuns,
        directGold: directGold,
        materials: totalMaterials,
        materialGold: materialGold,
        totalGold: totalGold,
        nganPhieu: totalNganPhieu
    };
}

window.getNormalizedSatThuHistory = getNormalizedSatThuHistory;
window.changeSatThuRunProgress = changeSatThuRunProgress;
window.changeSatThuFailedProgress = changeSatThuFailedProgress;
window.toggleSatThuLockMember = toggleSatThuLockMember;
window.moveSatThuMemberToOtherTeam = moveSatThuMemberToOtherTeam;
window.getRealtimeSatThuMetrics = getRealtimeSatThuMetrics;
