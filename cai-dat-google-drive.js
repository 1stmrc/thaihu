// Tên file: cai-dat-google-drive.js
// Chức năng: Cấu hình kết nối Google Drive qua Google Apps Script Web App, sao lưu dữ liệu theo ngày lên mây thay cho Local
// Lưu trữ vào localStorage: THAIHU_GDRIVE_CONFIG

const GDRIVE_CONFIG_STORAGE_KEY = 'THAIHU_GDRIVE_CONFIG_V1';

function getSavedGDriveConfig() {
    try {
        const raw = localStorage.getItem(GDRIVE_CONFIG_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
        scriptWebAppUrl: '',
        folderName: 'ThaiHu_Data',
        folderId: '',
        secretKey: '',
        syncMode: 'manual', // 'manual' | 'daily_reset' | 'realtime'
        lastSyncTime: 'Chưa đồng bộ lần nào'
    };
}

function renderModalTabGDriveSettings() {
    const container = document.getElementById('modal-tab-gdrive');
    if (!container) return;

    const cfg = getSavedGDriveConfig();

    container.innerHTML = `
        <div class="space-y-3 text-xs text-gray-200 pr-1">
            <!-- Link cầu nối Google Apps Script -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-emerald-400 uppercase">1. Link Cầu Nối Apps Script</label>
                    <span class="text-[10px] px-2 py-0.5 rounded font-bold ${cfg.scriptWebAppUrl ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' : 'bg-gray-800 text-gray-400'}">
                        ${cfg.scriptWebAppUrl ? 'Đã gắn Link' : 'Chưa kết nối'}
                    </span>
                </div>
                <input type="text" id="gd-cfg-url" value="${cfg.scriptWebAppUrl}" placeholder="https://script.google.com/macros/s/.../exec" class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-cyan-300 font-mono text-[11px] focus:border-emerald-500 focus:outline-none">
                <p class="text-[10px] text-gray-400 leading-relaxed">
                    * Dán đường link Web App đã Deploy từ Google Apps Script để web tự tạo file JSON theo ngày lên Drive của bạn.
                </p>
            </div>

            <!-- Thư mục & Mã bảo mật -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <label class="block text-[11px] font-bold text-emerald-400 uppercase">2. Thư Mục & Bảo Mật Drive</label>
                
                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[10px] text-gray-400 mb-1">Tên Thư Mục Drive:</label>
                        <input type="text" id="gd-cfg-folder-name" value="${cfg.folderName}" placeholder="ThaiHu_Data" class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2 py-1.5 text-white font-semibold text-[11px] focus:border-emerald-500 focus:outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] text-gray-400 mb-1">Mã Bảo Mật (Tùy chọn):</label>
                        <input type="password" id="gd-cfg-secret" value="${cfg.secretKey}" placeholder="Mật khẩu API..." class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2 py-1.5 text-amber-300 font-mono text-[11px] focus:border-emerald-500 focus:outline-none">
                    </div>
                </div>

                <div>
                    <label class="block text-[10px] text-gray-400 mb-1">ID Thư Mục Drive (Để trống sẽ tự tạo thư mục mới):</label>
                    <input type="text" id="gd-cfg-folder-id" value="${cfg.folderId}" placeholder="Ví dụ: 1A2B3C4D5E6F..." class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-gray-300 font-mono text-[11px] focus:border-emerald-500 focus:outline-none">
                </div>
            </div>

            <!-- Chế độ tự động sao lưu -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <label class="block text-[11px] font-bold text-emerald-400 uppercase">3. Chế Độ Đồng Bộ Đám Mây</label>
                <select id="gd-cfg-sync-mode" class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-amber-300 font-bold focus:border-emerald-500 focus:outline-none cursor-pointer">
                    <option value="manual" ${cfg.syncMode === 'manual' ? 'selected' : ''}>Thủ công (Chỉ lưu khi bấm nút Sao Lưu)</option>
                    <option value="daily_reset" ${cfg.syncMode === 'daily_reset' ? 'selected' : ''}>Tự động sao lưu trước khi Reset Ngày</option>
                    <option value="realtime" ${cfg.syncMode === 'realtime' ? 'selected' : ''}>Tự động đẩy lên Drive sau mỗi lần thay đổi (Debounce 5s)</option>
                </select>

                <div class="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-800/80">
                    <span>Lần đồng bộ cuối:</span>
                    <span id="gd-last-sync-label" class="text-cyan-400 font-mono">${cfg.lastSyncTime}</span>
                </div>
            </div>

            <!-- Các nút thao tác trực tiếp -->
            <div class="grid grid-cols-2 gap-2">
                <button type="button" onclick="pushBackupToGoogleDrive()" class="bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 text-[11px]">
                    <i class="fa-solid fa-cloud-arrow-up"></i> Đẩy Lên Drive
                </button>
                <button type="button" onclick="pullBackupFromGoogleDrive()" class="bg-blue-700 hover:bg-blue-600 text-white font-bold py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 text-[11px]">
                    <i class="fa-solid fa-cloud-arrow-down"></i> Kéo Từ Drive Về
                </button>
            </div>

            <button type="button" onclick="saveGDriveConfigSettings()" class="w-full bg-amber-600 hover:bg-amber-500 text-white font-black py-2 rounded-xl shadow transition cursor-pointer uppercase tracking-wider text-xs">
                <i class="fa-solid fa-floppy-disk mr-1"></i> Lưu Cấu Hình Google Drive
            </button>
        </div>
    `;
}

function saveGDriveConfigSettings() {
    const oldCfg = getSavedGDriveConfig();
    const newCfg = {
        scriptWebAppUrl: (document.getElementById('gd-cfg-url')?.value || '').trim(),
        folderName: (document.getElementById('gd-cfg-folder-name')?.value || 'ThaiHu_Data').trim(),
        folderId: (document.getElementById('gd-cfg-folder-id')?.value || '').trim(),
        secretKey: (document.getElementById('gd-cfg-secret')?.value || '').trim(),
        syncMode: document.getElementById('gd-cfg-sync-mode')?.value || 'manual',
        lastSyncTime: oldCfg.lastSyncTime
    };
    localStorage.setItem(GDRIVE_CONFIG_STORAGE_KEY, JSON.stringify(newCfg));
    if (typeof logUserAction === 'function') logUserAction('Đã lưu cấu hình đồng bộ Google Drive.');
    alert('✅ Đã lưu cấu hình Google Drive!');
}

async function pushBackupToGoogleDrive(silent = false) {
    const cfg = getSavedGDriveConfig();
    if (!cfg.scriptWebAppUrl) {
        if (!silent) alert('⚠️ Bạn chưa nhập Link Web App Google Apps Script!');
        return;
    }
    if (typeof systemDatabase === 'undefined') return;

    const todayStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'
    }).format(new Date());

    const payload = {
        action: 'saveDailyBackup',
        secretKey: cfg.secretKey,
        folderName: cfg.folderName,
        folderId: cfg.folderId,
        fileName: `ThaiHu_${todayStr}.json`,
        date: todayStr,
        data: systemDatabase
    };

    try {
        const resp = await fetch(cfg.scriptWebAppUrl, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        const nowStr = new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
        cfg.lastSyncTime = nowStr;
        localStorage.setItem(GDRIVE_CONFIG_STORAGE_KEY, JSON.stringify(cfg));

        const lbl = document.getElementById('gd-last-sync-label');
        if (lbl) lbl.textContent = nowStr;

        if (!silent) alert(`✅ Đã sao lưu file ThaiHu_${todayStr}.json lên Google Drive thành công!`);
    } catch (err) {
        if (!silent) alert('❌ Lỗi khi gửi dữ liệu lên Google Drive: ' + err.message);
    }
}

