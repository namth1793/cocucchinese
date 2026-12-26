import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import api from '../../api/client';
import { money } from '../../components/GoalPanel';

const GROUPS = [
  { title: 'Thời gian và chuyên cần', fields: [
    ['minMonths', 'Sớm nhất (tháng)', 'Để 0 nếu không yêu cầu'],
    ['maxMonths', 'Muộn nhất (tháng)', 'Tính từ ngày học bài đầu tiên'],
    ['weekSessions', 'Số buổi mỗi tuần', 'Mỗi ngày học từ 10 phút là 1 buổi'],
    ['missWeeks', 'Số tuần được thiếu buổi', 'Dành cho nghỉ Tết, ốm, đi công tác'],
    ['cupPercent', 'Số cúp phải đạt (%)', 'So với tổng số cúp của khoá. Để 0 nếu không yêu cầu']
  ] },
  { title: 'Luyện đề', exam: true, fields: [
    ['examCount', 'Số đề phải làm', 'Để 0 nếu không yêu cầu'],
    ['examPass', 'Số đề phải đạt điểm', 'Trong số đề phải làm'],
    ['examScore', 'Điểm cần đạt (thang 100)', 'Chỉ tính lần làm đầu tiên']
  ] },
  { title: 'Thưởng', fields: [['reward', 'Tiền thưởng (đồng)', 'Trừ vào học phí khoá sau, chỉ dành cho người đã mua khoá. Để 0 thì học viên không thấy phần thưởng']] }
];
const examNote = (c) => {
  if (!c.exams) return 'Khoá này không có phòng thi riêng nên không tính phần luyện đề.';
  const { hsk, hskk } = c.exams;
  const part = (n, name) => (n ? `${name} đang có ${n} đề` : `${name} chưa có đề nên chưa tính`);
  return `${part(hsk, `Phòng HSK ${c.hsk}`)}. ${part(hskk, `Phòng HSKK ${c.hsk}`)}. Web có ít đề hơn số bạn đặt thì học viên chỉ cần làm hết số đề đang có.`;
};

/** Hai công tắc: mở lộ trình tự học cho học viên, và áp dụng tiền thưởng. */
function SelfStudySwitch() {
  const [conf, setConf] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/progress/roadmap/self-study').then((res) => setConf(res.data)).catch(() => setError('Không tải được, vui lòng thử lại.')); }, []);
  const change = (key) => async (e) => {
    setError('');
    try { setConf((await api.put('/progress/roadmap/self-study', { [key]: e.target.checked })).data); } catch { setError('Chưa lưu được, vui lòng thử lại.'); }
  };
  return (
    <div className="card goal-form" style={{ marginBottom: 14 }}>
      <label className="goal-check"><input type="checkbox" checked={conf?.on === true} disabled={!conf} onChange={change('on')} /> Mở lộ trình tự học cho học viên</label>
      <p className="page-sub">{conf?.on ? 'Học viên đang thấy lộ trình tự học và các điều kiện.' : 'Đang tắt. Học viên chưa thấy phần tự học, bạn bật khi video đã đủ.'}</p>
      <label className="goal-check"><input type="checkbox" checked={conf?.reward === true} disabled={!conf} onChange={change('reward')} /> Áp dụng tiền thưởng</label>
      <p className="page-sub" style={{ margin: 0 }}>{conf?.reward ? 'Người đã mua khoá thấy mức thưởng khi lộ trình tự học đang mở.' : 'Đang tắt. Không học viên nào thấy tiền thưởng. Mức thưởng ở dưới chỉ có tác dụng khi bạn bật.'}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}

/** Quản trị chính chỉnh điều kiện lộ trình và mức thưởng của từng khoá. */
export default function RoadmapGoals() {
  const [list, setList] = useState(null);
  const [courseId, setCourseId] = useState('');
  const [form, setForm] = useState(null);
  const [applyAll, setApplyAll] = useState(false);
  const [state, setState] = useState({});

  const pick = (items, id) => {
    const c = items.find((x) => x.courseId === id) || items[0];
    if (!c) return;
    setCourseId(c.courseId); setForm(c.goal); setApplyAll(false); setState({});
  };
  useEffect(() => {
    api.get('/progress/roadmap/goals').then((res) => { setList(res.data); pick(res.data, ''); }).catch(() => setState({ error: 'Không tải được, vui lòng thử lại.' }));
  }, []);

  const course = list?.find((c) => c.courseId === courseId);
  const set = (key, value) => { setForm({ ...form, [key]: value }); setState({}); };

  const save = async (e) => {
    e.preventDefault();
    if (applyAll && !window.confirm(`Chép điều kiện này sang tất cả ${list.length} khoá? Tiền thưởng của các khoá khác giữ nguyên.`)) return;
    setState({ busy: true });
    try {
      const { data } = await api.put(`/progress/roadmap/goals/${courseId}`, { goal: form, applyAll });
      setList(data); setForm(data.find((c) => c.courseId === courseId).goal); setApplyAll(false);
      setState({ saved: true });
    } catch (err) {
      setState({ error: err?.response?.data?.error || 'Chưa lưu được, vui lòng thử lại.', field: err?.response?.data?.field });
    }
  };

  if (!course || !form) return <p className="empty-state">{state.error || (list ? 'Chưa có khoá nào có bài học.' : 'Đang tải...')}</p>;
  return (
    <>
    <SelfStudySwitch />
    <form className="card goal-form" onSubmit={save} noValidate>
      <div className="form-field">
        <label htmlFor="rg-course">Khoá học</label>
        <select id="rg-course" value={courseId} onChange={(e) => pick(list, e.target.value)}>
          {list.map((c) => <option key={c.courseId} value={c.courseId}>{c.name} ({c.lessons} bài)</option>)}
        </select>
      </div>
      <label className="goal-check"><input type="checkbox" checked={form.on} onChange={(e) => set('on', e.target.checked)} /> Hiện bảng điều kiện cho học viên khoá này</label>
      {form.on && GROUPS.map((g) => (
        <fieldset key={g.title}>
          <legend>{g.title}</legend>
          {g.exam && <p className="page-sub">{examNote(course)}</p>}
          {(!g.exam || course.exams) && (
            <div className="goal-fields">
              {g.fields.map(([key, label, hint]) => (
                <div className="form-field" key={key}>
                  <label htmlFor={`rg-${key}`}>{label}</label>
                  <input id={`rg-${key}`} type="number" inputMode="numeric" min="0" value={form[key]} aria-invalid={state.field === key || undefined} aria-describedby={`rg-${key}-hint`}
                    onChange={(e) => set(key, e.target.value === '' ? '' : Number(e.target.value))} />
                  <small id={`rg-${key}-hint`}>{key === 'reward' && form.reward > 0 ? `${money(form.reward)}. ` : ''}{hint}</small>
                </div>
              ))}
            </div>
          )}
        </fieldset>
      ))}
      <label className="goal-check"><input type="checkbox" checked={form.videoRequired} onChange={(e) => set('videoRequired', e.target.checked)} /> Bắt buộc xem video mới tính xong bài (đang tắt thì chỉ cần làm bài tập)</label>
      <label className="goal-check"><input type="checkbox" checked={applyAll} onChange={(e) => setApplyAll(e.target.checked)} /> Chép điều kiện này sang mọi khoá</label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <div className="goal-save">
        <button type="submit" className="btn-primary" disabled={state.busy}>{state.busy ? 'Đang lưu...' : 'Lưu điều kiện'}</button>
        {state.saved && <span className="lesson-state is-done" role="status"><Check size={16} /> Đã lưu</span>}
      </div>
    </form>
    </>
  );
}
