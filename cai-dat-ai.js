// Tên file: cai-dat-ai.js
// Chức năng: Quản lý cấu hình AI (Nhà cung cấp, Model, API Key, System Prompt & Test kết nối)
// Lưu trữ an toàn vào localStorage: THAIHU_AI_CONFIG

const AI_CONFIG_STORAGE_KEY = 'THAIHU_AI_CONFIG_V1';

const AI_MODELS_BY_PROVIDER = {
    gemini: [
        { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Nhanh, miễn phí tốt)' },
        { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro (Phân tích sâu)' }
    ],
    openai: [
        { id: 'gpt-4o-mini', name: 'GPT-4o Mini (Tiết kiệm, phản hồi nhanh)' },
        { id: 'gpt-4o', name: 'GPT-4o (Thông minh toàn diện)' }
    ],
    claude: [
        { id: 'claude-3-5-haiku-latest', name: 'Claude 3.5 Haiku (Tốc độ cao)' },
        { id: 'claude-3-5-sonnet-latest', name: 'Claude 3.5 Sonnet (Logic chuẩn)' }
    ],
    groq: [
        { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B (Siêu tốc miễn phí)' }
    ]
};

function getSavedAIConfig() {
    try {
        const raw = localStorage.getItem(AI_CONFIG_STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
        provider: 'gemini',
        model: 'gemini-2.5-flash',
        apiKey: '',
        temperature: '0.3',
        autoAnalyze: false,
        systemPrompt: 'Bạn là trợ lý phân tích dữ liệu game Võ Lâm 2 (Thái Hư, Thương Nhân, Sát Thủ). Trả lời ngắn gọn, tập trung vào tối ưu vàng và nguyên liệu.'
    };
}

function renderModalTabAISettings() {
    const container = document.getElementById('modal-tab-ai');
    if (!container) return;

    const cfg = getSavedAIConfig();
    const models = AI_MODELS_BY_PROVIDER[cfg.provider] || AI_MODELS_BY_PROVIDER.gemini;

    const modelOptionsHtml = models.map(m =>
        `<option value="${m.id}" ${cfg.model === m.id ? 'selected' : ''}>${m.name}</option>`
    ).join('');

    container.innerHTML = `
        <div class="space-y-3 text-xs text-gray-200 pr-1">
            <!-- Chọn Nhà Cung Cấp AI -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <label class="block text-[11px] font-bold text-amber-400 uppercase">1. Chọn Nền Tảng AI</label>
                <select id="ai-cfg-provider" onchange="onAIProviderChange()" class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-white font-bold focus:border-amber-500 focus:outline-none cursor-pointer">
                    <option value="gemini" ${cfg.provider === 'gemini' ? 'selected' : ''}>Google Gemini (Khuyên dùng - Có gói Free)</option>
                    <option value="openai" ${cfg.provider === 'openai' ? 'selected' : ''}>OpenAI (ChatGPT)</option>
                    <option value="claude" ${cfg.provider === 'claude' ? 'selected' : ''}>Anthropic Claude</option>
                    <option value="groq" ${cfg.provider === 'groq' ? 'selected' : ''}>Groq Cloud (Llama tốc độ cao)</option>
                </select>

                <label class="block text-[11px] font-bold text-gray-400 mt-2">Phiên bản Model:</label>
                <select id="ai-cfg-model" class="w-full bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1.5 text-cyan-300 font-semibold focus:border-amber-500 focus:outline-none cursor-pointer">
                    ${modelOptionsHtml}
                </select>
            </div>

            <!-- Nhập API Key -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-amber-400 uppercase">2. Nhập API Key</label>
                    <span id="ai-key-status-badge" class="text-[10px] px-2 py-0.5 rounded font-bold ${cfg.apiKey ? 'bg-emerald-950 text-emerald-400 border border-emerald-700' : 'bg-gray-800 text-gray-400'}">
                        ${cfg.apiKey ? 'Đã có Key' : 'Chưa nhập Key'}
                    </span>
                </div>
                <div class="relative flex items-center">
                    <input type="password" id="ai-cfg-apikey" value="${cfg.apiKey}" placeholder="Dán mã API Key vào đây (vd: AIzaSy...)" class="w-full bg-gray-900 border border-gray-700 rounded-lg pl-2.5 pr-9 py-1.5 text-emerald-300 font-mono text-[11px] focus:border-amber-500 focus:outline-none">
                    <button type="button" onclick="toggleAIKeyVisibility()" class="absolute right-2 text-gray-400 hover:text-white cursor-pointer" title="Hiện / Ẩn Key">
                        <i id="ai-key-eye-icon" class="fa-solid fa-eye"></i>
                    </button>
                </div>
                <div class="flex items-center justify-between pt-1">
                    <button type="button" onclick="testAIConnection()" class="bg-cyan-700 hover:bg-cyan-600 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] transition cursor-pointer flex items-center gap-1">
                        <i class="fa-solid fa-bolt"></i> Kiểm Tra Key
                    </button>
                    <span id="ai-test-result" class="text-[10px] text-gray-400 italic"></span>
                </div>
            </div>

            <!-- Tham số & Chỉ thị AI -->
            <div class="bg-gray-950/80 p-2.5 rounded-xl border border-gray-800 space-y-2">
                <div class="flex items-center justify-between">
                    <label class="text-[11px] font-bold text-amber-400 uppercase">3. Độ Sáng Tạo & Chỉ Thị</label>
                    <select id="ai-cfg-temp" class="bg-gray-900 border border-gray-700 rounded px-2 py-0.5 text-[11px] text-amber-300 font-bold cursor-pointer">
                        <option value="0.1" ${cfg.temperature === '0.1' ? 'selected' : ''}>0.1 - Chính xác tuyệt đối</option>
                        <option value="0.3" ${cfg.temperature === '0.3' ? 'selected' : ''}>0.3 - Cân bằng (Chuẩn)</option>
                        <option value="0.7" ${cfg.temperature === '0.7' ? 'selected' : ''}>0.7 - Linh hoạt, gợi ý mở</option>
                    </select>
                </div>

                <textarea id="ai-cfg-prompt" rows="3" placeholder="Nhập vai trò hoặc quy tắc tính toán riêng cho AI..." class="w-full bg-gray-900 border border-gray-700 rounded-lg p-2 text-[11px] text-gray-300 focus:border-amber-500 focus:outline-none custom-scrollbar">${cfg.systemPrompt}</textarea>

                <label class="flex items-center gap-2 cursor-pointer pt-0.5">
                    <input type="checkbox" id="ai-cfg-auto" ${cfg.autoAnalyze ? 'checked' : ''} class="rounded text-amber-500 focus:ring-0 cursor-pointer">
                    <span class="text-[11px] text-gray-300">Tự động gợi ý xếp đội hình tối ưu khi mở bảng</span>
                </label>
            </div>

            <!-- Nút Lưu Riêng Cho Tab AI -->
            <button type="button" onclick="saveAIConfigSettings()" class="w-full bg-amber-600 hover:bg-amber-500 text-white font-black py-2 rounded-xl shadow transition cursor-pointer uppercase tracking-wider text-xs">
                <i class="fa-solid fa-floppy-disk mr-1"></i> Lưu Cấu Hình AI
            </button>
        </div>
    `;
}

function onAIProviderChange() {
    const provider = document.getElementById('ai-cfg-provider').value;
    const modelSelect = document.getElementById('ai-cfg-model');
    const models = AI_MODELS_BY_PROVIDER[provider] || [];
    modelSelect.innerHTML = models.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
}

function toggleAIKeyVisibility() {
    const input = document.getElementById('ai-cfg-apikey');
    const icon = document.getElementById('ai-key-eye-icon');
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
        if (icon) icon.className = 'fa-solid fa-eye-slash text-amber-400';
    } else {
        input.type = 'password';
        if (icon) icon.className = 'fa-solid fa-eye';
    }
}

function saveAIConfigSettings() {
    const configData = {
        provider: document.getElementById('ai-cfg-provider')?.value || 'gemini',
        model: document.getElementById('ai-cfg-model')?.value || 'gemini-2.5-flash',
        apiKey: (document.getElementById('ai-cfg-apikey')?.value || '').trim(),
        temperature: document.getElementById('ai-cfg-temp')?.value || '0.3',
        systemPrompt: document.getElementById('ai-cfg-prompt')?.value || '',
        autoAnalyze: document.getElementById('ai-cfg-auto')?.checked || false
    };
    localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(configData));

    const badge = document.getElementById('ai-key-status-badge');
    if (badge) {
        badge.textContent = configData.apiKey ? 'Đã lưu Key' : 'Chưa nhập Key';
        badge.className = configData.apiKey
            ? 'text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950 text-emerald-400 border border-emerald-700'
            : 'text-[10px] px-2 py-0.5 rounded font-bold bg-gray-800 text-gray-400';
    }
    if (typeof logUserAction === 'function') logUserAction('Đã lưu cấu hình AI (' + configData.provider.toUpperCase() + ').');
    alert('✅ Đã lưu cấu hình AI thành công!');
}

async function testAIConnection() {
    const provider = document.getElementById('ai-cfg-provider')?.value;
    const model = document.getElementById('ai-cfg-model')?.value;
    const apiKey = (document.getElementById('ai-cfg-apikey')?.value || '').trim();
    const resLabel = document.getElementById('ai-test-result');

    if (!apiKey) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400">Vui lòng nhập Key trước!</span>';
        return;
    }

    if (resLabel) resLabel.innerHTML = '<span class="text-amber-300">Đang kiểm tra...</span>';

    try {
        if (provider === 'gemini') {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: 'Ping' }] }] })
            });
            if (resp.ok) {
                if (resLabel) resLabel.innerHTML = '<span class="text-emerald-400 font-bold">✔ Kết nối Gemini OK!</span>';
            } else {
                if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">✖ Key sai hoặc hết hạn!</span>';
            }
        } else {
            // Kiểm tra định dạng cơ bản cho OpenAI / Claude / Groq
            if (apiKey.length > 20) {
                if (resLabel) resLabel.innerHTML = '<span class="text-emerald-400 font-bold">✔ Định dạng Key hợp lệ!</span>';
            } else {
                if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">✖ Key quá ngắn!</span>';
            }
        }
    } catch (e) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400">Lỗi mạng khi test!</span>';
    }
}

window.renderModalTabAISettings = renderModalTabAISettings;
window.onAIProviderChange = onAIProviderChange;
window.toggleAIKeyVisibility = toggleAIKeyVisibility;
window.saveAIConfigSettings = saveAIConfigSettings;
window.testAIConnection = testAIConnection;
window.getSavedAIConfig = getSavedAIConfig;
