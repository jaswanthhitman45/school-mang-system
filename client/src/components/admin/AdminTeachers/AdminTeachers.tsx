import React from 'react';
import './AdminTeachers.css';
import type { TeacherData } from '../../../types';

interface AdminTeachersProps {
  teachers: TeacherData[];
  newTeacher: { name: string; assignedClass: string };
  onNewTeacherChange: (field: 'name' | 'assignedClass', value: string) => void;
  onCreateTeacher: (e: React.FormEvent) => void;
  onViewStudents: (teacherName: string) => void;
}

const AdminTeachers: React.FC<AdminTeachersProps> = ({
  teachers,
  newTeacher,
  onNewTeacherChange,
  onCreateTeacher,
  onViewStudents,
}) => (
  <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
    {/* Register Teacher Form */}
    <section className="form-panel" style={{ flex: '1 1 350px' }}>
      <h3 className="widget-title" style={{ marginBottom: '20px' }}>Register Class Teacher</h3>
      <form onSubmit={onCreateTeacher}>
        <div className="form-group">
          <label className="form-label">Teacher Name</label>
          <input
            type="text"
            placeholder="e.g. Alice Smith"
            className="form-input"
            required
            value={newTeacher.name}
            onChange={(e) => onNewTeacherChange('name', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Assigned Class / Grade Room</label>
          <input
            type="text"
            placeholder="e.g. 10-A"
            className="form-input"
            required
            value={newTeacher.assignedClass}
            onChange={(e) => onNewTeacherChange('assignedClass', e.target.value)}
          />
        </div>
        <button type="submit" className="action-btn" style={{ marginTop: '12px' }}>
          Register Teacher
        </button>
      </form>
    </section>

    {/* Teachers Directory */}
    <section className="widget-card" style={{ flex: '1 1 450px' }}>
      <h3 className="widget-title" style={{ marginBottom: '20px' }}>Registered Teachers Directory</h3>
      <div className="responsive-table-container">
        <table className="student-table">
          <thead>
            <tr>
              <th>Teacher Name</th>
              <th>Assigned Class</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.length === 0 ? (
              <tr>
                <td colSpan={3} className="empty-state">No teachers registered yet.</td>
              </tr>
            ) : (
              teachers.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.name}</strong></td>
                  <td>{t.assignedClass}</td>
                  <td>
                    <button
                      className="action-btn secondary"
                      onClick={() => onViewStudents(t.name)}
                    >
                      View Students
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  </div>
);

export default AdminTeachers;
