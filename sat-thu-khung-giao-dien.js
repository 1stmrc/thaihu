// Tên file: sat-thu-khung-giao-dien.js
// Chức năng duy nhất: Khởi tạo bộ khung HTML/DOM cho workspace Tab Sát Thủ.
// Con của file: quan-ly-sat-thu.js

function initSatThuTableWorkspace() {
    let viewport = document.getElementById('active-panel-view-viewport');
    if (!viewport) return;

    let panel = document.getElementById('tab-content-quan-ly-sat-thu');
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'tab-content-quan-ly-sat-thu';
        panel.className = "w-full h-full flex flex-col gap-2 text-gray-200 select-none";

        panel.innerHTML = `
            <!-- HÀNG SUB-TABS: TỰ ĐỘNG TRÀN DÃN ĐỀU HẾT CHIỀU NGANG -->
            <div class="w-full pb-1.5 border-b border-rose-900/40 shrink-0">
                <div class="w-full flex items-center gap-1.5 overflow-hidden" id="sat-thu-sub-tabs-holder"></div>
            </div>

            <!-- BẢNG DỮ LIỆU NỀN ĐỎ RƯỢU TỐI (#16080c) -->
            <div class="flex-1 overflow-hidden bg-[#16080c] rounded-xl border border-rose-950/70 p-2 flex flex-col shadow-2xl">
                <div class="w-full overflow-y-auto custom-scrollbar flex-1">
                    <table class="w-full text-left text-xs border-collapse table-fixed">
                        <thead>
                            <tr class="text-rose-300/80 border-b border-rose-900/40 pb-2 uppercase text-[11px] font-bold">
                                <th class="p-2.5 w-11 text-center">STT</th>
                                <th class="p-2.5 w-[240px]">TÊN TÀI KHOẢN</th>
                                <th class="p-2.5 w-16 text-center">CHECK</th>
                                <th class="p-2.5 text-center w-[235px]">TIẾN ĐỘ SÁT THỦ</th>
                                <th class="p-2.5 text-center w-[105px] text-amber-400">THẤT BẠI</th>
                                <th class="p-2.5 w-12 text-center">KHÓA</th>
                                <th class="p-2.5 w-12 text-center">COPY</th>
                                <th class="p-2.5 w-28 text-center">CHUYỂN NHÓM</th>
                            </tr>
                        </thead>
                        <tbody id="sat-thu-table-body-rows"></tbody>
                    </table>
                </div>
            </div>
        `;
        viewport.appendChild(panel);
    }
}

window.initSatThuTableWorkspace = initSatThuTableWorkspace;