async function pullBackupFromGoogleDrive() {
    const cfg = getSavedGDriveConfig();
    if (!cfg.scriptWebAppUrl) {
        alert('⚠️ Bạn chưa nhập Link Web App Google Apps Script!');
        return;
    }

    try {
        const url = `${cfg.scriptWebAppUrl}?action=getLatestBackup&folderName=${encodeURIComponent(cfg.folderName)}&folderId=${encodeURIComponent(cfg.folderId)}&secretKey=${encodeURIComponent(cfg.secretKey)}&t=${Date.now()}`;
        const resp = await fetch(url);
        const result = await resp.json();

        if (result && result.data) {
            if (confirm(`Tìm thấy bản sao lưu ngày [${result.date || 'Mới nhất'}] trên Drive. Bạn có muốn ghi đè dữ liệu hiện tại trên máy không?`)) {
                systemDatabase = result.data;
                if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
                if (typeof evaluateLineupsDynamicCapacity === 'function') evaluateLineupsDynamicCapacity();
                if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout();
                alert('✅ Đã khôi phục dữ liệu từ Google Drive thành công!');
            }
        } else {
            alert('⚠️ Không tìm thấy dữ liệu sao lưu nào trên Google Drive.');
        }
    } catch (err) {
        alert('❌ Lỗi khi tải dữ liệu từ Google Drive: ' + err.message);
    }
}

window.renderModalTabGDriveSettings = renderModalTabGDriveSettings;
window.saveGDriveConfigSettings = saveGDriveConfigSettings;
window.pushBackupToGoogleDrive = pushBackupToGoogleDrive;
window.pullBackupFromGoogleDrive = pullBackupFromGoogleDrive;
window.getSavedGDriveConfig = getSavedGDriveConfig;

// Nối hàm đẩy Drive của file này vào tên chuẩn mà module sync tự động tìm
window.pushToGoogleDrive = pushBackupToGoogleDrive;
