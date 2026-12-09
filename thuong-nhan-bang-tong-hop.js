// Tên file: thuong-nhan-bang-tong-hop.js
// Chức năng: File tổng điều phối Bảng Tab Tổng Hợp - Gọi 4 module con:
//   1. thuong-nhan-loc-du-lieu-tong-hop.js (Lọc toàn bộ tài khoản chưa xong < 3/3)
//   2. thuong-nhan-giu-vi-tri-tong-hop.js (Giữ vị trí đứng yên tại chỗ, chỉ sắp xếp 1 lần khi bấm)
//   3. thuong-nhan-tieu-de-bang-tong-hop.js (Vẽ tiêu đề bảng cố định & bật cuộn dọc)
//   4. thuong-nhan-dong-bang-tong-hop.js (Vẽ từng dòng tài khoản trong bảng)

function renderMerchantSummaryTable(forceResort) {
    if (!window.isMerchantSummaryTabActive) return;
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;
    if (typeof systemDatabase === 'undefined') return;

    let table = merchantPanel.querySelector('table');
    if (!table) return;
    let tbody = table.querySelector('tbody');
    if (!tbody) return;

    if (typeof prepareMerchantSummaryTableHeader === 'function') {
        prepareMerchantSummaryTableHeader(merchantPanel, table);
    }

    let collected = typeof collectIncompleteMerchantAccounts === 'function'
        ? collectIncompleteMerchantAccounts()
        : { dataTeams: [], incompleteList: [] };

    let dataTeams = collected.dataTeams;
    let incompleteList = typeof applyMerchantSummaryOrderSnapshot === 'function'
        ? applyMerchantSummaryOrderSnapshot(collected.incompleteList, forceResort)
        : collected.incompleteList;

    if (incompleteList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="p-8 text-center text-emerald-400 font-bold text-sm">
                    <i class="fa-solid fa-circle-check text-xl mb-1 block"></i>
                    Tất cả tài khoản ở mọi Team đều đã hoàn thành 3/3 Thương Nhân!
                </td>
            </tr>
        `;
        return;
    }

    let currentHour = new Date().getHours();
    let teamOptionsHtml = dataTeams.map(t => `<option value="${t.id}">- ${t.name.toUpperCase()} -</option>`).join('');

    if (typeof buildMerchantSummaryRowHtml === 'function') {
        tbody.innerHTML = incompleteList
            .map((item, idx) => buildMerchantSummaryRowHtml(item, idx, currentHour, teamOptionsHtml))
            .join('');
    }
}

window.renderMerchantSummaryTable = renderMerchantSummaryTable;
