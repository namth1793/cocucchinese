import { useState } from 'react';
import api from '../../api/client';
import { TRIAL_HOURS, bookable, trialDays, trialIso } from '../../constants/tutoring';
import TutorCard from './TutorCard';
import { errorText } from './TutoringModal';

/** Ô chọn ngày, giờ học thử. value = { date, hour }. */
export function TrialTime({ value, onChange }) {
  const days = trialDays();
  return (
    <>
      <div className="tt-wide">
        <span className="tt-label">Ngày học thử</span>
        <div className="tt-days" role="group" aria-label="Ngày học thử">
          {days.map((d) => (
            <button key={d.value} type="button" className={value.date === d.value ? 'is-on' : ''} aria-pressed={value.date === d.value}
              onClick={() => onChange({ date: d.value, hour: bookable(d.value, value.hour) ? value.hour : '' })}
              disabled={!TRIAL_HOURS.some((h) => bookable(d.value, h))}>
              <small>{d.week}</small>{d.label}
            </button>
          ))}
        </div>
      </div>
      <label>Giờ bắt đầu
        <select value={value.hour} onChange={(e) => onChange({ ...value, hour: e.target.value })} required>
          <option value="">Chọn giờ</option>
          {TRIAL_HOURS.map((h) => <option key={h} value={h} disabled={!!value.date && !bookable(value.date, h)}>{h}</option>)}
        </select>
      </label>
    </>
  );
}

/** Hỏi máy chủ 3 gia sư hợp nhất. Trả về { tutors, search, busy, error }. */
export function useMatch() {
  const [state, setState] = useState({ tutors: null, busy: false, error: '' });
  const search = async (body, time) => {
    if (!time.date || !time.hour) { setState({ tutors: null, busy: false, error: 'Vui lòng chọn ngày và giờ học thử' }); return null; }
    setState({ tutors: null, busy: true, error: '' });
    try {
      const { data } = await api.post('/tutoring/match', { ...body, trialAt: trialIso(time.date, time.hour) });
      setState({ tutors: data.tutors, busy: false, error: '' });
      return data.tutors;
    } catch (err) {
      setState({ tutors: null, busy: false, error: errorText(err) });
      return null;
    }
  };
  return { ...state, search };
}

export function Suggestions({ tutors, onChoose, label }) {
  return (
    <div className="tt-suggest">
      {tutors.map((t) => (
        <TutorCard key={t.id} t={t} price={t.price} label={label} onChoose={onChoose}
          badges={[t.near && 'Gần bạn', t.free && 'Rảnh giờ này'].filter(Boolean)} />
      ))}
    </div>
  );
}
