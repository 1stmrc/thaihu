// Tên file: header-bo-nho-va-dong-bo.js
// Chức năng: Quản lý lưu trữ, phục hồi và đồng bộ 2 chiều các biến số cấu hình trên Header với localStorage và systemDatabase.

function getSavedHeaderConfigValues() {
    return {
        matPrice: localStorage.getItem('HEADER_MAT_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.materialPrice ? systemDatabase.materialPrice : "0.25"),
        goldRate: localStorage.getItem('HEADER_GOLD_RATE') || (typeof systemDatabase !== 'undefined' && systemDatabase.goldRate ? systemDatabase.goldRate : "155.000"),
        ticketPrice: localStorage.getItem('HEADER_TICKET_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.ticketPrice ? systemDatabase.ticketPrice : "24"),
        refundPrice: localStorage.getItem('HEADER_REFUND_PRICE') || (typeof systemDatabase !== 'undefined' && systemDatabase.refundPrice ? systemDatabase.refundPrice : "16")
    };
}

function saveHeaderInputsState() {
    let matEl = document.getElementById('input-material-price');
    let goldEl = document.getElementById('input-gold-rate');
    let ticketEl = document.getElementById('input-ticket-price');
    let refundEl = document.getElementById('input-refund-price');

    if (matEl && matEl.value !== "") {
        localStorage.setItem('HEADER_MAT_PRICE', matEl.value);
        if (typeof systemDatabase !== 'undefined') systemDatabase.materialPrice = matEl.value;
    }
    if (goldEl && goldEl.value !== "") {
        localStorage.setItem('HEADER_GOLD_RATE', goldEl.value);
        if (typeof systemDatabase !== 'undefined') systemDatabase.goldRate = goldEl.value;
    }
    if (ticketEl && ticketEl.value !== "") {
        localStorage.setItem('HEADER_TICKET_PRICE', ticketEl.value);
        if (typeof systemDatabase !== 'undefined') systemDatabase.ticketPrice = ticketEl.value;
    }
    if (refundEl && refundEl.value !== "") {
        localStorage.setItem('HEADER_REFUND_PRICE', refundEl.value);
        if (typeof systemDatabase !== 'undefined') systemDatabase.refundPrice = refundEl.value;
    }
}

function syncSavedHeaderDataIntoSystem() {
    let sMat = localStorage.getItem('HEADER_MAT_PRICE');
    let sGold = localStorage.getItem('HEADER_GOLD_RATE');
    let sTicket = localStorage.getItem('HEADER_TICKET_PRICE');
    let sRefund = localStorage.getItem('HEADER_REFUND_PRICE');

    let matEl = document.getElementById('input-material-price');
    let goldEl = document.getElementById('input-gold-rate');
    let ticketEl = document.getElementById('input-ticket-price');
    let refundEl = document.getElementById('input-refund-price');

    if (sMat && matEl) matEl.value = sMat;
    if (sGold && goldEl) goldEl.value = sGold;
    if (sTicket && ticketEl) ticketEl.value = sTicket;
    if (sRefund && refundEl) refundEl.value = sRefund;

    if (typeof systemDatabase !== 'undefined') {
        if (sMat) systemDatabase.materialPrice = sMat;
        if (sGold) systemDatabase.goldRate = sGold;
        if (sTicket) systemDatabase.ticketPrice = sTicket;
        if (sRefund) systemDatabase.refundPrice = sRefund;
    }
}

function clearSavedHeaderStorage() {
    localStorage.removeItem('HEADER_MAT_PRICE');
    localStorage.removeItem('HEADER_GOLD_RATE');
    localStorage.removeItem('HEADER_TICKET_PRICE');
    localStorage.removeItem('HEADER_REFUND_PRICE');
}

window.addEventListener('load', () => {
    setTimeout(syncSavedHeaderDataIntoSystem, 50);
});

window.getSavedHeaderConfigValues = getSavedHeaderConfigValues;
window.saveHeaderInputsState = saveHeaderInputsState;
window.syncSavedHeaderDataIntoSystem = syncSavedHeaderDataIntoSystem;
window.clearSavedHeaderStorage = clearSavedHeaderStorage;
