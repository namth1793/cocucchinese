import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';
import api from '../api/client';
import PageHeader from '../components/PageHeader';
import { formatTime, scoreText } from '../utils/score';

/** Lịch sử kết quả bài thi của tài khoản đang đăng nhập, gom theo từng bài. */
export default function TestResults() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/test-results').then((res) => setItems(res.data)).catch(() => setError('Không tải được lịch sử, vui lòng thử lại.'));
  }, []);

  const groups = [];
  (items || []).forEach((r) => {
    let g = groups.find((x) => x.testId === r.testId);
    if (!g) { g = { testId: r.testId, title: r.title, courseName: r.courseName, items: [] }; groups.push(g); }
    g.items.push(r);
  });

  return (
    <div>
      <PageHeader icon={History} color="#DC2626" title="Kết quả bài thi" subtitle="Xem lại điểm và bài làm của những lần thi trước" />
      {error && <p className="empty-state">{error}</p>}
      {!items && !error && <p className="empty-state">Đang tải...</p>}
      {items?.length === 0 && <p className="empty-state">Chưa có kết quả nào. Làm và nộp một bài thi, kết quả sẽ tự lưu tại đây.</p>}
      {groups.map((g) => {
        const scored = g.items.filter((r) => r.score !== null);
        const best = scored.reduce((b, r) => (!b || r.score / (r.max || 1) > b.score / (b.max || 1) ? r : b), null);
        return (
          <section key={g.testId} className="result-group">
            <h2>{g.title}</h2>
            <p className="result-group-meta">
              {[g.courseName, `${g.items.length} lần làm`, best && `cao nhất ${scoreText(best)}`].filter(Boolean).join(' · ')}
            </p>
            {g.items.map((r, i) => (
              <Link key={r.id} to={`/results/${r.id}`} className="lesson-row">
                <div className="lesson-row-main">
                  <div className="lesson-row-title">Lần {g.items.length - i}</div>
                  <div className="lesson-row-desc">{formatTime(r.createdAt)}</div>
                </div>
                <b className="result-score">{scoreText(r)}</b>
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );
}

/** Bản chụp là HTML từ máy học sinh: bỏ mọi thứ có thể chạy/chuyển trang, và khung hiển thị cũng không cho chạy script. */
function cleanSnapshot(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,noscript,iframe,object,embed,base,link,meta[http-equiv],form[action]').forEach((n) => {
    if (n.tagName === 'FORM') n.removeAttribute('action'); else n.remove();
  });
  doc.querySelectorAll('*').forEach((n) => {
    [...n.attributes].forEach((a) => {
      if (/^on/i.test(a.name) || (a.name === 'href' && !a.value.startsWith('#'))) n.removeAttribute(a.name);
    });
  });
  const style = doc.createElement('style');
  style.textContent = `html,body{overflow:auto!important;height:auto!important;max-height:none!important;position:static!important}
[data-hsk-flat]{position:static!important;inset:auto!important;transform:none!important;width:auto!important;max-width:none!important;height:auto!important;max-height:none!important;overflow:visible!important}
button,input,select,textarea,a,label{pointer-events:none!important}
*{animation:none!important;transition:none!important}`;
  doc.head.appendChild(style);
  return `<!doctype html>${doc.documentElement.outerHTML}`;
}

/** Xem lại 1 lần làm bài. */
export function TestResultView() {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [html, setHtml] = useState('');
  const [error, setError] = useState('');
  const frame = useRef(null);

  useEffect(() => {
    api.get(`/test-results/${resultId}`)
      .then((res) => { setItem(res.data); setHtml(res.data.snapshot ? cleanSnapshot(res.data.snapshot) : ''); })
      .catch((err) => setError(err?.response?.status === 404 ? 'Không tìm thấy kết quả này.' : 'Không tải được kết quả, vui lòng thử lại.'));
  }, [resultId]);

  const showResult = () => frame.current?.contentDocument?.querySelector('[data-hsk-result]')?.scrollIntoView({ block: 'center' });

  return (
    <div className="html-viewer">
      <div className="html-viewer-bar">
        <button type="button" className="html-viewer-back" onClick={() => navigate('/results')}>
          <ArrowLeft size={16} /> <span>Lịch sử</span>
        </button>
        <div className="html-viewer-title">{item?.title || ''}</div>
        {item && <b className="result-bar-score">{scoreText(item)}</b>}
      </div>
      {error && <p className="empty-state" style={{ padding: 24 }}>{error}</p>}
      {!item && !error && <p className="empty-state" style={{ padding: 24 }}>Đang tải...</p>}
      {item && <p className="result-view-meta">Làm lúc {formatTime(item.createdAt)}. Đây là bản lưu để xem lại, không làm bài được.</p>}
      {item && !html && <p className="empty-state" style={{ padding: 24 }}>Bài này quá nặng nên chỉ lưu được điểm: <b>{scoreText(item)}</b></p>}
      {html && <iframe ref={frame} title="Bài làm đã lưu" srcDoc={html} sandbox="allow-same-origin" className="html-viewer-frame" onLoad={showResult} />}
    </div>
  );
}
