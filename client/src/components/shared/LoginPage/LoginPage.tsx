import React, { useState } from 'react';
import './LoginPage.css';
import { GraduationCap, Lock } from 'lucide-react';
import { AlertCircle } from 'lucide-react';
import type { UserProfile, StudentData, TeacherData, ToastState } from '../../../types';
import { API_BASE } from '../../../constants';

type LoginRole = 'admin' | 'teacher' | 'parent' | null;

interface LoginPageProps {
  teachers: TeacherData[];
  students: StudentData[];
  toast: ToastState;
  onLogin: (user: UserProfile) => void;
  onShowToast: (message: string, type?: 'success' | 'error') => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ teachers, students, toast, onLogin, onShowToast }) => {
  const [loginRole, setLoginRole] = useState<LoginRole>(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      onShowToast('Please fill out all credentials.', 'error'); return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (data.success) {
        if (data.user.role !== loginRole) {
          onShowToast(`This account is not registered as a ${loginRole}.`, 'error'); return;
        }
        onLogin(data.user);
        onShowToast(`Welcome back, ${data.user.name}!`);
        setLoginUsername(''); setLoginPassword(''); setLoginRole(null);
      } else {
        onShowToast(data.message || 'Invalid credentials.', 'error');
      }
    } catch {
      // ── Local offline fallback ──────────────────────────────────────────────
      if (loginRole === 'admin') {
        if (loginUsername === 'admin1' && loginPassword === '123') {
          onLogin({ role: 'admin', name: 'Linda Adore' });
          onShowToast('Logged in as Admin (Local Fallback).');
          setLoginUsername(''); setLoginPassword(''); setLoginRole(null);
        } else {
          onShowToast('Invalid admin credentials.', 'error');
        }
      } else if (loginRole === 'teacher') {
        if (loginPassword === '123') {
          const teacher = teachers.find((t) => t.name.toLowerCase() === loginUsername.toLowerCase());
          if (teacher) {
            onLogin({ role: 'teacher', teacherId: teacher._id, name: teacher.name, assignedClass: teacher.assignedClass });
            onShowToast(`Logged in as Teacher ${teacher.name} (Local Fallback).`);
            setLoginUsername(''); setLoginPassword(''); setLoginRole(null);
          } else {
            onShowToast('Teacher profile not found. Try: Alice Smith / Bob Jones', 'error');
          }
        } else {
          onShowToast('Invalid teacher credentials. Default password: 123', 'error');
        }
      } else if (loginRole === 'parent') {
        if (loginPassword === '123') {
          const student = students.find(
            (s) => s.admissionNo.toLowerCase() === loginUsername.trim().toLowerCase()
          );
          if (student) {
            onLogin({
              role: 'parent',
              name: `Parent of ${student.name}`,
              studentId: student.id,
              studentName: student.name,
              admissionNo: student.admissionNo,
            });
            onShowToast(`Welcome! Logged in as parent of ${student.name}.`);
            setLoginUsername(''); setLoginPassword(''); setLoginRole(null);
          } else {
            onShowToast(`Student with admission no. "${loginUsername}" not found. Try: ADM-001`, 'error');
          }
        } else {
          onShowToast('Invalid credentials. Default password: 123', 'error');
        }
      }
    }
  };

  return (
    <div className="login-page-container">
      {toast.show && (
        <div className="toast-notification">
          <AlertCircle className="w-5 h-5 text-red-400" />
          <span>{toast.message}</span>
        </div>
      )}

      <div className="login-card">
        <div className="login-logo">
          <GraduationCap className="login-logo-icon" />
          <h1 className="login-title">SchoolHub</h1>
        </div>

        <div className="login-divider"></div>

        {loginRole === null ? (
          <>
            <div className="login-welcome-banner">
              <span className="login-welcome-en">Welcome to SchoolHub E-Governance</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
              <button className="login-iit-btn" onClick={() => { setLoginRole('admin'); setLoginUsername(''); setLoginPassword(''); }}>
                <span className="login-iit-btn-en">Admin Login</span>
              </button>
              <button className="login-iit-btn" onClick={() => { setLoginRole('teacher'); setLoginUsername(''); setLoginPassword(''); }}>
                <span className="login-iit-btn-en">Teacher Login</span>
              </button>
              <button className="login-iit-btn" onClick={() => { setLoginRole('parent'); setLoginUsername(''); setLoginPassword(''); }}>
                <span className="login-iit-btn-en">Parent Login</span>
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
            <div className="login-welcome-banner">
              <span className="login-welcome-en" style={{ fontWeight: 700 }}>
                {loginRole === 'admin' ? 'Admin Portal Authentication' : loginRole === 'teacher' ? 'Teacher Portal Authentication' : 'Parent Portal Authentication'}
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">
                {loginRole === 'admin' ? 'Admin Username' : loginRole === 'teacher' ? 'Teacher Name' : 'Student Admission No.'}
              </label>
              <input
                type="text"
                placeholder={loginRole === 'admin' ? 'e.g. admin1' : loginRole === 'teacher' ? 'e.g. Alice Smith' : 'e.g. ADM-001'}
                className="form-input"
                required
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="form-input"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '4px' }}>
              <button type="submit" className="action-btn" style={{ flex: 1, justifyContent: 'center', padding: '10px' }}>
                <Lock className="w-4 h-4 mr-2" />
                <span>Log In</span>
              </button>
              <button type="button" className="action-btn secondary" style={{ justifyContent: 'center', padding: '10px' }} onClick={() => setLoginRole(null)}>
                <span>Back</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
