import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowUp, Copy, Eye, EyeOff, FileJson, FileText, ImagePlus, Music, Pencil, Plus, Sparkles, Trash2, Users, X } from 'lucide-react';
import api from '../../api/client';
import { uploadAudio } from '../../components/AudioField';
import MockQuestion, { MxAudio, MxImage, SKILL_LABELS } from '../../components/MockQuestion';
import { ClipButton } from '../../components/MockTools';
import { EXAM_LEVELS, levelById } from '../../constants/examLevels';
import { API_BASE, sandboxFor } from '../HtmlLesson';
import { formatTime } from '../../utils/score';
import '../../styles/mockExam.css';

const rid = () => Math.random().toString(36).slice(2, 10);
const letters = (n) => Array.from({ length: n }, (_, i) => ({ key: String.fromCharCode(65 + i), text: '', imageUrl: '' }));
const newQuestion = (type = 'choice') => ({ id: rid(), type, prompt: '', imageUrl: '', audioUrl: '', options: type === 'choice' ? letters(3) : [], answer: '', explanation: '', points: type === 'speak' ? 10 : 1, ...(type === 'speak' ? { speakSeconds: 30, prepSeconds: 0 } : {}) });
const newSection = (n, type = 'choice') => ({ id: rid(), title: `Phần ${n}`, skill: type === 'speak' ? 'noi' : 'nghe', instruction: '', audioUrl: '', sharedOptions: [], questions: [newQuestion(type)] });
const move = (list, i, d) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

