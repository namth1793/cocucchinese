import { useState, useSyncExternalStore } from 'react';

/**
 * Chữ Hán kèm pinyin và tiếng Việt ẩn / hiện được. Cú pháp trong ô nhập (mỗi ý 1 dòng):
 *   ## Tiêu đề            -> tiêu đề nhỏ
 *   有一天……              -> câu tiếng Trung
 *   [py] Yǒu yī tiān……   -> pinyin của dòng ngay trên
 *   [vi] Có một hôm……    -> tiếng Việt của dòng ngay trên
 * Từ vựng (dòng tiếng Trung không có dấu câu) luôn hiện đủ pinyin và nghĩa.
 */
export function parseStudyText(text) {
  const blocks = [{ title: '', items: [] }];
  String(text || '').split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('## ')) { blocks.push({ title: line.slice(3), items: [] }); return; }
    const { items } = blocks.at(-1);
    const m = line.match(/^\[(py|vi)\]\s*(.*)$/);
    if (m && items.length) items.at(-1)[m[1]] = m[2];
    else items.push({ text: line });
  });
  blocks.forEach((b) => b.items.forEach((x) => { x.word = !!(x.py && x.vi) && !/[。！？，；：…]/.test(x.text); }));
  return blocks.filter((b) => b.title || b.items.length);
}

// Lựa chọn ẩn / hiện dùng chung cho cả trang và nhớ trên máy.
const listeners = new Set();
const KEYS = { py: 'mx_show_py', vi: 'mx_show_vi' };
const read = (k) => { try { return localStorage.getItem(KEYS[k]) === '1'; } catch { return false; } };
const state = { py: read('py'), vi: read('vi') };
const toggle = (k) => {
  state[k] = !state[k];
  try { localStorage.setItem(KEYS[k], state[k] ? '1' : '0'); } catch { /* chế độ riêng tư */ }
  listeners.forEach((f) => f());
};
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
const useShow = (k) => useSyncExternalStore(subscribe, () => state[k]);

/** withVi = false: nội dung chỉ có pinyin thì không hiện nút tiếng Việt. */
export function Toggles({ withVi = true }) {
  const py = useShow('py');
  const vi = useShow('vi');
  return (
    <div className="mx-st-toggles">
      <button type="button" className={py ? 'on' : ''} aria-pressed={py} onClick={() => toggle('py')}>{py ? 'Ẩn pinyin' : 'Hiện pinyin'}</button>
      {withVi && <button type="button" className={vi ? 'on' : ''} aria-pressed={vi} onClick={() => toggle('vi')}>{vi ? 'Ẩn tiếng Việt' : 'Hiện tiếng Việt'}</button>}
    </div>
  );
}

function Items({ items }) {
  const py = useShow('py');
  const vi = useShow('vi');
  return items.map((x, i) => (x.word ? (
    <div key={i} className="mx-st-word"><b lang="zh">{x.text}</b><i>{x.py}</i><span>{x.vi}</span></div>
  ) : x.py || x.vi ? (
    <div key={i} className="mx-st-line">
      <p lang="zh">{x.text}</p>
      {py && x.py && <p className="py">{x.py}</p>}
      {vi && x.vi && <p className="vi">{x.vi}</p>}
    </div>
  ) : <p key={i} className="mx-st-plain">{x.text}</p>));
}

const needToggles = (blocks) => blocks.some((b) => b.items.some((x) => !x.word && (x.py || x.vi)));

/** collapsible: mỗi tiêu đề "##" thành 1 ô bấm mở (màn "Học cách làm"), ô đầu mở sẵn. noToggles: nút ẩn / hiện đã có ở khung ngoài. */
export default function StudyText({ text, collapsible = false, noToggles = false }) {
  const blocks = parseStudyText(text);
  const first = blocks.findIndex((b) => b.title);
  return (
    <div className="mx-st">
      {!noToggles && needToggles(blocks) && <Toggles withVi={blocks.some((b) => b.items.some((x) => x.vi))} />}
      {blocks.map((b, i) => (collapsible && b.title ? (
        <details key={i} className="mx-st-box" open={i === first}>
          <summary>{b.title}</summary>
          <div><Items items={b.items} /></div>
        </details>
      ) : (
        <div key={i}>{b.title && <h4>{b.title}</h4>}<Items items={b.items} /></div>
      )))}
    </div>
  );
}

/** Tiêu chí chấm dạng "Tên tiêu chí | 20" mỗi dòng -> [{ name, max }]; dạng khác trả []. */
export function parseRubric(criteria) {
  const rows = String(criteria || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.match(/^(.*\S)\s*\|\s*(\d+)$/));
  return rows.length && rows.every(Boolean) ? rows.map((m) => ({ name: m[1], max: Number(m[2]) })) : [];
}

/** Phiếu đánh giá bài nói: điểm từng tiêu chí + tổng. Không có onChange thì chỉ xem. */
export function Rubric({ items, parts = [], onChange, title = 'Phiếu đánh giá bài nói' }) {
  const max = items.reduce((n, x) => n + x.max, 0);
  const has = items.some((_, i) => Number.isFinite(parts[i]));
  const total = items.reduce((n, _, i) => n + (Number.isFinite(parts[i]) ? parts[i] : 0), 0);
  const set = (i, v) => {
    const n = v === '' ? null : Math.max(0, Math.min(items[i].max, Number(v) || 0));
    onChange(items.map((_, j) => (j === i ? n : parts[j] ?? null)));
  };
  return (
    <div className="mx-rubric">
      <div className="mx-note-title">📋 {title} (thang {max} điểm)</div>
      {items.map((x, i) => (
        <label key={x.name}>
          <span>{i + 1}. {x.name}</span>
          {onChange
            ? <input type="number" inputMode="numeric" min="0" max={x.max} value={parts[i] ?? ''} placeholder="–" onChange={(e) => set(i, e.target.value)} />
            : <b>{Number.isFinite(parts[i]) ? parts[i] : '–'}</b>}
          <em>/{x.max}</em>
        </label>
      ))}
      <div className="mx-rubric-total"><span>Tổng điểm</span><b>{has ? total : '–'}</b><em>/{max}</em></div>
    </div>
  );
}

/** Học viên tự chấm bài nói của mình, lưu trên máy. */
export function SelfRubric({ id, items }) {
  const key = `mx_self_${id}`;
  const [parts, setParts] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } });
  const change = (p) => { setParts(p); try { localStorage.setItem(key, JSON.stringify(p)); } catch { /* chế độ riêng tư */ } };
  return <Rubric items={items} parts={parts} onChange={change} title="Tự chấm bài nói của bạn" />;
}
