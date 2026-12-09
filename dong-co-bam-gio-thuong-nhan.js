// Tên file: dong-co-bam-gio-thuong-nhan.js
// Chức năng: Động cơ lõi bấm giờ Thương Nhân - Cơ chế Timestamp Diff siêu nhẹ, tự động chốt phiên 15p (có chốt chặn chống lặp vô tận), tính thời gian trải dài thực tế, phục hồi khi tải lại/đóng tab và liên kết gọi về 4 module con.
// Con của file: index.html (Nạp sau sua-xoa-phien-thuong-nhan.js).

let merchantTimerState = {
    isRunning: false,
    sessionStartTimeStr: null,
    sessionStartMs: null,
    accumulatedSecondsToday: 0,
    intervalId: null,
    chunkIntervalSec: 15 * 60 // 15 phút = 900s
};

/* ==========================================================================
   KHỐI 1: ĐỊNH DẠNG THỜI GIAN & TÍNH ĐỘ DÀI TRẢI DÀI THỰC TẾ
   ========================================================================== */
function formatTimerDigits(totalSecs) {
    let s = Math.max(0, Math.floor(totalSecs || 0));
    let hrs = Math.floor(s / 3600);
    let mins = Math.floor((s % 3600) / 60);
    let secs = s % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatDurationReadable(totalSecs) {
    let s = Math.max(0, Math.floor(totalSecs || 0));
    let hrs = Math.floor(s / 3600);
    let mins = Math.floor((s % 3600) / 60);
    if (hrs > 0) return `${hrs}h ${mins}p`;
    return `${mins} phút`;
}

function calculateSpanSeconds(firstTimeStr, lastTimeStr, fallbackTotalSec = 0) {
    if (!firstTimeStr || !lastTimeStr || firstTimeStr === '--:--' || lastTimeStr === '--:--') {
        return fallbackTotalSec;
    }
    try {
        let p1 = firstTimeStr.split(':').map(Number);
        let p2 = lastTimeStr.split(':').map(Number);
        if (p1.length >= 2 && p2.length >= 2 && !isNaN(p1[0]) && !isNaN(p2[0])) {
            let s1 = (p1[0] * 3600) + (p1[1] * 60) + (p1[2] || 0);
            let s2 = (p2[0] * 3600) + (p2[1] * 60) + (p2[2] || 0);
            let diff = s2 - s1;
            if (diff < 0) diff += 86400;
            return Math.max(diff, fallbackTotalSec);
        }
    } catch (e) {}
    return fallbackTotalSec;
}

/* ==========================================================================
   KHỐI 2: ĐỘNG CƠ CHỐT PHIÊN 15P & TÍNH TỔNG GIÂY
   ========================================================================== */
function catchUpMerchantSessionChunks() {
    if (!merchantTimerState.isRunning || !merchantTimerState.sessionStartMs) return;

    let startMs = Number(merchantTimerState.sessionStartMs);
    let nowMs = Date.now();

    // Chặn đứng nếu timestamp lỗi hoặc lệch quá 24 tiếng
    if (isNaN(startMs) || startMs <= 0 || (nowMs - startMs) > 86400000) {
        merchantTimerState.isRunning = false;
        merchantTimerState.sessionStartMs = null;
        merchantTimerState.sessionStartTimeStr = null;
        localStorage.removeItem(MERCHANT_TIMER_RUNNING_KEY);
        return;
    }

    let elapsedSec = Math.floor((nowMs - startMs) / 1000);
    let loopGuard = 0;

    while (elapsedSec >= merchantTimerState.chunkIntervalSec && loopGuard < 48) {
        loopGuard++;
        let chunkEndMs = merchantTimerState.sessionStartMs + (merchantTimerState.chunkIntervalSec * 1000);
        let chunkStartTimeStr = merchantTimerState.sessionStartTimeStr;
        let chunkEndTimeStr = getTimeStringGMT7(new Date(chunkEndMs));

        saveSingleChunkSession(chunkStartTimeStr, chunkEndTimeStr, merchantTimerState.chunkIntervalSec);

        merchantTimerState.sessionStartMs = chunkEndMs;
        merchantTimerState.sessionStartTimeStr = chunkEndTimeStr;
        elapsedSec = Math.floor((nowMs - merchantTimerState.sessionStartMs) / 1000);
    }

    recalculateTodayTotalSeconds();

    let todayStr = getTodayStringGMT7();
    localStorage.setItem(MERCHANT_TIMER_RUNNING_KEY, JSON.stringify({
        isRunning: true,
        date: todayStr,
        lastHeartbeatMs: nowMs,
        sessionStartMs: merchantTimerState.sessionStartMs,
        sessionStartTimeStr: merchantTimerState.sessionStartTimeStr
    }));
}

function toggleMerchantMasterTimer() {
    if (merchantTimerState.isRunning) {
        stopMerchantMasterTimer(true);
    } else {
        startMerchantMasterTimer();
    }
}

function startMerchantMasterTimer() {
    if (merchantTimerState.isRunning) return;

    let todayStr = getTodayStringGMT7();
    let nowTimeStr = getTimeStringGMT7();
    let db = getMerchantTimerDatabase();
    let dayData = db.dailyHistory[todayStr] || ensureTodayHistoryRecord();

    if (!dayData.firstStartTime || dayData.firstStartTime === '--:--') {
        dayData.firstStartTime = nowTimeStr;
        dayData.firstStartMs = Date.now();
        saveMerchantTimerDatabase(db);
    }

    merchantTimerState.isRunning = true;
    merchantTimerState.sessionStartTimeStr = nowTimeStr;
    merchantTimerState.sessionStartMs = Date.now();

    recalculateTodayTotalSeconds();

    if (merchantTimerState.intervalId) clearInterval(merchantTimerState.intervalId);

    merchantTimerState.intervalId = setInterval(() => {
        let currentDay = getTodayStringGMT7();
        if (currentDay !== todayStr) {
            stopMerchantMasterTimer(false);
            startMerchantMasterTimer();
            return;
        }
        if (!document.hidden) {
            catchUpMerchantSessionChunks();
            if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
        }
    }, 1000);

    if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
    if (typeof logUserAction === 'function') logUserAction("Bắt đầu bấm giờ Thương Nhân");
}

function saveSingleChunkSession(startTimeStr, endTimeStr, durationSec) {
    if (durationSec <= 3) return;

    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();
    let dayData = db.dailyHistory[todayStr] || ensureTodayHistoryRecord();

    if (!dayData.firstStartTime || dayData.firstStartTime === '--:--') {
        dayData.firstStartTime = startTimeStr || getTimeStringGMT7();
        dayData.firstStartMs = Date.now() - (durationSec * 1000);
    }

    let sessionObj = {
        id: 'sess_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        startTime: startTimeStr,
        endTime: endTimeStr,
        seconds: durationSec
    };

    if (!dayData.sessions) dayData.sessions = [];
    dayData.sessions.push(sessionObj);
    dayData.sessionsCount = dayData.sessions.length;
    dayData.lastEndTime = endTimeStr;
    dayData.lastEndMs = Date.now();

    saveMerchantTimerDatabase(db);
    refreshAccountStatsForToday();
}

function stopMerchantMasterTimer(isManual = false) {
    if (!merchantTimerState.isRunning) return;

    if (merchantTimerState.intervalId) {
        clearInterval(merchantTimerState.intervalId);
        merchantTimerState.intervalId = null;
    }

    catchUpMerchantSessionChunks();

    let nowMs = Date.now();
    let elapsedCurrent = Math.floor((nowMs - merchantTimerState.sessionStartMs) / 1000);
    let nowTimeStr = getTimeStringGMT7();

    if (elapsedCurrent > 3) {
        saveSingleChunkSession(merchantTimerState.sessionStartTimeStr, nowTimeStr, elapsedCurrent);
    }

    merchantTimerState.isRunning = false;
    merchantTimerState.sessionStartTimeStr = null;
    merchantTimerState.sessionStartMs = null;

    localStorage.removeItem(MERCHANT_TIMER_RUNNING_KEY);
    recalculateTodayTotalSeconds();
    if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();

    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    if (typeof logUserAction === 'function') {
        logUserAction(`Đã dừng bấm giờ Thương Nhân. Tổng thời gian hôm nay: ${formatTimerDigits(merchantTimerState.accumulatedSecondsToday)}`);
    }
}

function recalculateTodayTotalSeconds() {
    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();

    Object.values(db.dailyHistory || {}).forEach(d => {
        if (d && d.sessions && d.sessions.length > 0) {
            if (!d.firstStartTime || d.firstStartTime === '--:--') {
                d.firstStartTime = d.sessions[0].startTime;
            }
            if (!d.lastEndTime || d.lastEndTime === '--:--') {
                d.lastEndTime = d.sessions[d.sessions.length - 1].endTime;
            }
        }
    });

    let dayData = db.dailyHistory[todayStr];
    if (!dayData) return;

    let sumSavedSec = 0;
    if (dayData.sessions && Array.isArray(dayData.sessions)) {
        dayData.sessions.forEach(s => { sumSavedSec += (parseInt(s.seconds) || 0); });
    }

    let activeRunningSec = 0;
    if (merchantTimerState.isRunning && merchantTimerState.sessionStartMs) {
        activeRunningSec = Math.max(0, Math.floor((Date.now() - merchantTimerState.sessionStartMs) / 1000));
    }

    dayData.totalSeconds = sumSavedSec + activeRunningSec;
    dayData.sessionsCount = dayData.sessions ? dayData.sessions.length : 0;

    let allSec = 0;
    let allSess = 0;
    Object.values(db.dailyHistory).forEach(d => {
        allSec += (d.totalSeconds || 0);
        allSess += (d.sessionsCount || 0);
    });
    db.totalAllSeconds = allSec;
    db.totalAllSessions = allSess;

    saveMerchantTimerDatabase(db);
    merchantTimerState.accumulatedSecondsToday = dayData.totalSeconds;
}

/* ==========================================================================
   KHỐI 3: PHỤC HỒI TRẠNG THÁI, LIÊN KẾT THÁI HƯ & SỰ KIỆN TRÌNH DUYỆT
   ========================================================================== */
function recoverRunningTimerStateOnLoad() {
    try {
        let raw = localStorage.getItem(MERCHANT_TIMER_RUNNING_KEY);
        if (!raw) return;
        let saved = JSON.parse(raw);
        if (!saved || !saved.isRunning) return;

        let todayStr = getTodayStringGMT7();
        let startMs = Number(saved.sessionStartMs);
        if (saved.date === todayStr && !isNaN(startMs) && startMs > 0 && (Date.now() - startMs) < 86400000) {
            merchantTimerState.sessionStartTimeStr = saved.sessionStartTimeStr;
            merchantTimerState.sessionStartMs = startMs;
            merchantTimerState.isRunning = true;

            catchUpMerchantSessionChunks();

            if (merchantTimerState.intervalId) clearInterval(merchantTimerState.intervalId);
            merchantTimerState.intervalId = setInterval(() => {
                if (!document.hidden) {
                    catchUpMerchantSessionChunks();
                    if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
                }
            }, 1000);

            if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
        } else {
            localStorage.removeItem(MERCHANT_TIMER_RUNNING_KEY);
        }
    } catch (e) {
        localStorage.removeItem(MERCHANT_TIMER_RUNNING_KEY);
    }
}

function hookThaihuLineupTimerAutoStop() {
    if (typeof window.toggleTeamTimer === 'function' && !window.toggleTeamTimer.__merchantHooked) {
        let originalToggleTimer = window.toggleTeamTimer;
        window.toggleTeamTimer = function(teamId) {
            if (merchantTimerState.isRunning) {
                stopMerchantMasterTimer(false);
                if (typeof logUserAction === 'function') {
                    logUserAction("Đã tự động chốt phiên Thương Nhân do bắt đầu bấm giờ Thái Hư.");
                }
            }
            return originalToggleTimer.apply(this, arguments);
        };
        window.toggleTeamTimer.__merchantHooked = true;
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        if (typeof injectMerchantTimerWidget === 'function') injectMerchantTimerWidget();
        recoverRunningTimerStateOnLoad();
    });
} else {
    if (typeof injectMerchantTimerWidget === 'function') injectMerchantTimerWidget();
    recoverRunningTimerStateOnLoad();
}

