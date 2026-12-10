(function () {
  const BTN_ID = 'btn-toggle-thai-hu-header';
  const STATE_KEY = 'thai_hu_header_collapsed';
  let isCollapsed = localStorage.getItem(STATE_KEY) === '1';

  // Hàm tìm thanh chứa các tab chính (THÁI HƯ, THƯƠNG NHÂN, SÁT THỦ...)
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

    // Leo ngược lên tìm container hàng ngang chứa đủ các tab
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

  // Hàm tìm 2 hàng bên dưới: hàng Team Thái Hư (A, B, C... + Thêm Team) và hàng Đội Hình (1..8)
  function getTeamRows(tabBar) {
    if (!tabBar || !tabBar.parentElement) return [];
    const rows = [];

    // 1. Tìm hàng chứa nút "+ Thêm Team"
    const buttons = document.querySelectorAll('button');
    let row1 = null;
    for (const btn of buttons) {
      if ((btn.textContent || '').includes('Thêm Team')) {
        let p = btn.parentElement;
        while (p && p !== document.body) {
          if (p.parentElement === tabBar.parentElement || p.offsetWidth > 500) {
            row1 = p;
            break;
          }
          p = p.parentElement;
        }
        break;
      }
    }

    if (row1) {
      rows.push(row1);
      // 2. Hàng ngay kế tiếp row1 chính là hàng chọn đội hình 1, 2, 3... 8
      const row2 = row1.nextElementSibling;
      if (row2 && !(row2.textContent || '').includes('LẬP ĐỘI HÌNH')) {
        rows.push(row2);
      }
    }
    return rows;
  }

  // Kiểm tra xem hiện tại có đang đứng ở tab THÁI HƯ hay không
  function isInThaiHuTab() {
    const tabBar = getMainTabBar();
    if (!tabBar) return false;

    // Kiểm tra nút THÁI HƯ có class active hoặc nền màu xanh dương sáng (rgb(37, 99, 235) / #2563eb / #1d4ed8...)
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
          // Kiểm tra thêm: bảng "LẬP ĐỘI HÌNH" đang hiển thị thì chắc chắn là tab Thái Hư
          return true;
        }
      }
    }

    // Dự phòng: kiểm tra chữ "LẬP ĐỘI HÌNH" có đang hiện trên màn hình không
    const headers = document.querySelectorAll('th, div, span');
    for (const h of headers) {
      if ((h.textContent || '').trim() === 'LẬP ĐỘI HÌNH' && h.offsetParent !== null) {
        return true;
      }
    }
    return false;
  }

  // Tạo hoặc cập nhật nút Mở rộng / Thu nhỏ ở góc phải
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

  // Áp dụng trạng thái ẩn/hiện
  function applyState() {
    const btn = renderToggleButton();
    const tabBar = getMainTabBar();
    if (!tabBar) return;

    const teamRows = getTeamRows(tabBar);
    const onThaiHu = isInThaiHuTab();

    // Nếu không phải tab Thái Hư -> ẩn nút này và khôi phục thanh tab chính để người dùng chuyển tab bình thường
    if (!onThaiHu) {
      btn.style.display = 'none';
      tabBar.style.display = '';
      return;
    }

    // Đang ở tab Thái Hư -> luôn hiện nút ở góc phải
    btn.style.display = 'flex';

    if (isCollapsed) {
      btn.innerHTML = '<span>▼</span><span>Mở rộng</span>';
      tabBar.style.display = 'none';
      teamRows.forEach((row) => {
        row.dataset.prevDisplay = row.style.display || '';
        row.style.display = 'none';
      });
    } else {
      btn.innerHTML = '<span>▲</span><span>Thu nhỏ</span>';
      tabBar.style.display = '';
      teamRows.forEach((row) => {
        row.style.display = row.dataset.prevDisplay || '';
      });
    }
  }

  // Khởi chạy và theo dõi mỗi khi người dùng bấm chuyển tab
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
