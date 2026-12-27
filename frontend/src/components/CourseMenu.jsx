import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { MENU_LIMIT, groupCourses, groupHref, groupRows } from '../constants/menuGroups';

/**
 * Các nhóm khoá học trên menu. Khoá chưa có học phí vẫn hiện kèm nhãn "Sắp mở" và dẫn về /courses
 * vì trang chi tiết chỉ mở cho khoá đang bán. Thư mục ngữ pháp có trang riêng, chỉ hiện khi đã có bài.
 */
export function menuGroups(catalog) {
  const toItem = (c) => ({ key: c.id, label: c.name, to: c.forSale ? `/courses/${c.id}` : '/courses', soon: !c.forSale });
  const groups = groupCourses(catalog?.courses).map((g) => ({
    key: g.key, label: g.label, to: groupHref(g.key), total: g.items.length,
    rows: groupRows(g).slice(0, MENU_LIMIT)
      .map((r) => (r.items ? { key: r.key, label: r.name, items: r.items.map(toItem) } : toItem(r.course)))
  }));
  const grammar = catalog?.grammar || [];
  if (grammar.length) {
    const at = groups.findIndex((g) => g.key === 'tieng-viet' || g.key === 'khac');
    groups.splice(at < 0 ? groups.length : at, 0, {
      key: 'ngu-phap', label: 'Ngữ pháp theo HSK', to: '/ngu-phap', total: grammar.length,
      rows: grammar.slice(0, MENU_LIMIT).map((g) => ({ key: g.id, label: g.name, to: `/ngu-phap/${g.slug}` }))
    });
  }
  return groups;
}

const Item = ({ item, onNavigate }) => (
  <Link to={item.to} onClick={onNavigate}>{item.label}{item.soon && <em className="site-soon">Sắp mở</em>}</Link>
);

/** Menu điện thoại: bấm nhóm nào nhóm đó xổ ra, nhóm đang mở tự gập lại. Bộ sách nhiều tập bấm thêm 1 lần. */
export function CourseAccordion({ groups, onNavigate }) {
  const [open, setOpen] = useState('');
  const [openSet, setOpenSet] = useState('');
  return (
    <div className="cm-acc">
      {groups.map((g) => {
        const on = open === g.key;
        return (
          <div key={g.key} className={`cm-group ${on ? 'open' : ''}`}>
            <button type="button" className="cm-head" aria-expanded={on} onClick={() => { setOpen(on ? '' : g.key); setOpenSet(''); }}>
              {g.label}<ChevronDown size={18} aria-hidden="true" />
            </button>
            {on && (
              <ul>
                {g.rows.map((r) => (
                  <li key={r.key}>
                    {r.items ? (
                      <>
                        <button type="button" className="cm-set" aria-expanded={openSet === r.key} onClick={() => setOpenSet(openSet === r.key ? '' : r.key)}>
                          {r.label}<span className="cm-count">{r.items.length} cuốn</span><ChevronDown size={16} aria-hidden="true" />
                        </button>
                        {openSet === r.key && <ul>{r.items.map((c) => <li key={c.key}><Item item={c} onNavigate={onNavigate} /></li>)}</ul>}
                      </>
                    ) : <Item item={r} onNavigate={onNavigate} />}
                  </li>
                ))}
                <li><Link to={g.to} className="cm-all" onClick={onNavigate}>Xem tất cả <ChevronRight size={15} aria-hidden="true" /></Link></li>
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Menu máy tính: cột trái là các nhóm, rê chuột hoặc bấm vào nhóm nào thì bên phải hiện sách của nhóm đó. */
export function CourseMega({ groups }) {
  const [picked, setPicked] = useState('');
  const group = groups.find((g) => g.key === picked) || groups[0];
  if (!group) return null;
  return (
    <div className="site-submenu site-mega">
      <div className="cm-mega">
        <ul className="cm-mega-groups">
          {groups.map((g) => (
            <li key={g.key}>
              <button type="button" className={g.key === group.key ? 'is-on' : ''} aria-pressed={g.key === group.key}
                onMouseEnter={() => setPicked(g.key)} onFocus={() => setPicked(g.key)} onClick={() => setPicked(g.key)}>
                {g.label}<ChevronRight size={15} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <div className="cm-mega-items">
          <ul>
            {group.rows.map((r) => (
              <li key={r.key} className={r.items ? 'cm-mega-set' : ''}>
                {r.items ? (
                  <>
                    <span className="site-mega-title">{r.label}</span>
                    <ul>{r.items.map((c) => <li key={c.key}><Item item={c} /></li>)}</ul>
                  </>
                ) : <Item item={r} />}
              </li>
            ))}
          </ul>
          <Link to={group.to} className="cm-all">Xem tất cả <ChevronRight size={15} aria-hidden="true" /></Link>
        </div>
      </div>
      <Link to="/courses" className="site-mega-all">Tất cả khoá học <ChevronRight size={14} /></Link>
    </div>
  );
}
