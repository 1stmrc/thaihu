// Tên file: cai-dat-su-kien.js
// Chức năng duy nhất: Đồng bộ dữ liệu Sự Kiện với EventManager, hiển thị lịch sử sự kiện và lưu cập nhật sự kiện.

function syncEventDataFromManager() {
    let nameEl = document.getElementById('input-event-name-custom');
    let startEl = document.getElementById('input-event-start-date');
    let endEl = document.getElementById('input-event-end-date');

    if (typeof EventManager !== 'undefined') {
        let active = EventManager.getActiveEvent();
        if (active) {
            if (nameEl) nameEl.value = active.name || "";
            if (startEl) startEl.value = active.startDate || "";
            if (endEl) endEl.value = active.endDate || "";
        }
        renderEventsHistoryUI();
    } else {
        if (nameEl) nameEl.value = (typeof systemDatabase !== 'undefined' && systemDatabase.eventName) || localStorage.getItem('EVENT_NAME') || "";
        if (startEl) startEl.value = (typeof systemDatabase !== 'undefined' && systemDatabase.eventStartDate) || localStorage.getItem('EVENT_START_DATE') || "";
        if (endEl) endEl.value = (typeof systemDatabase !== 'undefined' && systemDatabase.eventEndDate) || localStorage.getItem('EVENT_END_DATE') || "";
    }
}

function renderEventsHistoryUI() {
    let container = document.getElementById('events-history-list');
    if (!container) return;

    if (typeof EventManager === 'undefined') {
        container.innerHTML = `<div class="text-gray-500 text-center py-4 italic">Chưa kết nối mô-đun EventManager.</div>`;
        return;
    }

    let data = EventManager.getData();
    let eventsList = data.list || data.events || [];
    let activeId = data.activeId || data.activeEventId;

    let now = new Date();
    let utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    let gmt7Time = new Date(utc + (3600000 * 7));
    let curYear = gmt7Time.getFullYear();
    let curMonth = String(gmt7Time.getMonth() + 1).padStart(2, '0');
    let curDay = String(gmt7Time.getDate()).padStart(2, '0');
    let todayStr = curYear + '-' + curMonth + '-' + curDay;

    if (!eventsList || eventsList.length === 0) {
        container.innerHTML = `<div class="text-gray-500 text-center py-4 italic">Chưa có lịch sử sự kiện nào.</div>`;
        return;
    }

    container.innerHTML = eventsList.map(ev => {
        let isCurrent = ev.id === activeId;
        let isExpired = todayStr > ev.endDate;
        let isIncoming = todayStr < ev.startDate;

        let statusBadge = '';
        if (isExpired) {
            statusBadge = '<span class="text-[9px] text-rose-400 bg-rose-500/10 border border-rose-500/30 px-1.5 py-0.5 rounded font-bold shrink-0">Hết hạn</span>';
        } else if (isIncoming) {
            statusBadge = '<span class="text-[9px] text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-1.5 py-0.5 rounded font-bold shrink-0">Chưa tới</span>';
        } else {
            statusBadge = '<span class="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold shrink-0 animate-pulse">Đang chạy</span>';
        }

        return `
            <div class="p-2 rounded-lg border ${isCurrent ? 'bg-amber-500/10 border-amber-500/50' : 'bg-gray-900 border-gray-800'} flex items-center justify-between gap-2 transition">
                <div class="flex flex-col min-w-0 flex-1">
                    <div class="font-bold text-gray-200 flex items-center gap-1.5 truncate">
                        <span class="truncate">${ev.name}</span>
                        ${isCurrent ? '<span class="text-[9px] bg-amber-500 text-black px-1.5 py-0.2 rounded font-black shrink-0">ĐANG CHỌN</span>' : ''}
                        ${statusBadge}
                    </div>
                    <div class="text-[10px] text-gray-400 font-mono mt-0.5">
                        ${ev.startDate} ➔ ${ev.endDate}
                    </div>
                </div>
                ${!isCurrent ? `
                    <button type="button" onclick="handleSelectHistoricEvent('${ev.id}')" class="shrink-0 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-amber-300 px-2.5 py-1 rounded border border-gray-700 text-[11px] font-bold transition cursor-pointer">
                        Chọn dùng
                    </button>
                ` : ''}
            </div>
        `;
    }).join('');
}

function handleSelectHistoricEvent(eventId) {
    if (typeof EventManager !== 'undefined') {
        EventManager.setActiveEvent(eventId);
        syncEventDataFromManager();
        if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
        if (typeof updateDeoStatisticsDisplays === 'function') updateDeoStatisticsDisplays();
        if (typeof refreshUserInterfaceLayout === 'function') refreshUserInterfaceLayout();
    }
}

function saveModalEventConfiguration() {
    let nameEl = document.getElementById('input-event-name-custom');
    let startEl = document.getElementById('input-event-start-date');
    let endEl = document.getElementById('input-event-end-date');

    let eventNameVal = nameEl ? nameEl.value.trim() : "";
    let eventStartVal = startEl ? startEl.value : "";
    let eventEndVal = endEl ? endEl.value : "";

    if (!eventNameVal) {
        alert("Vui lòng nhập tên sự kiện!");
        return null;
    }

    if (typeof EventManager !== 'undefined') {
        EventManager.saveOrUpdateEvent(eventNameVal, eventStartVal, eventEndVal);
    }

    localStorage.setItem('EVENT_NAME', eventNameVal);
    if (eventStartVal) localStorage.setItem('EVENT_START_DATE', eventStartVal);
    if (eventEndVal) localStorage.setItem('EVENT_END_DATE', eventEndVal);

    if (typeof systemDatabase !== 'undefined') {
        systemDatabase.eventName = eventNameVal;
        systemDatabase.eventStartDate = eventStartVal;
        systemDatabase.eventEndDate = eventEndVal;
        if (!systemDatabase.eventConfig) systemDatabase.eventConfig = {};
        systemDatabase.eventConfig.eventName = eventNameVal;
        systemDatabase.eventConfig.startDate = eventStartVal;
        systemDatabase.eventConfig.endDate = eventEndVal;
    }

    renderEventsHistoryUI();
    let skNameShow = eventNameVal ? `[${eventNameVal}]` : '';
    return `Đã cập nhật sự kiện ${skNameShow}: Từ ${eventStartVal || '---'} đến ${eventEndVal || '---'}`;
}

window.syncEventDataFromManager = syncEventDataFromManager;
window.renderEventsHistoryUI = renderEventsHistoryUI;
window.handleSelectHistoricEvent = handleSelectHistoricEvent;
window.saveModalEventConfiguration = saveModalEventConfiguration;
