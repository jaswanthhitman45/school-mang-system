import React, { useState, useEffect } from 'react';
import './TeacherPortal.css';
import { Search } from 'lucide-react';

import Toast from '../../shared/Toast/Toast';
import { TeacherSidebar } from '../../shared/Sidebars/Sidebars';
import TeacherStudents from '../TeacherStudents/TeacherStudents';
import TeacherAttendance from '../TeacherAttendance/TeacherAttendance';
import TeacherMarks from '../TeacherMarks/TeacherMarks';
import TeacherLeaves from '../TeacherLeaves/TeacherLeaves';
import TeacherNotices from '../TeacherNotices/TeacherNotices';

import type {
  UserProfile,
  StudentData,
  EventData,
  LeaveData,
  ExamData,
  ExamSubject,
  ToastState,
} from '../../../types';
import { API_BASE, mockAttendance, mockExams, mockLeaves } from '../../../constants';

type TeacherView = 'students' | 'attendance' | 'marks' | 'leaves' | 'notices';

interface TeacherPortalProps {
  user: UserProfile;
  students: StudentData[];
  events: EventData[];
  onLogout: () => void;
}

const TeacherPortal: React.FC<TeacherPortalProps> = ({ user, students, events, onLogout }) => {
  const [activeView, setActiveView] = useState<TeacherView>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  // ─── Class Selection & Fetching ─────────────────────────────────────────────
  const assignedClasses = user.assignedClass
    ? user.assignedClass.split(',').map((c) => c.trim()).filter(Boolean)
    : [];
  const [selectedClass, setSelectedClass] = useState<string>(assignedClasses[0] || '');
  const [myStudents, setMyStudents] = useState<StudentData[]>([]);

  const loadClassStudents = async (classSec: string) => {
    if (!classSec) return;
    const parts = classSec.split('-');
    const clsVal = parts[0];
    const secVal = parts[1] || '';
    try {
      const res = await fetch(`${API_BASE}/dashboard/students?class=${clsVal}&section=${secVal}`);
      const data = await res.json();
      if (data.success) {
        setMyStudents(data.data);
      }
    } catch {
      const filtered = students.filter(
        (s) => s.class === clsVal && s.section.toLowerCase() === secVal.toLowerCase()
      );
      setMyStudents(filtered);
    }
  };

  useEffect(() => {
    loadClassStudents(selectedClass);
  }, [selectedClass, students]);

  const filteredTeacherStudents = myStudents.filter((s) => {
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.admissionNo.toLowerCase().includes(q) || s.class.includes(q) || s.section.toLowerCase().includes(q);
  });

  // ─── Attendance State ────────────────────────────────────────────────────────
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, 'present' | 'absent'>>({});
  const [attendanceStats, setAttendanceStats] = useState<Record<string, number>>({});
  const [showAbsentAlertConfirm, setShowAbsentAlertConfirm] = useState(false);

  // ─── Marks State ─────────────────────────────────────────────────────────────
  const [examsList, setExamsList] = useState<ExamData[]>([]);
  const [selectedExam, setSelectedExam] = useState<ExamData | null>(null);
  const [activeMarksStep, setActiveMarksStep] = useState<'list' | 'create' | 'entry'>('list');
  const [examName, setExamName] = useState('');
  const [examSubjects, setExamSubjects] = useState<ExamSubject[]>([{ name: '', totalMarks: 100 }]);
  const [studentGrades, setStudentGrades] = useState<Record<string, Record<string, number | ''>>>({});

  // ─── Leave State ─────────────────────────────────────────────────────────────
  const [leavesList, setLeavesList] = useState<LeaveData[]>([]);
  const [newLeaveDesc, setNewLeaveDesc] = useState('');
  const [activeLeaveChat, setActiveLeaveChat] = useState<LeaveData | null>(null);
  const [leaveChatText, setLeaveChatText] = useState('');

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  // ─── Load Attendance Stats ────────────────────────────────────────────────────
  const loadAttendanceStats = async () => {
    if (!user.teacherId) return;
    try {
      const res = await fetch(`${API_BASE}/attendance/student-stats?teacherId=${user.teacherId}`);
      const data = await res.json();
      if (data.success) setAttendanceStats(data.stats);
    } catch {
      const stats: Record<string, number> = {};
      myStudents.forEach((s) => { stats[s.id] = 100; });
      setAttendanceStats(stats);
    }
  };

  // ─── Load Attendance History ──────────────────────────────────────────────────
  const loadAttendanceHistory = async () => {
    if (!user.teacherId) return;
    try {
      const res = await fetch(`${API_BASE}/attendance/history?teacherId=${user.teacherId}&date=${attendanceDate}`);
      const data = await res.json();
      if (data.success && data.data) {
        const map: Record<string, 'present' | 'absent'> = {};
        data.data.records.forEach((r: any) => { map[r.studentId] = r.status; });
        setAttendanceMap(map);
      } else {
        const map: Record<string, 'present' | 'absent'> = {};
        myStudents.forEach((s) => { map[s.id] = 'present'; });
        setAttendanceMap(map);
      }
    } catch {
      const record = mockAttendance.find((a) => a.date === attendanceDate && a.classTeacher === user.teacherId);
      const map: Record<string, 'present' | 'absent'> = {};
      if (record) {
        record.records.forEach((r) => { map[r.student] = r.status; });
      } else {
        myStudents.forEach((s) => { map[s.id] = 'present'; });
      }
      setAttendanceMap(map);
    }
  };

  useEffect(() => { loadAttendanceStats(); }, [user, myStudents]);
  useEffect(() => { loadAttendanceHistory(); }, [user, attendanceDate, myStudents]);

  // ─── Load Exams ──────────────────────────────────────────────────────────────
  const loadExamsHistory = async () => {
    if (!user.teacherId) return;
    try {
      const res = await fetch(`${API_BASE}/marks/history?teacherId=${user.teacherId}`);
      const data = await res.json();
      if (data.success) setExamsList(data.data);
    } catch {
      setExamsList(mockExams.filter((e) => e.classTeacher === user.teacherId));
    }
  };

  const loadExamDetails = async (examId: string) => {
    try {
      const res = await fetch(`${API_BASE}/marks/details/${examId}`);
      const data = await res.json();
      if (data.success) setSelectedExam(data.data);
    } catch {
      setSelectedExam(mockExams.find((e) => e._id === examId) || null);
    }
  };

  useEffect(() => { loadExamsHistory(); }, [user]);

  // ─── Submit Marks ─────────────────────────────────────────────────────────────
  const handleMarksSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.teacherId) return;
    if (!examName || examSubjects.some((s) => !s.name || s.totalMarks <= 0)) {
      showToast('Please fill out the Exam Name and all subject names/total marks.', 'error'); return;
    }

    const subjects = examSubjects.map((s) => ({ name: s.name.trim(), totalMarks: Number(s.totalMarks) }));
    const studentMarksPayload = myStudents.map((student) => {
      const grades = studentGrades[student.id] || {};
      return { studentId: student.id, marks: subjects.map((sub) => ({ subject: sub.name, obtainedMarks: grades[sub.name] !== undefined ? Number(grades[sub.name]) : 0 })) };
    });

    for (const sm of studentMarksPayload) {
      for (const m of sm.marks) {
        const total = subjects.find((sub) => sub.name === m.subject)?.totalMarks || 100;
        if (m.obtainedMarks < 0 || m.obtainedMarks > total) {
          const sName = students.find((s) => s.id === sm.studentId)?.name || 'Student';
          showToast(`Error: ${sName}'s marks in ${m.subject} (${m.obtainedMarks}) must be between 0 and ${total}.`, 'error');
          return;
        }
      }
    }

    try {
      const res = await fetch(`${API_BASE}/marks`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examName, classTeacherId: user.teacherId, class: user.assignedClass || 'N/A', subjects, studentMarks: studentMarksPayload }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Exam marks sheet submitted successfully.');
        setExamName(''); setExamSubjects([{ name: '', totalMarks: 100 }]); setStudentGrades({});
        setActiveMarksStep('list'); loadExamsHistory();
      }
    } catch {
      const formattedStudentMarks = studentMarksPayload.map((sm) => ({ student: sm.studentId, marks: sm.marks }));
      const idx = mockExams.findIndex((ex) => ex.examName.toLowerCase() === examName.toLowerCase() && ex.classTeacher === user.teacherId);
      if (idx !== -1) { mockExams[idx].subjects = subjects; mockExams[idx].studentMarks = formattedStudentMarks as any; }
      else { mockExams.push({ _id: 'mock-ex' + (mockExams.length + 1), examName, classTeacher: user.teacherId!, class: user.assignedClass || '10-A', subjects, studentMarks: formattedStudentMarks as any }); }
      showToast('Mock: Exam marks sheet saved successfully.');
      setExamName(''); setExamSubjects([{ name: '', totalMarks: 100 }]); setStudentGrades({});
      setActiveMarksStep('list'); loadExamsHistory();
    }
  };

  // ─── Load Leaves ─────────────────────────────────────────────────────────────
  const loadLeaves = async () => {
    if (!user.teacherId) return;
    try {
      const res = await fetch(`${API_BASE}/leaves/teacher/${user.teacherId}`);
      const data = await res.json();
      if (data.success) setLeavesList(data.data);
    } catch {
      const sorted = mockLeaves.filter((l) => l.teacher === user.teacherId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setLeavesList(sorted);
    }
  };

  useEffect(() => { loadLeaves(); }, [user, activeView]);

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.teacherId || !newLeaveDesc.trim()) { showToast('Please enter a description for your leave.', 'error'); return; }
    try {
      const res = await fetch(`${API_BASE}/leaves`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId: user.teacherId, teacherName: user.name, description: newLeaveDesc.trim() }),
      });
      const data = await res.json();
      if (data.success) { showToast('Leave application submitted successfully.'); setNewLeaveDesc(''); loadLeaves(); }
    } catch {
      mockLeaves.push({ _id: 'mock-l' + (mockLeaves.length + 1), teacher: user.teacherId!, teacherName: user.name, description: newLeaveDesc.trim(), status: 'pending', createdAt: new Date().toISOString(), messages: [] });
      showToast('Mock: Leave application submitted.'); setNewLeaveDesc(''); loadLeaves();
    }
  };

  const sendLeaveChatMessage = async (leaveId: string) => {
    if (!leaveChatText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/leaves/${leaveId}/message`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'teacher', senderName: user.name, text: leaveChatText.trim() }),
      });
      const data = await res.json();
      if (data.success) { setLeaveChatText(''); setActiveLeaveChat(data.data); loadLeaves(); }
    } catch {
      const idx = mockLeaves.findIndex((l) => l._id === leaveId);
      if (idx !== -1) {
        const msg = { sender: 'teacher' as const, senderName: user.name, text: leaveChatText.trim(), createdAt: new Date().toISOString() };
        if (!mockLeaves[idx].messages) mockLeaves[idx].messages = [];
        mockLeaves[idx].messages!.push(msg);
        setLeaveChatText('');
        setActiveLeaveChat({ ...mockLeaves[idx] });
        loadLeaves();
      }
    }
  };

  // ─── Attendance submission ────────────────────────────────────────────────────
  const handleAttendanceSubmit = (e: React.FormEvent) => { e.preventDefault(); setShowAbsentAlertConfirm(true); };

  const confirmAttendanceSubmit = async (sendAlerts: boolean) => {
    setShowAbsentAlertConfirm(false);
    if (!user.teacherId) return;
    const records = Object.keys(attendanceMap).map((sId) => ({ studentId: sId, status: attendanceMap[sId] }));
    try {
      const res = await fetch(`${API_BASE}/attendance`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: attendanceDate, classTeacherId: user.teacherId, class: selectedClass || 'N/A', records, sendAlerts }),
      });
      const data = await res.json();
      if (data.success) showToast('Attendance register successfully submitted.');
    } catch {
      showToast('Mock: Attendance register successfully saved.');
    }
    if (sendAlerts) {
      const absentees = Object.keys(attendanceMap).filter((sId) => attendanceMap[sId] === 'absent');
      if (absentees.length > 0) showToast(`Sent parent alerts for ${absentees.length} absent students (Simulated).`);
      else showToast('No absent students today. No alert logs triggered.');
    }
    loadAttendanceStats(); loadAttendanceHistory();
  };

  // ─── Navigate ────────────────────────────────────────────────────────────────
  const handleNavigate = (view: string) => {
    if (view === 'marks') { setActiveMarksStep('list'); setSelectedExam(null); }
    setActiveView(view as TeacherView);
  };

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-container">
      <Toast toast={toast} />

      <TeacherSidebar activeView={activeView} onNavigate={handleNavigate} onLogout={onLogout} />

      <main className="main-layout">
        <header className="top-header">
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flex: 1 }}>
            <div className="search-bar-container" style={{ flex: '0 1 350px' }}>
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search my class roster..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {assignedClasses.length > 0 && (
              <div className="class-select-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#475569' }}>Class Room:</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '9999px',
                    border: '1px solid #cbd5e1',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#1e293b',
                    backgroundColor: '#ffffff',
                    cursor: 'pointer',
                    outline: 'none',
                    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
                  }}
                >
                  {assignedClasses.map((cls) => (
                    <option key={cls} value={cls}>{cls}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="header-right">
            <div className="user-profile">
              <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2" alt="Teacher avatar" className="user-avatar" />
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">Class Teacher (Room: {selectedClass || 'N/A'})</span>
              </div>
            </div>
          </div>
        </header>

        <div className="content-area">
          <div className="dashboard-main-view">
            {/* Teacher KPIs */}
            <section className="kpi-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="kpi-card purple">
                <span className="kpi-value">{selectedClass || 'N/A'}</span>
                <span className="kpi-label">Assigned Room / Class</span>
              </div>
              <div className="kpi-card yellow">
                <span className="kpi-value">{myStudents.length}</span>
                <span className="kpi-label">Assigned Students</span>
              </div>
            </section>

            {activeView === 'students' && (
              <TeacherStudents students={filteredTeacherStudents} attendanceStats={attendanceStats} />
            )}

            {activeView === 'attendance' && (
              <TeacherAttendance
                students={filteredTeacherStudents}
                attendanceDate={attendanceDate}
                attendanceMap={attendanceMap}
                showAbsentAlertConfirm={showAbsentAlertConfirm}
                onDateChange={setAttendanceDate}
                onToggleAttendance={(id, status) => setAttendanceMap((prev) => ({ ...prev, [id]: status }))}
                onSubmitAttendance={handleAttendanceSubmit}
                onConfirmAttendance={confirmAttendanceSubmit}
                onCancelConfirm={() => setShowAbsentAlertConfirm(false)}
              />
            )}

            {activeView === 'marks' && (
              <TeacherMarks
                teacherName={user.name}
                students={myStudents}
                examsList={examsList}
                selectedExam={selectedExam}
                activeStep={activeMarksStep}
                examName={examName}
                examSubjects={examSubjects}
                studentGrades={studentGrades}
                onStepChange={setActiveMarksStep}
                onExamNameChange={setExamName}
                onSubjectsChange={setExamSubjects}
                onStudentGradeChange={(studentId, subject, value) =>
                  setStudentGrades((prev) => ({ ...prev, [studentId]: { ...(prev[studentId] || {}), [subject]: value } }))
                }
                onLoadExamDetails={loadExamDetails}
                onCloseExamDetails={() => setSelectedExam(null)}
                onSubmitMarks={handleMarksSubmit}
                showToast={showToast}
              />
            )}

            {activeView === 'leaves' && (
              <TeacherLeaves
                leavesList={leavesList}
                newLeaveDesc={newLeaveDesc}
                activeLeaveChat={activeLeaveChat}
                leaveChatText={leaveChatText}
                onDescChange={setNewLeaveDesc}
                onSubmitLeave={handleLeaveSubmit}
                onOpenChat={(leave) => setActiveLeaveChat(leave)}
                onCloseChat={() => setActiveLeaveChat(null)}
                onChatTextChange={setLeaveChatText}
                onSendChatMessage={sendLeaveChatMessage}
              />
            )}

            {activeView === 'notices' && <TeacherNotices events={events} />}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TeacherPortal;
