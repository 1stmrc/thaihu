// Tên file: thuong-nhan-khung-giao-dien.js
// Chức năng duy nhất: Dựng khung Viewport tab Thương Nhân, vùng chứa thanh nhóm con và khung bảng tiêu đề cố định.

function initMerchantViewport() {
    let viewport = document.getElementById('active-panel-view-viewport');
    if (!viewport) return;

    Array.from(viewport.children).forEach(child => child.classList.add('hidden'));

    let merchantPanel = document.getElementById('tab-content-quan-ly-thuong-nhan');
    if (!merchantPanel) {
        merchantPanel = document.createElement('div');
        merchantPanel.id = 'tab-content-quan-ly-thuong-nhan';
        merchantPanel.className = "w-full h-full flex flex-col gap-3 text-gray-200";
        
        merchantPanel.innerHTML = `
            <div class="flex items-center justify-between gap-2 pb-2 border-b border-gray-700/70">
                <div class="flex-1 overflow-x-auto no-scrollbar">
                    <div class="flex items-center gap-1.5 min-w-max" id="merchant-sub-tabs-holder"></div>
                </div>
            </div>

            <div class="flex-1 overflow-hidden bg-gray-900/60 rounded-xl border border-gray-800 p-1.5">
                <table class="w-full text-left text-xs border-collapse table-fixed">
                    <thead>
                        <tr class="text-gray-400 border-b border-gray-800 pb-2 uppercase text-[11px] font-bold">
                            <th class="p-2 w-8 text-center">KÉO</th>
                            <th class="p-2 w-8 text-center">STT</th>
                            <th class="p-2 w-[250px]">TÊN TÀI KHOẢN</th>
                            <th class="p-2 w-16 text-center">CHECK</th>
                            <th class="p-2 text-center w-[220px]">TIẾN ĐỘ THƯƠNG NHÂN</th>
                            <th class="p-2 w-12 text-center">KHÓA</th>
                            <th class="p-2 w-12 text-center">COPY</th>
                            <th class="p-2 w-28 text-center">CHUYỂN NHÓM</th>
                        </tr>
                    </thead>
                    <tbody id="merchant-members-table-body"></tbody>
                </table>
            </div>
        `;
        viewport.appendChild(merchantPanel);
    }
}

window.initMerchantViewport = initMerchantViewport;
