import React, { useState, useEffect } from 'react';
import './AdminPortal.css';
import { Search, Sun, Bell } from 'lucide-react';

import Toast from '../../shared/Toast/Toast';
import { AdminSidebar } from '../../shared/Sidebars/Sidebars';
import AdminDashboard from '../AdminDashboard/AdminDashboard';
import AdminTeachers from '../AdminTeachers/AdminTeachers';
import AdminStudents from '../AdminStudents/AdminStudents';
import AdminLeaves from '../AdminLeaves/AdminLeaves';
import AdminFeedbacks from '../AdminFeedbacks/AdminFeedbacks';
import AdminEvents from '../AdminEvents/AdminEvents';

import type {
  UserProfile,
  StudentData,
  TeacherData,
  EventData,
  LeaveData,
  FeedbackData,
  ToastState,
} from '../../../types';
import { API_BASE, mockLeaves, mockFeedbacks } from '../../../constants';

type AdminView = 'dashboard' | 'teachers' | 'students' | 'leaves' | 'feedbacks' | 'events';

interface AdminPortalProps {
  user: UserProfile;
  students: StudentData[];
  teachers: TeacherData[];
  events: EventData[];
  onLogout: () => void;
  onDataReload: () => void;
  onTeachersUpdate: (teachers: TeacherData[]) => void;
  onStudentsUpdate: (students: StudentData[]) => void;
  onEventsUpdate: (events: EventData[]) => void;
}

