import { Link } from 'react-router-dom';
import { Check, Gift, X } from 'lucide-react';

export const money = (n) => `${Number(n).toLocaleString('vi-VN')}đ`;
const day = (iso) => new Date(iso).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
const STATUS = { met: 'Đạt', ontrack: 'Đang theo kịp', doing: 'Đang làm', missed: 'Không đạt' };

/** Bảng điều kiện hoàn thành lộ trình (services/roadmapGoals.js). readOnly: giáo viên / quản trị xem của học viên. */
export default function GoalPanel({ goal, readOnly = false }) {
  if (!goal) return null;
  return (
    <section className="goal-panel">
      <div className="goal-head">
        <h2>Điều kiện hoàn thành lộ trình</h2>
        <span className={`goal-count ${goal.complete ? 'is-met' : ''}`}>{goal.complete ? 'Đã đạt đủ' : `Đạt ${goal.met}/${goal.total}`}</span>
      </div>
      {goal.complete && <p className="goal-note is-met">{readOnly ? 'Học viên' : 'Chúc mừng! Bạn'} đã đạt đủ điều kiện ngày {day(goal.completeAt)}.</p>}
      {goal.reward > 0 && (
        <p className="goal-reward"><Gift size={18} />
          <span>{goal.givenAt ? <>Đã nhận thưởng <b>{money(goal.reward)}</b> ngày {day(goal.givenAt)}.</> : <>Đạt đủ các điều kiện dưới đây được thưởng <b>{money(goal.reward)}</b>, trừ vào học phí khoá sau.</>}</span>
        </p>
      )}
      <ul className="goal-list">
        {goal.items.map((g) => (
          <li key={g.key} className={`is-${g.status}`}>
            <span className="goal-mark" aria-hidden="true">{g.status === 'met' ? <Check size={15} strokeWidth={3} /> : g.status === 'missed' ? <X size={15} strokeWidth={3} /> : null}</span>
            <div className="goal-body">
              <div className="goal-title"><b>{g.label}</b><span className="goal-status">{STATUS[g.status]}</span></div>
              <p className="goal-need">{g.need}</p>
              {g.status === 'doing' && g.key !== 'time' && g.key !== 'week' && <span className="roadmap-track"><span style={{ width: `${g.percent}%` }} /></span>}
              <p className="goal-now">{g.now}{g.href && !readOnly && g.status !== 'met' && <> · <Link to={g.href}>Vào phòng thi</Link></>}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
