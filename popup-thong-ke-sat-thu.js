// Tên file: popup-thong-ke-sat-thu.js
// Chức năng: Widget Thống Kê Sát Thủ - Tọa độ hạ chuẩn xác bằng style.top (dễ tùy chỉnh), Master Hub dữ liệu chuẩn xác và giao quyền ẩn/hiện widget cho hệ thống điều khiển popup độc lập.
// Con của file: index.html

const SAT_THU_STORAGE_KEY = 'SYSTEM_SAT_THU_ANALYTICS_V1';
let isSatThuStatsCollapsed = false;
let isSatThuExcludeGold = false; // Đổi thành true nếu mặc định chỉ tính NL, bỏ vàng 1.11v
// 1. THÔNG SỐ ĐỘ CAO (CÁCH MÉP TRÊN MÀN HÌNH) - TÙY CHỈNH TẠI ĐÂY
const SAT_THU_POPUP_TOP_POSITION = "180px"; // Đổi thành 150px, 170px, 180px tùy ý muốn thay chiều cao pop up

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

function getSatThuMasterAnalyticsData() {
    let matPrice = (typeof systemDatabase !== 'undefined' && systemDatabase.materialPrice) ? parseFloat(systemDatabase.materialPrice) : 0.3;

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
    let totalDoneRuns = 0;
    let completed3RunsCount = 0;
    let timestampsList = [];

    memberList.forEach(m => {
        let r = parseInt(m.satThuRuns) || 0;
        totalDoneRuns += r;
        if (r >= 3) completed3RunsCount++;
        if (m.satThuTimestamp) timestampsList.push(m.satThuTimestamp);
    });

    let remainingAccs = Math.max(0, totalAccs - completed3RunsCount);
    let percent = maxPossibleRuns > 0 ? Math.round((totalDoneRuns / maxPossibleRuns) * 100) : 0;

    let todayDirectGold = isSatThuExcludeGold ? 0 : (totalDoneRuns * 1.11);
    let todayMaterials = isEventToday ? (totalDoneRuns * 12) : 0;

    let todayMaterialGold = todayMaterials * matPrice;
    let todayTotalGold = todayDirectGold + todayMaterialGold;
    let todayNganPhieu = totalDoneRuns;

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
                        let dayRuns = 0;
                        Object.values(parsed.systemDatabase.members).forEach(oldM => {
                            if (oldM && !oldM.satThuLocked) {
                                dayRuns += (parseInt(oldM.satThuRuns) || 0);
                            }
                        });
                        let dayGold = isSatThuExcludeGold ? 0 : (dayRuns * 1.11);
                        let dayNL = dayRuns * 12;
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

    return {
        totalAccs: totalAccs,
        maxPossibleRuns: maxPossibleRuns,
        totalDoneRuns: totalDoneRuns,
        completedAccs: completed3RunsCount,
        remainingAccs: remainingAccs,
        percent: percent,

        todayGold: todayTotalGold,
        todayMaterials: todayMaterials,
        nganPhieu: todayNganPhieu,

        eventTotalGold: eventTotalGold,
        eventTotalMaterials: eventTotalMaterials,

        avgTimePerAcc: avgAccFormatted,
        avgTimeToCompleteAll: avgTotalFormatted
    };
}

function updatePopupPositionAndWidth() {
    let widget = document.getElementById('sat-thu-stats-floating-widget');
    if (widget) {
        widget.style.top = SAT_THU_POPUP_TOP_POSITION;
    }

    let card = document.getElementById('sat-thu-stats-main-card');
    if (!card || isSatThuStatsCollapsed) return;

    let copyTh = document.querySelector('th:nth-child(5)') || document.querySelector('th:nth-last-child(2)');
    if (copyTh) {
        let rect = copyTh.getBoundingClientRect();
        let targetWidth = window.innerWidth - rect.left - 12;
        if (targetWidth > 180 && targetWidth < 400) {
            card.style.width = targetWidth + 'px';
        }
    }
}

