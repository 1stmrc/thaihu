// Tên file: cai-dat-ai.js
// Chức năng: File tổng điều phối Tab Cài Đặt AI - Render giao diện và gọi về các module con (ai-bo-nho-cau-hinh.js, ai-thao-tac-key.js, ai-doc-du-lieu-web.js).
// Con của file: index.html

function renderModalTabAISettings() {
    const container = document.getElementById('modal-tab-ai');
    if (!container) return;

    const cfg = (typeof getSavedAIConfig === 'function') ? getSavedAIConfig() : { apiKey: '', temperature: '0.2', autoAnalyze: false, systemPrompt: '' };

    container.innerHTML = `
        <div class="space-y-3 text-xs text-gray-200 pr-1">
            <!-- 1. Nhập Gemini API Key + Nút Mắt + Nút Copy -->
            <div class="bg-gray-950/80 p-3 rounded-xl border border-gray-800 space-y-2.5">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                        <i class="fa-solid fa-key"></i> 1. Google Gemini API Key
                    </label>
                    <span id="ai-key-status-badge" class="text-[10px] px-2 py-0.5 rounded font-bold ${cfg.apiKey ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' : 'bg-gray-800 text-gray-400'}">
                        ${cfg.apiKey ? 'Đã lưu Key' : 'Chưa nhập Key'}
                    </span>
                </div>

                <div class="relative flex items-center">
                    <input type="password" id="ai-cfg-apikey" value="${cfg.apiKey}" placeholder="Dán mã Gemini API Key (AIzaSy...) vào đây" class="w-full bg-gray-900 border border-gray-700 rounded-lg pl-3 pr-20 py-2 text-emerald-300 font-mono text-xs focus:border-cyan-500 focus:outline-none">
                    
                    <!-- Cụm 2 nút Mắt & Copy nằm gọn bên phải ô nhập -->
                    <div class="absolute right-2 flex items-center gap-1.5">
                        <button type="button" onclick="toggleAIKeyVisibility()" class="w-7 h-7 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-amber-400 flex items-center justify-center transition cursor-pointer" title="Hiện / Ẩn API Key">
                            <i id="ai-key-eye-icon" class="fa-solid fa-eye"></i>
                        </button>
                        <button type="button" onclick="copyAIKeyToClipboard()" class="w-7 h-7 rounded bg-gray-800 hover:bg-cyan-700 text-gray-300 hover:text-white flex items-center justify-center transition cursor-pointer" title="Copy API Key">
                            <i id="ai-key-copy-icon" class="fa-regular fa-copy"></i>
                        </button>
                    </div>
                </div>

                <div class="flex items-center justify-between pt-0.5">
                    <button type="button" onclick="testGeminiKeyConnection()" class="bg-cyan-700 hover:bg-cyan-600 text-white font-bold px-3 py-1.5 rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1.5">
                        <i class="fa-solid fa-bolt"></i> Kiểm Tra Kết Nối Key
                    </button>
                    <span id="ai-test-result" class="text-[11px] text-gray-400 italic"></span>
                </div>
            </div>

            <!-- 2. Cách AI Suy Luận & Bộ Não Hiểu Toàn Bộ Web -->
            <div class="bg-gray-950/80 p-3 rounded-xl border border-gray-800 space-y-2.5">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-amber-400 uppercase flex items-center gap-1.5">
                        <i class="fa-solid fa-brain"></i> 2. Quy Tắc Đọc Dữ Liệu Web
                    </label>
                    <select id="ai-cfg-temp" class="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1 text-[11px] text-amber-300 font-bold cursor-pointer focus:outline-none">
                        <option value="0.1" ${cfg.temperature === '0.1' ? 'selected' : ''}>Tính toán chuẩn xác (0.1)</option>
                        <option value="0.3" ${cfg.temperature === '0.3' ? 'selected' : ''}>Cân bằng & Tư vấn (0.3)</option>
                        <option value="0.7" ${cfg.temperature === '0.7' ? 'selected' : ''}>Phân tích mở rộng (0.7)</option>
                    </select>
                </div>

                <p class="text-[11px] text-gray-400 leading-relaxed">
                    * Khi bạn đặt câu hỏi ở khung Chat AI, hệ thống sẽ <span class="text-cyan-300 font-bold">tự động đính kèm ngầm</span> toàn bộ bảng giá hiện tại, trạng thái sự kiện, lượt đi và Ngân Phiếu của 60 acc để AI trả lời ngay mà không cần bạn nhắc lại.
                </p>

                <div>
                    <div class="flex items-center justify-between mb-1">
                        <span class="text-[10px] text-gray-400 font-bold">Bản đồ luật chơi mặc định của Web:</span>
                        <button type="button" onclick="resetDefaultWebRulesPrompt()" class="text-[10px] text-cyan-400 hover:underline cursor-pointer">Khôi phục luật chuẩn</button>
                    </div>
                    <textarea id="ai-cfg-prompt" rows="5" class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-[11px] text-gray-300 leading-relaxed focus:border-cyan-500 focus:outline-none custom-scrollbar">${cfg.systemPrompt}</textarea>
                </div>

                <label class="flex items-center gap-2 cursor-pointer pt-0.5">
                    <input type="checkbox" id="ai-cfg-auto" ${cfg.autoAnalyze ? 'checked' : ''} class="rounded text-cyan-500 focus:ring-0 cursor-pointer">
                    <span class="text-[11px] text-gray-300">Tự động phân tích & gợi ý xếp đội hình tối ưu khi mở bảng</span>
                </label>
            </div>

            <!-- Nút Lưu Riêng -->
            <button type="button" onclick="saveAIConfigSettings()" class="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-2.5 rounded-xl shadow transition cursor-pointer uppercase tracking-wider text-xs">
                <i class="fa-solid fa-floppy-disk mr-1"></i> Lưu Cấu Hình Gemini AI
            </button>
        </div>
    `;
}

