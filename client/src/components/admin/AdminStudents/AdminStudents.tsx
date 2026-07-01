import React from 'react';
import './AdminStudents.css';
import type { TeacherData } from '../../../types';

interface NewStudentForm {
  admissionNo: string;
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  classTeacherId: string;
  feePaid: number;
  feePending: number;
  whatsappNo: string;
}

interface AdminStudentsProps {
  teachers: TeacherData[];
  newStudent: NewStudentForm;
  onNewStudentChange: (fields: Partial<NewStudentForm>) => void;
  onCreateStudent: (e: React.FormEvent) => void;
  onCancel: () => void;
}

const AdminStudents: React.FC<AdminStudentsProps> = ({
  teachers,
  newStudent,
  onNewStudentChange,
  onCreateStudent,
  onCancel,
}) => (
  <section className="form-panel">
    <h3 className="widget-title" style={{ marginBottom: '20px' }}>Admit New Student</h3>
    <form onSubmit={onCreateStudent}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Admission ID (Required)</label>
          <input
            type="text"
            placeholder="e.g. ADM-102"
            className="form-input"
            required
            value={newStudent.admissionNo}
            onChange={(e) => onNewStudentChange({ admissionNo: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">WhatsApp Contact No. (Required)</label>
          <input
            type="text"
            placeholder="e.g. +91 9999999999"
            className="form-input"
            required
            value={newStudent.whatsappNo}
            onChange={(e) => onNewStudentChange({ whatsappNo: e.target.value })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">First Name (Required)</label>
          <input
            type="text"
            placeholder="First Name"
            className="form-input"
            required
            value={newStudent.firstName}
            onChange={(e) => onNewStudentChange({ firstName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Last Name (Required)</label>
          <input
            type="text"
            placeholder="Last Name"
            className="form-input"
            required
            value={newStudent.lastName}
            onChange={(e) => onNewStudentChange({ lastName: e.target.value })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Class</label>
          <input
            type="text"
            placeholder="e.g. 10"
            className="form-input"
            value={newStudent.class}
            onChange={(e) => onNewStudentChange({ class: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Section</label>
          <input
            type="text"
            placeholder="e.g. A"
            className="form-input"
            value={newStudent.section}
            onChange={(e) => onNewStudentChange({ section: e.target.value })}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Assign Class Teacher</label>
        <select
          className="form-input"
          value={newStudent.classTeacherId}
          onChange={(e) => onNewStudentChange({ classTeacherId: e.target.value })}
        >
          {teachers.map((teacher) => (
            <option key={teacher._id} value={teacher._id}>
              {teacher.name} (Assigned: {teacher.assignedClass})
            </option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Paid Fee Amount (₹)</label>
          <input
            type="number"
            placeholder="0"
            className="form-input"
            value={newStudent.feePaid}
            onChange={(e) => onNewStudentChange({ feePaid: Number(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Pending Fee Amount (₹)</label>
          <input
            type="number"
            placeholder="0"
            className="form-input"
            value={newStudent.feePending}
            onChange={(e) => onNewStudentChange({ feePending: Number(e.target.value) })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
        <button type="submit" className="action-btn">Admit Student</button>
        <button type="button" className="action-btn secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  </section>
);

export default AdminStudents;
