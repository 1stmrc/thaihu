// Tên file: sat-thu-tinh-toan.js
// Chức năng: Động cơ toán học thuần túy cho Thống Kê Sát Thủ (tính lượt, hoàn thành cả TC+TB, tốc độ, vàng, NL, tích lũy SK và quy đổi VNĐ).
// Con của file: index.html (Nạp đầu tiên trong nhóm Sát Thủ)

const SAT_THU_STORAGE_KEY = 'SYSTEM_SAT_THU_ANALYTICS_V1';
let isSatThuExcludeGold = false; // Đổi thành true nếu mặc định chỉ tính NL, bỏ vàng 1.11v

function isSatThuEventSessionActive() {
    let now = new Date();
    let dayOfWeek = now.getDay();
    let isTargetDay = (dayOfWeek >= 1 && dayOfWeek <= 4);
    let hour = now.getHours();
    let isTargetHour = (hour >= 20 && hour <= 23);
    return {
        isEventTime: isTargetDay && isTargetHour,
        dayOfWeek: dayOfWeek,
        hour: hour
    };
}

function getSatThuGoldRateVnd() {
    let goldRateEl = document.getElementById('input-gold-rate');
    let rawRateStr = goldRateEl ? goldRateEl.value : "";
    if (!rawRateStr && typeof systemDatabase !== 'undefined' && systemDatabase.goldRate) {
        rawRateStr = String(systemDatabase.goldRate);
    }
    if (!rawRateStr) {
        rawRateStr = localStorage.getItem('HEADER_GOLD_RATE') || "155.000";
    }
    let cleanRate = parseFloat(String(rawRateStr).replace(/\./g, '').replace(/,/g, ''));
    return (!isNaN(cleanRate) && cleanRate > 0) ? cleanRate : 155000;
}

function getSatThuMemberRunBreakdown(m) {
    if (!m) return { successRuns: 0, failRuns: 0, totalUsedRuns: 0 };

    if (typeof getNormalizedSatThuHistory === 'function') {
        let hist = getNormalizedSatThuHistory(m);
        let s = hist.filter(item => item === 'success').length;
        let f = hist.filter(item => item === 'fail').length;
        return {
            successRuns: s,
            failRuns: f,
            totalUsedRuns: hist.length
        };
    }

    if (Array.isArray(m.satThuRunHistory)) {
        let hist = m.satThuRunHistory.slice(0, 3);
        let s = hist.filter(item => item === 'success').length;
        let f = hist.filter(item => item === 'fail').length;
        return {
            successRuns: s,
            failRuns: f,
            totalUsedRuns: hist.length
        };
    }

    let s = Math.max(0, Math.min(3, parseInt(m.satThuRuns) || 0));
    let f = Math.max(0, Math.min(3 - s, parseInt(m.satThuFailedRuns) || 0));
    return {
        successRuns: s,
        failRuns: f,
        totalUsedRuns: s + f
    };
}