function resetDefaultWebRulesPrompt() {
    const promptEl = document.getElementById('ai-cfg-prompt');
    if (promptEl && typeof DEFAULT_WEB_SYSTEM_RULES !== 'undefined') {
        promptEl.value = DEFAULT_WEB_SYSTEM_RULES;
    }
}

function saveAIConfigSettings() {
    const defaultRules = (typeof DEFAULT_WEB_SYSTEM_RULES !== 'undefined') ? DEFAULT_WEB_SYSTEM_RULES : '';
    const configData = {
        apiKey: (document.getElementById('ai-cfg-apikey')?.value || '').trim(),
        temperature: document.getElementById('ai-cfg-temp')?.value || '0.2',
        systemPrompt: (document.getElementById('ai-cfg-prompt')?.value || defaultRules).trim(),
        autoAnalyze: document.getElementById('ai-cfg-auto')?.checked || false
    };

    if (typeof saveAIConfigToStorage === 'function') {
        saveAIConfigToStorage(configData);
    }

    const badge = document.getElementById('ai-key-status-badge');
    if (badge) {
        badge.textContent = configData.apiKey ? 'Đã lưu Key' : 'Chưa nhập Key';
        badge.className = configData.apiKey
            ? 'text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950 text-emerald-400 border border-emerald-700'
            : 'text-[10px] px-2 py-0.5 rounded font-bold bg-gray-800 text-gray-400';
    }
    if (typeof logUserAction === 'function') logUserAction('Đã lưu cấu hình Google Gemini AI.');
    if (typeof showSystemToastNotification === 'function') {
        showSystemToastNotification('✅ Đã lưu cấu hình Gemini AI!', 'success');
    } else {
        alert('✅ Đã lưu cấu hình Gemini AI!');
    }
}

window.renderModalTabAISettings = renderModalTabAISettings;
window.resetDefaultWebRulesPrompt = resetDefaultWebRulesPrompt;
window.saveAIConfigSettings = saveAIConfigSettings;