async function uploadImage(file) {
  const fd = new FormData();
  fd.append('kind', 'document');
  fd.append('file', file);
  const res = await api.post('/media', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  return res.data.url;
}

/** Nút tải ảnh / audio lên, hiện bản xem trước và nút bỏ. */
function MediaPick({ kind, value, onChange }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    try {
      onChange(kind === 'audio' ? await uploadAudio(file) : await uploadImage(file));
    } catch (err) {
      window.alert(err?.response?.data?.error || 'Tải file lên thất bại.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <span className="mx-media">
      {value && (kind === 'audio' ? <MxAudio src={value} /> : <MxImage src={value} />)}
      <button type="button" className="mx-icon-btn" onClick={() => ref.current.click()} disabled={busy}>
        {kind === 'audio' ? <Music size={13} /> : <ImagePlus size={13} />}
        {busy ? 'Đang tải…' : value ? 'Đổi' : (kind === 'audio' ? 'Audio' : 'Ảnh')}
      </button>
      {value && <button type="button" className="mx-icon-btn danger" onClick={() => onChange('')} title="Bỏ"><X size={13} /></button>}
      <input ref={ref} type="file" hidden accept={kind === 'audio' ? '.mp3,.m4a,.wav,.ogg,.aac,audio/*' : '.jpg,.jpeg,.png,.webp,.gif,image/*'} onChange={pick} />
    </span>
  );
}

function OptionsEditor({ options, onChange, label = 'Đáp án' }) {
  const set = (i, patch) => onChange(options.map((o, j) => (j === i ? { ...o, ...patch } : o)));
  return (
    <div>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-soft)', marginTop: 8 }}>{label}</div>
      {options.map((o, i) => (
        <div key={i} className="mx-ed-opt">
          <input type="text" value={o.key} onChange={(e) => set(i, { key: e.target.value.toUpperCase().slice(0, 4) })} />
          <input type="text" value={o.text} placeholder="Nội dung (có thể để trống nếu dùng ảnh)" onChange={(e) => set(i, { text: e.target.value })} />
          <MediaPick kind="image" value={o.imageUrl} onChange={(url) => set(i, { imageUrl: url })} />
          <button type="button" className="mx-icon-btn danger" onClick={() => onChange(options.filter((_, j) => j !== i))} title="Xoá đáp án"><Trash2 size={13} /></button>
        </div>
      ))}
      <button type="button" className="mx-icon-btn" style={{ marginTop: 6 }} onClick={() => onChange([...options, { key: String.fromCharCode(65 + options.length), text: '', imageUrl: '' }])}>
        <Plus size={13} /> Thêm đáp án
      </button>
    </div>
  );
}

function QuestionEditor({ q, number, section, onChange, onRemove, onMove, onCopy, needImage }) {
  const set = (patch) => onChange({ ...q, ...patch });
  const choices = q.type === 'judge' ? [{ key: 'true', text: 'Đúng' }, { key: 'false', text: 'Sai' }]
    : (q.options.length ? q.options : section.sharedOptions);
  return (
    <div className="mx-ed-q" style={needImage ? { borderColor: 'var(--gold-light)', background: '#FFFBEB' } : undefined}>
      <div className="mx-ed-q-head">
        <b>Câu {number}{needImage && <span style={{ color: 'var(--gold)', fontSize: 12.5, marginLeft: 8 }}>⚠ Câu này có tranh trong đề giấy: gắn ảnh vào</span>}</b>
        <select value={q.type} onChange={(e) => set({ type: e.target.value, answer: '', ...(e.target.value === 'speak' ? { speakSeconds: q.speakSeconds || 30, points: q.points > 1 ? q.points : 10 } : {}), options: e.target.value === 'choice' && !q.options.length && !section.sharedOptions.length ? letters(3) : (e.target.value === 'choice' ? q.options : []) })}>
          <option value="choice">Trắc nghiệm A/B/C</option>
          <option value="judge">Đúng / Sai</option>
          <option value="text">Điền / viết câu trả lời</option>
          <option value="speak">Nói (ghi âm) – HSKK</option>
        </select>
        <button type="button" className="mx-icon-btn" onClick={() => onMove(-1)} title="Lên"><ArrowUp size={13} /></button>
        <button type="button" className="mx-icon-btn" onClick={() => onMove(1)} title="Xuống"><ArrowDown size={13} /></button>
        <button type="button" className="mx-icon-btn" onClick={onCopy} title="Nhân bản"><Copy size={13} /></button>
        <button type="button" className="mx-icon-btn danger" onClick={onRemove} title="Xoá câu"><Trash2 size={13} /></button>
      </div>
      <label>{q.type === 'speak' ? 'Đề / câu hỏi hiện cho học viên (dạng nghe và nhắc lại thì để trống, chỉ tải audio)' : 'Đề bài / câu hỏi (có thể để trống nếu chỉ nghe và nhìn ảnh)'}
        <textarea value={q.prompt} onChange={(e) => set({ prompt: e.target.value })} />
      </label>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8 }}>
        <span>Ảnh câu hỏi: <MediaPick kind="image" value={q.imageUrl} onChange={(url) => set({ imageUrl: url })} /></span>
        <span>Audio riêng: <MediaPick kind="audio" value={q.audioUrl} onChange={(url) => set({ audioUrl: url })} /></span>
      </div>
      {q.type === 'choice' && (
        <>
          {section.sharedOptions.length > 0 && !q.options.length
            ? <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '8px 0 0' }}>Dùng bộ đáp án chung của phần ({section.sharedOptions.map((o) => o.key).join(', ')}). <button type="button" className="mx-icon-btn" onClick={() => set({ options: letters(3) })}>Dùng đáp án riêng</button></p>
            : <OptionsEditor options={q.options} onChange={(options) => set({ options })} />}
        </>
      )}
      <div className="mx-ed-grid" style={{ marginTop: 10 }}>
        {q.type === 'speak' ? (
          <>
            <label>Câu mẫu / nội dung cần nói (để chấm, học viên không thấy)
              <input type="text" value={q.answer} onChange={(e) => set({ answer: e.target.value })} placeholder="VD: 我每天早上七点起床。" />
            </label>
            <label>Thời gian nói tối đa (giây)
              <input type="number" min="5" max="300" value={q.speakSeconds || 30} onChange={(e) => set({ speakSeconds: e.target.value })} />
            </label>
          </>
        ) : q.type === 'text' ? (
          <label>Đáp án đúng (nhiều cách viết ngăn bằng dấu | ; để trống = giáo viên tự chấm)
            <input type="text" value={q.answer} onChange={(e) => set({ answer: e.target.value })} />
          </label>
        ) : (
          <label>Đáp án đúng
            <select value={q.answer} onChange={(e) => set({ answer: e.target.value })} style={!q.answer ? { borderColor: 'var(--primary)' } : undefined}>
              <option value="">-- Chọn --</option>
              {choices.map((o) => <option key={o.key} value={o.key}>{o.key === 'true' || o.key === 'false' ? o.text : o.key}</option>)}
            </select>
          </label>
        )}
        <label>Điểm
          <input type="number" min="0.5" step="0.5" value={q.points} onChange={(e) => set({ points: e.target.value })} />
        </label>
      </div>
      {(q.type === 'text' && !q.answer) || q.type === 'speak' ? (
        <div className="mx-ed-grid" style={{ marginTop: 8 }}>
          {q.type === 'text' && <label>Số chữ Hán tối thiểu<input type="number" min="0" value={q.minChars || 0} onChange={(e) => set({ minChars: e.target.value })} /></label>}
          <label>Gợi ý làm bài<textarea value={q.hints || ''} onChange={(e) => set({ hints: e.target.value })} /></label>
          <label>Tiêu chí chấm điểm (viết "Tên | 20" mỗi dòng để thành phiếu chấm)<textarea value={q.criteria || ''} onChange={(e) => set({ criteria: e.target.value })} /></label>
          <label>Bài mẫu tham khảo<textarea value={q.sampleAnswer || ''} onChange={(e) => set({ sampleAnswer: e.target.value })} style={{ fontFamily: 'var(--font-cn)' }} /></label>
        </div>
      ) : null}
      {section.skill === 'nghe' && (
        <div className="mx-ed-grid" style={{ marginTop: 8 }}>
          <label>Nghe từng câu: từ giây<input type="number" min="0" step="0.1" value={q.audioStart ?? ''} onChange={(e) => set({ audioStart: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>
          <label>đến giây<input type="number" min="0" step="0.1" value={q.audioEnd ?? ''} onChange={(e) => set({ audioEnd: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>
          {section.audioUrl && q.audioEnd > q.audioStart && <span style={{ alignSelf: 'end' }}><ClipButton src={section.audioUrl} start={Number(q.audioStart)} end={Number(q.audioEnd)} label="Nghe thử" /></span>}
          <label style={{ gridColumn: '1 / -1' }}>Lời nghe của câu (hiện khi chữa bài)
            <textarea value={q.transcript || ''} onChange={(e) => set({ transcript: e.target.value })} style={{ fontFamily: 'var(--font-cn)', minHeight: 44 }} />
          </label>
        </div>
      )}
      <label style={{ marginTop: 8 }}>{q.type === 'speak' ? 'Gợi ý chấm / bài nói mẫu (hiện sau khi nộp, AI cũng dùng để chấm)' : 'Phân tích đáp án: vì sao đúng, vì sao các đáp án khác sai (hiện khi chữa bài)'}
        <textarea value={q.explanation} onChange={(e) => set({ explanation: e.target.value })} style={{ minHeight: 44 }} />
      </label>
    </div>
  );
}

function SectionEditor({ s, index, total, onChange, onRemove, onMove, needImage = [] }) {
  const set = (patch) => onChange({ ...s, ...patch });
  const setQ = (i, q) => set({ questions: s.questions.map((x, j) => (j === i ? q : x)) });
  return (
    <div className="mx-ed-sec">
      <div className="mx-ed-sec-head">
        <h3>{s.title || `Phần ${index + 1}`} <small style={{ color: 'var(--ink-faint)' }}>({s.questions.length} câu)</small></h3>
        <button type="button" className="mx-icon-btn" onClick={() => onMove(-1)} disabled={index === 0}><ArrowUp size={13} /></button>
        <button type="button" className="mx-icon-btn" onClick={() => onMove(1)} disabled={index === total - 1}><ArrowDown size={13} /></button>
        <button type="button" className="mx-icon-btn danger" onClick={onRemove}><Trash2 size={13} /> Xoá phần</button>
      </div>
      <div className="mx-ed-grid">
        <label>Tên phần<input type="text" value={s.title} onChange={(e) => set({ title: e.target.value })} /></label>
        <label>Kỹ năng
          <select value={s.skill} onChange={(e) => set({ skill: e.target.value })}>
            {Object.entries(SKILL_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <label style={{ marginTop: 8 }}>Yêu cầu của phần (VD: 听短语，选出正确的图片)
        <input type="text" value={s.instruction} onChange={(e) => set({ instruction: e.target.value })} />
      </label>
      <label style={{ marginTop: 8 }}>Hướng dẫn cách làm phần này (hiện ở "Học cách làm"). Dòng "## " là tiêu đề, "[py] " là pinyin và "[vi] " là tiếng Việt của dòng ngay trên; bài mẫu và gợi ý cũng viết được như vậy
        <textarea value={s.guide || ''} onChange={(e) => set({ guide: e.target.value })} style={{ minHeight: s.guide ? 140 : 44 }} />
      </label>
      <label style={{ marginTop: 8 }}>Thi thử lấy ngẫu nhiên mấy câu của phần (0 = lấy hết)
        <input type="number" min="0" max={s.questions.length} value={s.pick || 0} onChange={(e) => set({ pick: Number(e.target.value) || 0 })} />
      </label>
      <div style={{ marginTop: 8 }}>Audio chung của phần: <MediaPick kind="audio" value={s.audioUrl} onChange={(url) => set({ audioUrl: url })} /></div>
      {s.audioUrl && (
        <label style={{ marginTop: 8 }}>Lời nghe (hiện ở nút "Lời nghe" khi chữa bài)
          <textarea value={s.transcript || ''} onChange={(e) => set({ transcript: e.target.value })} />
        </label>
      )}
      <label style={{ marginTop: 8 }}>Bài đọc dùng chung cho các câu của phần (ghim đầu trang, để trống nếu không có)
        <textarea value={s.passage || ''} onChange={(e) => set({ passage: e.target.value })} style={{ minHeight: s.passage ? 120 : 50, fontFamily: 'var(--font-cn)' }} />
      </label>
      {(s.passage || s.passageImageUrl) && <div style={{ marginTop: 6 }}>Ảnh minh hoạ bài đọc: <MediaPick kind="image" value={s.passageImageUrl} onChange={(url) => set({ passageImageUrl: url })} /></div>}
      {s.sharedOptions.length ? (
        <OptionsEditor label="Bộ đáp án chung (ảnh A–F dùng cho nhiều câu, dạng nối tranh)" options={s.sharedOptions} onChange={(sharedOptions) => set({ sharedOptions })} />
      ) : (
        <button type="button" className="mx-icon-btn" style={{ marginTop: 8 }} onClick={() => set({ sharedOptions: letters(6) })}>
          <Plus size={13} /> Thêm bộ đáp án chung (dạng nối tranh)
        </button>
      )}
      {s.questions.map((q, i) => (
        <QuestionEditor
          key={q.id}
          q={q}
          number={i + 1}
          section={s}
          needImage={needImage.includes(q.id)}
          onChange={(nq) => setQ(i, nq)}
          onRemove={() => window.confirm(`Xoá câu ${i + 1}?`) && set({ questions: s.questions.filter((_, j) => j !== i) })}
          onMove={(d) => set({ questions: move(s.questions, i, d) })}
          onCopy={() => set({ questions: [...s.questions.slice(0, i + 1), { ...q, id: rid(), options: q.options.map((o) => ({ ...o })) }, ...s.questions.slice(i + 1)] })}
        />
      ))}
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        <button type="button" className="mx-icon-btn" onClick={() => set({ questions: [...s.questions, newQuestion(s.questions.at(-1)?.type || 'choice')] })}>
          <Plus size={13} /> Thêm câu
        </button>
      </div>
    </div>
  );
}

const toForm = (exam) => ({
  ...exam,
  sections: (exam.sections || []).map((s) => ({
    ...s, sharedOptions: s.sharedOptions || [],
    questions: (s.questions || []).map((q) => ({ ...newQuestion(q.type), ...q, options: q.options || [] }))
  }))
});

/** Đề dạng file HTML: tải lên / thay file. Điểm do file tự chấm gửi về như bài kiểm tra HTML. */
function HtmlUpload({ examId, form, beforeUpload, onUploaded }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.html?$/i.test(file.name)) { setErr('Chỉ nhận file .html hoặc .htm'); return; }
    setBusy(true); setErr('');
    try {
      await beforeUpload();
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await api.post(`/mock-exams/${examId}/file`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      onUploaded(data);
    } catch (e2) {
      setErr(e2?.response?.data?.error || 'Tải file lên thất bại.');
    } finally { setBusy(false); }
  };
  return (
    <div className="mx-ed-sec">
      <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>File đề HTML</h3>
      <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', marginTop: 0 }}>
        {form.hasFile ? <>Đang dùng: <b>{form.originalName}</b> (bản {form.version})</> : 'Chưa có file. Chọn file .html của đề (file tự chứa, có nút nộp bài và hiện điểm). Tải xong đề hiện luôn cho học viên.'}
      </p>
      <button type="button" className="btn-primary" onClick={() => ref.current.click()} disabled={busy}>{busy ? 'Đang tải lên…' : form.hasFile ? 'Thay file khác' : 'Chọn file HTML'}</button>
      {err && <p style={{ color: 'var(--primary)' }}>{err}</p>}
      <input ref={ref} type="file" hidden accept=".html,.htm,text/html" onChange={pick} />
    </div>
  );
}

/** Chọn phòng thi theo cấp: HSK 1–6, HSKK 1–6, hoặc "Khác" (tự ghi nhãn). */
function LevelSelect({ value, onChange }) {
  return (
    <select value={value || ''} onChange={(e) => onChange(e.target.value || null)}>
      <optgroup label="Phòng thi HSK">
        {EXAM_LEVELS.filter((l) => l.room === 'hsk').map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
      </optgroup>
      <optgroup label="Phòng thi HSKK (thi nói)">
        {EXAM_LEVELS.filter((l) => l.room === 'hskk').map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
      </optgroup>
      <option value="">Khác (tự ghi cấp độ)</option>
    </select>
  );
}

/** Xem trước đề đúng như học viên thấy (dùng bản đang soạn, chưa cần lưu), kèm đáp án đúng dưới mỗi câu. */
function ExamPreview({ form, examId, onClose }) {
  const [answers, setAnswers] = useState({});
  const [showAns, setShowAns] = useState(true);
  const [src, setSrc] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    if (form.kind !== 'html') return;
    if (!form.hasFile) { setErr('Chưa tải file HTML lên.'); return; }
    api.get(`/mock-exams/${examId}/html-token`)
      .then(({ data }) => setSrc(`${API_BASE}/mock-exams/${examId}/view?token=${encodeURIComponent(data.token)}&v=${data.version}`))
      .catch((e) => setErr(e?.response?.data?.error || 'Không mở được file đề.'));
  }, [form.kind, form.hasFile, form.version, examId]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  let n = 0;
  const ansText = (q, sec) => {
    if (q.type === 'judge') return q.answer === 'true' ? 'Đúng' : q.answer === 'false' ? 'Sai' : '';
    if (q.type === 'choice') {
      const o = (q.options.length ? q.options : sec.sharedOptions).find((x) => x.key === q.answer);
      return q.answer ? `${q.answer}${o && o.text ? ` (${o.text})` : ''}` : '';
    }
    return q.answer;
  };
  return (
    <div className="mx-preview" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="mx-preview-box mx-scope">
        <div className="mx-preview-bar">
          <b><Eye size={15} style={{ verticalAlign: -2 }} /> Xem trước: {form.title} {form.hskLabel ? `· ${form.hskLabel}` : ''}</b>
          {form.kind !== 'html' && <label className="mx-check"><input type="checkbox" checked={showAns} onChange={(e) => setShowAns(e.target.checked)} /> Hiện đáp án</label>}
          <button type="button" className="btn-secondary" onClick={onClose}><X size={14} /> Đóng</button>
        </div>
        <div className="mx-preview-body">
          {form.kind === 'html' ? (
            err ? <p className="empty-state">{err}</p> : src ? <iframe title="Xem trước đề" src={src} sandbox={sandboxFor(src)} allow="microphone; autoplay" /> : <p className="empty-state">Đang mở…</p>
          ) : !form.sections.length ? <p className="empty-state">Đề chưa có phần nào.</p> : form.sections.map((sec) => (
            <div key={sec.id} style={{ marginBottom: 18 }}>
              <h3 className="mx-review-sec">{sec.title} · {SKILL_LABELS[sec.skill]}{sec.instruction ? ` · ${sec.instruction}` : ''}</h3>
              {sec.audioUrl && <div style={{ margin: '8px 0' }}><MxAudio src={sec.audioUrl} /></div>}
              {(sec.passage || sec.passageImageUrl) && (
                <div className="card" style={{ padding: 12, margin: '8px 0', whiteSpace: 'pre-wrap', fontFamily: 'var(--font-cn)' }}>
                  {sec.passageImageUrl && <MxImage src={sec.passageImageUrl} />}{sec.passage}
                </div>
              )}
              {sec.questions.map((q) => {
                n += 1;
                const a = ansText(q, sec);
                return (
                  <div key={q.id}>
                    <MockQuestion
                      number={n}
                      question={q}
                      section={sec}
                      value={answers[q.id] || ''}
                      onChange={(v) => setAnswers((m) => ({ ...m, [q.id]: v }))}
                      onRecorded={async (blob) => { const url = URL.createObjectURL(blob); setAnswers((m) => ({ ...m, [q.id]: url })); return url; }}
                    />
                    {showAns && (q.type === 'speak' || (q.type === 'text' && !q.answer)
                      ? <div className="mx-preview-ans">{q.type === 'speak' ? `Câu nói · ${q.speakSeconds || 30}s · ${q.points} điểm (giáo viên / AI chấm)` : 'Giáo viên chấm'}{q.answer ? ` · Mẫu: ${q.answer}` : ''}</div>
                      : <div className={`mx-preview-ans ${a ? '' : 'miss'}`}>{a ? `Đáp án: ${a}` : '⚠ Chưa chọn đáp án đúng'}</div>)}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Bài viết SEO của đề (giống bài giới thiệu sách): viết tự động, mở để sửa trong mục Viết bài. */
function ExamSeoCard({ examId, form, onPost }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const write = async (replace = false) => {
    setBusy(true); setNote(null);
    try {
      const { data } = await api.post(`/mock-exams/${examId}/intro`, { replace });
      onPost(data.postId);
      setNote({ ok: true, text: `${data.ai ? 'AI đã viết xong bài.' : 'Đã viết bài theo khung có sẵn (chưa có khoá AI).'} ${data.published ? 'Bài đã đăng.' : 'Bài đang là nháp, sẽ tự đăng khi bạn tick "Hiện cho học viên".'}${data.aiError ? ` (AI lỗi: ${data.aiError})` : ''}`, postId: data.postId, slug: data.published ? data.slug : '' });
    } catch (e) {
      const d = e?.response?.data || {};
      if (e?.response?.status === 409 && !d.slug && d.postId && window.confirm('Đề này đã có bài nháp. Viết lại bài mới thay bài nháp cũ?')) { setBusy(false); write(true); return; }
      setNote({ ok: false, text: d.error || 'Viết bài thất bại.', postId: d.postId, slug: d.slug });
    }
    setBusy(false);
  };
  return (
    <div className="mx-ed-sec">
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}><FileText size={16} style={{ verticalAlign: -3 }} /> Bài viết SEO cho đề</h3>
      <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
        Tự viết bài "Đề thi thử {form.hskLabel || 'HSK'} online có đáp án" (thông tin đề, cấu trúc, mẹo làm bài, link vào thi) để Google tìm thấy đề.
        Sửa tiêu đề SEO, mô tả, từ khoá trong mục Viết bài như các bài khác.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn-secondary" onClick={() => write(false)} disabled={busy}>
          <Sparkles size={14} /> {busy ? 'Đang viết bài…' : form.introPostId ? 'Viết lại bài SEO' : 'Viết bài SEO'}
        </button>
        {form.introPostId && <Link className="btn-secondary" to={`/admin/posts?sua=${form.introPostId}`}><FileText size={14} /> Mở bài để sửa SEO</Link>}
      </div>
      {note && <p style={{ fontSize: 13.5, margin: '8px 0 0', color: note.ok ? '#15803D' : 'var(--primary)' }}>
        {note.text} {note.slug && <a href={`/bai-viet/${note.slug}`} target="_blank" rel="noreferrer">Xem bài</a>}
      </p>}
    </div>
  );
}

/** Tự tách file nghe cả bài thành từng câu (AI): mốc nghe từng câu, lời nghe, đáp án + phân tích. */
function AlignAudioCard({ examId, form, onDone, changed }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState(null);
  const hasListen = form.sections.some((x) => x.skill === 'nghe');
  const current = (form.sections.find((x) => x.skill === 'nghe' && x.audioUrl) || {}).audioUrl;
  const run = async (file) => {
    setNote(null);
    if (changed) { setNote({ ok: false, text: 'Bấm "Lưu đề" trước, rồi mới tách file nghe (để không mất phần vừa sửa).' }); return; }
    try {
      let audioUrl = '';
      if (file) { setBusy('Đang tải file nghe lên…'); audioUrl = await uploadAudio(file); }
      setBusy('AI đang nghe và tách từng câu (1–3 phút)…');
      const { data } = await api.post(`/mock-exams/${examId}/align-audio`, { audioUrl }, { timeout: 600000 });
      onDone(data.exam);
      setNote({ ok: true, text: `Xong: ${data.aligned} câu có đoạn nghe riêng, lời nghe và phân tích đáp án. Kiểm tra lại rồi bấm "Lưu đề" nếu sửa gì thêm.` });
    } catch (e) {
      setNote({ ok: false, text: e?.response?.data?.error || 'Tách file nghe chưa được.' });
    }
    setBusy('');
  };
  if (!hasListen) return null;
  return (
    <div className="mx-ed-sec">
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}><Music size={16} style={{ verticalAlign: -3 }} /> File nghe cả bài → nghe từng câu</h3>
      <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
        Tải 1 file nghe cả bài (mp3, dưới 25MB). AI chép lời, cắt mốc từng câu để học viên bấm "Nghe câu này", điền lời nghe từng câu và viết phân tích vì sao đáp án đúng / sai. Cần khoá OpenAI trên máy chủ.
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" className="btn-secondary" onClick={() => ref.current.click()} disabled={!!busy}><Music size={14} /> Chọn file nghe và tách</button>
        {current && <button type="button" className="btn-secondary" onClick={() => run(null)} disabled={!!busy}><Sparkles size={14} /> Tách lại file đang gắn</button>}
        {busy && <span style={{ fontSize: 13.5, fontWeight: 600 }}>{busy}</span>}
      </div>
      {note && <p style={{ fontSize: 13.5, margin: '8px 0 0', color: note.ok ? '#15803D' : 'var(--primary)' }}>{note.text}</p>}
      <input ref={ref} type="file" hidden accept=".mp3,.m4a,.wav,.ogg,.aac,audio/*" onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) run(f); }} />
    </div>
  );
}

/** Soạn 1 đề: thông tin chung, các phần, các câu; nhập / xuất JSON để soạn nhanh. */
function ExamEditor({ examId }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [levels, setLevels] = useState([]);
  const [msg, setMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [json, setJson] = useState(null);
  const [changed, setChanged] = useState(false);
  const [preview, setPreview] = useState(() => new URLSearchParams(window.location.search).get('xemtruoc') === '1');

  useEffect(() => {
    api.get(`/mock-exams/${examId}/full`).then((r) => setForm(toForm(r.data))).catch(() => setMsg('Không tải được đề.'));
    api.get('/levels').then((r) => setLevels(r.data)).catch(() => {});
  }, [examId]);

  const set = (patch) => { setChanged(true); setForm((f) => ({ ...f, ...patch })); };
  const setSection = (i, s) => set({ sections: form.sections.map((x, j) => (j === i ? s : x)) });

  const save = async () => {
    setSaving(true);
    setMsg('');
    try {
      const sections = form.sections.map((s) => ({ ...s, questions: s.questions.map((q) => ({ ...q, points: Number(q.points) || 1 })) }));
      const { data } = await api.put(`/mock-exams/${examId}`, { ...form, sections });
      setForm(toForm(data));
      setChanged(false);
      const missing = data.sections.reduce((n, s) => n + s.questions.filter((q) => !q.answer && q.type !== 'text').length, 0);
      setMsg(missing ? `Đã lưu. Còn ${missing} câu chưa chọn đáp án đúng.` : 'Đã lưu.');
    } catch (e) {
      setMsg(e?.response?.data?.error || 'Lưu thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(json);
      const sections = Array.isArray(parsed) ? parsed : parsed.sections;
      if (!Array.isArray(sections)) throw new Error('thiếu "sections"');
      set({ ...(Array.isArray(parsed) ? {} : parsed), sections: toForm({ sections }).sections });
      setJson(null);
      setMsg('Đã nhập JSON. Bấm "Lưu đề" để lưu lại.');
    } catch (e) {
      window.alert(`JSON không hợp lệ: ${e.message}`);
    }
  };

  if (!form) return <p className="empty-state">{msg || 'Đang tải…'}</p>;
  const total = form.sections.reduce((n, s) => n + s.questions.length, 0);

  return (
    <div className="mx-ed">
      <button type="button" className="btn-secondary" onClick={() => (!changed || window.confirm('Có thay đổi chưa lưu. Vẫn thoát?')) && navigate('/admin/mock-exams')} style={{ marginBottom: 12 }}>
        <ArrowLeft size={14} /> Danh sách đề
      </button>
      <div className="card" style={{ padding: 16 }}>
        <div className="mx-ed-grid">
          <label>Tên đề<input type="text" value={form.title} onChange={(e) => set({ title: e.target.value })} /></label>
          <label>Phòng thi (cấp độ)
            <LevelSelect value={form.examLevel} onChange={(id) => { const l = levelById(id); set(l ? { examLevel: id, room: l.room, hskLabel: l.label } : { examLevel: null }); }} />
          </label>
          {!levelById(form.examLevel) && <label>Thuộc phòng
            <select value={form.room} onChange={(e) => set({ room: e.target.value })}>
              <option value="hsk">Phòng thi HSK</option>
              <option value="hskk">Phòng thi HSKK (thi nói)</option>
            </select>
          </label>}
          <label>Kiểu đề
            <select value={form.kind} onChange={(e) => set({ kind: e.target.value })}>
              <option value="questions">Soạn câu hỏi trên web</option>
              <option value="html">Tải file HTML lên</option>
            </select>
          </label>
          {!levelById(form.examLevel) && <label>Cấp độ hiển thị (tự ghi)<input type="text" value={form.hskLabel} onChange={(e) => set({ hskLabel: e.target.value })} /></label>}
          <label>Thời gian (phút)<input type="number" min="1" value={form.durationMinutes} onChange={(e) => set({ durationMinutes: e.target.value })} /></label>
          <label>Điểm đạt (%)<input type="number" min="0" max="100" value={form.passPercent} onChange={(e) => set({ passPercent: e.target.value })} /></label>
          <label>Thuộc khoá học (học viên khoá này mới làm được)
            <select value={form.levelId || ''} onChange={(e) => set({ levelId: e.target.value || null })}>
              <option value="">-- Không gắn khoá --</option>
              {levels.map((l) => <option key={l.id} value={l.id}>{l.code ? `${l.code} — ` : ''}{l.name}</option>)}
            </select>
          </label>
        </div>
        <label style={{ marginTop: 10 }}>Mô tả ngắn<textarea value={form.description} onChange={(e) => set({ description: e.target.value })} /></label>
        <div style={{ display: 'flex', gap: 20, marginTop: 10, flexWrap: 'wrap' }}>
          <label className="mx-check"><input type="checkbox" checked={form.free} onChange={(e) => set({ free: e.target.checked })} /> Miễn phí (ai đăng nhập cũng làm được)</label>
          <label className="mx-check"><input type="checkbox" checked={form.published} onChange={(e) => set({ published: e.target.checked })} /> Hiện cho học viên</label>
          {form.kind === 'html' && <label className="mx-check"><input type="checkbox" checked={form.reviewOnly === true} onChange={(e) => set({ reviewOnly: e.target.checked })} /> Chỉ hiện ở mục "Ôn đề trước khi thi"</label>}
          <label className="mx-check"><input type="checkbox" checked={form.allowPractice !== false} onChange={(e) => set({ allowPractice: e.target.checked })} /> Cho chế độ chữa bài (xem đáp án ngay)</label>
        </div>
        {!form.free && !form.levelId && <p style={{ fontSize: 12.5, color: 'var(--gold)', margin: '8px 0 0' }}>Đề không gắn khoá nào thì ai đăng nhập cũng làm được.</p>}
      </div>

      {form.importInfo && !form.published && (
        <div className="mx-guest-note" style={{ background: '#FFFBEB', borderColor: '#FDE68A', marginTop: 12 }}>
          <div>
            <b>Đề này do AI đọc từ file {form.importInfo.files?.join(', ')}.</b> Kiểm tra lại từng câu và đáp án,
            gắn tranh cho {form.importInfo.needImage?.length || 0} câu được tô vàng, tải audio cho phần nghe, rồi tick "Hiện cho học viên" và bấm Lưu đề.
            {form.importInfo.audioNote && <div style={{ marginTop: 6 }}>File nghe: {form.importInfo.audioNote}</div>}
          </div>
        </div>
      )}
      {form.kind === 'html' && <HtmlUpload
        examId={examId}
        form={form}
        // Tên đề, phòng thi vừa sửa phải được lưu trước, vì tải file xong là đề hiện ngay.
        beforeUpload={async () => { if (changed) await api.put(`/mock-exams/${examId}`, form); }}
        onUploaded={(d) => { setForm(toForm(d)); setChanged(false); setMsg(`Đã tải file đề lên${d.published ? ', đề đang hiện cho học viên' : ', đề vẫn đang ẩn'}. Đang mở xem trước…`); setPreview(true); }}
      />}
      {form.kind !== 'html' && form.sections.map((s, i) => (
        <SectionEditor
          key={s.id}
          s={s}
          index={i}
          total={form.sections.length}
          needImage={form.importInfo?.needImage || []}
          onChange={(ns) => setSection(i, ns)}
          onRemove={() => window.confirm(`Xoá "${s.title}" và ${s.questions.length} câu trong phần này?`) && set({ sections: form.sections.filter((_, j) => j !== i) })}
          onMove={(d) => set({ sections: move(form.sections, i, d) })}
        />
      ))}
      {form.kind !== 'html' && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '10px 0' }}>
        <button type="button" className="btn-secondary" onClick={() => set({ sections: [...form.sections, newSection(form.sections.length + 1, form.room === 'hskk' ? 'speak' : 'choice')] })}><Plus size={14} /> Thêm phần</button>
        <button type="button" className="btn-secondary" onClick={() => setJson(JSON.stringify({ sections: form.sections }, null, 2))}><FileJson size={14} /> Nhập / xuất JSON</button>
      </div>}

      {json !== null && (
        <div className="card" style={{ padding: 14, marginBottom: 12 }}>
          <p style={{ fontSize: 13, marginTop: 0 }}>Sao chép để lưu lại, hoặc dán JSON đề khác vào rồi bấm "Dùng JSON này" (thay toàn bộ các phần hiện tại).</p>
          <textarea className="mx-json" value={json} onChange={(e) => setJson(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <button type="button" className="btn-primary" onClick={applyJson}>Dùng JSON này</button>
            <button type="button" className="btn-secondary" onClick={() => setJson(null)}>Đóng</button>
          </div>
        </div>
      )}

      {form.kind !== 'html' && <AlignAudioCard examId={examId} form={form} changed={changed} onDone={(d) => { setForm(toForm(d)); setChanged(false); }} />}
      <ExamSeoCard examId={examId} form={form} onPost={(postId) => setForm((f) => ({ ...f, introPostId: postId }))} />
      {preview && <ExamPreview form={form} examId={examId} onClose={() => setPreview(false)} />}

      <div className="mx-ed-save">
        <button type="button" className="btn-primary" onClick={save} disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu đề'}</button>
        <button type="button" className="btn-secondary" onClick={() => setPreview(true)}><Eye size={14} /> Xem trước</button>
        <a className="btn-secondary" href={`/phong-thi/${examId}`} target="_blank" rel="noreferrer">Thi thử</a>
        <span>{total} câu · {changed ? 'Có thay đổi chưa lưu' : msg}</span>
      </div>
    </div>
  );
}

/** Kết quả học viên của 1 đề. */
function ExamAttempts({ examId }) {
  const [items, setItems] = useState(null);
  const [exam, setExam] = useState(null);
  useEffect(() => {
    api.get(`/mock-exams/${examId}/attempts`).then((r) => setItems(r.data)).catch(() => setItems([]));
    api.get(`/mock-exams/${examId}/full`).then((r) => setExam(r.data)).catch(() => {});
  }, [examId]);
  return (
    <div>
      <Link to="/admin/mock-exams" className="btn-secondary" style={{ marginBottom: 12, display: 'inline-flex' }}><ArrowLeft size={14} /> Danh sách đề</Link>
      <h2 style={{ fontSize: 18 }}>Kết quả: {exam?.title}</h2>
      {!items ? <p className="empty-state">Đang tải…</p> : !items.length ? <p className="empty-state">Chưa có học viên nào nộp bài.</p> : (
        <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
          <table className="mx-table">
            <thead><tr><th>Học viên</th><th>Nộp lúc</th><th>Điểm</th><th>Từng phần</th><th>Chờ chấm</th><th /></tr></thead>
            <tbody>
              {items.map((a) => (
                <tr key={a.id}>
                  <td><b>{a.studentName}</b><div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{a.studentContact}</div></td>
                  <td>{formatTime(a.submittedAt)}</td>
                  <td><b className={a.passed ? 'mx-pass' : 'mx-fail'}>{a.score}/{a.max}</b></td>
                  <td style={{ fontSize: 12.5 }}>{a.sections.map((s) => `${s.title}: ${s.rawMax ? s.scaled : 'chờ chấm'}`).join(' · ')}</td>
                  <td>{a.pendingCount ? <b style={{ color: 'var(--gold)' }}>{a.pendingCount} câu</b> : '—'}</td>
                  <td><a href={`/phong-thi/ket-qua/${a.id}`} target="_blank" rel="noreferrer">{a.pendingCount ? 'Chấm bài' : 'Xem bài'}</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** Tên file ghi cấp nào (VD HSK3_DE_01.html -> HSK 3), không rõ thì null. */
const levelInName = (name) => { const m = name.match(/(HSKK?)[\s_-]*([1-6])(?!\d)/i); return m ? levelById(`${m[1].toLowerCase()}-${m[2]}`) : null; };
const titleOfFile = (name) => name.replace(/\.html?$/i, '').replace(/[-_]+/g, ' ');

/** Tải file HTML lên 1 bước: chọn nơi hiện + cấp + file (chọn được nhiều file) -> tạo đề, tải file, mở xem trước. */
function HtmlQuickUpload({ onDone, onMany }) {
  const ref = useRef(null);
  const [place, setPlace] = useState('on');
  const [examLevel, setExamLevel] = useState('hsk-1');
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const files = [...(e.target.files || [])].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    e.target.value = '';
    if (!files.length) return;
    if (files.some((f) => !/\.html?$/i.test(f.name))) { setErr('Chỉ nhận file .html hoặc .htm'); return; }
    // Đề hiện ngay sau khi tải, nên hỏi lại nếu tên file ghi cấp khác với cấp đang chọn (VD file HSK2 vào HSK 3).
    const lv = levelById(examLevel);
    const odd = files.map((f) => ({ f, named: levelInName(files.length === 1 ? `${title} ${f.name}` : f.name) })).find((x) => x.named && lv && x.named.id !== lv.id);
    if (odd && !window.confirm(`Tên đề "${odd.f.name}" ghi ${odd.named.label} nhưng bạn đang chọn ${lv.label}. Vẫn đưa vào ${lv.label}?`)) return;
    setErr('');
    let last = null;
    let done = 0;
    try {
      for (const file of files) {
        setBusy(files.length > 1 ? `Đang tải ${done + 1}/${files.length}…` : 'Đang tải lên…');
        const { data } = await api.post('/mock-exams', {
          title: (files.length === 1 && title.trim()) || titleOfFile(file.name), reviewOnly: place === 'on',
          kind: 'html', examLevel, room: lv?.room || 'hsk', durationMinutes: lv?.room === 'hskk' ? 20 : 60, passPercent: 60, free: true, sections: []
        });
        const fd = new FormData();
        fd.append('file', file);
        await api.post(`/mock-exams/${data.id}/file`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        last = data.id;
        done += 1;
      }
      if (files.length === 1) onDone(last); else onMany();
    } catch (e2) {
      setErr(`${files.length > 1 ? `Đã tải xong ${done}/${files.length} file, dừng ở "${files[done].name}". ` : ''}${e2?.response?.data?.error || 'Tải bài lên thất bại.'}`);
      if (files.length > 1) onMany();
    } finally { setBusy(''); }
  };
  return (
    <div className="card mx-ed" style={{ padding: 16, marginBottom: 14, borderColor: '#BFDBFE' }}>
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>⬆ Tải file HTML lên</h3>
      <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '0 0 10px' }}>Chọn nơi hiện, chọn cấp rồi chọn file .html (chọn được nhiều file cùng cấp một lúc). Tải xong đề hiện luôn cho học viên. Muốn ẩn thì bỏ tick "Hiện cho học viên" rồi lưu.</p>
      <div className="mx-ed-grid">
        <label>Hiện ở
          <select value={place} onChange={(e) => setPlace(e.target.value)}>
            <option value="on">Mục "Ôn đề trước khi thi"</option>
            <option value="phong">Phòng thi (và cả mục ôn đề)</option>
          </select>
        </label>
        <label>Cấp độ<LevelSelect value={examLevel} onChange={setExamLevel} /></label>
        <label>Tên đề (bỏ trống = lấy tên file)<input type="text" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      </div>
      <button type="button" className="btn-primary" style={{ marginTop: 10 }} onClick={() => ref.current.click()} disabled={!!busy}>{busy || 'Chọn file HTML và tải lên'}</button>
      {err && <p style={{ color: 'var(--primary)', margin: '8px 0 0' }}>{err}</p>}
      <input ref={ref} type="file" hidden multiple accept=".html,.htm,text/html" onChange={pick} />
    </div>
  );
}

/** Nhập đề giấy: tải PDF / ảnh chụp, AI đọc thành câu hỏi, tạo đề nháp để admin xem lại. */
function ImportPanel({ onDone }) {
  const ref = useRef(null);
  const [files, setFiles] = useState([]);
  const [examLevel, setExamLevel] = useState('hsk-1');
  const [audio, setAudio] = useState(null);
  const [step, setStep] = useState('');
  const audioRef = useRef(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const run = async () => {
    if (!files.length) { setErr('Chọn file đề trước.'); return; }
    setBusy(true); setErr('');
    try {
      let audioUrl = '';
      if (audio) { setStep('Đang tải file nghe lên…'); audioUrl = await uploadAudio(audio); }
      setStep(audio ? 'AI đang đọc đề và tách file nghe (2–5 phút)…' : 'AI đang đọc đề (1–3 phút)…');
      const fd = new FormData();
      files.forEach((f) => fd.append('files', f));
      if (audioUrl) fd.append('audioUrl', audioUrl);
      fd.append('examLevel', examLevel || ''); fd.append('room', levelById(examLevel)?.room || 'hsk'); fd.append('note', note);
      const { data } = await api.post('/mock-exams/import', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 600000 });
      onDone(data);
    } catch (e) {
      setErr(e?.response?.data?.error || 'Nhập đề thất bại, vui lòng thử lại.');
    } finally { setBusy(false); }
  };
  return (
    <div className="card mx-ed" style={{ padding: 16, marginBottom: 14, borderColor: '#BBF7D0' }}>
      <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>📄 Nhập đề giấy bằng AI</h3>
      <p style={{ fontSize: 13, color: 'var(--ink-soft)', margin: '0 0 10px' }}>
        Tải file PDF hoặc ảnh chụp đề (có thể kèm trang đáp án, lời nghe) và file nghe cả bài. AI đọc thành bài thi trên web: chấm tự động, nghe cả bài và nghe từng câu, lời nghe, phân tích đúng sai.
        Đề tạo ra ở dạng <b>nháp (ẩn)</b> để bạn kiểm tra, gắn tranh và audio rồi mới hiện cho học viên.
      </p>
      <div className="mx-ed-grid">
        <label>Đưa vào phòng thi
          <LevelSelect value={examLevel} onChange={setExamLevel} />
        </label>
      </div>
      <label style={{ marginTop: 8 }}>Ghi chú cho AI (không bắt buộc, VD "trang cuối là đáp án")<input type="text" value={note} onChange={(e) => setNote(e.target.value)} /></label>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}>
        <button type="button" className="btn-secondary" onClick={() => ref.current.click()} disabled={busy}>1. Chọn đề giấy ({files.length})</button>
        <span style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{files.map((f) => f.name).join(', ')}</span>
        <button type="button" className="btn-secondary" onClick={() => audioRef.current.click()} disabled={busy}><Music size={14} /> 2. File nghe {audio ? '✓' : '(nếu có)'}</button>
        {audio && <span style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{audio.name} <button type="button" className="mx-icon-btn danger" onClick={() => setAudio(null)}><X size={12} /></button></span>}
        <button type="button" className="btn-primary" onClick={run} disabled={busy || !files.length}>{busy ? step : '3. Chuyển thành bài thi'}</button>
      </div>
      {err && <p style={{ color: 'var(--primary)', margin: '8px 0 0' }}>{err}</p>}
      <input ref={ref} type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" onChange={(e) => { setFiles([...e.target.files]); e.target.value = ''; }} />
      <input ref={audioRef} type="file" hidden accept=".mp3,.m4a,.wav,.ogg,.aac,audio/*" onChange={(e) => { setAudio(e.target.files[0] || null); e.target.value = ''; }} />
    </div>
  );
}

/** Trang quản trị Phòng thi ảo: danh sách đề, tạo đề, soạn đề, xem kết quả học viên. */
export default function AdminMockExams() {
  const { examId, view } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [lv, setLv] = useState('');

  const load = () => api.get('/mock-exams', { params: { all: 1 } }).then((r) => setItems(r.data)).catch(() => setError('Không tải được danh sách đề.'));
  useEffect(() => { if (!examId) load(); }, [examId]);

  if (examId && view === 'ket-qua') return <ExamAttempts examId={examId} />;
  if (examId) return <ExamEditor examId={examId} />;

  const create = async (room, kind = 'questions') => {
    const hskk = room === 'hskk';
    const { data } = await api.post('/mock-exams', {
      title: kind === 'html' ? 'Đề HTML mới' : (hskk ? 'Đề thi nói HSKK mới' : 'Đề thi thử mới'), room, kind,
      examLevel: hskk ? 'hskk-1' : 'hsk-1', durationMinutes: hskk ? 20 : 40, passPercent: 60, free: true,
      sections: kind === 'html' ? [] : [newSection(1, hskk ? 'speak' : 'choice')]
    });
    navigate(`/admin/mock-exams/${data.id}`);
  };
  const update = async (e, patch) => { await api.put(`/mock-exams/${e.id}`, patch); load(); };
  const remove = async (e) => {
    if (!window.confirm(`Xoá đề "${e.title}"? Điểm học viên đã thi vẫn được giữ trong lịch sử.`)) return;
    await api.delete(`/mock-exams/${e.id}`);
    load();
  };
  const duplicate = async (e) => {
    const { data: full } = await api.get(`/mock-exams/${e.id}/full`);
    const { id, ...rest } = full;
    await api.post('/mock-exams', { ...rest, title: `${full.title} (bản sao)`, published: false });
    load();
  };
  const setAllFree = async (free) => {
    const msg = free
      ? 'Mở miễn phí TẤT CẢ đề? Ai cũng vào thi được (khách chưa đăng nhập cũng thi thử được, chỉ không lưu điểm).'
      : 'Thu phí TẤT CẢ đề? Chỉ học viên đã được cấp quyền khoá học gắn với đề mới làm được. Nhớ chọn "Thuộc khoá học" cho từng đề.';
    if (!window.confirm(msg)) return;
    await Promise.all(items.map((e) => api.put(`/mock-exams/${e.id}`, { free })));
    load();
  };
  const reorder = async (i, d) => {
    const list = move(items, i, d);
    setItems(list);
    await Promise.all(list.map((e, k) => api.put(`/mock-exams/${e.id}`, { order: k + 1 })));
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 22, margin: 0, flex: 1 }}>Phòng thi ảo</h1>
        <button type="button" className="btn-primary" onClick={() => create('hsk')}><Plus size={15} /> Đề HSK</button>
        <button type="button" className="btn-primary" onClick={() => create('hskk')}><Plus size={15} /> Đề HSKK (nói)</button>
        <button type="button" className="btn-secondary" onClick={() => { setShowHtml((v) => !v); setShowImport(false); }}>⬆ Tải file HTML (ôn đề, phòng thi)</button>
        <button type="button" className="btn-secondary" onClick={() => { setShowImport((v) => !v); setShowHtml(false); }}>📄 Đề giấy + file nghe (AI)</button>
      </div>
      <p style={{ color: 'var(--ink-soft)', fontSize: 13.5, marginTop: 0 }}>
        Đề thi làm trực tiếp trên web: có giờ, tự chấm điểm, lưu kết quả theo tài khoản. Học viên vào ở trang <a href="/phong-thi" target="_blank" rel="noreferrer">/phong-thi</a>.
      </p>
      {showHtml && <HtmlQuickUpload onMany={load} onDone={(id) => navigate(`/admin/mock-exams/${id}?xemtruoc=1`)} />}
      {showImport && <ImportPanel onDone={(d) => { window.alert(`AI đã đọc ${d.questionCount} câu.${d.audioNote ? ` ${d.audioNote}` : ''}${d.needImage ? ` ${d.needImage} câu cần gắn tranh.` : ''}${d.missingAnswer ? ` ${d.missingAnswer} câu chưa có đáp án.` : ''} Kiểm tra lại trước khi hiện cho học viên.`); navigate(`/admin/mock-exams/${d.id}`); }} />}
      {items && items.length > 0 && (
        <div className="card" style={{ padding: '12px 14px', margin: '0 0 14px', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ flex: 1, minWidth: 220, fontSize: 13.5 }}>
            <b>Thu phí:</b> {items.filter((e) => e.free).length}/{items.length} đề đang miễn phí.
            Khi bắt đầu thu phí, bấm "Thu phí tất cả" (hoặc bỏ tick "Miễn phí" từng đề).
          </span>
          <button type="button" className="btn-secondary" onClick={() => setAllFree(true)}>Mở miễn phí tất cả</button>
          <button type="button" className="btn-secondary" onClick={() => setAllFree(false)}>Thu phí tất cả</button>
        </div>
      )}
      {error && <p className="empty-state">{error}</p>}
      {items && !items.length && <p className="empty-state">Chưa có đề nào. Bấm "Tạo đề mới" để bắt đầu.</p>}
      {items && items.length > 0 && (
        <div className="mx-filter" style={{ marginBottom: 10 }}>
          <button type="button" className={`tab-btn ${!lv ? 'active' : ''}`} onClick={() => setLv('')}>Tất cả ({items.length})</button>
          {EXAM_LEVELS.map((l) => {
            const c = items.filter((e) => e.examLevel === l.id).length;
            return <button key={l.id} type="button" className={`tab-btn ${lv === l.id ? 'active' : ''}`} onClick={() => setLv(l.id)}>{l.label} ({c})</button>;
          })}
          {items.some((e) => !e.examLevel) && <button type="button" className={`tab-btn ${lv === 'khac' ? 'active' : ''}`} onClick={() => setLv('khac')}>Khác</button>}
        </div>
      )}
      {(items || []).map((e, i) => (lv && (lv === 'khac' ? e.examLevel : e.examLevel !== lv)) ? null : (
        <div key={e.id} className="mx-admin-row" style={e.published ? undefined : { opacity: 0.75 }}>
          <span className="sort-cell" style={{ display: 'flex', flexDirection: 'column', visibility: lv ? 'hidden' : undefined }}>
            <button type="button" className="mx-icon-btn" onClick={() => reorder(i, -1)} disabled={i === 0}><ArrowUp size={12} /></button>
            <button type="button" className="mx-icon-btn" onClick={() => reorder(i, 1)} disabled={i === items.length - 1}><ArrowDown size={12} /></button>
          </span>
          <div className="mx-admin-row-main">
            <b>{e.title}</b>
            <span>
              {[e.reviewOnly ? 'Mục ôn đề' : '', levelById(e.examLevel) ? `${e.reviewOnly ? '' : 'Phòng '}${levelById(e.examLevel).label}` : `${e.room === 'hskk' ? 'Phòng HSKK' : 'Phòng HSK'} · ${e.hskLabel || 'chưa xếp cấp'}`, e.introPostId ? 'Có bài SEO' : '', e.kind === 'html' ? (e.hasFile ? 'File HTML' : 'Chưa có file HTML') : `${e.questionCount} câu`, `${e.durationMinutes} phút`, e.free ? 'Miễn phí' : (e.courseName || 'Không gắn khoá'), e.published ? 'Đang hiện' : 'Đang ẩn'].filter(Boolean).join(' · ')}
            </span>
          </div>
          <div className="mx-admin-actions">
            <Link to={`/admin/mock-exams/${e.id}`}><Pencil size={13} /> Soạn đề</Link>
            <Link to={`/admin/mock-exams/${e.id}/ket-qua`}><Users size={13} /> Kết quả</Link>
            <button type="button" onClick={() => update(e, { free: !e.free })} title="Bấm để đổi">{e.free ? 'Đang miễn phí' : 'Đang thu phí'}</button>
            <button type="button" onClick={() => update(e, { published: !e.published })}>{e.published ? <><EyeOff size={13} /> Ẩn</> : <><Eye size={13} /> Hiện</>}</button>
            <button type="button" onClick={() => duplicate(e)}><Copy size={13} /> Nhân bản</button>
            <button type="button" className="danger" onClick={() => remove(e)}><Trash2 size={13} /> Xoá</button>
          </div>
        </div>
      ))}
    </div>
  );
}
