(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  const STATE_KEY = 'thai_hu_header_collapsed';
  let isCollapsed = localStorage.getItem(STATE_KEY) === '1';

  // 1. Tìm thanh chứa các tab chính (THÁI HƯ, THƯƠNG NHÂN, SÁT THỦ...)
  function getMainTabBar() {
    const allEls = document.querySelectorAll('button, a, div, span');
    let thuongNhanEl = null;
    for (const el of allEls) {
      const txt = (el.textContent || '').trim().toUpperCase();
      if (txt.includes('THƯƠNG NHÂN') && el.children.length <= 2) {
        thuongNhanEl = el;
        break;
      }
    }
    if (!thuongNhanEl) return null;

    let parent = thuongNhanEl.parentElement;
    while (parent && parent !== document.body) {
      const text = parent.textContent || '';
      if (text.includes('THÁI HƯ') && text.includes('THƯƠNG NHÂN') && text.includes('LỊCH SỬ')) {
        return parent;
      }
      parent = parent.parentElement;
    }
    return thuongNhanEl.parentElement;
  }

  // 2. Chỉ tìm hàng Team Thái Hư (A, B, C... + Thêm Team), giữ nguyên hàng Đội hình 1..8
  function getMainTeamRow(tabBar) {
    if (!tabBar) return null;
    const buttons = document.querySelectorAll('button');
    for (const btn of buttons) {
      if ((btn.textContent || '').includes('Thêm Team')) {
        let p = btn.parentElement;
        while (p && p !== document.body) {
          if (p.parentElement === tabBar.parentElement || p.offsetWidth > 500) {
            return p;
          }
          p = p.parentElement;
        }
      }
    }
    return null;
  }

  // 3. Kiểm tra xem hiện tại có đang ở tab THÁI HƯ không
  function isInThaiHuTab() {
    const tabBar = getMainTabBar();
    if (!tabBar) return false;

    const items = tabBar.querySelectorAll('button, div, a');
    for (const item of items) {
      const txt = (item.textContent || '').trim().toUpperCase();
      if (txt.startsWith('THÁI HƯ')) {
        const cls = (item.className || '').toLowerCase();
        const bg = window.getComputedStyle(item).backgroundColor;
        if (
          cls.includes('active') ||
          cls.includes('selected') ||
          cls.includes('bg-blue') ||
          (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'rgb(30, 33, 45)' && bg !== 'rgb(31, 41, 55)')
        ) {
          return true;
        }
      }
    }

    const headers = document.querySelectorAll('th, div, span');
    for (const h of headers) {
      if ((h.textContent || '').trim() === 'LẬP ĐỘI HÌNH' && h.offsetParent !== null) {
        return true;
      }
    }
    return false;
  }

  // 4. Tạo nút Mở rộng / Thu nhỏ ở góc trên bên phải
  function renderToggleButton() {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      Object.assign(btn.style, {
        position: 'fixed',
        top: '14px',
        right: '24px',
        zIndex: '99999',
        padding: '6px 12px',
        borderRadius: '8px',
        border: '1px solid rgba(148, 163, 184, 0.35)',
        backgroundColor: '#1e2433',
        color: '#e2e8f0',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.35)',
        transition: 'all 0.15s ease'
      });

      btn.addEventListener('mouseenter', () => {
        btn.style.backgroundColor = '#2b3448';
        btn.style.borderColor = '#60a5fa';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.backgroundColor = '#1e2433';
        btn.style.borderColor = 'rgba(148, 163, 184, 0.35)';
      });

      btn.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        localStorage.setItem(STATE_KEY, isCollapsed ? '1' : '0');
        applyState();
      });

      document.body.appendChild(btn);
    }
    return btn;
  }

  // 5. Áp dụng trạng thái ẩn/hiện
  function applyState() {
    const btn = renderToggleButton();
    const tabBar = getMainTabBar();
    if (!tabBar) return;

    const mainTeamRow = getMainTeamRow(tabBar);
    const onThaiHu = isInThaiHuTab();

    // Sang tab khác -> ẩn nút và hiện lại thanh tab chính + team chính
    if (!onThaiHu) {
      btn.style.display = 'none';
      tabBar.style.display = '';
      if (mainTeamRow && mainTeamRow.dataset.prevDisplay !== undefined) {
        mainTeamRow.style.display = mainTeamRow.dataset.prevDisplay || '';
      }
      return;
    }

    // Đang ở tab Thái Hư -> hiện nút
    btn.style.display = 'flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      tabBar.style.display = 'none';
      if (mainTeamRow) {
        if (mainTeamRow.dataset.prevDisplay === undefined) {
          mainTeamRow.dataset.prevDisplay = mainTeamRow.style.display || '';
        }
        mainTeamRow.style.display = 'none';
      }
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      tabBar.style.display = '';
      if (mainTeamRow) {
        mainTeamRow.style.display = mainTeamRow.dataset.prevDisplay || '';
      }
    }
  }

  function init() {
    applyState();
    document.addEventListener('click', () => {
      setTimeout(applyState, 50);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
