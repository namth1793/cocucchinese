import { NavLink } from 'react-router-dom';
import { GraduationCap, Route, History, Home, MonitorPlay, RotateCcw } from 'lucide-react';

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" end className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><Home size={19} /></span>
        <span>Trang chủ</span>
      </NavLink>
      <NavLink to="/courses" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><GraduationCap size={19} /></span>
        <span>Khoá học</span>
      </NavLink>
      <NavLink to="/lo-trinh" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><Route size={19} /></span>
        <span>Lộ trình</span>
      </NavLink>
      <NavLink to="/review" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><RotateCcw size={19} /></span>
        <span>Ôn tập</span>
      </NavLink>
      <NavLink to="/phong-thi" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><MonitorPlay size={19} /></span>
        <span>Thi thử</span>
      </NavLink>
      <NavLink to="/results" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
        <span className="bottom-nav-icon"><History size={19} /></span>
        <span>Kết quả</span>
      </NavLink>
    </nav>
  );
}
