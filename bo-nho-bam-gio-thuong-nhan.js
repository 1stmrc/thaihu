// Tên file: bo-nho-bam-gio-thuong-nhan.js
// Chức năng: Quản lý giờ chuẩn Hà Nội (GMT+7), đọc/ghi Database lịch sử bấm giờ Thương Nhân, khởi tạo bản ghi ngày mới và thống kê số acc hoàn thành.
// Con của file: index.html (Nạp đầu tiên trong cụm Bấm Giờ Thương Nhân).

const MERCHANT_TIMER_STORAGE_KEY = 'SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V2';
const MERCHANT_TIMER_RUNNING_KEY = 'SYSTEM_MERCHANT_TIMER_RUNNING_HEARTBEAT_V2';

function getNowGMT7() {
    let now = new Date();
    let utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utcMs + (3600000 * 7));
}

function getTodayStringGMT7() {
    let gmt7 = getNowGMT7();
    let y = gmt7.getFullYear();
    let m = String(gmt7.getMonth() + 1).padStart(2, '0');
    let d = String(gmt7.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`; }  function getTimeStringGMT7(dateObj = null) { let gmt7 = dateObj ? new Date(dateObj.getTime() + (dateObj.getTimezoneOffset() * 60000) + (3600000 * 7)) : getNowGMT7(); let hh = String(gmt7.getHours()).padStart(2, '0'); let mm = String(gmt7.getMinutes()).padStart(2, '0'); let ss = String(gmt7.getSeconds()).padStart(2, '0'); return `${hh}:${mm}:${ss}`;
}

function getMerchantTimerDatabase() {
    if (typeof systemDatabase !== 'undefined' && systemDatabase.merchantTimerDb && systemDatabase.merchantTimerDb.dailyHistory) {
        return systemDatabase.merchantTimerDb;
    }
    try {
        let raw = localStorage.getItem(MERCHANT_TIMER_STORAGE_KEY);
        if (raw) {
            let parsed = JSON.parse(raw);
            if (typeof systemDatabase !== 'undefined') systemDatabase.merchantTimerDb = parsed;
            return parsed;
        }
    } catch (e) {
        console.error("Lỗi đọc DB Timer Thương Nhân:", e);
    }
    let defaultDb = { dailyHistory: {}, totalAllSeconds: 0, totalAllSessions: 0 };
    if (typeof systemDatabase !== 'undefined') systemDatabase.merchantTimerDb = defaultDb;
    return defaultDb;
}

function saveMerchantTimerDatabase(db) {
    try {
        if (typeof systemDatabase !== 'undefined') {
            systemDatabase.merchantTimerDb = db;
        }
        localStorage.setItem(MERCHANT_TIMER_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
        console.error("Lỗi lưu DB Timer Thương Nhân:", e);
    }
}

function ensureTodayHistoryRecord() {
    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();
    if (!db.dailyHistory[todayStr]) {
        db.dailyHistory[todayStr] = {
            date: todayStr,
            firstStartTime: null,
            lastEndTime: null,
            firstStartMs: null,
            lastEndMs: null,
            totalSeconds: 0,
            sessionsCount: 0,
            completedAccounts: 0,
            totalRuns: 0,
            sessions: []
        };
        saveMerchantTimerDatabase(db);
    } else if (!db.dailyHistory[todayStr].sessions) {
        db.dailyHistory[todayStr].sessions = [];
    }
    return db.dailyHistory[todayStr];
}

function refreshAccountStatsForToday() {
    let todayStr = getTodayStringGMT7();
    let db = getMerchantTimerDatabase();
    let dayData = db.dailyHistory[todayStr];
    if (!dayData) return;

    let completedAccs = 0;
    let totalRuns = 0;
    if (typeof systemDatabase !== 'undefined' && systemDatabase.members) {
        Object.values(systemDatabase.members).forEach(m => {
            if (m && !m.merchantLocked) {
                let runs = parseInt(m.merchantRuns) || 0;
                totalRuns += runs;
                if (runs >= 3) completedAccs++;
            }
        });
    }
    dayData.completedAccounts = completedAccs;
    dayData.totalRuns = totalRuns;
    saveMerchantTimerDatabase(db);
}

window.MERCHANT_TIMER_STORAGE_KEY = MERCHANT_TIMER_STORAGE_KEY;
window.MERCHANT_TIMER_RUNNING_KEY = MERCHANT_TIMER_RUNNING_KEY;
window.getNowGMT7 = getNowGMT7;
window.getTodayStringGMT7 = getTodayStringGMT7;
window.getTimeStringGMT7 = getTimeStringGMT7;
window.getMerchantTimerDatabase = getMerchantTimerDatabase;
window.saveMerchantTimerDatabase = saveMerchantTimerDatabase;
window.ensureTodayHistoryRecord = ensureTodayHistoryRecord;
window.refreshAccountStatsForToday = refreshAccountStatsForToday;
