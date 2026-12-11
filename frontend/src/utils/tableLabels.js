/**
 * Bảng quản trị trên điện thoại hiển thị mỗi dòng thành 1 thẻ (xem .admin-table trong
 * global.css). CSS cần biết tên cột của từng ô, nên ở đây tự chép chữ của <th> vào
 * data-label của các <td> tương ứng, cho mọi bảng .admin-table (kể cả bảng thêm sau này).
 */
function labelTable(table) {
  const heads = [...table.querySelectorAll(':scope > thead > tr > th')].map((th) => th.textContent.trim());
  if (!heads.length) return;
  table.querySelectorAll(':scope > tbody > tr').forEach((tr) => {
    let col = 0;
    [...tr.children].forEach((td) => {
      const label = heads[col] || '';
      if (td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
      col += td.colSpan || 1;
    });
  });
}

export function startTableLabels() {
  if (typeof window === 'undefined' || !('MutationObserver' in window)) return;
  let queued = false;
  const run = () => { queued = false; document.querySelectorAll('table.admin-table').forEach(labelTable); };
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(run);
  }).observe(document.body, { childList: true, subtree: true });
  run();
}
