// Tên file: thuong-nhan-tieu-de-bang-tong-hop.js
// Chức năng duy nhất: Dựng tiêu đề cột sắp xếp cố định, mở khóa thanh cuộn dọc và tắt màu active của các tab Team thường.

function prepareMerchantSummaryTableHeader(merchantPanel, table) {
    let subTabsHolder = document.getElementById('merchant-sub-tabs-holder');
    if (subTabsHolder) {
        Array.from(subTabsHolder.children).forEach(btn => {
            if (btn.id === 'btn-merchant-summary-tab') return;
            btn.className = "flex-1 px-3 py-1.5 rounded-lg font-bold text-xs transition cursor-pointer flex items-center justify-center bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700 border border-gray-700/60";
        });
    }

    let tableWrapper = table.parentElement;
    if (tableWrapper) {
        tableWrapper.classList.remove('overflow-hidden');
        tableWrapper.classList.add('overflow-y-auto', 'custom-scrollbar', 'pb-20');
    }

    let theadRow = table.querySelector('thead tr');
    if (!theadRow) return;

    if (!theadRow.__originalHtml) {
        theadRow.__originalHtml = theadRow.innerHTML;
    }

    let iconFn = typeof getMerchantSummarySortIcon === 'function' ? getMerchantSummarySortIcon : () => '';

    theadRow.innerHTML = `
        <th class="p-2.5 w-14 text-center text-gray-400 sticky top-0 bg-gray-900 z-20">TEAM</th>
        <th class="p-2.5 w-12 text-center sticky top-0 bg-gray-900 z-20">STT</th>
        <th onclick="toggleMerchantSummarySort('team_name')" class="p-2.5 text-left cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần (A-Z theo từng Team)">
            TÊN TÀI KHOẢN ${iconFn('team_name')}
        </th>
        <th onclick="toggleMerchantSummarySort('time')" class="p-2.5 w-24 text-center cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần theo giờ Check">
            CHECK ${iconFn('time')}
        </th>
        <th onclick="toggleMerchantSummarySort('progress')" class="p-2.5 w-[240px] text-center cursor-pointer hover:text-amber-300 transition select-none sticky top-0 bg-gray-900 z-20" title="Bấm để sắp xếp 1 lần theo tiến độ">
            TIẾN ĐỘ THƯƠNG NHÂN ${iconFn('progress')}
        </th>
        <th class="p-2.5 w-16 text-center sticky top-0 bg-gray-900 z-20">KHÓA</th>
        <th class="p-2.5 w-16 text-center sticky top-0 bg-gray-900 z-20">COPY</th>
        <th class="p-2.5 w-36 text-center sticky top-0 bg-gray-900 z-20">CHUYỂN NHÓM</th>
    `;
}

window.prepareMerchantSummaryTableHeader = prepareMerchantSummaryTableHeader;
