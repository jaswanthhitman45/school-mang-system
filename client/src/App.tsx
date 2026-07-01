/**
 * App.tsx — Thin root orchestrator
 *
 * Responsibilities:
 *  1. Owns shared data that all portals need: students, teachers, events
 *  2. Owns user authentication state
 *  3. Routes to the correct portal based on the logged-in user role
 *
 * All business logic, state, and UI live inside the role-specific portals:
 *  - LoginPage     → role selection + credential input
 *  - AdminPortal   → full admin dashboard (components/admin/*)
 *  - TeacherPortal → teacher dashboard   (components/teacher/*)
 */

import { useState, useEffect } from 'react';

import LoginPage from './components/shared/LoginPage/LoginPage';
import AdminPortal from './components/admin/AdminPortal/AdminPortal';
import TeacherPortal from './components/teacher/TeacherPortal/TeacherPortal';
import ParentPortal from './components/parent/ParentPortal/ParentPortal';

import type { UserProfile, StudentData, TeacherData, EventData, ToastState } from './types';
import { API_BASE } from './constants';

export default function App() {
  // ─── Auth ────────────────────────────────────────────────────────────────────
  const [user, setUser] = useState<UserProfile | null>(null);

  // ─── Shared Data ─────────────────────────────────────────────────────────────
  const [students, setStudents] = useState<StudentData[]>([]);
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [events, setEvents] = useState<EventData[]>([]);
  const [loading, setLoading] = useState(true);

  // ─── Login toast (only needed on login screen) ────────────────────────────────
  const [loginToast, setLoginToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  const showLoginToast = (message: string, type: 'success' | 'error' = 'success') => {
    setLoginToast({ show: true, message, type });
    setTimeout(() => setLoginToast({ show: false, message: '', type: 'success' }), 4000);
  };

  // ─── Load shared data from the API ───────────────────────────────────────────
  const loadData = async () => {
    setLoading(true);
    try {
      const [resStudents, resTeachers, resEvents] = await Promise.all([
        fetch(`${API_BASE}/dashboard/students`),
        fetch(`${API_BASE}/teachers`),
        fetch(`${API_BASE}/events`),
      ]);
      const [jsStudents, jsTeachers, jsEvents] = await Promise.all([
        resStudents.json(),
        resTeachers.json(),
        resEvents.json(),
      ]);

      if (jsStudents.success) setStudents(jsStudents.data);
      if (jsTeachers.success) setTeachers(jsTeachers.data);
      if (jsEvents.success) setEvents(jsEvents.data);
    } catch {
      // ── Offline mock fallback ─────────────────────────────────────────────────
      const fallbackTeachers: TeacherData[] = [
        { _id: 'mock-t1', name: 'Alice Smith', assignedClass: '10-A' },
        { _id: 'mock-t2', name: 'Bob Jones', assignedClass: '10-B' },
        { _id: 'mock-t3', name: 'Carol White', assignedClass: '9-A' },
      ];
      const fallbackStudents: StudentData[] = [
        { id: 'mock-s1', admissionNo: 'ADM-001', name: 'John Doe', class: '10', section: 'A', classTeacher: 'Alice Smith', feePaid: 15000, feePending: 5000, whatsappNo: '+919876543210' },
        { id: 'mock-s2', admissionNo: 'ADM-002', name: 'Jane Doe', class: '10', section: 'A', classTeacher: 'Alice Smith', feePaid: 20000, feePending: 0, whatsappNo: '+919876543211' },
        { id: 'mock-s3', admissionNo: 'ADM-003', name: 'Jack Sparrow', class: '10', section: 'B', classTeacher: 'Bob Jones', feePaid: 10000, feePending: 10000, whatsappNo: '+919876543212' },
        { id: 'mock-s4', admissionNo: 'ADM-004', name: 'Jill Hill', class: '9', section: 'A', classTeacher: 'Carol White', feePaid: 12000, feePending: 8000, whatsappNo: '+919876543213' },
      ];
      const fallbackEvents: EventData[] = [
        { _id: 'mock-e1', title: 'Annual Sports Meet', description: 'Inter-house competitions', date: '2026-11-15T00:00:00.000Z', media: ['https://images.unsplash.com/photo-1502086223501-7ea6ecd79368'] },
      ];

      setTeachers(fallbackTeachers);
      setStudents(fallbackStudents);
      setEvents(fallbackEvents);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  // ─── Auth handlers ────────────────────────────────────────────────────────────
  const handleLogin = (profile: UserProfile) => setUser(profile);
  const handleLogout = () => setUser(null);

  // ─── Loading screen ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '16px' }}>
        <div style={{ width: '48px', height: '48px', border: '4px solid #e2e8f0', borderTop: '4px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <span style={{ color: '#64748b', fontSize: '14px', fontWeight: 500 }}>Loading SchoolHub...</span>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ─── Route to Login ───────────────────────────────────────────────────────────
  if (!user) {
    return (
      <LoginPage
        teachers={teachers}
        students={students}
        toast={loginToast}
        onLogin={handleLogin}
        onShowToast={showLoginToast}
      />
    );
  }

  // ─── Route to Admin Portal ────────────────────────────────────────────────────
  if (user.role === 'admin') {
    return (
      <AdminPortal
        user={user}
        students={students}
        teachers={teachers}
        events={events}
        onLogout={handleLogout}
        onDataReload={loadData}
        onTeachersUpdate={setTeachers}
        onStudentsUpdate={setStudents}
        onEventsUpdate={setEvents}
      />
    );
  }

  // ─── Route to Teacher Portal ──────────────────────────────────────────────────
  if (user.role === 'teacher') {
    return (
      <TeacherPortal
        user={user}
        students={students}
        events={events}
        onLogout={handleLogout}
      />
    );
  }

  // ─── Route to Parent Portal ──────────────────────────────────────────────────
  if (user.role === 'parent') {
    return (
      <ParentPortal
        user={user}
        students={students}
        events={events}
        onLogout={handleLogout}
      />
    );
  }

  // ─── Fallback ─────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: '12px' }}>
      <h2 style={{ color: '#1e293b' }}>Unknown role</h2>
      <button className="action-btn" onClick={handleLogout}>Return to Login</button>
    </div>
  );
}
