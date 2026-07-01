import React from 'react';
import './TeacherStudents.css';
import type { StudentData } from '../../../types';

interface TeacherStudentsProps {
  students: StudentData[];
  attendanceStats: Record<string, number>;
}

const TeacherStudents: React.FC<TeacherStudentsProps> = ({ students, attendanceStats }) => (
  <section className="dashboard-table-view">
    <h3 className="widget-title" style={{ marginBottom: '16px' }}>My Class Student Roster</h3>
    <div className="responsive-table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>Admission ID</th>
            <th>Student Name</th>
            <th>Class &amp; Section</th>
            <th>Attendance %</th>
            <th>Parent WhatsApp Contact</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan={5} className="empty-state">No students found in your assigned class.</td>
            </tr>
          ) : (
            students.map((s) => {
              const pct = attendanceStats[s.id] !== undefined ? attendanceStats[s.id] : 100;
              return (
                <tr key={s.id}>
                  <td><strong>{s.admissionNo}</strong></td>
                  <td><span className="student-row-name">{s.name}</span></td>
                  <td>Class {s.class} - {s.section}</td>
                  <td>
                    <span className={`fee-badge ${pct >= 75 ? 'paid' : 'pending'}`}>{pct}%</span>
                  </td>
                  <td>{s.whatsappNo}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  </section>
);

export default TeacherStudents;
