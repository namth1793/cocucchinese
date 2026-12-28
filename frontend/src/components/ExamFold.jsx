import { ChevronDown } from 'lucide-react';

/** 1 mục gập ở trang Phòng thi ảo: bấm vào tên mục thì phần bên trong hiện ra, bấm lần nữa thì gập lại. */
export default function ExamFold({ id, title, sub, open, onToggle, small, children }) {
  return (
    <section className={`mx-fold ${open ? 'open' : ''} ${small ? 'small' : ''}`}>
      <button type="button" className="mx-fold-head" aria-expanded={open} aria-controls={`fold-${id}`} onClick={onToggle}>
        <span><b>{title}</b>{sub && <small>{sub}</small>}</span>
        <ChevronDown size={22} aria-hidden="true" />
      </button>
      {open && <div className="mx-fold-body" id={`fold-${id}`}>{children}</div>}
    </section>
  );
}
