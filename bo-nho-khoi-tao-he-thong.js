// Tên file: bo-nho-khoi-tao-he-thong.js
// Chức năng duy nhất: Khởi tạo Runtime DB, nạp dữ liệu gốc, lưu mẫu cấu hình cố định & khôi phục gốc.

function initSystemEngine() {
    let savedData = localStorage.getItem('V2_THAI_HU_UPGRADED_RUNTIME_DB') || localStorage.getItem('V2_THAI_HU_CUSTOM_DEFAULT_TEMPLATE') || localStorage.getItem('V2_THAI_HU_PERSIST_DB');

    if (savedData) {
        try {
            let runtimeCache = JSON.parse(savedData);
            if (runtimeCache && runtimeCache.teams && runtimeCache.members) {
                systemDatabase = runtimeCache;
                
                if (!systemDatabase.deoHistory) systemDatabase.deoHistory = [];
                if (!systemDatabase.lineupPresets) systemDatabase.lineupPresets = [];
                if (!systemDatabase.currentPresetId) systemDatabase.currentPresetId = "default_blank";

                // ĐỒNG BỘ VÀ KHÔI PHỤC DỮ LIỆU BẤM GIỜ THƯƠNG NHÂN
                if (!systemDatabase.merchantTimerDb) {
                    let rawMerchant = localStorage.getItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1') || localStorage.getItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V2');
                    if (rawMerchant) {
                        try { systemDatabase.merchantTimerDb = JSON.parse(rawMerchant); } catch(e){}
                    }
                    if (!systemDatabase.merchantTimerDb) {
                        systemDatabase.merchantTimerDb = { dailyHistory: {}, totalAllSeconds: 0, totalAllSessions: 0 };
                    }
                } else {
                    try { localStorage.setItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1', JSON.stringify(systemDatabase.merchantTimerDb)); } catch(e){}
                }

                let currentId = systemDatabase.currentPresetId;
                if (currentId !== "default_blank" && systemDatabase.lineupPresets) {
                    let preset = systemDatabase.lineupPresets.find(x => x.id === currentId);
                    let hasLineup = systemDatabase.teams.some(x => x.type === 'lineup');
                    
                    if (!hasLineup && preset && preset.setups) {
                        preset.setups.forEach(s => {
                            systemDatabase.teams.push({
                                id: 'team_' + Date.now() + Math.floor(Math.random() * 1000),
                                name: s.name,
                                type: 'lineup',
                                memberIds: [...s.memberIds]
                            });
                        });
                    }
                }

                activeTeamId = systemDatabase.teams[0]?.id || "";
                
                // ĐỒNG BỘ ƯU TIÊN BỘ NHỚ HEADER
                let sMat = localStorage.getItem('HEADER_MAT_PRICE') || systemDatabase.materialPrice || "0.25";
                let sGold = localStorage.getItem('HEADER_GOLD_RATE') || systemDatabase.goldRate || "155.000";
                let sTicket = localStorage.getItem('HEADER_TICKET_PRICE') || systemDatabase.ticketPrice || "24";
                let sRefund = localStorage.getItem('HEADER_REFUND_PRICE') || systemDatabase.refundPrice || "16";

                systemDatabase.materialPrice = sMat;
                systemDatabase.goldRate = sGold;
                systemDatabase.ticketPrice = sTicket;
                systemDatabase.refundPrice = sRefund;

                let elMat = document.getElementById('input-material-price');
                let elGold = document.getElementById('input-gold-rate');
                let elTicket = document.getElementById('input-ticket-price');
                let elRefund = document.getElementById('input-refund-price');

                if (elMat) elMat.value = sMat;
                if (elGold) elGold.value = sGold;
                if (elTicket) elTicket.value = sTicket;
                if (elRefund) elRefund.value = sRefund;
                
                if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
                if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout(); 
                
                return;
            }
        } catch(e) { 
            console.error("Lỗi khôi phục cơ sở dữ liệu:", e); 
            alert("Cảnh báo: Có lỗi khi đọc bộ nhớ! Hệ thống sẽ dừng lại để bảo vệ dữ liệu của bạn.");
            return; 
        }
    }
    
    if (typeof parseAndLoadFromPayloadTemplate === 'function') {
        parseAndLoadFromPayloadTemplate(typeof HARDCODED_FACTORY_SEED !== 'undefined' ? HARDCODED_FACTORY_SEED : []);
    }
}

