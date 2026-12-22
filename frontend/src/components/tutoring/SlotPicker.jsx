import { DAY_PARTS, WEEKDAYS } from '../../constants/tutoring';

/** Bảng tích lịch rảnh trong tuần. value: ["1-t", "0-s"...]. */
export default function SlotPicker({ value, onChange }) {
  const toggle = (slot) => () => onChange(value.includes(slot) ? value.filter((x) => x !== slot) : [...value, slot]);
  return (
    <table className="tt-slots">
      <thead><tr><td />{WEEKDAYS.map(([d, l]) => <th key={d} scope="col">{l}</th>)}</tr></thead>
      <tbody>
        {DAY_PARTS.map(([p, part]) => (
          <tr key={p}>
            <th scope="row">{part}</th>
            {WEEKDAYS.map(([d, l]) => {
              const slot = `${d}-${p}`;
              const on = value.includes(slot);
              return <td key={d}><button type="button" className={on ? 'is-on' : ''} aria-pressed={on} aria-label={`${part} ${l}`} onClick={toggle(slot)}>{on ? '✓' : ''}</button></td>;
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
