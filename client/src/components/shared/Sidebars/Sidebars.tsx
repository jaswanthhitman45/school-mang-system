import React from 'react';
import './Sidebars.css';
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  Mail,
  CalendarDays,
  User,
  Settings as SettingsIcon,
  LogOut,
  BookOpen,
  FileText,
} from 'lucide-react';

// ─── Admin Sidebar ────────────────────────────────────────────────────────────

interface AdminSidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeView,
  onNavigate,
  onLogout,
}) => (
  <aside className="sidebar">
    <div className="logo-container">
      <GraduationCap className="logo-icon" />
      <span className="logo-text">SchoolHub</span>
      <span className="logo-badge">Admin</span>
    </div>

    <div className="menu-section">
      <h3 className="menu-title">Menu</h3>
      <ul className="menu-list">
        {[
          { key: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
          { key: 'teachers', label: 'Teachers', Icon: Users },
          { key: 'students', label: 'Students', Icon: GraduationCap },
          { key: 'leaves', label: 'Leaves', Icon: Mail },
          { key: 'feedbacks', label: 'Parent Feedbacks', Icon: Mail },
          { key: 'events', label: 'Notice & Events', Icon: CalendarDays },
        ].map(({ key, label, Icon }) => (
          <li
            key={key}
            className={`menu-item ${activeView === key ? 'active' : ''}`}
            onClick={() => onNavigate(key)}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="menu-section" style={{ marginTop: 'auto' }}>
      <h3 className="menu-title">Other</h3>
      <ul className="menu-list">
        <li className="menu-item">
          <User className="w-5 h-5" />
          <span>Profile</span>
        </li>
        <li className="menu-item">
          <SettingsIcon className="w-5 h-5" />
          <span>Setting</span>
        </li>
        <li className="menu-item" onClick={onLogout}>
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </li>
      </ul>
    </div>
  </aside>
);

// ─── Teacher Sidebar ──────────────────────────────────────────────────────────

interface TeacherSidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export const TeacherSidebar: React.FC<TeacherSidebarProps> = ({
  activeView,
  onNavigate,
  onLogout,
}) => (
  <aside className="sidebar">
    <div className="logo-container">
      <GraduationCap className="logo-icon" />
      <span className="logo-text">SchoolHub</span>
      <span className="logo-badge">Teacher</span>
    </div>

    <div className="menu-section">
      <h3 className="menu-title">Menu</h3>
      <ul className="menu-list">
        {[
          { key: 'students', label: 'My Students', Icon: GraduationCap },
          { key: 'attendance', label: 'Attendance', Icon: CalendarDays },
          { key: 'marks', label: 'Marks Entry', Icon: BookOpen },
          { key: 'leaves', label: 'Leave Application', Icon: Mail },
          { key: 'notices', label: 'School Notices', Icon: FileText },
        ].map(({ key, label, Icon }) => (
          <li
            key={key}
            className={`menu-item ${activeView === key ? 'active' : ''}`}
            onClick={() => onNavigate(key)}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="menu-section" style={{ marginTop: 'auto' }}>
      <h3 className="menu-title">Other</h3>
      <ul className="menu-list">
        <li className="menu-item" onClick={onLogout}>
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </li>
      </ul>
    </div>
  </aside>
);

// ─── Parent Sidebar ───────────────────────────────────────────────────────────

interface ParentSidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

export const ParentSidebar: React.FC<ParentSidebarProps> = ({
  activeView,
  onNavigate,
  onLogout,
}) => (
  <aside className="sidebar">
    <div className="logo-container">
      <GraduationCap className="logo-icon" />
      <span className="logo-text">SchoolHub</span>
      <span className="logo-badge" style={{ backgroundColor: '#fdf4ff', color: '#86198f' }}>Parent</span>
    </div>

    <div className="menu-section">
      <h3 className="menu-title">Menu</h3>
      <ul className="menu-list">
        {[
          { key: 'profile', label: "Ward's Profile", Icon: User },
          { key: 'results', label: 'Exam Results', Icon: BookOpen },
          { key: 'feedback', label: 'Feedback & Complaints', Icon: Mail },
        ].map(({ key, label, Icon }) => (
          <li
            key={key}
            className={`menu-item ${activeView === key ? 'active' : ''}`}
            onClick={() => onNavigate(key)}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="menu-section" style={{ marginTop: 'auto' }}>
      <h3 className="menu-title">Other</h3>
      <ul className="menu-list">
        <li className="menu-item" onClick={onLogout}>
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </li>
      </ul>
    </div>
  </aside>
);
