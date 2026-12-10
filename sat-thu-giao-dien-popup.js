// Tên file: sat-thu-giao-dien-popup.js
// Chức năng: Render giao diện HTML Widget Thống Kê Sát Thủ (có quy đổi VNĐ kế bên Vàng) và cập nhật số liệu UI.
// Con của file: index.html

function injectSatThuStatsPopupComponent() {
    let existing = document.getElementById('sat-thu-stats-floating-widget');
    if (existing) return;

    let widget = document.createElement('div');
    widget.id = 'sat-thu-stats-floating-widget';
    widget.className = "fixed right-2.5 z-40 select-none transition-all duration-200 hidden font-sans";
    widget.style.top = (typeof SAT_THU_POPUP_TOP_POSITION !== 'undefined') ? SAT_THU_POPUP_TOP_POSITION : "180px";

    let excludeChecked = (typeof isSatThuExcludeGold !== 'undefined' && isSatThuExcludeGold) ? 'checked' : '';

    widget.innerHTML = `
        <button id="sat-thu-stats-toggle-btn" onclick="toggleSatThuStatsCollapse()" class="hidden fixed right-0 top-1/2 -translate-y-1/2 bg-[#05131a] hover:bg-cyan-950 border-l border-y border-cyan-400 text-cyan-300 w-6 h-12 rounded-l-lg shadow-[0_0_15px_rgba(6,182,212,0.5)] cursor-pointer flex items-center justify-center transition z-50 group" title="Mở lại Thống Kê Sát Thủ">
            <i class="fa-solid fa-chevron-left text-xs group-hover:-translate-x-0.5 transition-transform"></i>
        </button>

        <div id="sat-thu-stats-main-card" class="w-[245px] bg-[#030d14]/95 backdrop-blur-md border-2 border-cyan-400 rounded-2xl p-3 shadow-[0_0_25px_rgba(6,182,212,0.4)] text-gray-200 flex flex-col gap-2.5">
            <div class="flex items-center justify-between border-b border-cyan-900/60 pb-1.5">
                <span class="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
                    <i class="fa-solid fa-chart-pie text-cyan-400"></i> HIỆU SUẤT SÁT THỦ
                </span>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="if (typeof toggleSatThuSettingsPanel === 'function') toggleSatThuSettingsPanel()" class="text-cyan-300 hover:text-amber-300 hover:bg-cyan-950 w-5 h-5 rounded flex items-center justify-center text-[11px] transition cursor-pointer border border-cyan-800/80 shrink-0" title="Cài đặt popup">
                        <i class="fa-solid fa-gear"></i>
                    </button>
                    <button onclick="toggleSatThuStatsCollapse()" class="text-cyan-400 hover:text-rose-400 hover:bg-rose-955/60 w-5 h-5 rounded flex items-center justify-center font-black text-sm transition cursor-pointer border border-cyan-800/80 shrink-0 leading-none" title="Đóng bảng">
                        &times;
                    </button>
                </div>
            </div>

            <!-- KHỐI 1: BIỂU ĐỒ TRÒN ĐỎ LIGHT NEON & TIẾN ĐỘ DỌC -->
            <div class="bg-[#061824] border border-cyan-800/80 rounded-xl p-2.5 flex flex-col items-center gap-2 shadow-inner">
                <div class="relative w-16 h-16 flex items-center justify-center shrink-0">
                    <svg class="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                        <path class="text-gray-900" stroke-width="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                        <path id="sat-thu-pie-progress-circle" class="text-rose-500 transition-all duration-500 drop-shadow-[0_0_10px_rgba(244,63,94,0.9)]" stroke-dasharray="0, 100" stroke-linecap="round" stroke-width="3.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    </svg>
                    <span id="sat-thu-pie-percent-text" class="absolute font-mono font-black text-sm text-rose-300 drop-shadow-[0_0_6px_rgba(244,63,94,0.8)]">0%</span>
                </div>

                <div class="w-full flex flex-col gap-1 border-t border-cyan-900/50 pt-2 font-mono">
                    <div class="flex justify-between items-center text-xs">
                        <span class="font-sans text-[11px] text-gray-400 font-bold">Tổng lượt:</span>
                        <strong id="sat-thu-total-runs-fraction" class="text-sm font-black text-cyan-300">0 / 0</strong>
                    </div>
                    <div class="flex justify-between items-center text-xs">
                        <span class="font-sans text-[11px] text-gray-400 font-bold">Đã xong 3/3:</span>
                        <strong id="sat-thu-completed-accs-count" class="text-xs font-black text-emerald-400">0 acc</strong>
                    </div>
                    <div class="flex justify-between items-center text-xs bg-rose-955/40 px-1.5 py-1 rounded border border-rose-900/50">
                        <span class="font-sans text-[11px] text-rose-300 font-black">Chưa xong:</span>
                        <strong id="sat-thu-remaining-accs-count" class="text-sm font-black text-rose-400">0 acc</strong>
                    </div>
                </div>
            </div>

            <!-- KHỐI 2: DOANH THU HÔM NAY (VÀNG + QUY ĐỔI VNĐ & NGUYÊN LIỆU) -->
            <div class="bg-[#061824] border border-cyan-800/80 p-2.5 rounded-xl flex flex-col gap-1.5 font-mono shadow-inner">
                <div class="flex justify-between items-center border-b border-cyan-900/50 pb-1">
                    <span class="text-[10px] font-sans text-cyan-300 font-black uppercase tracking-wider flex items-center gap-1">
                        <i class="fa-solid fa-calendar-day text-amber-400"></i> HÔM NAY
                    </span>
                    <label class="inline-flex items-center cursor-pointer select-none" title="Bật để chỉ tính tiền Nguyên Liệu, bỏ qua 1.11v/lượt">
                        <input id="chk-sat-thu-exclude-gold" type="checkbox" ${excludeChecked} class="sr-only peer" onchange="toggleSatThuExcludeGold(this.checked)">
                        <div class="relative w-5 h-3 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-2 after:w-2 peer-checked:bg-amber-500 transition-all"></div>
                        <span class="ms-1 font-sans text-[9px] text-amber-300 font-bold">Bỏ vàng</span>
                    </label>
                </div>
                <div class="flex justify-between items-center text-xs gap-1">
                    <span class="font-sans text-[11px] text-gray-400 font-bold shrink-0">Vàng hôm nay:</span>
                    <div class="flex items-center gap-1 flex-wrap justify-end">
                        <strong id="sat-thu-today-gold" class="text-xs font-black text-amber-300">+0.00v</strong>
                        <span id="sat-thu-today-vnd" class="text-[10px] font-bold text-emerald-400">(~0 đ)</span>
                    </div>
                </div>
                <div class="flex justify-between items-center text-xs">
                    <span class="font-sans text-[11px] text-gray-400 font-bold">NL hôm nay:</span>
                    <strong id="sat-thu-today-materials" class="text-xs font-black text-rose-300">0 NL</strong>
                </div>
            </div>

            <!-- KHỐI 3: THỜI GIAN TRUNG BÌNH -->
            <div class="bg-[#061824] border border-cyan-800/80 p-2 rounded-xl flex flex-col gap-1.5 font-mono shadow-inner">
                <div class="flex justify-between items-center border-b border-cyan-900/50 pb-1">
                    <span class="font-sans text-[10px] text-gray-400 font-bold uppercase">TB 1 Tài khoản:</span>
                    <strong id="sat-thu-avg-acc-time" class="text-xs font-black text-cyan-300">--:--</strong>
                </div>
                <div class="flex justify-between items-center">
                    <span class="font-sans text-[10px] text-gray-400 font-bold uppercase">TB Toàn bộ:</span>
                    <strong id="sat-thu-avg-total-time" class="text-xs font-black text-amber-300">--:--</strong>
                </div>
            </div>

            <!-- KHỐI 4: TỔNG VÀNG + QUY ĐỔI VNĐ & NL CẢ KỲ SỰ KIỆN -->
            <div class="bg-[#081f2e] border-2 border-emerald-500/80 p-2.5 rounded-xl flex flex-col gap-1.5 font-mono shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                <span class="text-[10px] font-sans text-emerald-300 font-black uppercase tracking-wider border-b border-emerald-900/60 pb-1 flex items-center justify-between">
                    <span class="flex items-center gap-1"><i class="fa-solid fa-coins text-yellow-400"></i> CẢ ĐỢT SỰ KIỆN</span>
                    <span class="text-[8px] bg-emerald-950 px-1 py-0.2 rounded border border-emerald-400 text-emerald-300">TỔNG KẾT</span>
                </span>
                <div class="flex justify-between items-center text-xs gap-1">
                    <span class="font-sans text-[11px] text-gray-300 font-bold shrink-0">Tổng Vàng SK:</span>
                    <div class="flex items-center gap-1 flex-wrap justify-end">
                        <strong id="sat-thu-event-total-gold" class="text-xs font-black text-yellow-300">+0.00v</strong>
                        <span id="sat-thu-event-total-vnd" class="text-[10px] font-bold text-emerald-400">(~0 đ)</span>
                    </div>
                </div>
                <div class="flex justify-between items-center text-xs">
                    <span class="font-sans text-[11px] text-gray-300 font-bold">Tổng NL SK:</span>
                    <strong id="sat-thu-event-total-materials" class="text-xs font-black text-emerald-400">0 NL</strong>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(widget);
    updateSatThuStatsDashboardUI();

    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function updateSatThuStatsDashboardUI() {
    if (typeof getSatThuMasterAnalyticsData !== 'function') return;
    let data = getSatThuMasterAnalyticsData();

    let circleEl = document.getElementById('sat-thu-pie-progress-circle');
    let textEl = document.getElementById('sat-thu-pie-percent-text');
    let fracEl = document.getElementById('sat-thu-total-runs-fraction');
    let doneAccEl = document.getElementById('sat-thu-completed-accs-count');
    let remainAccEl = document.getElementById('sat-thu-remaining-accs-count');

    if (circleEl) circleEl.setAttribute('stroke-dasharray', `${data.percent}, 100`);
    if (textEl) textEl.innerText = `${data.percent}%`;
    if (fracEl) fracEl.innerText = `${data.totalDoneRuns} / ${data.maxPossibleRuns}`;
    if (doneAccEl) doneAccEl.innerText = `${data.completedAccs} acc`;
    if (remainAccEl) remainAccEl.innerText = `${data.remainingAccs} acc`;

    let todayGoldEl = document.getElementById('sat-thu-today-gold');
    let todayVndEl = document.getElementById('sat-thu-today-vnd');
    let todayMaterialsEl = document.getElementById('sat-thu-today-materials');
    if (todayGoldEl) todayGoldEl.innerText = `+${data.todayGold.toFixed(2)}v`;
    if (todayVndEl) todayVndEl.innerText = `(~${data.todayVnd.toLocaleString('vi-VN')} đ)`;
    if (todayMaterialsEl) todayMaterialsEl.innerText = `${data.todayMaterials.toLocaleString('vi-VN')} NL`;

    let avgAccEl = document.getElementById('sat-thu-avg-acc-time');
    let avgTotalEl = document.getElementById('sat-thu-avg-total-time');
    if (avgAccEl) avgAccEl.innerText = data.avgTimePerAcc;
    if (avgTotalEl) avgTotalEl.innerText = data.avgTimeToCompleteAll;

    let evGoldEl = document.getElementById('sat-thu-event-total-gold');
    let evVndEl = document.getElementById('sat-thu-event-total-vnd');
    let evMaterialsEl = document.getElementById('sat-thu-event-total-materials');
    if (evGoldEl) evGoldEl.innerText = `+${data.eventTotalGold.toFixed(2)}v`;
    if (evVndEl) evVndEl.innerText = `(~${data.eventTotalVnd.toLocaleString('vi-VN')} đ)`;
    if (evMaterialsEl) evMaterialsEl.innerText = `${data.eventTotalMaterials.toLocaleString('vi-VN')} NL`;

    if (typeof updateSatThuPopupPositionAndWidth === 'function') {
        updateSatThuPopupPositionAndWidth();
    }
}

window.injectSatThuStatsPopupComponent = injectSatThuStatsPopupComponent;
window.updateSatThuStatsDashboardUI = updateSatThuStatsDashboardUI;
