// Tên file: widget-bam-gio-thuong-nhan.js
// Chức năng: Khởi tạo và cập nhật giao diện Widget bấm giờ Thương Nhân ở góc 7h (giao quyền ẩn/hiện cho hệ thống popup độc lập).
// Con của file: index.html (Nạp sau bo-nho-bam-gio-thuong-nhan.js).

function injectMerchantTimerWidget() {
    let holder = document.getElementById('merchant-bottom-left-timer-widget-zone');
    if (!holder) {
        holder = document.createElement('div');
        holder.id = 'merchant-bottom-left-timer-widget-zone';
        holder.className = "fixed bottom-4 left-6 z-[9990] select-none transition-all duration-300 hidden";
        document.body.appendChild(holder);
    }

    if (typeof recalculateTodayTotalSeconds === 'function') {
        recalculateTodayTotalSeconds();
    }

    let isRunning = (typeof merchantTimerState !== 'undefined' && merchantTimerState.isRunning);
    let accSecs = (typeof merchantTimerState !== 'undefined') ? merchantTimerState.accumulatedSecondsToday : 0;
    let formatted = (typeof formatTimerDigits === 'function') ? formatTimerDigits(accSecs) : '00:00:00';

    holder.innerHTML = `
        <div id="merchant-timer-main-card" class="bg-gray-955/95 border-2 border-amber-500/80 rounded-2xl p-3 shadow-2xl flex items-center gap-3 backdrop-blur-md">
            <button id="btn-merchant-timer-toggle" onclick="toggleMerchantMasterTimer()" class="px-4 py-2.5 rounded-xl font-black text-xs text-white transition shadow-lg flex items-center gap-2 cursor-pointer ${isRunning ? 'bg-rose-600 hover:bg-rose-700 animate-pulse' : 'bg-amber-600 hover:bg-amber-500'}">
                <i id="icon-merchant-timer-state" class="fa-solid ${isRunning ? 'fa-pause' : 'fa-play'} text-sm"></i>
                <span id="label-merchant-timer-state">${isRunning ? 'Dừng Bấm Giờ' : 'Bắt Đầu Làm'}</span>
            </button>

            <div class="flex flex-col justify-center font-mono">
                <span class="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Thời Gian Thương Nhân:</span>
                <strong id="display-merchant-timer-digits" class="text-xl font-black text-amber-300 leading-none mt-0.5">
                    ${formatted}
                </strong>
            </div>

            <button onclick="openMerchantPerformanceStatsModal()" class="bg-gray-800 hover:bg-gray-700 text-amber-400 border border-amber-500/50 hover:border-amber-400 px-3 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow" title="Xem thống kê thời gian & quản lý phiên">
                <i class="fa-solid fa-chart-pie text-amber-400"></i> Thống Kê
            </button>
        </div>
    `;

    updateMerchantTimerDisplay();
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
    if (typeof hookThaihuLineupTimerAutoStop === 'function') {
        hookThaihuLineupTimerAutoStop();
    }
}

function updateMerchantTimerDisplay() {
    let digitEl = document.getElementById('display-merchant-timer-digits');
    let btnEl = document.getElementById('btn-merchant-timer-toggle');
    let iconEl = document.getElementById('icon-merchant-timer-state');
    let labelEl = document.getElementById('label-merchant-timer-state');

    let isRunning = (typeof merchantTimerState !== 'undefined' && merchantTimerState.isRunning);
    let accSecs = (typeof merchantTimerState !== 'undefined') ? merchantTimerState.accumulatedSecondsToday : 0;

    if (digitEl && typeof formatTimerDigits === 'function') {
        digitEl.innerText = formatTimerDigits(accSecs);
    }

    if (btnEl && iconEl && labelEl) {
        if (isRunning) {
            btnEl.className = "px-4 py-2.5 rounded-xl font-black text-xs text-white transition shadow-lg flex items-center gap-2 cursor-pointer bg-rose-600 hover:bg-rose-700 animate-pulse";
            iconEl.className = "fa-solid fa-pause text-sm";
            labelEl.innerText = "Dừng Bấm Giờ";
        } else {
            btnEl.className = "px-4 py-2.5 rounded-xl font-black text-xs text-white transition shadow-lg flex items-center gap-2 cursor-pointer bg-amber-600 hover:bg-amber-500";
            iconEl.className = "fa-solid fa-play text-sm";
            labelEl.innerText = "Bắt Đầu Làm";
        }
    }
}

window.injectMerchantTimerWidget = injectMerchantTimerWidget;
window.updateMerchantTimerDisplay = updateMerchantTimerDisplay;
