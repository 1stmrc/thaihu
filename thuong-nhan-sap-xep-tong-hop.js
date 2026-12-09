// Tên file: thuong-nhan-sap-xep-tong-hop.js
// Chức năng duy nhất: Sắp xếp 2 chiều riêng cho Tab Tổng Hợp (Tên TK theo từng Team, Giờ Check, Tiến Độ).

window.merchantSummarySortState = window.merchantSummarySortState || {
    field: 'team_name', // 'team_name' | 'time' | 'progress'
    asc: true
};

function toggleMerchantSummarySort(field) {
    if (window.merchantSummarySortState.field === field) {
        window.merchantSummarySortState.asc = !window.merchantSummarySortState.asc;
    } else {
        window.merchantSummarySortState.field = field;
        window.merchantSummarySortState.asc = true;
    }
    if (typeof renderMerchantSummaryTable === 'function') {
        renderMerchantSummaryTable();
    }
}

function getMerchantSummarySortIcon(field) {
    if (window.merchantSummarySortState.field !== field) {
        return '<i class="fa-solid fa-sort text-gray-600 ml-1"></i>';
    }
    return window.merchantSummarySortState.asc
        ? '<i class="fa-solid fa-sort-up text-amber-400 ml-1"></i>'
        : '<i class="fa-solid fa-sort-down text-amber-400 ml-1"></i>';
}

function parseMerchantHourNum(val) {
    if (val === undefined || val === null || val === '') return -1;
    let m = String(val).match(/(\d+)/);
    return m ? parseInt(m[1], 10) : -1;
}

function sortMerchantSummaryList(list) {
    let state = window.merchantSummarySortState;
    let dir = state.asc ? 1 : -1;

    return list.sort((a, b) => {
        if (state.field === 'team_name') {
            if (a.teamIndex !== b.teamIndex) {
                return (a.teamIndex - b.teamIndex) * dir;
            }
            return a.member.name.localeCompare(b.member.name, 'vi', { numeric: true }) * dir;
        }
        if (state.field === 'time') {
            let ha = parseMerchantHourNum(a.checkStr);
            let hb = parseMerchantHourNum(b.checkStr);
            if (ha !== hb) return (ha - hb) * dir;
            return a.teamIndex - b.teamIndex;
        }
        if (state.field === 'progress') {
            if (a.runs !== b.runs) return (a.runs - b.runs) * dir;
            return a.teamIndex - b.teamIndex;
        }
        return 0;
    });
}

window.toggleMerchantSummarySort = toggleMerchantSummarySort;
window.getMerchantSummarySortIcon = getMerchantSummarySortIcon;
window.sortMerchantSummaryList = sortMerchantSummaryList;
