// Tên file: khung-nhap-bien-so.js
// Chức năng: Render giao diện khung Header 50/50 và gọi các module chức năng con về hoạt động.
// Con của file: index.html (Được nạp trực tiếp vào thẻ div #injection-header-container trong index.html).

function injectHeaderComponent() {
    let container = document.getElementById('injection-header-container');
    if (!container) return;

    // 1. GỌI MODULE LẤY DỮ LIỆU ĐÃ LƯU
    let config = (typeof getSavedHeaderConfigValues === 'function')
        ? getSavedHeaderConfigValues()
        : {
            matPrice: localStorage.getItem('HEADER_MAT_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.materialPrice ? systemDatabase.materialPrice : "0.25"),
            goldRate: localStorage.getItem('HEADER_GOLD_RATE') || (typeof systemDatabase !== 'undefined' && systemDatabase.goldRate ? systemDatabase.goldRate : "155.000"),
            ticketPrice: localStorage.getItem('HEADER_TICKET_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.ticketPrice ? systemDatabase.ticketPrice : "24"),
            refundPrice: localStorage.getItem('HEADER_REFUND_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.refundPrice ? systemDatabase.refundPrice : "16")
        };

    // 2. GỌI MODULE KIỂM TRA TRẠNG THÁI GẬP/MỞ
    let isCollapsed = (typeof isHeaderCollapsedState === 'function')
        ? isHeaderCollapsedState()
        : (localStorage.getItem('HEADER_COLLAPSED_STATE') === 'true');

    // 3. LẤY HTML CỤM NÚT LIỀN KHỐI [ẨN/HIỆN POPUP | ⚙️] TỪ FILE ĐỘC LẬP
    let popupSplitControlHTML = (typeof buildPopupSplitControlButtonHTML === 'function')
        ? buildPopupSplitControlButtonHTML()
        : `
            <div id="master-popup-split-control-group" class="inline-flex items-stretch rounded overflow-hidden shadow-sm select-none" onclick="event.stopPropagation()">
                <button type="button" id="btn-master-toggle-popups" onclick="if(typeof toggleMasterFloatingPopups==='function') toggleMasterFloatingPopups()" class="bg-gray-700/90 hover:bg-gray-600 text-amber-300 border-gray-600/70 px-2 py-0.5 text-[11px] font-bold flex items-center gap-1 transition border border-r-0 rounded-l cursor-pointer" title="Ẩn toàn bộ popup hoặc hiện các popup được phép ở Tab này">
                    <i id="master-toggle-popups-icon" class="fa-solid fa-eye-slash"></i>
                    <span id="master-toggle-popups-text">Ẩn Popup</span>
                </button>
                <button type="button" id="btn-master-popup-settings" onclick="if(typeof openPopupVisibilitySettingsModal==='function') openPopupVisibilitySettingsModal()" class="bg-gray-800 hover:bg-gray-600 text-gray-300 hover:text-amber-300 border-gray-600/70 px-1.5 py-0.5 text-[11px] font-bold flex items-center justify-center transition border rounded-r cursor-pointer" title="Cài đặt chọn Popup được phép hiện theo từng Tab">
                    <i class="fa-solid fa-gear"></i>
                </button>
            </div>
        `;

    // 4. RENDER GIAO DIỆN HEADER
    container.innerHTML = `
        <header id="system-main-header-box" class="shrink-0 bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-xl shadow-xl mb-2.5 z-10 select-none transition-all duration-200">
            
            <!-- THANH ĐIỀU KHIỂN THU GỌN / MỞ RỘNG HEADER & CỤM NÚT POPUP -->
            <div id="header-top-control-bar" class="flex items-center justify-between pb-1 ${isCollapsed ? '' : 'border-b border-gray-700/60 mb-2'} cursor-pointer" onclick="toggleHeaderCollapseState()" title="Nhấn để Ẩn/Hiện toàn bộ khung cấu hình biến số">
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-sliders text-amber-400 text-xs"></i>
                    <span class="text-gray-300 font-bold text-xs uppercase tracking-wide">CẤU HÌNH BIẾN SỐ &amp; HỆ THỐNG</span>
                    <span id="header-mini-status-preview" class="text-[11px] text-gray-400 font-mono ${isCollapsed ? 'inline-block' : 'hidden'}">
                        (Giá NL: <b class="text-yellow-400">${config.matPrice}</b> | 1K Vàng: <b class="text-green-400">${config.goldRate}</b> | Vé: <b class="text-red-400">${config.ticketPrice}</b>)
                    </span>
                </div>

                <div class="flex items-center gap-1.5" onclick="event.stopPropagation()">
                    <!-- CỤM NÚT LIỀN KHỐI [ẨN/HIỆN POPUP | ⚙️] -->
                    ${popupSplitControlHTML}

                    <!-- NÚT THU GỌN / MỞ RỘNG HEADER -->
                    <button type="button" onclick="toggleHeaderCollapseState()" class="bg-gray-700/80 hover:bg-gray-600 text-cyan-300 px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 transition border border-gray-600/50 cursor-pointer">
                        <span id="header-toggle-button-text">${isCollapsed ? 'Mở Rộng' : 'Thu Gọn'}</span>
                        <i id="header-toggle-icon" class="fa-solid ${isCollapsed ? 'fa-chevron-down' : 'fa-chevron-up'} text-cyan-400"></i>
                    </button>
                </div>
            </div>

            <!-- NỘI DUNG CHÍNH (GỒM BẢNG BIẾN SỐ + CÁC NÚT BẤM) -->
            <div id="header-main-collapsible-wrapper" class="${isCollapsed ? 'hidden' : 'flex'} flex-row items-stretch justify-between gap-3 w-full">
                
                <!-- BÊN TRÁI (45% ĐỘ RỘNG): KHỐI NHẬP LIỆU CHIA LÀM 2 DÒNG -->
                <div class="w-[45%] bg-gray-955 p-3 rounded-lg border border-gray-850 flex flex-col gap-2 justify-center shrink-0">
                    <!-- Dòng 1 -->
                    <div class="flex items-center gap-2">
                        <div class="flex items-center justify-between flex-1">
                            <span class="text-gray-400 font-bold text-xs shrink-0">Giá NL:</span>
                            <input id="input-material-price" type="number" step="0.01" value="${config.matPrice}" class="w-14 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-yellow-400 font-bold focus:outline-none focus:border-blue-500 text-center text-xs">
                        </div>
                        <div class="w-px h-4 bg-gray-800"></div>
                        <div class="flex items-center justify-between flex-1">
                            <span class="text-gray-400 font-bold text-xs shrink-0">1K Vàng:</span>
                            <input id="input-gold-rate" type="text" value="${config.goldRate}" class="w-20 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-green-400 font-bold focus:outline-none focus:border-blue-500 text-center text-xs">
                        </div>
                    </div>
                    <!-- Dòng 2 -->
                    <div class="flex items-center gap-2">
                        <div class="flex items-center justify-between flex-1">
                            <span class="text-gray-400 font-bold text-xs shrink-0">Vé (V):</span>
                            <input id="input-ticket-price" type="number" value="${config.ticketPrice}" class="w-14 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-red-400 font-bold focus:outline-none focus:border-blue-500 text-center text-xs">
                        </div>
                        <div class="w-px h-3 bg-gray-800"></div>
                        <div class="flex items-center justify-between flex-1">
                            <span class="text-gray-400 font-bold text-xs shrink-0">Hoàn:</span>
                            <input id="input-refund-price" type="number" value="${config.refundPrice}" class="w-20 bg-gray-800 border border-gray-700 rounded-lg px-2 py-1 text-orange-400 font-bold focus:outline-none focus:border-blue-500 text-center text-xs">
                        </div>
                    </div>
                </div>

                <!-- BÊN PHẢI (55% ĐỘ RỘNG): PHÓNG TO NÚT BẤM VÀ PRESET -->
                <div class="w-[55%] flex flex-col justify-between gap-2 py-0.5 items-end">
                    <!-- Hàng nút 1 -->
                    <div class="flex flex-wrap gap-1.5 justify-end w-full">
                        <button onclick="if(typeof executeDailyResetPipeline==='function') executeDailyResetPipeline()" class="bg-blue-600 hover:bg-blue-700 text-white font-black px-3.5 py-1.5 rounded-lg transition shadow text-xs cursor-pointer">Reset Ngày</button>
                        <button onclick="if(typeof handleResetToDefaultWithLog==='function') handleResetToDefaultWithLog()" class="bg-red-700 hover:bg-red-800 text-white font-black px-3.5 py-1.5 rounded-lg transition shadow text-xs cursor-pointer">Cấu Hình Gốc</button>
                        <button onclick="if(typeof handleSaveTemplateWithLog==='function') handleSaveTemplateWithLog()" class="bg-emerald-700 hover:bg-emerald-800 text-white font-black px-3.5 py-1.5 rounded-lg transition shadow text-xs cursor-pointer">Lưu Mẫu</button>
                        <button onclick="if(typeof openSettingsModal==='function') openSettingsModal()" class="bg-amber-600 hover:bg-amber-700 text-white font-black px-3 py-1.5 rounded-lg transition shadow text-xs cursor-pointer" title="Cài đặt hệ thống"><i class="fa-solid fa-gear"></i></button>
                    </div>
                    
                    <!-- Hàng nút 2 -->
                    <div class="flex flex-wrap gap-1.5 items-center justify-end w-full">
                        <div class="flex items-center gap-1.5 bg-purple-955/40 px-2 py-1 rounded-lg border border-purple-900/30 shrink-0">
                            <span class="text-[10px] text-purple-400 font-black uppercase shrink-0">Sơ đồ:</span>
                            <select id="preset-combo-selector" onchange="if(typeof handlePresetSelectChangeWithLog==='function') handlePresetSelectChangeWithLog(this)" class="bg-gray-800 border border-gray-700 rounded px-2 py-0.5 text-yellow-400 font-bold focus:outline-none text-xs w-[110px] h-[24px] cursor-pointer"></select>
                            <button onclick="if(typeof handleSavePresetWithLog==='function') handleSavePresetWithLog()" class="bg-purple-700 hover:bg-purple-600 text-white font-black px-2 py-0.5 rounded text-[10px] h-[24px] transition cursor-pointer">LƯU</button>
                            <button onclick="if(typeof handleDeletePresetWithLog==='function') handleDeletePresetWithLog()" class="bg-red-900 hover:bg-red-700 text-red-200 font-black px-2 py-0.5 rounded text-[10px] h-[24px] transition cursor-pointer">&times;</button>
                        </div>
                        
                        <!-- NÚT BẬT AUTO-SAVE GHI ĐÈ FILE TRỰC TIẾP -->
                        <button id="btn-auto-save-link" onclick="if(typeof connectAutoSaveFile==='function') connectAutoSaveFile()" class="bg-gray-800 hover:bg-gray-700 text-amber-300 border border-amber-500/50 px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition shadow" title="Chọn file để tự động lưu mỗi khi click chuột">
                            <i class="fa-solid fa-link text-amber-400"></i> Bật Auto-Save
                        </button>

                        <button onclick="if(typeof handleExportWithLog==='function') handleExportWithLog()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg transition text-xs font-black cursor-pointer">Xuất File</button>
                        <label class="bg-gray-700 hover:bg-gray-600 text-white px-3.5 py-1.5 rounded-lg transition cursor-pointer font-black text-xs shrink-0 text-center">
                            Nạp File
                            <input type="file" id="import-state-file-controller" class="hidden" accept=".json" onclick="this.value=null" onchange="if(typeof handleImportWithLog==='function') handleImportWithLog(event)">
                        </label>
                    </div>
                </div>

            </div>
        </header>
    `;

    // 5. KÍCH HOẠT CÁC MODULE CON SAU KHI DỰNG XONG DOM
    if (typeof attachHeaderInputAutoSaveListeners === 'function') attachHeaderInputAutoSaveListeners();
    if (typeof syncSavedHeaderDataIntoSystem === 'function') syncSavedHeaderDataIntoSystem();
    if (typeof applyMasterFloatingPopupsEngine === 'function') applyMasterFloatingPopupsEngine();
}

// Hàm dự phòng điều khiển Thu Gọn / Mở Rộng Header nếu chưa được khai báo ở module ngoài
if (typeof window.toggleHeaderCollapseState !== 'function') {
    window.toggleHeaderCollapseState = function() {
        let contentWrapper = document.getElementById('header-main-collapsible-wrapper');
        let toggleBtnText = document.getElementById('header-toggle-button-text');
        let toggleIcon = document.getElementById('header-toggle-icon');
        let preview = document.getElementById('header-mini-status-preview');
        let topBar = document.getElementById('header-top-control-bar');

        if (!contentWrapper || !toggleBtnText || !toggleIcon) return;

        let isHidden = contentWrapper.classList.toggle('hidden');
        if (!isHidden) {
            contentWrapper.classList.add('flex');
            if (topBar) topBar.classList.add('border-b', 'border-gray-700/60', 'mb-2');
            toggleBtnText.textContent = "Thu Gọn";
            toggleIcon.className = "fa-solid fa-chevron-up text-cyan-400";
            if (preview) preview.classList.add('hidden');
            localStorage.setItem('HEADER_COLLAPSED_STATE', 'false');
        } else {
            contentWrapper.classList.remove('flex');
            if (topBar) topBar.classList.remove('border-b', 'border-gray-700/60', 'mb-2');
            toggleBtnText.textContent = "Mở Rộng";
            toggleIcon.className = "fa-solid fa-chevron-down text-cyan-400";
            if (preview) preview.classList.remove('hidden');
            localStorage.setItem('HEADER_COLLAPSED_STATE', 'true');
        }
    };
}

window.injectHeaderComponent = injectHeaderComponent;
