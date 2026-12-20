import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft, ChevronRight, Eraser, FilePlus2, Lock, LockOpen, Maximize2, Minimize2, PanelBottomClose,
  PanelBottomOpen, Pencil, Trash2, Type, Undo2, Users, X
} from 'lucide-react';
import api from '../api/client';

/**
 * Bảng trắng dùng chung của phòng học online.
 * - Cô viết, học viên thấy ngay (và ngược lại khi cô cho phép học viên viết).
 * - Toạ độ chuẩn 10000 x 6250 (khổ 16:10) -> màn hình nào cũng đúng vị trí.
 * - Thanh công cụ nằm DƯỚI bảng (không che chỗ viết) và thu gọn được thành 1 nút nhỏ.
 * - Nút "Toàn màn hình" phóng bảng ra cả màn hình (chạy được cả trên iPhone).
 */
const W = 10000;
const H = 6250;
const COLORS = [
  { v: '#111827', name: 'Đen' }, { v: '#DC2626', name: 'Đỏ' }, { v: '#2563EB', name: 'Xanh dương' },
  { v: '#16A34A', name: 'Xanh lá' }, { v: '#EA580C', name: 'Cam' }, { v: '#7C3AED', name: 'Tím' }
];
const SIZES = [{ v: 22, label: 'Nhỏ' }, { v: 45, label: 'Vừa' }, { v: 90, label: 'To' }];
const ERASER_W = 260;
const TEXT_SIZES = { 22: 320, 45: 520, 90: 900 };
const FLUSH_MS = 90;
const BGS = [{ v: 'tian', label: 'Ô chữ' }, { v: 'grid', label: 'Ô vuông' }, { v: 'blank', label: 'Trắng' }];

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ---------- vẽ ---------- */
function drawBackground(ctx, bg, cw, ch) {
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, cw, ch);
  const k = cw / W;
  if (bg === 'grid') {
    ctx.strokeStyle = '#DCE7F3';
    ctx.lineWidth = 1;
    const step = 250 * k;
    ctx.beginPath();
    for (let x = step; x < cw; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, ch); }
    for (let y = step; y < ch; y += step) { ctx.moveTo(0, y); ctx.lineTo(cw, y); }
    ctx.stroke();
  } else if (bg === 'tian') {
    // Ô điền tự (田字格): 3 hàng ô vuông to, có đường giữa và đường chéo nét đứt để tập viết chữ Hán.
    const cell = ch / 3;
    const cols = Math.floor(cw / cell);
    const x0 = (cw - cols * cell) / 2;
    ctx.setLineDash([6 * k * 10, 6 * k * 10]);
    ctx.strokeStyle = 'rgba(234,88,12,.45)';
    ctx.lineWidth = Math.max(1, 6 * k);
    ctx.beginPath();
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = x0 + c * cell; const y = r * cell;
        ctx.moveTo(x + cell / 2, y); ctx.lineTo(x + cell / 2, y + cell);
        ctx.moveTo(x, y + cell / 2); ctx.lineTo(x + cell, y + cell / 2);
        ctx.moveTo(x, y); ctx.lineTo(x + cell, y + cell);
        ctx.moveTo(x + cell, y); ctx.lineTo(x, y + cell);
      }
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#EA580C';
    ctx.lineWidth = Math.max(1.5, 16 * k);
    ctx.beginPath();
    for (let c = 0; c <= cols; c += 1) { ctx.moveTo(x0 + c * cell, 0); ctx.lineTo(x0 + c * cell, ch); }
    for (let r = 0; r <= 3; r += 1) { ctx.moveTo(x0, r * cell); ctx.lineTo(x0 + cols * cell, r * cell); }
    ctx.stroke();
  }
}

