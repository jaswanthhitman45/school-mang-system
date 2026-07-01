import React from 'react';
import './AdminDashboard.css';
import { Users, Send, Plus } from 'lucide-react';
import type { StudentData } from '../../../types';

// ─── Admin Dashboard View ─────────────────────────────────────────────────────

interface AdminDashboardProps {
  totalStudents: number;
  totalTeachers: number;
  paidFeesTotal: number;
  pendingFeesTotal: number;
  filteredStudents: StudentData[];
  onAdmitStudent: () => void;
  onSendReminder: (studentId: string) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({
  totalStudents,
  totalTeachers,
  paidFeesTotal,
  pendingFeesTotal,
  filteredStudents,
  onAdmitStudent,
  onSendReminder,
}) => (
  <>
    {/* KPI Cards Row */}
    <section className="kpi-row">
      <div className="kpi-card purple">
        <div className="kpi-badge up"><span>+14%</span></div>
        <span className="kpi-value">{totalStudents}</span>
        <span className="kpi-label">Active Students</span>
      </div>
      <div className="kpi-card yellow">
        <div className="kpi-badge down"><span>-2%</span></div>
        <span className="kpi-value">{totalTeachers}</span>
        <span className="kpi-label">Registered Teachers</span>
      </div>
      <div className="kpi-card pink">
        <div className="kpi-badge up"><span>+3%</span></div>
        <span className="kpi-value">₹{paidFeesTotal.toLocaleString()}</span>
        <span className="kpi-label">Total Fee Collected</span>
      </div>
      <div className="kpi-card gold">
        <div className="kpi-badge up"><span>+8%</span></div>
        <span className="kpi-value">₹{pendingFeesTotal.toLocaleString()}</span>
        <span className="kpi-label">Total Dues Pending</span>
      </div>
    </section>

    {/* Charts row */}
    <section className="widgets-row">
      <div className="widget-card">
        <div className="widget-header">
          <h3 className="widget-title">Students Breakdown</h3>
        </div>
        <div className="circular-chart-container">
          <div className="chart-svg-wrap">
            <svg width="100%" height="100%" viewBox="0 0 42 42" className="donut">
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#f1f5f9" strokeWidth="4"></circle>
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#818cf8" strokeWidth="4" strokeDasharray="55 45" strokeDashoffset="25"></circle>
              <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#fbbf24" strokeWidth="4" strokeDasharray="45 55" strokeDashoffset="70"></circle>
            </svg>
            <div className="chart-center-info">
              <Users className="chart-center-icon" />
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-color-dot" style={{ backgroundColor: '#818cf8' }}></span>
              <span className="legend-value">55%</span>
              <span className="legend-label">Boys</span>
            </div>
            <div className="legend-item">
              <span className="legend-color-dot" style={{ backgroundColor: '#fbbf24' }}></span>
              <span className="legend-value">45%</span>
              <span className="legend-label">Girls</span>
            </div>
          </div>
        </div>
      </div>

      <div className="widget-card">
        <div className="widget-header">
          <h3 className="widget-title">Weekly Attendance</h3>
          <div className="chart-indicators">
            <div className="indicator">
              <span className="legend-color-dot" style={{ backgroundColor: '#60a5fa', margin: 0 }}></span>
              <span>Present</span>
            </div>
            <div className="indicator">
              <span className="legend-color-dot" style={{ backgroundColor: '#fef08a', margin: 0 }}></span>
              <span>Absent</span>
            </div>
          </div>
        </div>
        <div className="bar-chart">
          {[
            { day: 'Mon', present: 95, absent: 10 },
            { day: 'Tue', present: 90, absent: 12 },
            { day: 'Wed', present: 96, absent: 8 },
            { day: 'Thu', present: 88, absent: 15 },
            { day: 'Fri', present: 93, absent: 9 },
          ].map(({ day, present, absent }) => (
            <div key={day} className="bar-column">
              <div className="bar-group">
                <div className="bar-pill present" style={{ height: `${present}px` }}></div>
                <div className="bar-pill absent" style={{ height: `${absent}px` }}></div>
              </div>
              <span className="bar-label">{day}</span>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Active Student Directory Table */}
    <section className="dashboard-table-view">
      <div className="table-header-row">
        <h3 className="widget-title">Active Student Directory</h3>
        <button className="action-btn" onClick={onAdmitStudent}>
          <Plus className="w-4 h-4" />
          <span>Admit New Student</span>
        </button>
      </div>
      <div className="responsive-table-container">
        <table className="student-table">
          <thead>
            <tr>
              <th>Admission ID</th>
              <th>Student Name</th>
              <th>Class &amp; Section</th>
              <th>Class Teacher</th>
              <th>Fee Status</th>
              <th>Reminders</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">No students match search query</td>
              </tr>
            ) : (
              filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.admissionNo}</strong></td>
                  <td>
                    <div className="student-row-info">
                      <span className="student-row-name">{s.name}</span>
                      <span className="student-row-sub">Primary: {s.whatsappNo}</span>
                    </div>
                  </td>
                  <td>Class {s.class} - {s.section}</td>
                  <td>{s.classTeacher}</td>
                  <td>
                    {s.feePending > 0 ? (
                      <span className="fee-badge pending">Pending: ₹{s.feePending.toLocaleString()}</span>
                    ) : (
                      <span className="fee-badge paid">Fully Paid</span>
                    )}
                  </td>
                  <td>
                    {s.feePending > 0 ? (
                      <button className="action-btn" onClick={() => onSendReminder(s.id)} title="Send outstanding fee reminder via WhatsApp">
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Reminder</span>
                      </button>
                    ) : (
                      <span className="fee-badge paid">Cleared</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  </>
);

export default AdminDashboard;
