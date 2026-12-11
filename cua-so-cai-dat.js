// Tên file: cua-so-cai-dat.js
// Chức năng: Khung HTML Cài Đặt Hệ Thống - Hỗ trợ xuống hàng tab và tích hợp Tab Cài Đặt Tiêu Đề Đội Hình.
// Con của file: index.html

function injectSettingsModalComponent() {
    let container = document.getElementById('injection-settings-modal-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'injection-settings-modal-container';
        document.body.appendChild(container);
    }

    container.innerHTML = [
        '<div id="settings-modal" onclick="handleOutsideModalClick(event)" class="fixed inset-0 bg-black/75 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 hidden font-sans">',
            '<div onclick="event.stopPropagation()" class="bg-gray-900 border-2 border-amber-500 rounded-2xl p-4 shadow-2xl w-full max-w-2xl text-xs flex flex-col justify-between h-[680px] relative select-none">',
                '<div class="flex flex-col h-full overflow-hidden">',
                    '<div class="flex items-center justify-between border-b border-gray-800 pb-2 mb-3 shrink-0">',
                        '<span class="text-amber-400 font-black text-sm uppercase tracking-wider flex items-center gap-2">',
                            '<i class="fa-solid fa-gear text-amber-500"></i> CÀI ĐẶT HỆ THỐNG',
                        '</span>',
                        '<button type="button" onclick="closeSettingsModal()" class="text-rose-500 hover:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 w-7 h-7 rounded-full flex items-center justify-center font-black text-xl transition cursor-pointer leading-none">&times;</button>',
                    '</div>',

                    '<div class="flex flex-wrap items-center border-b border-gray-800 text-xs font-bold mb-3 shrink-0 gap-1.5 pb-1.5">',
                        '<button type="button" id="btn-modal-tab-runs" onclick="switchModalTab(\'modal-tab-runs\')" class="px-3 py-1.5 text-amber-400 border-b-2 border-amber-500 cursor-pointer text-center whitespace-nowrap">Mốc Lượt</button>',
                        '<button type="button" id="btn-modal-tab-faction" onclick="switchModalTab(\'modal-tab-faction\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-amber-300 whitespace-nowrap">Môn Phái</button>',
                        '<button type="button" id="btn-modal-tab-colors" onclick="switchModalTab(\'modal-tab-colors\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-amber-300 whitespace-nowrap">Màu Đội Hình</button>',
                        '<button type="button" id="btn-modal-tab-event" onclick="switchModalTab(\'modal-tab-event\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-amber-300 whitespace-nowrap">Sự Kiện</button>',
                        '<button type="button" id="btn-modal-tab-ai" onclick="switchModalTab(\'modal-tab-ai\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-cyan-300 whitespace-nowrap">Cài Đặt AI</button>',
                        '<button type="button" id="btn-modal-tab-gdrive" onclick="switchModalTab(\'modal-tab-gdrive\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-emerald-300 whitespace-nowrap">Google Drive</button>',
                        '<button type="button" id="btn-modal-tab-lineup-header" onclick="switchModalTab(\'modal-tab-lineup-header\')" class="px-3 py-1.5 text-gray-400 cursor-pointer text-center hover:text-purple-300 whitespace-nowrap flex items-center gap-1">',
                            '<i class="fa-solid fa-sliders text-purple-400"></i> Tiêu Đề Đội Hình',
                        '</button>',
                    '</div>',

                    '<div class="relative w-full flex-1 overflow-hidden">',
                        '<div id="view-modal-tab-runs" class="modal-tab-panel flex flex-col gap-2 h-full">',
                            '<div class="flex items-center justify-between gap-2 shrink-0">',
                                '<label class="text-xs font-bold text-gray-300">Chọn Nhóm Cài Đặt Lượt:</label>',
                                '<select id="modal-team-filter-picker" onchange="renderModalMembersConfigRows()" class="bg-gray-800 border border-gray-700 rounded-lg p-1.5 text-xs text-amber-300 font-bold focus:outline-none w-56 shadow"></select>',
                            '</div>',
                            '<div id="modal-members-config-scroll-area" class="h-[480px] overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar bg-gray-955 p-2 rounded-xl border border-gray-800"></div>',
                        '</div>',

                        '<div id="view-modal-tab-faction" class="modal-tab-panel hidden flex flex-col gap-2 h-full">',
                            '<div class="flex items-center justify-between gap-2 shrink-0">',
                                '<label class="text-xs font-bold text-gray-300">Chọn Nhóm Cài Môn Phái:</label>',
                                '<select id="modal-faction-team-picker" onchange="renderModalFactionConfigRows()" class="bg-gray-800 border border-gray-700 rounded-lg p-1.5 text-xs text-amber-300 font-bold focus:outline-none w-56 shadow"></select>',
                            '</div>',
                            '<div id="modal-faction-config-scroll-area" class="h-[480px] overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar bg-gray-955 p-2 rounded-xl border border-gray-800"></div>',
                        '</div>',

                        '<div id="view-modal-tab-colors" class="modal-tab-panel hidden flex flex-col gap-2 h-full">',
                            '<div class="flex items-center justify-between gap-2 shrink-0">',
                                '<label class="text-xs font-bold text-gray-300">Danh Sách Nhóm Đội Hình:</label>',
                            '</div>',
                            '<div id="modal-team-colors-config-list" class="h-[480px] overflow-y-auto pr-1 flex flex-col gap-1.5 custom-scrollbar bg-gray-955 p-2 rounded-xl border border-gray-800"></div>',
                        '</div>',

                        '<div id="view-modal-tab-event" class="modal-tab-panel hidden flex flex-col gap-2.5 h-full justify-start overflow-hidden">',
                            '<div class="bg-gray-955 p-2.5 rounded-xl border border-gray-800 shrink-0 flex flex-col gap-2">',
                                '<div class="flex flex-col gap-1">',
                                    '<label class="text-xs font-bold text-amber-400 flex items-center gap-1"><i class="fa-solid fa-pen-to-square"></i> Tên Sự Kiện Đang Dùng:</label>',
                                    '<input id="input-event-name-custom" type="text" placeholder="Nhập tên sự kiện..." class="w-full bg-gray-800 border border-amber-500/50 rounded-lg px-2.5 py-1.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400 shadow-inner">',
                                '</div>',
                                '<div class="grid grid-cols-2 gap-2">',
                                    '<div>',
                                        '<label class="block text-[10px] text-gray-400 mb-1 font-bold">Ngày Bắt Đầu SK:</label>',
                                        '<input id="input-event-start-date" type="date" class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-white font-bold text-center focus:outline-none">',
                                    '</div>',
                                    '<div>',
                                        '<label class="block text-[10px] text-gray-400 mb-1 font-bold">Ngày Kết Thúc SK:</label>',
                                        '<input id="input-event-end-date" type="date" class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-white font-bold text-center focus:outline-none">',
                                    '</div>',
                                '</div>',
                            '</div>',

                            '<div class="flex-1 flex flex-col min-h-0 bg-gray-955 rounded-xl border border-gray-800 overflow-hidden">',
                                '<div class="bg-gray-850 px-3 py-1.5 text-[10px] font-black text-amber-400/90 uppercase tracking-wider border-b border-gray-800 flex items-center justify-between shrink-0">',
                                    '<span><i class="fa-solid fa-list-check mr-1"></i> Danh Sách Sự Kiện Đã Lưu</span>',
                                    '<span class="text-gray-400 font-normal lowercase">(chọn để kích hoạt lại)</span>',
                                '</div>',
                                '<div id="events-history-list" class="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar text-xs"></div>',
                            '</div>',

                            '<div class="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-[10px] text-amber-200 shrink-0">',
                                '<i class="fa-solid fa-circle-info text-amber-400 mr-1"></i> Tự động kiểm tra thời hạn: Hết hạn sẽ ngắt tính nguyên liệu và đánh dấu hết hạn.',
                            '</div>',
                        '</div>',

                        '<div id="view-modal-tab-ai" class="modal-tab-panel hidden flex flex-col gap-2 h-full overflow-y-auto custom-scrollbar">',
                            '<div id="modal-tab-ai" class="w-full"></div>',
                        '</div>',

                        '<div id="view-modal-tab-gdrive" class="modal-tab-panel hidden flex flex-col gap-2 h-full overflow-y-auto custom-scrollbar">',
                            '<div id="modal-tab-gdrive" class="w-full"></div>',
                        '</div>',

                        '<div id="view-modal-tab-lineup-header" class="modal-tab-panel hidden flex flex-col gap-2 h-full overflow-hidden">',
                            '<div id="modal-tab-lineup-header" class="w-full h-full"></div>',
                        '</div>',
                    '</div>',
                '</div>',

                '<div id="settings-modal-footer" class="flex justify-end gap-2 pt-2 border-t border-gray-800 shrink-0 mt-2">',
                    '<button type="button" onclick="closeSettingsModal()" class="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold px-4 py-2 rounded-xl transition cursor-pointer">Đóng</button>',
                    '<button type="button" id="btn-commit-settings-main" onclick="commitModalMaxRunBoundSettings()" class="bg-amber-600 hover:bg-amber-500 text-white font-black px-5 py-2 rounded-xl transition shadow cursor-pointer">Lưu Cấu Hình</button>',
                '</div>',
            '</div>',
        '</div>'
    ].join('');
}

function handleOutsideModalClick(event) {
    let modal = document.getElementById('settings-modal');
    if (event.target === modal) {
        closeSettingsModal();
    }
}

window.injectSettingsModalComponent = injectSettingsModalComponent;
window.handleOutsideModalClick = handleOutsideModalClick;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectSettingsModalComponent);
} else {
    injectSettingsModalComponent();
}