const AdminPortal: React.FC<AdminPortalProps> = ({
  user,
  students,
  teachers,
  events,
  onLogout,
  onDataReload,
  onTeachersUpdate,
  onStudentsUpdate,
  onEventsUpdate,
}) => {
  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  // ─── Leave State ────────────────────────────────────────────────────────────
  const [leavesList, setLeavesList] = useState<LeaveData[]>([]);
  const [activeLeaveChat, setActiveLeaveChat] = useState<LeaveData | null>(null);
  const [leaveChatText, setLeaveChatText] = useState('');

  // ─── Feedback State ─────────────────────────────────────────────────────────
  const [feedbacksList, setFeedbacksList] = useState<FeedbackData[]>([]);
  const [activeFeedbackChat, setActiveFeedbackChat] = useState<FeedbackData | null>(null);
  const [feedbackChatText, setFeedbackChatText] = useState('');

  // ─── Teacher Form ────────────────────────────────────────────────────────────
  const [newTeacher, setNewTeacher] = useState({ name: '', assignedClass: '' });

  // ─── Student Form ────────────────────────────────────────────────────────────
  const [newStudent, setNewStudent] = useState({
    admissionNo: '', firstName: '', lastName: '',
    class: '10', section: 'A',
    classTeacherId: teachers[0]?._id || '',
    feePaid: 0, feePending: 0, whatsappNo: '',
  });

  // ─── Event Form ──────────────────────────────────────────────────────────────
  const [newEvent, setNewEvent] = useState({ title: '', description: '', date: '', media: '' });
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState('');

  // ─── Toast helper ────────────────────────────────────────────────────────────
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 4000);
  };

  // ─── Computed values ─────────────────────────────────────────────────────────
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.admissionNo.toLowerCase().includes(q) ||
      s.class.includes(q) ||
      s.section.toLowerCase().includes(q) ||
      s.classTeacher.toLowerCase().includes(q)
    );
  });
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const paidFeesTotal = students.reduce((a, s) => a + s.feePaid, 0);
  const pendingFeesTotal = students.reduce((a, s) => a + s.feePending, 0);

  // ─── Load Leaves ─────────────────────────────────────────────────────────────
  const loadLeaves = async () => {
    try {
      const res = await fetch(`${API_BASE}/leaves`);
      const data = await res.json();
      if (data.success) setLeavesList(data.data);
    } catch {
      const sorted = [...mockLeaves].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setLeavesList(sorted);
    }
  };

  // ─── Load Feedbacks ──────────────────────────────────────────────────────────
  const loadFeedbacks = async () => {
    try {
      const res = await fetch(`${API_BASE}/feedbacks`);
      const data = await res.json();
      if (data.success) setFeedbacksList(data.data);
    } catch {
      const sorted = [...mockFeedbacks].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setFeedbacksList(sorted);
    }
  };

  useEffect(() => { loadLeaves(); loadFeedbacks(); }, [activeView]);

  // ─── Create Teacher ───────────────────────────────────────────────────────────
  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.name || !newTeacher.assignedClass) {
      showToast('Please fill out all teacher fields.', 'error'); return;
    }
    try {
      const res = await fetch(`${API_BASE}/teachers`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTeacher),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Teacher ${newTeacher.name} successfully registered.`);
        setNewTeacher({ name: '', assignedClass: '' });
        onDataReload();
      } else showToast(data.message || 'Error creating teacher.', 'error');
    } catch {
      const mock = { _id: Date.now().toString(), ...newTeacher };
      onTeachersUpdate([...teachers, mock]);
      showToast(`Mock: Teacher ${newTeacher.name} registered.`);
      setNewTeacher({ name: '', assignedClass: '' });
    }
  };

  // ─── Create Student ───────────────────────────────────────────────────────────
  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const { admissionNo, firstName, lastName, classTeacherId, whatsappNo } = newStudent;
    if (!admissionNo || !firstName || !lastName || !classTeacherId || !whatsappNo) {
      showToast('Please fill out all required student fields.', 'error'); return;
    }
    try {
      const res = await fetch(`${API_BASE}/students`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newStudent, feePaid: Number(newStudent.feePaid), feePending: Number(newStudent.feePending) }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`Student ${firstName} ${lastName} admitted successfully.`);
        setNewStudent({ admissionNo: '', firstName: '', lastName: '', class: '10', section: 'A', classTeacherId: teachers[0]?._id || '', feePaid: 0, feePending: 0, whatsappNo: '' });
        setActiveView('dashboard');
        onDataReload();
      } else showToast(data.message || 'Error admitting student.', 'error');
    } catch {
      const teacherName = teachers.find(t => t._id === newStudent.classTeacherId)?.name || 'N/A';
      const mock: StudentData = {
        id: Date.now().toString(), admissionNo, name: `${firstName} ${lastName}`,
        class: newStudent.class, section: newStudent.section, classTeacher: teacherName,
        feePaid: Number(newStudent.feePaid), feePending: Number(newStudent.feePending), whatsappNo,
      };
      onStudentsUpdate([...students, mock]);
      showToast(`Mock: Student ${firstName} ${lastName} admitted.`);
      setNewStudent({ admissionNo: '', firstName: '', lastName: '', class: '10', section: 'A', classTeacherId: teachers[0]?._id || '', feePaid: 0, feePending: 0, whatsappNo: '' });
      setActiveView('dashboard');
    }
  };

  // ─── Send Reminder ────────────────────────────────────────────────────────────
  const handleSendReminder = async (studentId: string) => {
    try {
      const res = await fetch(`${API_BASE}/dashboard/send-reminder`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId }),
      });
      const data = await res.json();
      showToast(data.success ? data.message : data.message, data.success ? 'success' : 'error');
    } catch {
      const s = students.find(s => s.id === studentId);
      if (s) showToast(`Mock WhatsApp Reminder sent to ${s.name} for ₹${s.feePending}`);
    }
  };

  // ─── Leave Actions ────────────────────────────────────────────────────────────
  const handleLeaveAction = async (leaveId: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`${API_BASE}/leaves/${leaveId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) { showToast(`Leave application successfully ${status}.`); loadLeaves(); }
    } catch {
      const idx = mockLeaves.findIndex(l => l._id === leaveId);
      if (idx !== -1) { mockLeaves[idx].status = status; showToast(`Mock: Leave set to ${status}.`); loadLeaves(); }
    }
  };

  const sendLeaveChatMessage = async (leaveId: string) => {
    if (!leaveChatText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/leaves/${leaveId}/message`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'admin', senderName: user.name, text: leaveChatText.trim() }),
      });
      const data = await res.json();
      if (data.success) { setLeaveChatText(''); setActiveLeaveChat(data.data); loadLeaves(); }
    } catch {
      const idx = mockLeaves.findIndex(l => l._id === leaveId);
      if (idx !== -1) {
        const msg = { sender: 'admin' as const, senderName: user.name, text: leaveChatText.trim(), createdAt: new Date().toISOString() };
        if (!mockLeaves[idx].messages) mockLeaves[idx].messages = [];
        mockLeaves[idx].messages!.push(msg);
        setLeaveChatText('');
        setActiveLeaveChat({ ...mockLeaves[idx] });
        loadLeaves();
      }
    }
  };

  // ─── Feedback Actions ─────────────────────────────────────────────────────────
  const sendFeedbackChatMessage = async (feedbackId: string) => {
    if (!feedbackChatText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/feedbacks/${feedbackId}/reply`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'admin', text: feedbackChatText.trim() }),
      });
      const data = await res.json();
      if (data.success) { setFeedbackChatText(''); setActiveFeedbackChat(data.data); loadFeedbacks(); }
    } catch {
      const idx = mockFeedbacks.findIndex(f => f._id === feedbackId);
      if (idx !== -1) {
        const msg = { sender: 'admin' as const, text: feedbackChatText.trim(), createdAt: new Date().toISOString() };
        mockFeedbacks[idx].messages.push(msg);
        setFeedbackChatText('');
        setActiveFeedbackChat({ ...mockFeedbacks[idx] });
        loadFeedbacks();
      }
    }
  };

  // ─── Event Actions ────────────────────────────────────────────────────────────
  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingMedia(true);
    try {
      const res = await fetch(`${API_BASE}/events/media/upload`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name }),
      });
      const data = await res.json();
      if (data.success) { setUploadedUrl(data.url); setNewEvent(prev => ({ ...prev, media: data.url })); showToast('Image successfully uploaded.'); }
    } catch {
      const mockUrl = 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45';
      setUploadedUrl(mockUrl);
      setNewEvent(prev => ({ ...prev, media: mockUrl }));
      showToast('Mock: Media upload successful.');
    } finally { setUploadingMedia(false); }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title || !newEvent.date) { showToast('Title and date are required.', 'error'); return; }
    try {
      const res = await fetch(`${API_BASE}/events`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newEvent, media: newEvent.media ? [newEvent.media] : [] }),
      });
      const data = await res.json();
      if (data.success) { showToast('Event successfully posted.'); setNewEvent({ title: '', description: '', date: '', media: '' }); setUploadedUrl(''); onDataReload(); }
    } catch {
      const mock: EventData = { _id: Date.now().toString(), title: newEvent.title, description: newEvent.description, date: new Date(newEvent.date).toISOString(), media: newEvent.media ? [newEvent.media] : [] };
      onEventsUpdate([...events, mock]);
      showToast(`Mock: Event "${newEvent.title}" posted.`);
      setNewEvent({ title: '', description: '', date: '', media: '' });
      setUploadedUrl('');
    }
  };

  // ─── Navigate helpers ─────────────────────────────────────────────────────────
  const handleNavigate = (view: string) => {
    setActiveView(view as AdminView);
    setSearchQuery('');
  };

  const handleViewTeacherStudents = (teacherName: string) => {
    setSearchQuery(teacherName);
    setActiveView('dashboard');
    showToast(`Filter Student list by Teacher: ${teacherName}`);
  };

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <div className="dashboard-container">
      <Toast toast={toast} />

      <AdminSidebar activeView={activeView} onNavigate={handleNavigate} onLogout={onLogout} />

      <main className="main-layout">
        {/* Top Header */}
        <header className="top-header">
          <div className="search-bar-container">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search students, classes, sections..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="header-right">
            <div className="header-actions">
              <button className="action-icon-btn" onClick={() => showToast('Toggle Dark Theme (Mockup)')}><Sun className="w-5 h-5" /></button>
              <button className="action-icon-btn" onClick={() => showToast('Notice: Standard Schedule active')}><Bell className="w-5 h-5" /></button>
            </div>
            <div className="user-profile">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb" alt="Admin Profile" className="user-avatar" />
              <div className="user-info">
                <span className="user-name">Linda Adore</span>
                <span className="user-role">Principal Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="content-area">
          <div className="dashboard-main-view">
            {activeView === 'dashboard' && (
              <AdminDashboard
                totalStudents={totalStudents}
                totalTeachers={totalTeachers}
                paidFeesTotal={paidFeesTotal}
                pendingFeesTotal={pendingFeesTotal}
                filteredStudents={filteredStudents}
                onAdmitStudent={() => setActiveView('students')}
                onSendReminder={handleSendReminder}
              />
            )}

            {activeView === 'teachers' && (
              <AdminTeachers
                teachers={teachers}
                newTeacher={newTeacher}
                onNewTeacherChange={(field, val) => setNewTeacher(prev => ({ ...prev, [field]: val }))}
                onCreateTeacher={handleCreateTeacher}
                onViewStudents={handleViewTeacherStudents}
              />
            )}

            {activeView === 'students' && (
              <AdminStudents
                teachers={teachers}
                newStudent={newStudent}
                onNewStudentChange={(fields) => setNewStudent(prev => ({ ...prev, ...fields }))}
                onCreateStudent={handleCreateStudent}
                onCancel={() => setActiveView('dashboard')}
              />
            )}

            {activeView === 'leaves' && (
              <AdminLeaves
                leavesList={leavesList}
                activeLeaveChat={activeLeaveChat}
                leaveChatText={leaveChatText}
                onLeaveAction={handleLeaveAction}
                onOpenChat={(leave) => { setActiveLeaveChat(leave); setLeaveChatText(''); }}
                onCloseChat={() => setActiveLeaveChat(null)}
                onChatTextChange={setLeaveChatText}
                onSendChatMessage={sendLeaveChatMessage}
              />
            )}

            {activeView === 'feedbacks' && (
              <AdminFeedbacks
                feedbacksList={feedbacksList}
                activeFeedbackChat={activeFeedbackChat}
                feedbackChatText={feedbackChatText}
                onOpenChat={(f) => { setActiveFeedbackChat(f); setFeedbackChatText(''); }}
                onCloseChat={() => setActiveFeedbackChat(null)}
                onChatTextChange={setFeedbackChatText}
                onSendChatMessage={sendFeedbackChatMessage}
              />
            )}

            {activeView === 'events' && (
              <AdminEvents
                events={events}
                newEvent={newEvent}
                uploadingMedia={uploadingMedia}
                uploadedUrl={uploadedUrl}
                onNewEventChange={(fields) => setNewEvent(prev => ({ ...prev, ...fields }))}
                onCreateEvent={handleCreateEvent}
                onMediaUpload={handleMediaUpload}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminPortal;