function parseAndLoadFromPayloadTemplate(sourcePayload) {
    systemDatabase.teams = []; 
    systemDatabase.members = {}; 
    systemDatabase.deoHistory = []; 
    systemDatabase.lineupPresets = []; 
    systemDatabase.currentPresetId = "default_blank";
    systemDatabase.merchantTimerDb = { dailyHistory: {}, totalAllSeconds: 0, totalAllSessions: 0 };
    
    sourcePayload.forEach(t => {
        let teamId = t.id || ('team_' + Date.now() + Math.floor(Math.random() * 1000));
        let teamObj = { id: teamId, name: t.name, type: 'data', memberIds: [] };
        t.rows.forEach(r => {
            let mId = 'uid_' + Date.now() + Math.floor(Math.random() * 10000);
            systemDatabase.members[mId] = { 
                id: mId, 
                name: r.acc ? r.acc.trim() : "", 
                maxRuns: 3, 
                currentRuns: 0, 
                originalTeamId: teamId, 
                isEditing: false, 
                freeRun2: false, 
                freeRun3: false, 
                skipStatNL: false, 
                merchantRuns: 0, 
                merchantLocked: false, 
                satThuRuns: 0,
                satThuFailedRuns: 0,
                satThuRunHistory: [],
                satThuLocked: false,
                nganPhieu: 0 
            };
            teamObj.memberIds.push(mId);
        });
        while(teamObj.memberIds.length < 8) {
            let mId = 'uid_' + Date.now() + Math.floor(Math.random() * 10000);
            systemDatabase.members[mId] = { 
                id: mId, 
                name: "", 
                maxRuns: 3, 
                currentRuns: 0, 
                originalTeamId: teamId, 
                isEditing: true, 
                freeRun2: false, 
                freeRun3: false, 
                skipStatNL: false, 
                merchantRuns: 0, 
                merchantLocked: false, 
                satThuRuns: 0,
                satThuFailedRuns: 0,
                satThuRunHistory: [],
                satThuLocked: false,
                nganPhieu: 0 
            };
            teamObj.memberIds.push(mId);
        }
        systemDatabase.teams.push(teamObj);
    });
    activeTeamId = systemDatabase.teams[0]?.id || "";
    if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
    if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout(); 
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
}

function saveCurrentAsDefaultTemplate() { 
    let matPrice = document.getElementById('input-material-price');
    let gRate = document.getElementById('input-gold-rate');
    let tPrice = document.getElementById('input-ticket-price');
    let rPrice = document.getElementById('input-refund-price');

    if (matPrice) {
        systemDatabase.materialPrice = matPrice.value;
        localStorage.setItem('HEADER_MAT_PRICE', matPrice.value);
    }
    if (gRate) {
        systemDatabase.goldRate = gRate.value;
        localStorage.setItem('HEADER_GOLD_RATE', gRate.value);
    }
    if (tPrice) {
        systemDatabase.ticketPrice = tPrice.value;
        localStorage.setItem('HEADER_TICKET_PRICE', tPrice.value);
    }
    if (rPrice) {
        systemDatabase.refundPrice = rPrice.value;
        localStorage.setItem('HEADER_REFUND_PRICE', rPrice.value);
    }

    if (systemDatabase.merchantTimerDb) {
        localStorage.setItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1', JSON.stringify(systemDatabase.merchantTimerDb));
    }

    try {
        if (typeof purgeOldStorageSnapshots === 'function') purgeOldStorageSnapshots(2);
        localStorage.setItem('V2_THAI_HU_CUSTOM_DEFAULT_TEMPLATE', JSON.stringify(systemDatabase)); 
        localStorage.setItem('V2_THAI_HU_UPGRADED_RUNTIME_DB', JSON.stringify(systemDatabase)); 
    } catch (e) {
        alert("Cảnh báo bộ nhớ trình duyệt gần đầy, hãy xuất file JSON backup!");
    }
    
    if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity(); 
    if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout(); 
    
    alert("Đã lưu mẫu cấu hình cố định thành công!"); 
}

function resetToHardcodedDefault() {
    if (confirm("Khôi phục danh sách gốc ban đầu của hệ thống? Toàn bộ dữ liệu đang lưu sẽ bị xóa!")) {
        localStorage.removeItem('V2_THAI_HU_UPGRADED_RUNTIME_DB'); 
        localStorage.removeItem('V2_THAI_HU_CUSTOM_DEFAULT_TEMPLATE');
        localStorage.removeItem('V2_THAI_HU_PERSIST_DB');
        localStorage.removeItem('HEADER_MAT_PRICE');
        localStorage.removeItem('HEADER_GOLD_RATE');
        localStorage.removeItem('HEADER_TICKET_PRICE');
        localStorage.removeItem('HEADER_REFUND_PRICE');
        localStorage.removeItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1');
        if (typeof purgeOldStorageSnapshots === 'function') purgeOldStorageSnapshots(0);
        
        systemDatabase.deoHistory = []; 
        systemDatabase.lineupPresets = []; 
        systemDatabase.currentPresetId = "default_blank";
        systemDatabase.merchantTimerDb = { dailyHistory: {}, totalAllSeconds: 0, totalAllSessions: 0 };
        parseAndLoadFromPayloadTemplate(typeof HARDCODED_FACTORY_SEED !== 'undefined' ? HARDCODED_FACTORY_SEED : []);
    }
}

window.initSystemEngine = initSystemEngine;
window.parseAndLoadFromPayloadTemplate = parseAndLoadFromPayloadTemplate;
window.saveCurrentAsDefaultTemplate = saveCurrentAsDefaultTemplate;
window.resetToHardcodedDefault = resetToHardcodedDefault;
