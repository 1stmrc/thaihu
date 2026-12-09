// Tên file: thuong-nhan-giu-vi-tri-tong-hop.js
// Chức năng duy nhất: Khóa thứ tự đứng yên tại chỗ khi thao tác và chỉ sắp xếp 1 lần duy nhất khi bấm cột sắp xếp.

window.merchantSummaryOrderedIds = window.merchantSummaryOrderedIds || null;
window.merchantSummaryShouldSortOnce = window.merchantSummaryShouldSortOnce !== undefined ? window.merchantSummaryShouldSortOnce : true;

if (typeof window.toggleMerchantSummarySort === 'function' && !window.toggleMerchantSummarySort.__snapshotHooked) {
    let origToggleSort = window.toggleMerchantSummarySort;
    window.toggleMerchantSummarySort = function (field) {
        window.merchantSummaryShouldSortOnce = true;
        origToggleSort(field);
    };
    window.toggleMerchantSummarySort.__snapshotHooked = true;
}

function applyMerchantSummaryOrderSnapshot(incompleteList, forceResort) {
    if (forceResort === true) {
        window.merchantSummaryShouldSortOnce = true;
    }

    if (window.merchantSummaryShouldSortOnce || !Array.isArray(window.merchantSummaryOrderedIds)) {
        if (typeof sortMerchantSummaryList === 'function') {
            incompleteList = sortMerchantSummaryList(incompleteList);
        }
        window.merchantSummaryOrderedIds = incompleteList.map(item => item.memberId);
        window.merchantSummaryShouldSortOnce = false;
        return incompleteList;
    }

    let orderMap = new Map();
    window.merchantSummaryOrderedIds.forEach((id, idx) => orderMap.set(id, idx));

    return incompleteList.sort((a, b) => {
        let ia = orderMap.has(a.memberId) ? orderMap.get(a.memberId) : 999999;
        let ib = orderMap.has(b.memberId) ? orderMap.get(b.memberId) : 999999;
        return ia - ib;
    });
}

window.applyMerchantSummaryOrderSnapshot = applyMerchantSummaryOrderSnapshot;
