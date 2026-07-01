import React from 'react';
import './AdminFeedbacks.css';
import type { FeedbackData } from '../../../types';

interface ChatBubbleProps {
  isMe: boolean;
  label: string;
  text: string;
  createdAt: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ isMe, label, text, createdAt }) => (
  <div style={{
    alignSelf: isMe ? 'flex-end' : 'flex-start',
    backgroundColor: isMe ? '#2563eb' : '#ffffff',
    color: isMe ? '#ffffff' : '#1e293b',
    border: isMe ? 'none' : '1px solid #e2e8f0',
    padding: '10px 14px',
    borderRadius: isMe ? '12px 12px 0px 12px' : '12px 12px 12px 0px',
    maxWidth: '80%',
    fontSize: '13px',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  }}>
    <strong>{label}:</strong>
    <p style={{ margin: '4px 0 0 0' }}>{text}</p>
    <span style={{ fontSize: '10px', color: isMe ? '#bfdbfe' : '#64748b', display: 'block', marginTop: '4px' }}>
      {new Date(createdAt).toLocaleTimeString()}
    </span>
  </div>
);

interface AdminFeedbacksProps {
  feedbacksList: FeedbackData[];
  activeFeedbackChat: FeedbackData | null;
  feedbackChatText: string;
  onOpenChat: (f: FeedbackData) => void;
  onCloseChat: () => void;
  onChatTextChange: (text: string) => void;
  onSendChatMessage: (feedbackId: string) => void;
}

const AdminFeedbacks: React.FC<AdminFeedbacksProps> = ({
  feedbacksList,
  activeFeedbackChat,
  feedbackChatText,
  onOpenChat,
  onCloseChat,
  onChatTextChange,
  onSendChatMessage,
}) => (
  <section className="dashboard-table-view">
    <div className="table-header-row" style={{ marginBottom: '20px' }}>
      <h3 className="widget-title">Parent Feedbacks &amp; Complaints</h3>
    </div>

    <div className="responsive-table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>Date Received</th>
            <th>Student Name</th>
            <th>Admission No</th>
            <th>Feedback Subject</th>
            <th style={{ textAlign: 'center' }}>Discussion</th>
          </tr>
        </thead>
        <tbody>
          {feedbacksList.length === 0 ? (
            <tr>
              <td colSpan={5} className="empty-state">No feedbacks received yet.</td>
            </tr>
          ) : (
            feedbacksList.map((f) => (
              <tr key={f._id}>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {new Date(f.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </td>
                <td><strong>{f.studentName}</strong></td>
                <td>{f.admissionNo}</td>
                <td>{f.subject}</td>
                <td style={{ textAlign: 'center' }}>
                  <button
                    className="action-btn secondary"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => onOpenChat(f)}
                  >
                    Open Chat
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    {/* Feedback Chat Panel */}
    {activeFeedbackChat && (
      <div className="widget-card" style={{ marginTop: '24px', border: '1px solid #cbd5e1' }}>
        <div className="table-header-row" style={{ marginBottom: '16px' }}>
          <h4 className="widget-title" style={{ fontSize: '15px', color: '#1e3a8a' }}>
            Discussion: {activeFeedbackChat.subject} (Ward: {activeFeedbackChat.studentName})
          </h4>
          <button className="action-btn secondary" onClick={onCloseChat}>Close Chat</button>
        </div>

        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
          {activeFeedbackChat.messages && activeFeedbackChat.messages.map((msg, i) => (
            <ChatBubble
              key={i}
              isMe={msg.sender === 'admin'}
              label={msg.sender === 'admin' ? 'Admin' : 'Parent'}
              text={msg.text}
              createdAt={msg.createdAt}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Type your reply here..."
            value={feedbackChatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSendChatMessage(activeFeedbackChat._id); }}
          />
          <button className="action-btn" onClick={() => onSendChatMessage(activeFeedbackChat._id)}>Send</button>
        </div>
      </div>
    )}
  </section>
);

export default AdminFeedbacks;
