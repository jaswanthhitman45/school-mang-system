import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import './ParentFeedback.css';
import type { FeedbackData, StudentData } from '../../../types';
import { API_BASE, mockFeedbacks } from '../../../constants';

interface ParentFeedbackProps {
  ward: StudentData | undefined;
  feedbackList: FeedbackData[];
  loadFeedbacks: () => void;
  onShowToast: (message: string, type?: 'success' | 'error') => void;
}

const ParentFeedback: React.FC<ParentFeedbackProps> = ({ ward, feedbackList, loadFeedbacks, onShowToast }) => {
  const [feedbackSubject, setFeedbackSubject] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [activeFeedback, setActiveFeedback] = useState<FeedbackData | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ward || !feedbackSubject.trim() || !feedbackMessage.trim()) {
      onShowToast('Please fill in both subject and message.', 'error'); return;
    }
    try {
      const res = await fetch(`${API_BASE}/feedbacks`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: ward.id, studentName: ward.name,
          admissionNo: ward.admissionNo, subject: feedbackSubject.trim(),
          message: feedbackMessage.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) { 
        onShowToast('Feedback submitted successfully.'); 
        setFeedbackSubject(''); 
        setFeedbackMessage(''); 
        loadFeedbacks(); 
      }
    } catch {
      const mock: FeedbackData = {
        _id: 'mock-f' + Date.now(), student: ward.id, studentName: ward.name,
        admissionNo: ward.admissionNo, subject: feedbackSubject.trim(),
        messages: [{ sender: 'parent', text: feedbackMessage.trim(), createdAt: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
      };
      mockFeedbacks.push(mock);
      onShowToast('Feedback submitted (offline mode).');
      setFeedbackSubject(''); setFeedbackMessage(''); loadFeedbacks();
    }
  };

  const handleReply = async (feedbackId: string) => {
    if (!replyText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/feedbacks/${feedbackId}/reply`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'parent', text: replyText.trim() }),
      });
      const data = await res.json();
      if (data.success) { 
        setReplyText(''); 
        setActiveFeedback(data.data); 
        loadFeedbacks(); 
      }
    } catch {
      const idx = mockFeedbacks.findIndex((f) => f._id === feedbackId);
      if (idx !== -1) {
        mockFeedbacks[idx].messages.push({ sender: 'parent', text: replyText.trim(), createdAt: new Date().toISOString() });
        setActiveFeedback({ ...mockFeedbacks[idx] });
        setReplyText(''); loadFeedbacks();
      }
    }
  };

  return (
    <>
      <div className="feedback-form-card">
        <h3 className="widget-title" style={{ marginBottom: '18px', fontSize: '15px' }}>Submit New Feedback or Complaint</h3>
        <form onSubmit={handleSubmitFeedback}>
          <div className="form-group">
            <label className="form-label">Subject / Topic</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Transport delay, Homework concern..."
              required
              value={feedbackSubject}
              onChange={(e) => setFeedbackSubject(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Your Message</label>
            <textarea
              className="form-input"
              style={{ minHeight: '100px', resize: 'vertical' }}
              placeholder="Describe your concern in detail..."
              required
              value={feedbackMessage}
              onChange={(e) => setFeedbackMessage(e.target.value)}
            />
          </div>
          <button type="submit" className="action-btn">
            <MessageSquare className="w-4 h-4" />
            <span>Submit Feedback</span>
          </button>
        </form>
      </div>

      {feedbackList.length === 0 ? (
        <div className="widget-card" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
          No feedback submitted yet.
        </div>
      ) : (
        feedbackList.map((fb) => (
          <div key={fb._id} className="feedback-thread-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <div>
                <div className="feedback-thread-title">{fb.subject}</div>
                <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                  {new Date(fb.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
              </div>
              <button
                className="action-btn secondary"
                style={{ fontSize: '12px', padding: '5px 12px' }}
                onClick={() => { setActiveFeedback(activeFeedback?._id === fb._id ? null : fb); setReplyText(''); }}
              >
                {activeFeedback?._id === fb._id ? 'Close' : 'View Thread'}
              </button>
            </div>

            {activeFeedback?._id === fb._id && (
              <>
                <div className="feedback-thread-bubble-area">
                  {fb.messages.map((msg, i) => {
                    const isParent = msg.sender === 'parent';
                    return (
                      <div key={i} style={{
                        alignSelf: isParent ? 'flex-end' : 'flex-start',
                        backgroundColor: isParent ? '#2563eb' : '#ffffff',
                        color: isParent ? '#ffffff' : '#1e293b',
                        border: isParent ? 'none' : '1px solid #e2e8f0',
                        padding: '10px 14px',
                        borderRadius: isParent ? '12px 12px 0 12px' : '12px 12px 12px 0',
                        maxWidth: '80%',
                        fontSize: '13px',
                      }}>
                        <strong>{isParent ? 'You' : 'Admin'}:</strong>
                        <p style={{ margin: '4px 0 0 0' }}>{msg.text}</p>
                        <span style={{ fontSize: '10px', color: isParent ? '#bfdbfe' : '#94a3b8', display: 'block', marginTop: '4px' }}>
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="feedback-compose-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Add a follow-up message..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleReply(fb._id); }}
                  />
                  <button className="action-btn" onClick={() => handleReply(fb._id)}>Send</button>
                </div>
              </>
            )}
          </div>
        ))
      )}
    </>
  );
};

export default ParentFeedback;