function injectSatThuStatsPopupComponent() {
    let existing = document.getElementById('sat-thu-stats-floating-widget');
    if (existing) return;

    let widget = document.createElement('div');
    widget.id = 'sat-thu-stats-floating-widget';
    widget.className = "fixed right-2.5 z-40 select-none transition-all duration-200 hidden font-sans";
    widget.style.top = SAT_THU_POPUP_TOP_POSITION;

    widget.innerHTML = `
        <button id="sat-thu-stats-toggle-btn" onclick="toggleSatThuStatsCollapse()" class="hidden fixed right-0 top-1/2 -translate-y-1/2 bg-[#05131a] hover:bg-cyan-950 border-l border-y border-cyan-400 text-cyan-300 w-6 h-12 rounded-l-lg shadow-[0_0_15px_rgba(6,182,212,0.5)] cursor-pointer flex items-center justify-center transition z-50 group" title="Mở lại Thống Kê Sát Thủ">
            <i class="fa-solid fa-chevron-left text-xs group-hover:-translate-x-0.5 transition-transform"></i>
        </button>

        <div id="sat-thu-stats-main-card" class="w-[230px] bg-[#030d14]/95 backdrop-blur-md border-2 border-cyan-400 rounded-2xl p-3 shadow-[0_0_25px_rgba(6,182,212,0.4)] text-gray-200 flex flex-col gap-2.5">
            <div class="flex items-center justify-between border-b border-cyan-900/60 pb-1.5">
                <span class="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
                    <i class="fa-solid fa-chart-pie text-cyan-400"></i> HIỆU SUẤT SÁT THỦ
                </span>
                <button onclick="toggleSatThuStatsCollapse()" class="text-cyan-400 hover:text-rose-400 hover:bg-rose-955/60 w-5 h-5 rounded flex items-center justify-center font-black text-sm transition cursor-pointer border border-cyan-800/80 shrink-0 leading-none" title="Đóng bảng">
                    &times;
                </button>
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

            <!-- KHỐI 2: DOANH THU HÔM NAY (VÀNG & NGUYÊN LIỆU) -->
            <div class="bg-[#061824] border border-cyan-800/80 p-2.5 rounded-xl flex flex-col gap-1.5 font-mono shadow-inner">
                <div class="flex justify-between items-center border-b border-cyan-900/50 pb-1">
                    <span class="text-[10px] font-sans text-cyan-300 font-black uppercase tracking-wider flex items-center gap-1">
                        <i class="fa-solid fa-calendar-day text-amber-400"></i> HÔM NAY
                    </span>
                    <label class="inline-flex items-center cursor-pointer select-none" title="Bật để chỉ tính tiền Nguyên Liệu, bỏ qua 1.11v/lượt">
                        <input id="chk-sat-thu-exclude-gold" type="checkbox" ${isSatThuExcludeGold ? 'checked' : ''} class="sr-only peer" onchange="toggleSatThuExcludeGold(this.checked)">
                        <div class="relative w-5 h-3 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:rounded-full after:h-2 after:w-2 peer-checked:bg-amber-500 transition-all"></div>
                        <span class="ms-1 font-sans text-[9px] text-amber-300 font-bold">Bỏ vàng</span>
                    </label>
                </div>
                <div class="flex justify-between items-center text-xs">
                    <span class="font-sans text-[11px] text-gray-400 font-bold">Vàng hôm nay:</span>
                    <strong id="sat-thu-today-gold" class="text-xs font-black text-amber-300">+0.00v</strong>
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

            <!-- KHỐI 4: TỔNG VÀNG & NL CẢ KỲ SỰ KIỆN -->
            <div class="bg-[#081f2e] border-2 border-emerald-500/80 p-2.5 rounded-xl flex flex-col gap-1.5 font-mono shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                <span class="text-[10px] font-sans text-emerald-300 font-black uppercase tracking-wider border-b border-emerald-900/60 pb-1 flex items-center justify-between">
                    <span class="flex items-center gap-1"><i class="fa-solid fa-coins text-yellow-400"></i> CẢ ĐỢT SỰ KIỆN</span>
                    <span class="text-[8px] bg-emerald-950 px-1 py-0.2 rounded border border-emerald-400 text-emerald-300">TỔNG KẾT</span>
                </span>
                <div class="flex justify-between items-center text-xs">
                    <span class="font-sans text-[11px] text-gray-300 font-bold">Tổng Vàng SK:</span>
                    <strong id="sat-thu-event-total-gold" class="text-xs font-black text-yellow-300">+0.00v</strong>
                </div>
                <div class="flex justify-between items-center text-xs">
                    <span class="font-sans text-[11px] text-gray-300 font-bold">Tổng NL SK:</span>
                    <strong id="sat-thu-event-total-materials" class="text-xs font-black text-emerald-400">0 NL</strong>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(widget);
    window.addEventListener('resize', updatePopupPositionAndWidth);
    updateSatThuStatsDashboardUI();

    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function toggleSatThuExcludeGold(isChecked) {
    isSatThuExcludeGold = isChecked;
    updateSatThuStatsDashboardUI();
    if (typeof calculateComprehensiveProfitsRealtime === 'function') {
        calculateComprehensiveProfitsRealtime();
    }
}

function showSatThuStatsPopup() {
    let widget = document.getElementById('sat-thu-stats-floating-widget');
    if (!widget) {
        injectSatThuStatsPopupComponent();
        widget = document.getElementById('sat-thu-stats-floating-widget');
    }
    if (widget) {
        widget.style.top = SAT_THU_POPUP_TOP_POSITION;
        let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
        let mainCard = document.getElementById('sat-thu-stats-main-card');
        if (isSatThuStatsCollapsed) {
            if (toggleBtn) toggleBtn.classList.remove('hidden');
            if (mainCard) mainCard.classList.add('hidden');
        } else {
            if (toggleBtn) toggleBtn.classList.add('hidden');
            if (mainCard) mainCard.classList.remove('hidden');
        }
        updatePopupPositionAndWidth();
        updateSatThuStatsDashboardUI();
    }
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function toggleSatThuStatsCollapse() {
    isSatThuStatsCollapsed = !isSatThuStatsCollapsed;
    let mainCard = document.getElementById('sat-thu-stats-main-card');
    let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
    if (mainCard && toggleBtn) {
        if (isSatThuStatsCollapsed) {
            mainCard.classList.add('hidden');
            toggleBtn.classList.remove('hidden');
        } else {
            mainCard.classList.remove('hidden');
            toggleBtn.classList.add('hidden');
            updatePopupPositionAndWidth();
            updateSatThuStatsDashboardUI();
        }
    }
}

function hideSatThuStatsPopup() {
    let toggleBtn = document.getElementById('sat-thu-stats-toggle-btn');
    if (toggleBtn) toggleBtn.classList.add('hidden');
    if (typeof applyMasterFloatingPopupsEngine === 'function') {
        applyMasterFloatingPopupsEngine();
    }
}

function updateSatThuStatsDashboardUI() {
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
    let todayMaterialsEl = document.getElementById('sat-thu-today-materials');
    if (todayGoldEl) todayGoldEl.innerText = `+${data.todayGold.toFixed(2)}v`;
    if (todayMaterialsEl) todayMaterialsEl.innerText = `${data.todayMaterials.toLocaleString('vi-VN')} NL`;

    let avgAccEl = document.getElementById('sat-thu-avg-acc-time');
    let avgTotalEl = document.getElementById('sat-thu-avg-total-time');
    if (avgAccEl) avgAccEl.innerText = data.avgTimePerAcc;
    if (avgTotalEl) avgTotalEl.innerText = data.avgTimeToCompleteAll;

    let evGoldEl = document.getElementById('sat-thu-event-total-gold');
    let evMaterialsEl = document.getElementById('sat-thu-event-total-materials');
    if (evGoldEl) evGoldEl.innerText = `+${data.eventTotalGold.toFixed(2)}v`;
    if (evMaterialsEl) evMaterialsEl.innerText = `${data.eventTotalMaterials.toLocaleString('vi-VN')} NL`;

    updatePopupPositionAndWidth();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectSatThuStatsPopupComponent);
} else {
    injectSatThuStatsPopupComponent();
}

window.getSatThuMasterAnalyticsData = getSatThuMasterAnalyticsData;
window.injectSatThuStatsPopupComponent = injectSatThuStatsPopupComponent;
window.showSatThuStatsPopup = showSatThuStatsPopup;
window.hideSatThuStatsPopup = hideSatThuStatsPopup;
window.toggleSatThuStatsCollapse = toggleSatThuStatsCollapse;
window.updateSatThuStatsDashboardUI = updateSatThuStatsDashboardUI;
window.toggleSatThuExcludeGold = toggleSatThuExcludeGold;