document.addEventListener('visibilitychange', () => {
    if (!document.hidden && merchantTimerState.isRunning) {
        catchUpMerchantSessionChunks();
        if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
    }
});

window.addEventListener('focus', () => {
    if (merchantTimerState.isRunning) {
        catchUpMerchantSessionChunks();
        if (typeof updateMerchantTimerDisplay === 'function') updateMerchantTimerDisplay();
    }
});

window.addEventListener('beforeunload', () => {
    if (merchantTimerState.isRunning) {
        catchUpMerchantSessionChunks();
        let nowMs = Date.now();
        let elapsed = Math.floor((nowMs - merchantTimerState.sessionStartMs) / 1000);
        if (elapsed > 3) {
            saveSingleChunkSession(merchantTimerState.sessionStartTimeStr, getTimeStringGMT7(), elapsed);
        }
    }
});

setInterval(hookThaihuLineupTimerAutoStop, 1000);

window.merchantTimerState = merchantTimerState;
window.formatTimerDigits = formatTimerDigits;
window.formatDurationReadable = formatDurationReadable;
window.calculateSpanSeconds = calculateSpanSeconds;
window.catchUpMerchantSessionChunks = catchUpMerchantSessionChunks;
window.toggleMerchantMasterTimer = toggleMerchantMasterTimer;
window.startMerchantMasterTimer = startMerchantMasterTimer;
window.stopMerchantMasterTimer = stopMerchantMasterTimer;
window.recalculateTodayTotalSeconds = recalculateTodayTotalSeconds;
window.hookThaihuLineupTimerAutoStop = hookThaihuLineupTimerAutoStop;
