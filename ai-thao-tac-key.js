// Tên file: ai-thao-tac-key.js
// Chức năng duy nhất: Xử lý hiện/ẩn API Key (Mắt), sao chép Key (Copy) và kiểm tra kết nối API Key với Google Gemini.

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

function copyAIKeyToClipboard() {
    const input = document.getElementById('ai-cfg-apikey');
    const icon = document.getElementById('ai-key-copy-icon');
    if (!input || !input.value.trim()) {
        alert('Chưa có API Key để copy!');
        return;
    }
    navigator.clipboard.writeText(input.value.trim()).then(() => {
        if (icon) icon.className = 'fa-solid fa-check text-emerald-400';
        if (typeof showSystemToastNotification === 'function') {
            showSystemToastNotification('📋 Đã copy Gemini API Key vào bộ nhớ tạm!', 'success');
        }
        setTimeout(() => {
            if (icon) icon.className = 'fa-regular fa-copy';
        }, 1500);
    });
}

async function testGeminiKeyConnection() {
    const apiKey = (document.getElementById('ai-cfg-apikey')?.value || '').trim();
    const resLabel = document.getElementById('ai-test-result');

    if (!apiKey) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">Vui lòng dán Key trước!</span>';
        return;
    }

    if (resLabel) resLabel.innerHTML = '<span class="text-amber-300">Đang kiểm tra với Google...</span>';

    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: 'Ok' }] }] })
        });
        if (resp.ok) {
            if (resLabel) resLabel.innerHTML = '<span class="text-emerald-400 font-bold">✔ Key hoạt động tốt!</span>';
        } else {
            const errData = await resp.json().catch(() => ({}));
            const msg = errData?.error?.message || 'Key không hợp lệ hoặc hết hạn mức!';
            if (resLabel) resLabel.innerHTML = `<span class="text-rose-400 font-bold">✖ Lỗi: ${msg}</span>`;
        }
    } catch (e) {
        if (resLabel) resLabel.innerHTML = '<span class="text-rose-400 font-bold">✖ Lỗi kết nối mạng!</span>';
    }
}

window.toggleAIKeyVisibility = toggleAIKeyVisibility;
window.copyAIKeyToClipboard = copyAIKeyToClipboard;
window.testGeminiKeyConnection = testGeminiKeyConnection;
