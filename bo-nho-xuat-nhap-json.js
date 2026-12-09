// Tên file: bo-nho-xuat-nhap-json.js
// Chức năng duy nhất: Xuất file JSON sao lưu toàn bộ cấu hình & Nạp khôi phục từ file JSON.

function exportFullConfigurationState() { 
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    let blob = new Blob([JSON.stringify(systemDatabase, null, 2)], { type: "application/json" }); 
    let anchor = document.createElement('a'); 
    anchor.href = URL.createObjectURL(blob); 
    anchor.download = `Backup_Thai_Hu_Farm_${Date.now()}.json`; 
    anchor.click(); 
}

function importFullConfigurationState(event) { 
    let file = event.target.files[0]; 
    if (!file) return; 
    
    let reader = new FileReader(); 
    reader.onload = function(e) { 
        try { 
            let parsed = JSON.parse(e.target.result); 
            if (parsed && parsed.teams && parsed.members) { 
                systemDatabase = parsed; 
                
                if (!systemDatabase.deoHistory) systemDatabase.deoHistory = [];
                if (!systemDatabase.lineupPresets) systemDatabase.lineupPresets = []; 
                if (!systemDatabase.currentPresetId) systemDatabase.currentPresetId = "default_blank"; 
                
                if (systemDatabase.merchantTimerDb) { 
                    localStorage.setItem('SYSTEM_MERCHANT_TIMER_HISTORY_DATABASE_V1', JSON.stringify(systemDatabase.merchantTimerDb)); 
                } else { 
                    systemDatabase.merchantTimerDb = { dailyHistory: {}, totalAllSeconds: 0, totalAllSessions: 0 }; 
                }

                activeTeamId = systemDatabase.teams[0]?.id || ""; 
                
                if (systemDatabase.materialPrice !== undefined) { 
                    localStorage.setItem('HEADER_MAT_PRICE', systemDatabase.materialPrice); 
                    let el = document.getElementById('input-material-price'); 
                    if (el) el.value = systemDatabase.materialPrice; 
                } 
                if (systemDatabase.goldRate !== undefined) { 
                    localStorage.setItem('HEADER_GOLD_RATE', systemDatabase.goldRate); 
                    let el = document.getElementById('input-gold-rate'); 
                    if (el) el.value = systemDatabase.goldRate; 
                } 
                if (systemDatabase.ticketPrice !== undefined) { 
                    localStorage.setItem('HEADER_TICKET_PRICE', systemDatabase.ticketPrice); 
                    let el = document.getElementById('input-ticket-price'); 
                    if (el) el.value = systemDatabase.ticketPrice; 
                } 
                if (systemDatabase.refundPrice !== undefined) { 
                    localStorage.setItem('HEADER_REFUND_PRICE', systemDatabase.refundPrice); 
                    let el = document.getElementById('input-refund-price'); 
                    if (el) el.value = systemDatabase.refundPrice; 
                } 
                
                if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity(); 
                if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache(); 
                if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout(); 
                
                alert("Đã nạp khôi phục cấu hình thành công!"); 
            } else { 
                alert("Tệp JSON không đúng định dạng của hệ thống!"); 
            } 
        } catch(err) { 
            alert("Lỗi đọc tệp JSON. Vui lòng kiểm tra lại file của bạn."); 
        } 
        event.target.value = "";
    }; 
    reader.readAsText(file); 
}

window.exportFullConfigurationState = exportFullConfigurationState;
window.importFullConfigurationState = importFullConfigurationState;
