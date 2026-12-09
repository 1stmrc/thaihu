// Tên file: bo-nho-snapshot-ngay.js
// Chức năng duy nhất: Quản lý ngày GMT+7, lưu trữ Runtime + Snapshot ngày, chống tràn bộ nhớ 5MB, tự chốt sổ 00:00 & kích hoạt đồng bộ Google Drive (nếu bật).

function getVietnamCurrentDateString() {
    return new Intl.DateTimeFormat('en-CA', { 
        timeZone: 'Asia/Ho_Chi_Minh', 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    }).format(new Date());
}

function purgeOldStorageSnapshots(keepDaysCount = 3) {
    try {
        let snapshotKeys = Object.keys(localStorage)
            .filter(k => k.startsWith('THAIHU_SNAPSHOT_'))
            .sort();
        while (snapshotKeys.length > keepDaysCount) {
            let oldestKey = snapshotKeys.shift();
            if (oldestKey) localStorage.removeItem(oldestKey);
        }
    } catch (e) {}
}

function saveStateToMemoryCache() {
    let matPrice = document.getElementById('input-material-price');
    let gRate = document.getElementById('input-gold-rate');
    let tPrice = document.getElementById('input-ticket-price');
    let rPrice = document.getElementById('input-refund-price');

    if (matPrice) {
        systemDatabase.materialPrice = matPrice.value;
        try { localStorage.setItem('HEADER_MAT_PRICE', matPrice.value); } catch(e){}
    }
    if (gRate) {
        systemDatabase.goldRate = gRate.value;
        try { localStorage.setItem('HEADER_GOLD_RATE', gRate.value); } catch(e){}
    }
    if (tPrice) {
        systemDatabase.ticketPrice = tPrice.value;
        try { localStorage.setItem('HEADER_TICKET_PRICE', tPrice.value); } catch(e){}
    }
    if (rPrice) {
        systemDatabase.refundPrice = rPrice.value;
        try { localStorage.setItem('HEADER_REFUND_PRICE', rPrice.value); } catch(e){}
    }

    if (systemDatabase.merchantTimerDb) {
        try { localStorage.setItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1', JSON.stringify(systemDatabase.merchantTimerDb)); } catch(e){}
    }

    // 1. Lưu bản runtime V2 đang chạy (ưu tiên tối đa)
    try {
        localStorage.setItem('V2_THAI_HU_UPGRADED_RUNTIME_DB', JSON.stringify(systemDatabase));
    } catch (e) {
        purgeOldStorageSnapshots(1);
        try { localStorage.setItem('V2_THAI_HU_UPGRADED_RUNTIME_DB', JSON.stringify(systemDatabase)); } catch(err){}
    }

    // 2. Lưu snapshot riêng cho từng ngày theo giờ GMT+7 Hà Nội (giữ tối đa 3 ngày)
    const todayStr = getVietnamCurrentDateString();
    try {
        purgeOldStorageSnapshots(3);
        const dailySnapshotPackage = {
            saveDate: todayStr,
            lastUpdated: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
            systemDatabase: systemDatabase,
            settings: {
                materialPrice: localStorage.getItem('HEADER_MAT_PRICE') || "0.25",
                goldRate: localStorage.getItem('HEADER_GOLD_RATE') || "155.000",
                ticketPrice: localStorage.getItem('HEADER_TICKET_PRICE') || "24",
                refundPrice: localStorage.getItem('HEADER_REFUND_PRICE') || "16"
            }
        };
        localStorage.setItem('THAIHU_SNAPSHOT_' + todayStr, JSON.stringify(dailySnapshotPackage));

        let historyDays = JSON.parse(localStorage.getItem('THAIHU_HISTORY_INDEX') || '[]');
        if (!historyDays.includes(todayStr)) {
            historyDays.push(todayStr);
            if (historyDays.length > 7) historyDays = historyDays.slice(-7);
            localStorage.setItem('THAIHU_HISTORY_INDEX', JSON.stringify(historyDays));
        }
        localStorage.setItem('THAIHU_LAST_ACTIVE_DAY', todayStr);
    } catch (quotaErr) {
        purgeOldStorageSnapshots(0);
    }

    // 3. Tự động đẩy lên Google Drive (nếu người dùng đang bật chế độ Realtime - Debounce 5 giây tránh spam mạng)
    if (typeof getSavedGDriveConfig === 'function' && getSavedGDriveConfig().syncMode === 'realtime') {
        clearTimeout(window._gdAutoSyncDebounceTimer);
        window._gdAutoSyncDebounceTimer = setTimeout(() => {
            if (typeof pushBackupToGoogleDrive === 'function') {
                pushBackupToGoogleDrive(true);
            }
        }, 5000);
    }
}

function checkAndAutoSnapshotEndOfDay() {
    const todayStr = getVietnamCurrentDateString();
    const lastActiveDay = localStorage.getItem('THAIHU_LAST_ACTIVE_DAY');
    if (lastActiveDay && lastActiveDay !== todayStr) {
        localStorage.setItem('THAIHU_LAST_ACTIVE_DAY', todayStr);
    } else if (!lastActiveDay) {
        localStorage.setItem('THAIHU_LAST_ACTIVE_DAY', todayStr);
    }
}

setInterval(checkAndAutoSnapshotEndOfDay, 30000);
checkAndAutoSnapshotEndOfDay();

window.getVietnamCurrentDateString = getVietnamCurrentDateString;
window.purgeOldStorageSnapshots = purgeOldStorageSnapshots;
window.saveStateToMemoryCache = saveStateToMemoryCache;
window.checkAndAutoSnapshotEndOfDay = checkAndAutoSnapshotEndOfDay;
