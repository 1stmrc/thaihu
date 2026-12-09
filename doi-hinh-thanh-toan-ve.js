// Tên file: doi-hinh-thanh-toan-ve.js
// Chức năng: Xử lý thay đổi phương thức trả vé (NP/Vé/Xu) và tự động bù trừ Ngân Phiếu

function handleLineupMemberPayModeChange(memberId, runLevel, modeValue) {
    if (!memberId || !systemDatabase.members || !systemDatabase.members[memberId]) return;
    let m = systemDatabase.members[memberId];

    let ticketInput = document.getElementById('input-ticket-price');
    let currentTicketPrice = parseFloat(ticketInput ? ticketInput.value : 25) || 25;
    let oldMode = (runLevel === 2) ? (m.payModeL2 || 'np50') : (m.payModeL3 || 'np50');
    let isAlreadyRun = (runLevel === 2 && Math.sign(m.currentRuns - 2) !== -1) || (runLevel === 3 && Math.sign(m.currentRuns - 3) !== -1);

    if (isAlreadyRun) {
        if (oldMode === 'np50' && modeValue !== 'np50') {
            m.nganPhieu = (parseInt(m.nganPhieu) || 0) + 50;
        } else if (oldMode !== 'np50' && modeValue === 'np50') {
            m.nganPhieu = (parseInt(m.nganPhieu) || 0) - 50;
        }
    }

    if (runLevel === 2) {
        m.payModeL2 = modeValue;
        m.ticketPriceAtRun2 = (modeValue === 'ticket') ? currentTicketPrice : 0;
        m.freeRun2 = (modeValue !== 'ticket');
    } else if (runLevel === 3) {
        m.payModeL3 = modeValue;
        m.ticketPriceAtRun3 = (modeValue === 'ticket') ? currentTicketPrice : 0;
        m.freeRun3 = (modeValue !== 'ticket');
    }

    if (typeof calculateRealtimeProfits === 'function') calculateRealtimeProfits();
    if (typeof saveStateToMemoryCache === 'function') saveStateToMemoryCache();
    if (typeof renderActiveWorkspacePanel === 'function') renderActiveWorkspacePanel();

    let modeNameMap = { 'ticket': 'Trừ Vé Vàng (' + currentTicketPrice + 'v)', 'np50': '-50 Ngân Phiếu', 'xu40': '-40 Xu' };
    if (typeof logUserAction === 'function') {
        logUserAction('Đổi thanh toán [ ' + m.name + ' ] (Lần ' + runLevel + '): ' + (modeNameMap[modeValue] || modeValue));
    }
}

window.handleLineupMemberPayModeChange = handleLineupMemberPayModeChange;