function drawStroke(ctx, it, k) {
  const p = it.p;
  if (!p || !p.length) return;
  ctx.globalCompositeOperation = it.e ? 'destination-out' : 'source-over';
  ctx.strokeStyle = it.c;
  ctx.fillStyle = it.c;
  ctx.lineWidth = Math.max(1, it.w * k);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (p.length === 1) {
    ctx.beginPath();
    ctx.arc(p[0][0] * k, p[0][1] * k, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(p[0][0] * k, p[0][1] * k);
  for (let i = 1; i < p.length - 1; i += 1) {
    const mx = (p[i][0] + p[i + 1][0]) / 2; const my = (p[i][1] + p[i + 1][1]) / 2;
    ctx.quadraticCurveTo(p[i][0] * k, p[i][1] * k, mx * k, my * k);
  }
  const last = p[p.length - 1];
  ctx.lineTo(last[0] * k, last[1] * k);
  ctx.stroke();
}

function drawText(ctx, it, k) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = it.c;
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.max(8, it.z * k)}px "Noto Sans SC", "Be Vietnam Pro", "Microsoft YaHei", sans-serif`;
  ctx.fillText(it.s, it.x * k, it.y * k);
}

function drawInk(ctx, items, cw, ch) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, cw, ch);
  const k = cw / W;
  items.forEach((it) => (it.k === 'x' ? drawText(ctx, it, k) : drawStroke(ctx, it, k)));
  ctx.globalCompositeOperation = 'source-over';
}

/* ---------- component ---------- */
export default function Whiteboard({ roomId, isTeacher, me, onDocChange, controlRef }) {
  const [board, setBoard] = useState(null); // { pages:[{id,items}], page, bg, allowStudents }
  const [online, setOnline] = useState([]);
  const [status, setStatus] = useState('connecting'); // connecting | live | retry
  const [tool, setTool] = useState('pen'); // pen | eraser | text
  const [color, setColor] = useState(COLORS[0].v);
  const [size, setSize] = useState(SIZES[1].v);
  const [toolsOpen, setToolsOpen] = useState(true);
  const [full, setFull] = useState(false);
  const [showPeople, setShowPeople] = useState(false);
  const [notice, setNotice] = useState('');
  const [dims, setDims] = useState({ w: 800, h: 500 });

  const boardRef = useRef(null);
  const areaRef = useRef(null);
  const bgRef = useRef(null);
  const inkRef = useRef(null);
  const cid = useRef(newId());
  const drawing = useRef(null); // { pointerId, item, sentIdx }
  const queue = useRef([]);
  const sending = useRef(false);
  const raf = useRef(0);

  boardRef.current = board;

  /* ----- kết nối thời gian thực ----- */
  const loadSnapshot = useCallback(async () => {
    const { data } = await api.get(`/rooms/${roomId}/board`);
    setBoard({ pages: data.pages, page: data.page, bg: data.bg, allowStudents: data.allowStudents, doc: data.doc || null });
    setOnline(data.online || []);
  }, [roomId]);

  useEffect(() => {
    let es = null;
    let stop = false;
    let timer = null;
    const connect = async () => {
      try {
        const { data } = await api.post(`/rooms/${roomId}/board/ticket`);
        if (stop) return;
        const base = String(api.defaults.baseURL || '/api').replace(/\/$/, '');
        es = new EventSource(`${base}/rooms/${roomId}/board/stream?ticket=${data.ticket}&cid=${cid.current}`);
        es.addEventListener('state', (e) => {
          const s = JSON.parse(e.data);
          setBoard({ pages: s.pages, page: s.page, bg: s.bg, allowStudents: s.allowStudents, doc: s.doc || null });
          setStatus('live');
        });
        es.addEventListener('presence', (e) => setOnline(JSON.parse(e.data)));
        es.addEventListener('ops', (e) => applyRemote(JSON.parse(e.data).ops));
        es.onerror = () => {
          es.close();
          if (stop) return;
          setStatus('retry');
          timer = setTimeout(connect, 2500);
        };
      } catch (err) {
        if (stop) return;
        setStatus('retry');
        timer = setTimeout(connect, 4000);
      }
    };
    connect();
    return () => { stop = true; clearTimeout(timer); if (es) es.close(); };
  }, [roomId]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyRemote = (ops) => {
    setBoard((b) => {
      if (!b) return b;
      let pages = b.pages.map((p) => ({ ...p, items: p.items }));
      let { page, bg, allowStudents, doc } = b;
      const touch = (pg) => { pages[pg] = { ...pages[pg], items: [...pages[pg].items] }; return pages[pg].items; };
      ops.forEach((op) => {
        if (op.t === 's' && pages[op.pg]) {
          const items = touch(op.pg);
          const i = items.findIndex((x) => x.id === op.id);
          if (i >= 0) items[i] = { ...items[i], p: [...items[i].p, ...op.p] };
          else items.push({ id: op.id, k: 's', by: op.by, c: op.c, w: op.w, e: op.e, p: op.p });
        } else if (op.t === 'x' && pages[op.pg]) {
          touch(op.pg).push({ id: op.id, k: 'x', by: op.by, c: op.c, z: op.z, x: op.x, y: op.y, s: op.s });
        } else if (op.t === 'del' && pages[op.pg]) {
          pages[op.pg] = { ...pages[op.pg], items: pages[op.pg].items.filter((x) => x.id !== op.id) };
        } else if (op.t === 'clear' && pages[op.pg]) {
          pages[op.pg] = { ...pages[op.pg], items: [] };
        } else if (op.t === 'page') page = op.n;
        else if (op.t === 'pages') {
          const byId = new Map(pages.map((p) => [p.id, p]));
          pages = op.pages.map((id) => byId.get(id) || { id, items: [] });
          page = op.page;
        } else if (op.t === 'bg') bg = op.v;
        else if (op.t === 'allow') allowStudents = op.v;
        else if (op.t === 'doc') doc = op.v || null;
      });
      return { pages, page: Math.min(page, pages.length - 1), bg, allowStudents, doc };
    });
  };

  /* ----- gửi thao tác theo lô, lần lượt từng lô để thứ tự không bị đảo ----- */
  const flush = useCallback(async () => {
    if (sending.current || !queue.current.length) return;
    sending.current = true;
    const ops = queue.current.splice(0, queue.current.length);
    try {
      await api.post(`/rooms/${roomId}/board`, { cid: cid.current, ops });
    } catch (err) {
      const msg = err?.response?.data?.error;
      if (msg) setNotice(msg);
      if (err?.response?.status === 403) loadSnapshot().catch(() => {});
    } finally {
      sending.current = false;
      if (queue.current.length) flush();
    }
  }, [roomId, loadSnapshot]);

  useEffect(() => {
    const t = setInterval(() => {
      const d = drawing.current;
      if (d && d.item.p.length > d.sentIdx) {
        const first = d.sentIdx === 0;
        queue.current.push({ t: 's', id: d.item.id, p: d.item.p.slice(d.sentIdx), ...(first ? { c: d.item.c, w: d.item.w, e: d.item.e } : {}) });
        d.sentIdx = d.item.p.length;
      }
      flush();
    }, FLUSH_MS);
    return () => clearInterval(t);
  }, [flush]);

  const send = (op) => { queue.current.push(op); flush(); };

  /* ----- kích thước: giữ khổ 16:10, vừa khung (toàn màn hình thì vừa cả màn hình) ----- */
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return undefined;
    const fit = () => {
      const r = el.getBoundingClientRect();
      let w = r.width;
      let h = w * H / W;
      if (full && h > r.height) { h = r.height; w = h * W / H; }
      setDims({ w: Math.max(200, Math.floor(w)), h: Math.max(125, Math.floor(h)) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [full, toolsOpen]);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const items = board ? board.pages[board.page]?.items || [] : [];

  useEffect(() => {
    const c = bgRef.current;
    if (!c || !board) return;
    drawBackground(c.getContext('2d'), board.bg, c.width, c.height);
  }, [board?.bg, dims.w, dims.h]); // eslint-disable-line react-hooks/exhaustive-deps

  const redraw = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const c = inkRef.current;
      if (!c) return;
      const cur = boardRef.current;
      const list = cur ? [...(cur.pages[cur.page]?.items || [])] : [];
      const d = drawing.current;
      if (d && !list.some((x) => x.id === d.item.id)) list.push(d.item);
      drawInk(c.getContext('2d'), list, c.width, c.height);
    });
  }, []);

  useEffect(() => { redraw(); }, [items, dims.w, dims.h, redraw]);

  /* ----- quyền viết ----- */
  const canWrite = !!board && (isTeacher || board.allowStudents);

  /* ----- con trỏ / ngón tay / bút ----- */
  const toBoard = (e) => {
    const r = inkRef.current.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };

  const onDown = (e) => {
    if (!board) return;
    if (!canWrite) { setNotice('Cô đang khoá bảng - chỉ cô được viết. Bạn xem và chờ cô mở nhé.'); return; }
    if (drawing.current) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    const pt = toBoard(e);
    if (tool === 'text') {
      const text = window.prompt('Gõ chữ cần đưa lên bảng (tiếng Trung, pinyin hoặc tiếng Việt):');
      if (!text || !text.trim()) return;
      const item = { id: newId(), k: 'x', by: me.id, c: color, z: TEXT_SIZES[size] || 520, x: pt[0], y: pt[1], s: text.trim().slice(0, 120) };
      setBoard((b) => {
        const pages = [...b.pages];
        pages[b.page] = { ...pages[b.page], items: [...pages[b.page].items, item] };
        return { ...b, pages };
      });
      send({ t: 'x', ...item });
      return;
    }
    inkRef.current.setPointerCapture?.(e.pointerId);
    const item = { id: newId(), k: 's', by: me.id, c: tool === 'eraser' ? '#000000' : color, w: tool === 'eraser' ? ERASER_W : size, e: tool === 'eraser', p: [pt] };
    drawing.current = { pointerId: e.pointerId, item, sentIdx: 0 };
    redraw();
  };

  const onMove = (e) => {
    const d = drawing.current;
    if (!d || d.pointerId !== e.pointerId) return;
    e.preventDefault();
    const evs = e.nativeEvent.getCoalescedEvents ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    evs.forEach((ev) => {
      const pt = toBoard(ev);
      const last = d.item.p[d.item.p.length - 1];
      if (Math.abs(pt[0] - last[0]) + Math.abs(pt[1] - last[1]) >= 6) d.item.p.push(pt);
    });
    redraw();
  };

  const onUp = (e) => {
    const d = drawing.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (d.item.p.length > d.sentIdx) {
      queue.current.push({ t: 's', id: d.item.id, p: d.item.p.slice(d.sentIdx), ...(d.sentIdx === 0 ? { c: d.item.c, w: d.item.w, e: d.item.e } : {}) });
    }
    const done = d.item;
    drawing.current = null;
    setBoard((b) => {
      const pages = [...b.pages];
      pages[b.page] = { ...pages[b.page], items: [...pages[b.page].items, done] };
      return { ...b, pages };
    });
    flush();
  };

  /* ----- các nút ----- */
  const undo = () => {
    if (!canWrite) return;
    setBoard((b) => {
      const list = b.pages[b.page].items;
      for (let i = list.length - 1; i >= 0; i -= 1) {
        if (list[i].by === me.id) {
          const pages = [...b.pages];
          pages[b.page] = { ...pages[b.page], items: list.filter((_, j) => j !== i) };
          return { ...b, pages };
        }
      }
      return b;
    });
    send({ t: 'undo' });
  };
  const teacherOp = (op, local) => {
    if (local) setBoard((b) => ({ ...b, ...local(b) }));
    send(op);
  };
  const clearPage = () => {
    if (!window.confirm('Xoá hết chữ trên trang này cho cả lớp?')) return;
    teacherOp({ t: 'clear' }, (b) => { const pages = [...b.pages]; pages[b.page] = { ...pages[b.page], items: [] }; return { pages }; });
  };
  const goPage = (n) => teacherOp({ t: 'page', n }, () => ({ page: n }));
  const addPage = async () => {
    queue.current.push({ t: 'addPage' });
    await flush();
    setTimeout(() => loadSnapshot().catch(() => {}), 250);
  };
  const delPage = () => {
    if (!window.confirm('Xoá trang này (cả lớp sẽ không còn thấy)?')) return;
    send({ t: 'delPage' });
  };

  // File bài học cô đang mở cho cả lớp (phòng học hiển thị theo).
  const doc = board ? board.doc || null : undefined;
  useEffect(() => { if (doc !== undefined && onDocChange) onDocChange(doc); }, [doc]); // eslint-disable-line react-hooks/exhaustive-deps
  if (controlRef) controlRef.current = { setDoc: (v) => teacherOp({ t: 'doc', v: v || null }, () => ({ doc: v || null })) };

  useEffect(() => { if (!notice) return undefined; const t = setTimeout(() => setNotice(''), 3500); return () => clearTimeout(t); }, [notice]);
  useEffect(() => {
    if (!full) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const esc = (e) => { if (e.key === 'Escape') setFull(false); };
    window.addEventListener('keydown', esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', esc); };
  }, [full]);
  // Phím tắt máy tính: Ctrl+Z hoàn tác
  useEffect(() => {
    const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); undo(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const cursor = !canWrite ? 'not-allowed' : tool === 'text' ? 'text' : 'crosshair';
  const nPages = board?.pages.length || 1;

  const ui = (
    <div className={`wb ${full ? 'wb-full' : ''}`}>
      <div className="wb-top">
        <span className={`wb-status wb-status-${status}`}>
          {status === 'live' ? 'Đang kết nối' : status === 'retry' ? 'Đang kết nối lại…' : 'Đang mở bảng…'}
        </span>
        <button type="button" className="wb-people" onClick={() => setShowPeople((v) => !v)}>
          <Users size={15} /> {online.length} người trong phòng
        </button>
        {board && !board.allowStudents && <span className="wb-lock"><Lock size={13} /> Chỉ cô được viết</span>}
        <span className="wb-page-label">Trang {(board?.page || 0) + 1}/{nPages}</span>
        <button type="button" className="wb-icon" onClick={() => setFull((v) => !v)} title={full ? 'Thu nhỏ' : 'Toàn màn hình'}>
          {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
        </button>
        {showPeople && (
          <div className="wb-people-list">
            <b>Đang trong phòng</b>
            <ul>{online.map((p) => <li key={p.id}>{p.teacher ? '👩‍🏫 ' : ''}{p.name}{p.id === me.id ? ' (bạn)' : ''}</li>)}</ul>
            <button type="button" onClick={() => setShowPeople(false)} aria-label="Đóng"><X size={14} /></button>
          </div>
        )}
      </div>

      {full && dims.h < 260 && <div className="wb-rotate">📱 Xoay ngang điện thoại để bảng to hơn, viết dễ hơn</div>}
      <div className="wb-area" ref={areaRef}>
        <div className="wb-canvas" style={{ width: dims.w, height: dims.h }}>
          <canvas ref={bgRef} width={Math.round(dims.w * dpr)} height={Math.round(dims.h * dpr)} style={{ width: dims.w, height: dims.h }} />
          <canvas
            ref={inkRef}
            className="wb-ink"
            width={Math.round(dims.w * dpr)}
            height={Math.round(dims.h * dpr)}
            style={{ width: dims.w, height: dims.h, cursor }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          />
          {!board && <div className="wb-loading">Đang mở bảng trắng…</div>}
          {notice && <div className="wb-notice">{notice}</div>}
          {!toolsOpen && (
            <button type="button" className="wb-fab" onClick={() => setToolsOpen(true)} title="Mở thanh công cụ">
              <span style={{ background: tool === 'eraser' ? '#fff' : color }} />
              <PanelBottomOpen size={18} />
            </button>
          )}
        </div>
      </div>

      {toolsOpen && (
        <div className="wb-tools" role="toolbar" aria-label="Công cụ bảng trắng">
          <div className="wb-group">
            <button type="button" className={`wb-btn ${tool === 'pen' ? 'on' : ''}`} onClick={() => setTool('pen')}><Pencil size={16} /> Viết</button>
            <button type="button" className={`wb-btn ${tool === 'eraser' ? 'on' : ''}`} onClick={() => setTool('eraser')}><Eraser size={16} /> Tẩy</button>
            <button type="button" className={`wb-btn ${tool === 'text' ? 'on' : ''}`} onClick={() => setTool('text')}><Type size={16} /> Gõ chữ</button>
            <button type="button" className="wb-btn" onClick={undo} title="Hoàn tác nét vừa viết (Ctrl+Z)"><Undo2 size={16} /> Hoàn tác</button>
          </div>
          <div className="wb-group">
            {COLORS.map((c) => (
              <button key={c.v} type="button" className={`wb-color ${color === c.v && tool !== 'eraser' ? 'on' : ''}`} style={{ background: c.v }}
                onClick={() => { setColor(c.v); if (tool === 'eraser') setTool('pen'); }} aria-label={`Màu ${c.name}`} />
            ))}
            <span className="wb-sep" />
            {SIZES.map((s) => (
              <button key={s.v} type="button" className={`wb-size ${size === s.v ? 'on' : ''}`} onClick={() => setSize(s.v)} aria-label={`Nét ${s.label}`} title={`Nét ${s.label}`}>
                <span style={{ width: 4 + s.v / 6, height: 4 + s.v / 6 }} />
              </button>
            ))}
          </div>
          {isTeacher && board && (
            <div className="wb-group">
              {BGS.map((b) => (
                <button key={b.v} type="button" className={`wb-btn ${board.bg === b.v ? 'on' : ''}`} onClick={() => teacherOp({ t: 'bg', v: b.v }, () => ({ bg: b.v }))}>{b.label}</button>
              ))}
              <span className="wb-sep" />
              <button type="button" className="wb-icon" disabled={board.page === 0} onClick={() => goPage(board.page - 1)} aria-label="Trang trước"><ChevronLeft size={18} /></button>
              <span className="wb-page">{board.page + 1}/{nPages}</span>
              <button type="button" className="wb-icon" disabled={board.page >= nPages - 1} onClick={() => goPage(board.page + 1)} aria-label="Trang sau"><ChevronRight size={18} /></button>
              <button type="button" className="wb-btn" onClick={addPage}><FilePlus2 size={16} /> Trang mới</button>
              <button type="button" className="wb-btn" onClick={clearPage}><Trash2 size={16} /> Xoá trang</button>
              {nPages > 1 && <button type="button" className="wb-btn" onClick={delPage}>Bỏ trang</button>}
              <span className="wb-sep" />
              <button type="button" className={`wb-btn ${board.allowStudents ? 'on-green' : 'on-red'}`}
                onClick={() => teacherOp({ t: 'allow', v: !board.allowStudents }, () => ({ allowStudents: !board.allowStudents }))}>
                {board.allowStudents ? <><LockOpen size={16} /> Học viên được viết</> : <><Lock size={16} /> Chỉ cô viết</>}
              </button>
            </div>
          )}
          <button type="button" className="wb-btn wb-hide" onClick={() => setToolsOpen(false)} title="Ẩn công cụ để có chỗ viết rộng hơn">
            <PanelBottomClose size={16} /> Ẩn công cụ
          </button>
        </div>
      )}
    </div>
  );
  // Toàn màn hình: đưa bảng ra thẳng <body> để nằm trên mọi thứ (menu, chân trang, nút Zalo).
  return full ? <>{createPortal(ui, document.body)}<div className="wb-placeholder">Bảng đang mở toàn màn hình</div></> : ui;
}
