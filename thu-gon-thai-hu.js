// Tên file: thu-gon-thai-hu.js
// Chức năng: Thêm nút Thu nhỏ / Mở rộng ở góc phải thanh Tab (chỉ hiện ở tab Thái Hư).
// Khi Thu nhỏ: ẩn thanh Tab chính và hàng Team Thái Hư (A, B, C... + Thêm Team), giữ nguyên hàng Đội hình (1..8).

(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  const STATE_KEY = 'thai_hu_header_collapsed';
  let isCollapsed = localStorage.getItem(STATE_KEY) === '1';

  // 1. Tìm thanh chứa các tab chính (THÁI HƯ, THƯƠNG NHÂN, SÁT THỦ, SO SÁNH, ĐOÀI, LỊCH SỬ)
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
        el.offsetHeight < 120 &&
        el.offsetWidth > 400
      ) {
        best = el;
      }
    }
    return best;
  }

  // 2. Chỉ tìm hàng Team Thái Hư (A, B, C... + Thêm Team), giữ nguyên hàng Đội hình 1..8
  function getMainTeamRow(tabBar) {
    const btns = document.querySelectorAll('button');
    for (const btn of btns) {
      if ((btn.textContent || '').includes('Thêm Team')) {
        let p = btn.parentElement;
        while (p && p !== document.body) {
          if (tabBar && p.parentElement === tabBar.parentElement) {
            return p;
          }
          if (p.offsetHeight > 25 && p.offsetHeight < 90 && p.offsetWidth > 500) {
            return p;
          }
          p = p.parentElement;
        }
      }
    }
    return null;
  }

  // 3. Kiểm tra chính xác có đang đứng ở tab THÁI HƯ không (dựa vào nút tab THÁI HƯ đang active/xanh)
  function isInThaiHuTab(tabBar) {
    if (!tabBar) return false;

    const tabItems = tabBar.querySelectorAll('button, a, div[role="tab"], [data-tab]');
    let thaiHuBtn = null;
    const otherTabs = [];

    for (const item of tabItems) {
      const txt = (item.textContent || '').trim().toUpperCase();
      if (!txt || item.children.length > 4) continue;
      if (txt.startsWith('THÁI HƯ')) {
        thaiHuBtn = item;
      } else if (
        txt.includes('THƯƠNG NHÂN') ||
        txt.includes('SÁT THỦ') ||
        txt.includes('SO SÁNH') ||
        txt.includes('ĐOÀI') ||
        txt.includes('LỊCH SỬ')
      ) {
        otherTabs.push(item);
      }
    }

    if (thaiHuBtn) {
      const cls = (thaiHuBtn.className || '').toLowerCase();
      const bg = window.getComputedStyle(thaiHuBtn).backgroundColor;
      const otherBg = otherTabs.length ? window.getComputedStyle(otherTabs[0]).backgroundColor : '';

      if (
        cls.includes('active') ||
        cls.includes('selected') ||
        cls.includes('bg-blue') ||
        cls.includes('bg-sky') ||
        cls.includes('bg-indigo') ||
        (bg && otherBg && bg !== otherBg && bg !== 'rgba(0, 0, 0, 0)')
      ) {
        return true;
      }
    }

    // Dự phòng: nút "+ Thêm Team" đang tồn tại trong vùng giao diện Thái Hư
    const hasAddTeam = Array.from(document.querySelectorAll('button')).some((b) =>
      (b.textContent || '').includes('Thêm Team')
    );
    const otherActive = otherTabs.some((t) => {
      const c = (t.className || '').toLowerCase();
      return c.includes('active') || c.includes('selected') || c.includes('bg-blue');
    });

    return hasAddTeam && !otherActive;
  }

  // 4. Tạo nút bấm
  function getOrCreateButton() {
    let btn = document.getElementById(BTN_ID);
    if (!btn) {
      btn = document.createElement('button');
      btn.id = BTN_ID;
      btn.type = 'button';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        isCollapsed = !isCollapsed;
        localStorage.setItem(STATE_KEY, isCollapsed ? '1' : '0');
        applyState();
      });
    }
    return btn;
  }

  // Đặt style nút khi nằm gọn bên phải thanh Tab (lúc Mở rộng)
  function placeButtonInTabBar(btn, tabBar) {
    Object.assign(btn.style, {
      position: 'static',
      top: '',
      right: '',
      zIndex: '10',
      marginLeft: 'auto',
      padding: '5px 12px',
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
      flexShrink: '0',
      boxShadow: 'none'
    });

    if (tabBar && btn.parentElement !== tabBar) {
      const cs = window.getComputedStyle(tabBar);
      if (!cs.display.includes('flex')) {
        tabBar.style.display = 'flex';
        tabBar.style.alignItems = 'center';
      }
      tabBar.appendChild(btn);
    }
  }

  // Đặt style nút nổi ở góc phải phía trên khi thanh Tab đang bị ẩn (lúc Thu nhỏ)
  function placeButtonFloating(btn) {
    Object.assign(btn.style, {
      position: 'fixed',
      top: '10px',
      right: '16px',
      zIndex: '99999',
      marginLeft: '0',
      padding: '5px 12px',
      borderRadius: '8px',
      border: '1px solid rgba(96, 165, 250, 0.5)',
      backgroundColor: '#1e2433',
      color: '#93c5fd',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      whiteSpace: 'nowrap',
      boxShadow: '0 4px 12px rgba(0,0,0,0.45)'
    });

    if (btn.parentElement !== document.body) {
      document.body.appendChild(btn);
    }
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

    const btn = getOrCreateButton();
    const teamRow = getMainTeamRow(tabBar);
    const onThaiHu = isInThaiHuTab(tabBar);

    // Không ở tab Thái Hư -> ẩn nút, hiện lại thanh Tab & Team
    if (!onThaiHu) {
      btn.style.setProperty('display', 'none', 'important');
      setElementVisible(tabBar, true);
      setElementVisible(teamRow, true);
      return;
    }

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      // Đưa nút ra body trước khi ẩn tabBar để nút không bị ẩn theo
      placeButtonFloating(btn);
      setElementVisible(tabBar, false);
      setElementVisible(teamRow, false);
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      setElementVisible(tabBar, true);
      setElementVisible(teamRow, true);
      placeButtonInTabBar(btn, tabBar);
    }
  }

  function init() {
    applyState();
    setTimeout(applyState, 200);
    setTimeout(applyState, 600);

    document.addEventListener('click', () => {
      setTimeout(applyState, 50);
    });

    // Tự gắn lại nếu thanh điều hướng tab bị render lại
    const observer = new MutationObserver(() => {
      if (!document.getElementById(BTN_ID)) {
        applyState();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