function getSatThuMasterAnalyticsData() {
    let matPrice = (typeof systemDatabase !== 'undefined' && systemDatabase.materialPrice) ? parseFloat(systemDatabase.materialPrice) : 0.3;
    let goldRateVnd = getSatThuGoldRateVnd();

    let isEventToday = false;
    if (typeof EventManager !== 'undefined' && typeof EventManager.isEventCurrentlyActiveGMT7 === 'function') {
        isEventToday = EventManager.isEventCurrentlyActiveGMT7();
    } else if (typeof isEventCurrentlyActiveGMT7 === 'function') {
        isEventToday = isEventCurrentlyActiveGMT7();
    }

    let memberList = [];
    if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
        memberList = Object.values(systemDatabase.members).filter(m => m && m.name && !m.satThuLocked);
    }

    let totalAccs = memberList.length;
    let maxPossibleRuns = totalAccs * 3;
    let totalSuccessRuns = 0;
    let totalFailedRuns = 0;
    let totalUsedRunsAll = 0;
    let completed3RunsCount = 0;
    let timestampsList = [];

    memberList.forEach(m => {
        let stats = getSatThuMemberRunBreakdown(m);
        totalSuccessRuns += stats.successRuns;
        totalFailedRuns += stats.failRuns;
        totalUsedRunsAll += stats.totalUsedRuns;

        // Tài khoản đi đủ 3 lượt (kể cả có lượt thất bại) được tính là ĐÃ XONG 3/3
        if (stats.totalUsedRuns >= 3) {
            completed3RunsCount++;
        }

        if (m.satThuTimestamp) {
            timestampsList.push(m.satThuTimestamp);
        }
    });

    let remainingAccs = Math.max(0, totalAccs - completed3RunsCount);
    // Phần trăm tiến độ công việc dựa trên tổng số lượt đã thực hiện (TC + TB)
    let percent = maxPossibleRuns > 0 ? Math.round((totalUsedRunsAll / maxPossibleRuns) * 100) : 0;

    // TÀI CHÍNH HÔM NAY: CHỈ TÍNH TRÊN SỐ LƯỢT THÀNH CÔNG (TUYỆT ĐỐI KHÔNG CỘNG CHO LƯỢT THẤT BẠI)
    let todayDirectGold = isSatThuExcludeGold ? 0 : (totalSuccessRuns * 1.11);
    let todayMaterials = isEventToday ? (totalSuccessRuns * 12) : 0;

    let todayMaterialGold = todayMaterials * matPrice;
    let todayTotalGold = todayDirectGold + todayMaterialGold;
    let todayTotalVnd = Math.round((todayTotalGold / 1000) * goldRateVnd);
    let todayNganPhieu = totalSuccessRuns;

    let avgAccFormatted = "--:--";
    let avgTotalFormatted = "--:--";

    if (timestampsList.length >= 2 && completed3RunsCount > 0) {
        timestampsList.sort((a, b) => a - b);
        let firstMs = timestampsList[0];
        let lastMs = timestampsList[timestampsList.length - 1];
        let elapsedSeconds = Math.max(60, Math.round((lastMs - firstMs) / 1000));

        let secPerAcc = Math.round(elapsedSeconds / completed3RunsCount);
        let mAcc = Math.floor(secPerAcc / 60);
        let sAcc = secPerAcc % 60;
        avgAccFormatted = `${mAcc}p ${sAcc.toString().padStart(2, '0')}s`;

        let totalEstimatedSec = secPerAcc * totalAccs;
        let mTotal = Math.floor(totalEstimatedSec / 60);
        let sTotal = totalEstimatedSec % 60;
        avgTotalFormatted = `${mTotal}p ${sTotal.toString().padStart(2, '0')}s`;
    }

    let eventTotalGold = todayTotalGold;
    let eventTotalMaterials = todayMaterials;

    try {
        let evConfig = (typeof EventManager !== 'undefined') ? EventManager.getActiveEvent() : null;
        let startDate = evConfig?.startDate || localStorage.getItem('EVENT_START_DATE') || "";
        let endDate = evConfig?.endDate || localStorage.getItem('EVENT_END_DATE') || "";

        let historyIndex = JSON.parse(localStorage.getItem('THAIHU_HISTORY_INDEX') || '[]');
        let todayStr = new Date().toLocaleDateString('sv-SE');

        historyIndex.forEach(dayStr => {
            if (dayStr !== todayStr && (!startDate || dayStr >= startDate) && (!endDate || dayStr <= endDate)) {
                let snap = localStorage.getItem('THAIHU_SNAPSHOT_' + dayStr);
                if (snap) {
                    let parsed = JSON.parse(snap);
                    if (parsed && parsed.systemDatabase && parsed.systemDatabase.members) {
                        let daySuccessRuns = 0;
                        Object.values(parsed.systemDatabase.members).forEach(oldM => {
                            if (oldM && !oldM.satThuLocked) {
                                let oldStats = getSatThuMemberRunBreakdown(oldM);
                                daySuccessRuns += oldStats.successRuns;
                            }
                        });
                        let dayGold = isSatThuExcludeGold ? 0 : (daySuccessRuns * 1.11);
                        let dayNL = daySuccessRuns * 12;
                        let dayPrice = parseFloat(parsed.settings?.materialPrice || matPrice);
                        eventTotalGold += (dayGold + (dayNL * dayPrice));
                        eventTotalMaterials += dayNL;
                    }
                }
            }
        });
    } catch (err) {
        console.error("Lỗi tính tổng sự kiện:", err);
    }

    let eventTotalVnd = Math.round((eventTotalGold / 1000) * goldRateVnd);

    return {
        totalAccs: totalAccs,
        maxPossibleRuns: maxPossibleRuns,
        totalDoneRuns: totalUsedRunsAll,
        totalSuccessRuns: totalSuccessRuns,
        totalFailedRuns: totalFailedRuns,
        completedAccs: completed3RunsCount,
        remainingAccs: remainingAccs,
        percent: percent,

        todayGold: todayTotalGold,
        todayVnd: todayTotalVnd,
        todayMaterials: todayMaterials,
        nganPhieu: todayNganPhieu,

        eventTotalGold: eventTotalGold,
        eventTotalVnd: eventTotalVnd,
        eventTotalMaterials: eventTotalMaterials,

        avgTimePerAcc: avgAccFormatted,
        avgTimeToCompleteAll: avgTotalFormatted
    };
}

function toggleSatThuExcludeGold(isChecked) {
    isSatThuExcludeGold = isChecked;
    if (typeof updateSatThuStatsDashboardUI === 'function') {
        updateSatThuStatsDashboardUI();
    }
    if (typeof calculateComprehensiveProfitsRealtime === 'function') {
        calculateComprehensiveProfitsRealtime();
    }
}

window.isSatThuEventSessionActive = isSatThuEventSessionActive;
window.getSatThuMasterAnalyticsData = getSatThuMasterAnalyticsData;
window.toggleSatThuExcludeGold = toggleSatThuExcludeGold;
