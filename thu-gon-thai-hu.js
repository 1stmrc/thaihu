(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  const STATE_KEY = 'thai_hu_header_collapsed';
  let isCollapsed = localStorage.getItem(STATE_KEY) === '1';

  // 1. Tìm đúng thanh chứa các tab chính (THÁI HƯ, THƯƠNG NHÂN, SÁT THỦ, SO SÁNH, ĐOÀI, LỊCH SỬ)
  function getMainTabBar() {
    const els = document.querySelectorAll('div, nav, header, section, ul');
    let best = null;
    for (const el of els) {
      const txt = el.textContent || '';
      if (
        txt.includes('THÁI HƯ') &&
        txt.includes('THƯƠNG NHÂN') &&
        txt.includes('LỊCH SỬ') &&
        el.offsetHeight > 20 &&
        el.offsetHeight < 110 &&
        el.offsetWidth > 400
      ) {
        best = el;
      }
    }
    return best;
  }

  // 2. Chỉ tìm đúng hàng ngang chứa nút "+ Thêm Team" (hàng Team chữ cái A, B, C...)
  function getMainTeamRow(tabBar) {
    if (!tabBar) return null;
    const btns = document.querySelectorAll('button');
    for (const btn of btns) {
      if ((btn.textContent || '').includes('Thêm Team')) {
        let p = btn.parentElement;
        while (p && p !== document.body && p !== tabBar.parentElement) {
          if (p.parentElement === tabBar.parentElement) {
            return p;
          }
          p = p.parentElement;
        }
        return btn.closest('div[class*="flex"]') || btn.parentElement;
      }
    }
    return null;
  }

  // 3. Kiểm tra có đang ở tab THÁI HƯ không
  function isInThaiHuTab() {
    const headers = document.querySelectorAll('th, div, span, h1, h2, h3');
    for (const h of headers) {
      if ((h.textContent || '').trim() === 'LẬP ĐỘI HÌNH' && h.offsetParent !== null) {
        return true;
      }
    }
    return false;
  }

  // 4. Tạo nút và đặt ngay bên phải của thanh Tab (vùng khoanh xanh)
  function ensureButtonInTabBar(tabBar) {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      Object.assign(btn.style, {
        marginLeft: 'auto',
        padding: '5px 11px',
        borderRadius: '8px',
        border: '1px solid rgba(148, 163, 184, 0.35)',
        backgroundColor: '#1e2433',
        color: '#e2e8f0',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        whiteSpace: 'nowrap',
        flexShrink: '0'
      });

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        localStorage.setItem(STATE_KEY, isCollapsed ? '1' : '0');
        applyState();
      });
    }

    if (tabBar && btn.parentElement !== tabBar) {
      // Đảm bảo thanh tab có flex để marginLeft: auto đẩy nút sát mép phải của thanh tab
      const cs = window.getComputedStyle(tabBar);
      if (!cs.display.includes('flex')) {
        tabBar.style.display = 'flex';
        tabBar.style.alignItems = 'center';
      }
      tabBar.appendChild(btn);
    }
    return btn;
  }

  function setElementVisible(el, visible) {
    if (!el) return;
    if (visible) {
      if (el.dataset.origDisplay !== undefined) {
        el.style.display = el.dataset.origDisplay;
      } else {
        el.style.removeProperty('display');
      }
    } else {
      if (el.dataset.origDisplay === undefined) {
        el.dataset.origDisplay = el.style.display || '';
      }
      el.style.setProperty('display', 'none', 'important');
    }
  }

  function applyState() {
    const tabBar = getMainTabBar();
    if (!tabBar) return;

    const btn = ensureButtonInTabBar(tabBar);
    const teamRow = getMainTeamRow(tabBar);
    const onThaiHu = isInThaiHuTab();

    // Sang tab khác -> ẩn nút, luôn hiện lại thanh tab và teamRow
    if (!onThaiHu) {
      btn.style.setProperty('display', 'none', 'important');
      setElementVisible(tabBar, true);
      setElementVisible(teamRow, true);
      return;
    }

    // Đang ở tab Thái Hư -> nút luôn hiện
    btn.style.removeProperty('display');
    btn.style.display = 'inline-flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      setElementVisible(tabBar, false);
      setElementVisible(teamRow, false);
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      setElementVisible(tabBar, true);
      setElementVisible(teamRow, true);
    }
  }

  function init() {
    applyState();
    setTimeout(applyState, 200);
    document.addEventListener('click', () => {
      setTimeout(applyState, 60);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
