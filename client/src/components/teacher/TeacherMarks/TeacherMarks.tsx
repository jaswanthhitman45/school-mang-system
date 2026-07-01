import React from 'react';
import './TeacherMarks.css';
import { Plus } from 'lucide-react';
import type { StudentData, ExamData, ExamSubject } from '../../../types';

type MarksStep = 'list' | 'create' | 'entry';

interface TeacherMarksProps {
  teacherName: string;
  students: StudentData[];
  examsList: ExamData[];
  selectedExam: ExamData | null;
  activeStep: MarksStep;
  examName: string;
  examSubjects: ExamSubject[];
  studentGrades: Record<string, Record<string, number | ''>>;
  onStepChange: (step: MarksStep) => void;
  onExamNameChange: (name: string) => void;
  onSubjectsChange: (subjects: ExamSubject[]) => void;
  onStudentGradeChange: (studentId: string, subject: string, value: number | '') => void;
  onLoadExamDetails: (examId: string) => void;
  onCloseExamDetails: () => void;
  onSubmitMarks: (e: React.FormEvent) => void;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const TeacherMarks: React.FC<TeacherMarksProps> = ({
  teacherName: _teacherName,
  students,
  examsList,
  selectedExam,
  activeStep,
  examName,
  examSubjects,
  studentGrades,
  onStepChange,
  onExamNameChange,
  onSubjectsChange,
  onStudentGradeChange,
  onLoadExamDetails,
  onCloseExamDetails,
  onSubmitMarks,
  showToast,
}) => (
  <section className="dashboard-table-view">
    {/* ── Step: List ──────────────────────────────────────────────────────────── */}
    {activeStep === 'list' && (
      <>
        <div className="table-header-row">
          <h3 className="widget-title">Exam Marks Registers</h3>
          <button className="action-btn" onClick={() => { onStepChange('create'); onExamNameChange(''); onSubjectsChange([{ name: '', totalMarks: 100 }]); onCloseExamDetails(); }}>
            <Plus className="w-4 h-4" />
            <span>Create New Exam Marks Sheet</span>
          </button>
        </div>

        <div className="responsive-table-container" style={{ marginTop: '16px' }}>
          <table className="student-table">
            <thead>
              <tr>
                <th>Exam Name</th>
                <th>Class Room</th>
                <th>Assigned Subjects</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {examsList.length === 0 ? (
                <tr><td colSpan={4} className="empty-state">No exam registers created yet.</td></tr>
              ) : (
                examsList.map((ex) => (
                  <tr key={ex._id}>
                    <td><strong>{ex.examName}</strong></td>
                    <td>Class {ex.class}</td>
                    <td>{ex.subjects.map(s => `${s.name} (Max: ${s.totalMarks})`).join(', ')}</td>
                    <td style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                      <button className="action-btn secondary" onClick={() => onLoadExamDetails(ex._id)}>View Student Grades</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Grades detail card */}
        {selectedExam && (
          <div className="widget-card" style={{ marginTop: '24px', border: '1px solid #cbd5e1' }}>
            <div className="table-header-row" style={{ marginBottom: '16px' }}>
              <h4 className="widget-title" style={{ fontSize: '16px', color: '#1e3a8a' }}>
                Grades Sheet: {selectedExam.examName} (Class: {selectedExam.class})
              </h4>
              <button className="action-btn secondary" onClick={onCloseExamDetails}>Close Details</button>
            </div>
            <div className="responsive-table-container">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Admission ID</th>
                    <th>Student Name</th>
                    {selectedExam.subjects.map(sub => (
                      <th key={sub.name} style={{ textAlign: 'center' }}>{sub.name} (Max: {sub.totalMarks})</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr><td colSpan={2 + selectedExam.subjects.length} className="empty-state">No students found.</td></tr>
                  ) : (
                    students.map((student) => {
                      const smRecord = selectedExam.studentMarks.find(
                        sm => (typeof sm.student === 'string' ? sm.student : (sm.student as any)._id) === student.id
                      );
                      return (
                        <tr key={student.id}>
                          <td><strong>{student.admissionNo}</strong></td>
                          <td><span className="student-row-name">{student.name}</span></td>
                          {selectedExam.subjects.map(sub => {
                            const match = smRecord?.marks.find(m => m.subject === sub.name);
                            const obtained = match !== undefined ? match.obtainedMarks : 'N/A';
                            return (
                              <td key={sub.name} style={{ textAlign: 'center', fontWeight: 600 }}>
                                {obtained !== 'N/A' ? `${obtained} / ${sub.totalMarks}` : 'N/A'}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </>
    )}

    {/* ── Step: Create ─────────────────────────────────────────────────────────── */}
    {activeStep === 'create' && (
      <div className="form-panel" style={{ padding: 0, boxShadow: 'none', background: 'none' }}>
        <h3 className="widget-title" style={{ marginBottom: '20px' }}>Step 1: Define Exam &amp; Subjects</h3>

        <div className="form-group" style={{ maxWidth: '300px' }}>
          <label className="form-label">Exam Name</label>
          <input
            type="text"
            placeholder="e.g. Mid Term, End Term, Unit Test 1"
            className="form-input"
            required
            value={examName}
            onChange={(e) => onExamNameChange(e.target.value)}
          />
        </div>

        <div style={{ marginTop: '24px' }}>
          <h4 className="form-label" style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '12px' }}>Add Subjects &amp; Maximum Marks</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {examSubjects.map((subject, index) => (
              <div key={index} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <div className="form-group" style={{ flex: 2, margin: 0 }}>
                  <input
                    type="text"
                    placeholder="Subject Name (e.g. Math, Physics)"
                    className="form-input"
                    value={subject.name}
                    onChange={(e) => {
                      const list = [...examSubjects];
                      list[index] = { ...list[index], name: e.target.value };
                      onSubjectsChange(list);
                    }}
                  />
                </div>
                <div className="form-group" style={{ flex: 1, margin: 0 }}>
                  <input
                    type="number"
                    placeholder="Max Marks"
                    className="form-input"
                    value={subject.totalMarks || ''}
                    onChange={(e) => {
                      const list = [...examSubjects];
                      list[index] = { ...list[index], totalMarks: Number(e.target.value) };
                      onSubjectsChange(list);
                    }}
                  />
                </div>
                {examSubjects.length > 1 && (
                  <button type="button" className="action-btn secondary" style={{ padding: '10px', color: '#ef4444', borderColor: '#fca5a5' }}
                    onClick={() => onSubjectsChange(examSubjects.filter((_, i) => i !== index))}>
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <button type="button" className="action-btn secondary" style={{ marginTop: '12px', padding: '8px 12px' }}
            onClick={() => onSubjectsChange([...examSubjects, { name: '', totalMarks: 100 }])}>
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add Subject</span>
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          <button type="button" className="action-btn" onClick={() => {
            if (!examName) { showToast('Please enter the Exam Name.', 'error'); return; }
            if (examSubjects.some(s => !s.name || s.totalMarks <= 0)) { showToast('Please specify all subject names and valid total marks (> 0).', 'error'); return; }
            onStepChange('entry');
          }}>
            Proceed to Student Marks Entry
          </button>
          <button type="button" className="action-btn secondary" onClick={() => onStepChange('list')}>Cancel</button>
        </div>
      </div>
    )}

    {/* ── Step: Entry ──────────────────────────────────────────────────────────── */}
    {activeStep === 'entry' && (
      <form onSubmit={onSubmitMarks}>
        <div className="table-header-row" style={{ display: 'block', marginBottom: '16px' }}>
          <h3 className="widget-title">Step 2: Enter Student Marks - {examName}</h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748b' }}>
            Enter marks obtained by each student. Maximum limits: {examSubjects.map(s => `${s.name} (${s.totalMarks})`).join(', ')}.
          </p>
        </div>

        <div className="responsive-table-container">
          <table className="student-table">
            <thead>
              <tr>
                <th>Admission ID</th>
                <th>Student Name</th>
                <th>Class &amp; Section</th>
                {examSubjects.map(sub => (
                  <th key={sub.name} style={{ textAlign: 'center', minWidth: '120px' }}>{sub.name} (Max: {sub.totalMarks})</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan={3 + examSubjects.length} className="empty-state">No students found.</td></tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.admissionNo}</strong></td>
                    <td><span className="student-row-name">{student.name}</span></td>
                    <td>Class {student.class} - {student.section}</td>
                    {examSubjects.map((sub) => {
                      const val = (studentGrades[student.id] || {})[sub.name];
                      return (
                        <td key={sub.name} style={{ borderBottom: 'none' }}>
                          <input
                            type="number"
                            className="form-input"
                            style={{ maxWidth: '100px', margin: '0 auto', textAlign: 'center' }}
                            placeholder={`0 - ${sub.totalMarks}`}
                            required min={0} max={sub.totalMarks}
                            value={val !== undefined ? val : ''}
                            onChange={(e) => onStudentGradeChange(student.id, sub.name, e.target.value === '' ? '' : Number(e.target.value))}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          <button type="submit" className="action-btn">Submit Marks Sheet</button>
          <button type="button" className="action-btn secondary" onClick={() => onStepChange('create')}>Back to Step 1</button>
          <button type="button" className="action-btn secondary" onClick={() => { onStepChange('list'); onExamNameChange(''); onSubjectsChange([{ name: '', totalMarks: 100 }]); }}>Cancel</button>
        </div>
      </form>
    )}
  </section>
);

export default TeacherMarks;
