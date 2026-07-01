import React, { useState, useEffect } from 'react';
import { Search, Sun, Bell } from 'lucide-react';
import './ParentPortal.css';
import type {
  UserProfile,
  StudentData,
  EventData,
  FeedbackData,
  StudentExamResult,
  ToastState,
} from '../../../types';
import { API_BASE, mockFeedbacks, mockExams } from '../../../constants';
import Toast from '../../shared/Toast/Toast';
import { ParentSidebar } from '../../shared/Sidebars/Sidebars';

import ParentProfile from '../ParentProfile/ParentProfile';
import ParentResults from '../ParentResults/ParentResults';
import ParentFeedback from '../ParentFeedback/ParentFeedback';

type ParentView = 'profile' | 'results' | 'feedback';

interface ParentPortalProps {
  user: UserProfile;
  students: StudentData[];
  events: EventData[];
  onLogout: () => void;
}

const ParentPortal: React.FC<ParentPortalProps> = ({ user, students, events, onLogout }) => {
  const [activeView, setActiveView] = useState<ParentView>('profile');
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });
  const [examResults, setExamResults] = useState<StudentExamResult[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackData[]>([]);

  const ward = students.find(
    (s) => s.admissionNo === user.admissionNo || s.id === user.studentId
  );

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3500);
  };

  const loadResults = async () => {
    if (!ward) return;
    try {
      const res = await fetch(`${API_BASE}/marks/student/${ward.id}`);
      const data = await res.json();
      if (data.success) setExamResults(data.data);
    } catch {
      const studentExams = mockExams.map(ex => {
        const sMark = ex.studentMarks.find(sm => sm.student === ward.id);
        if (!sMark) return null;
        
        let totalPossible = 0;
        let totalObtained = 0;
        ex.subjects.forEach(sub => { totalPossible += sub.totalMarks; });
        sMark.marks.forEach(m => { totalObtained += m.obtainedMarks; });
        
        return {
          _id: ex._id,
          examName: ex.examName,
          totalPossible,
          totalObtained,
          percentage: totalPossible ? Math.round((totalObtained / totalPossible) * 100) : 0,
          subjects: ex.subjects,
          marks: sMark.marks
        } as StudentExamResult;
      }).filter(Boolean) as StudentExamResult[];
      
      setExamResults(studentExams);
    }
  };

  const loadFeedbacks = async () => {
    if (!ward) return;
    try {
      const res = await fetch(`${API_BASE}/feedbacks/student/${ward.id}`);
      const data = await res.json();
      if (data.success) setFeedbackList(data.data);
    } catch {
      setFeedbackList(mockFeedbacks.filter((f) => f.student === ward.id));
    }
  };

  useEffect(() => {
    loadResults();
    loadFeedbacks();
  }, [ward]);

  return (
    <div className="dashboard-container">
      {/* Toast */}
      <Toast toast={toast} />

      {/* Sidebar */}
      <ParentSidebar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view as ParentView)}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <main className="main-layout">
        {/* Top Header */}
        <header className="top-header">
          <div className="search-bar-container">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search notices, exams, or fee details..."
              className="search-input"
            />
          </div>
          <div className="header-right">
            <div className="header-actions">
              <button className="action-icon-btn" onClick={() => showToast('Toggle Dark Theme (Mockup)')}><Sun className="w-5 h-5" /></button>
              <button className="action-icon-btn" onClick={() => showToast('Notifications up to date')}><Bell className="w-5 h-5" /></button>
            </div>
            <div className="user-profile">
              <div className="parent-user-pill" style={{ border: 'none', background: 'transparent', padding: 0 }}>
                <img src="https://images.unsplash.com/photo-1544005313-94ddf0286df2" alt="Parent avatar" className="user-avatar" />
              </div>
              <div className="user-info">
                <span className="user-name">{user.name}</span>
                <span className="user-role">Parent</span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content View */}
        <div className="content-area">
          <div className="dashboard-main-view">
            {activeView === 'profile' && (
              <ParentProfile ward={ward} user={user} events={events} />
            )}
            
            {activeView === 'results' && (
              <ParentResults examResults={examResults} />
            )}
            
            {activeView === 'feedback' && (
              <ParentFeedback 
                ward={ward} 
                feedbackList={feedbackList} 
                loadFeedbacks={loadFeedbacks}
                onShowToast={showToast}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ParentPortal;
