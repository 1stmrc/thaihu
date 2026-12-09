// Tên file: thuong-nhan-thanh-tab-team.js
// Chức năng duy nhất: Trải đều co dãn các tab Team Thương Nhân (giống Sát Thủ) và chèn nút tab TỔNG HỢP ở cuối cùng.

function injectMerchantSummaryTabButton() {
    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel || merchantPanel.classList.contains('hidden')) return;

    let container = document.getElementById('merchant-sub-tabs-container') ||
                    document.getElementById('merchant-team-tabs-holder') ||
                    merchantPanel.querySelector('.flex.items-center.gap-1\\.5') ||
                    merchantPanel.querySelector('.flex.flex-wrap.gap-1\\.5') ||
                    merchantPanel.querySelector('.flex.gap-1\\.5');

    if (!container) return;

    container.classList.remove('min-w-max', 'flex-wrap');
    container.classList.add('w-full', 'flex', 'items-center', 'gap-1.5');
    if (container.parentElement) {
        container.parentElement.classList.remove('overflow-x-auto');
        container.parentElement.classList.add('w-full');
    }

    Array.from(container.children).forEach(btn => {
        if (btn.id === 'btn-merchant-summary-tab') return;
        btn.classList.add('flex-1', 'justify-center');

        if (!btn.__summaryHooked) {
            btn.addEventListener('click', () => {
                window.isMerchantSummaryTabActive = false;
                let theadRow = merchantPanel.querySelector('table thead tr');
                if (theadRow && theadRow.__originalHtml) {
                    theadRow.innerHTML = theadRow.__originalHtml;
                }
                injectMerchantSummaryTabButton();
            });
            btn.__summaryHooked = true;
        }

        if (window.isMerchantSummaryTabActive) {
            btn.className = btn.className
                .replace(/bg-amber-500|bg-amber-600|text-gray-950|text-gray-900|text-white|border-amber-400/g, '')
                + ' bg-gray-800/80 text-gray-400 border-gray-700 hover:bg-gray-700';
        }
    });

    let sumBtn = document.getElementById('btn-merchant-summary-tab');
    if (!sumBtn) {
        sumBtn = document.createElement('button');
        sumBtn.id = 'btn-merchant-summary-tab';
        sumBtn.type = 'button';
        sumBtn.onclick = function () {
            if (typeof openMerchantSummaryTab === 'function') openMerchantSummaryTab();
        };
        container.appendChild(sumBtn);
    }

    let activeClass = window.isMerchantSummaryTabActive
        ? 'bg-amber-500 text-gray-950 border-amber-400 font-black shadow-lg'
        : 'bg-gray-800/90 text-amber-300 border-amber-500/40 hover:bg-gray-700 font-bold';

    sumBtn.className = `flex-1 px-3 py-1.5 rounded-lg text-xs border transition flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${activeClass}`;
    sumBtn.innerHTML = `<i class="fa-solid fa-layer-group"></i> <span>TỔNG HỢP</span>`;
}

window.injectMerchantSummaryTabButton = injectMerchantSummaryTabButton;
