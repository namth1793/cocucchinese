import { BadgeCheck, BriefcaseBusiness, GraduationCap, MapPin, UserRound } from 'lucide-react';
import { formatVnd } from '../../constants/enrollment';
import { KIND_LABEL, MODE_LABEL } from '../../constants/tutoring';
import { assetUrl } from '../../utils/assetUrl';

/** Thẻ gia sư. badges: nhãn thêm (gần khu vực...), price: học phí 1 buổi khi đã biết lớp muốn học. */
export default function TutorCard({ t, onChoose, badges = [], price = 0, label = 'Chọn gia sư này' }) {
  return (
    <article className="tt-tutor">
      <div className="tt-tutor-top">
        {t.photoUrl
          ? <img src={assetUrl(t.photoUrl)} alt={`Gia sư ${t.name}`} loading="lazy" />
          : <span className="tt-avatar" aria-hidden="true"><UserRound size={34} /></span>}
        <div>
          <h3>{t.name}</h3>
          <span className="tt-tag">{KIND_LABEL[t.kind]}</span>
          {badges.map((b) => <span key={b} className="tt-tag tt-tag-ok">{b}</span>)}
        </div>
      </div>
      <ul>
        {t.level && <li><BadgeCheck size={16} />{t.level}</li>}
        {t.school && <li><GraduationCap size={16} />{t.school}</li>}
        {t.experience && <li><BriefcaseBusiness size={16} />{t.experience}</li>}
        {t.modes.length > 0 && <li><MapPin size={16} />{t.modes.map((m) => MODE_LABEL[m]).join(', ')}{t.area && t.modes.includes('hanoi') ? ` (${t.area})` : ''}</li>}
      </ul>
      {t.subjects && <p className="tt-tutor-sub">Dạy: {t.subjects}</p>}
      {t.bio && <p className="tt-tutor-bio">{t.bio}</p>}
      {price > 0 && <p className="tt-tutor-price"><b>{formatVnd(price)}</b> / buổi</p>}
      {onChoose && <button type="button" className="hs-btn hs-btn-ghost" onClick={() => onChoose(t)}>{label}</button>}
    </article>
  );
}
