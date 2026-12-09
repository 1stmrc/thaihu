// Tên file: doi-hinh-sao-chep-ten.js
// Chức năng: Sao chép tên nhân vật gốc vào Clipboard (Chống trượt click 100%)

function copyLineupMemberName(name, event) {
    if (event) {
        event.stopPropagation();
        if (event.preventDefault) event.preventDefault();
    }
    if (!name || name === '-- Chọn bot --' || name === '-- Trống --') return;

    let success = false;

    try {
        let tempInput = document.createElement('input');
        tempInput.setAttribute('value', name);
        tempInput.style.position = 'fixed';
        tempInput.style.left = '-9999px';
        tempInput.style.top = '0px';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);

        tempInput.focus();
        tempInput.select();
        tempInput.setSelectionRange(0, 99999);

        success = document.execCommand('copy');
        document.body.removeChild(tempInput);
    } catch (err) {
        success = false;
    }

    if (!success && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(name).then(function() {
            if (typeof logUserAction === 'function') logUserAction('Đã Copy Tên TK Gốc: ' + name);
        }).catch(function() {});
        return;
    }

    if (success && typeof logUserAction === 'function') {
        logUserAction('Đã Copy Tên TK Gốc: ' + name);
    }
}

window.copyLineupMemberName = copyLineupMemberName;
