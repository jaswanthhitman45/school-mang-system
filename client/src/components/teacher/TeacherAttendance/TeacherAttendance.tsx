import React from 'react';
import './TeacherAttendance.css';
import type { StudentData } from '../../../types';

interface TeacherAttendanceProps {
  students: StudentData[];
  attendanceDate: string;
  attendanceMap: Record<string, 'present' | 'absent'>;
  showAbsentAlertConfirm: boolean;
  onDateChange: (date: string) => void;
  onToggleAttendance: (studentId: string, status: 'present' | 'absent') => void;
  onSubmitAttendance: (e: React.FormEvent) => void;
  onConfirmAttendance: (sendAlerts: boolean) => void;
  onCancelConfirm: () => void;
}

const TeacherAttendance: React.FC<TeacherAttendanceProps> = ({
  students,
  attendanceDate,
  attendanceMap,
  showAbsentAlertConfirm,
  onDateChange,
  onToggleAttendance,
  onSubmitAttendance,
  onConfirmAttendance,
  onCancelConfirm,
}) => (
  <>
    <section className="dashboard-table-view">
      <div className="table-header-row" style={{ alignItems: 'flex-start', flexDirection: 'column', gap: '16px' }}>
        <h3 className="widget-title">Daily Attendance Tracker</h3>
        <div className="form-group" style={{ maxWidth: '200px', margin: 0 }}>
          <label className="form-label" style={{ marginBottom: '6px' }}>Select Attendance Date</label>
          <input
            type="date"
            className="form-input"
            value={attendanceDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => onDateChange(e.target.value)}
          />
        </div>
      </div>

      <form onSubmit={onSubmitAttendance} style={{ marginTop: '20px' }}>
        <div className="responsive-table-container">
          <table className="student-table">
            <thead>
              <tr>
                <th>Admission ID</th>
                <th>Student Name</th>
                <th>Class &amp; Section</th>
                <th style={{ textAlign: 'center' }}>Attendance Register</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">No students found in your assigned class.</td>
                </tr>
              ) : (
                students.map((s) => {
                  const status = attendanceMap[s.id] || 'present';
                  return (
                    <tr key={s.id}>
                      <td><strong>{s.admissionNo}</strong></td>
                      <td><span className="student-row-name">{s.name}</span></td>
                      <td>Class {s.class} - {s.section}</td>
                      <td style={{ display: 'flex', gap: '16px', justifyContent: 'center', borderBottom: 'none' }}>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 600 }}>
                          <input
                            type="radio"
                            name={`attendance-${s.id}`}
                            checked={status === 'present'}
                            onChange={() => onToggleAttendance(s.id, 'present')}
                          />
                          <span className="fee-badge paid" style={{ cursor: 'pointer' }}>Present</span>
                        </label>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontWeight: 600 }}>
                          <input
                            type="radio"
                            name={`attendance-${s.id}`}
                            checked={status === 'absent'}
                            onChange={() => onToggleAttendance(s.id, 'absent')}
                          />
                          <span className="fee-badge pending" style={{ cursor: 'pointer' }}>Absent</span>
                        </label>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {students.length > 0 && (
          <button type="submit" className="action-btn" style={{ marginTop: '20px' }}>
            Submit Attendance Register
          </button>
        )}
      </form>
    </section>

    {/* Confirm Modal */}
    {showAbsentAlertConfirm && (
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
        <div className="login-card" style={{ maxWidth: '400px', gap: '16px' }}>
          <h3 className="widget-title" style={{ fontSize: '18px', textAlign: 'center', color: '#1e3a8a' }}>
            Confirm Register Submission
          </h3>
          <p style={{ fontSize: '13px', color: '#475569', textAlign: 'center', margin: 0, lineHeight: 1.5 }}>
            Attendance register marked successfully. Would you like to trigger simulated WhatsApp alert notifications to the parents of absent students?
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', marginTop: '8px' }}>
            <button type="button" className="action-btn" style={{ justifyContent: 'center', padding: '12px' }} onClick={() => onConfirmAttendance(true)}>
              Yes, Send WhatsApp Alerts
            </button>
            <button type="button" className="action-btn secondary" style={{ justifyContent: 'center', padding: '12px', borderColor: '#cbd5e1' }} onClick={() => onConfirmAttendance(false)}>
              No, Just Save Register
            </button>
            <button type="button" className="action-btn secondary" style={{ justifyContent: 'center', padding: '12px', color: '#ef4444', borderColor: '#fca5a5' }} onClick={onCancelConfirm}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);

export default TeacherAttendance;
