import React from 'react';
import './TeacherLeaves.css';
import type { LeaveData } from '../../../types';

interface TeacherLeavesProps {
  leavesList: LeaveData[];
  newLeaveDesc: string;
  activeLeaveChat: LeaveData | null;
  leaveChatText: string;
  onDescChange: (desc: string) => void;
  onSubmitLeave: (e: React.FormEvent) => void;
  onOpenChat: (leave: LeaveData) => void;
  onCloseChat: () => void;
  onChatTextChange: (text: string) => void;
  onSendChatMessage: (leaveId: string) => void;
}

const TeacherLeaves: React.FC<TeacherLeavesProps> = ({
  leavesList,
  newLeaveDesc,
  activeLeaveChat,
  leaveChatText,
  onDescChange,
  onSubmitLeave,
  onOpenChat,
  onCloseChat,
  onChatTextChange,
  onSendChatMessage,
}) => (
  <section className="dashboard-table-view">
    <div className="table-header-row" style={{ marginBottom: '20px' }}>
      <h3 className="widget-title">Leave Applications</h3>
    </div>

    {/* Apply for Leave Form */}
    <form onSubmit={onSubmitLeave} className="form-panel" style={{ padding: '20px', border: '1px solid #e2e8f0', borderRadius: '12px', marginBottom: '24px', backgroundColor: '#f8fafc' }}>
      <h4 className="form-label" style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b', marginBottom: '10px' }}>Apply for New Leave</h4>
      <div className="form-group" style={{ margin: 0 }}>
        <textarea
          className="form-input"
          style={{ minHeight: '100px', resize: 'vertical', width: '100%' }}
          placeholder="Enter the reason or description for your leave request..."
          required
          value={newLeaveDesc}
          onChange={(e) => onDescChange(e.target.value)}
        />
      </div>
      <button type="submit" className="action-btn" style={{ marginTop: '14px' }}>Submit Leave Request</button>
    </form>

    {/* Leave History */}
    <div>
      <h4 className="widget-title" style={{ fontSize: '15px', marginBottom: '12px', color: '#1e3a8a' }}>Leave History &amp; Approval Status</h4>
      <div className="responsive-table-container">
        <table className="student-table">
          <thead>
            <tr>
              <th>Application Date</th>
              <th>Reason / Description</th>
              <th style={{ textAlign: 'center' }}>Approval Status</th>
              <th style={{ textAlign: 'center' }}>Discussion Chat</th>
            </tr>
          </thead>
          <tbody>
            {leavesList.length === 0 ? (
              <tr><td colSpan={4} className="empty-state">No leave applications submitted yet.</td></tr>
            ) : (
              leavesList.map((leave) => (
                <tr key={leave._id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(leave.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td>{leave.description}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="fee-badge" style={{
                      backgroundColor: leave.status === 'approved' ? '#dcfce7' : leave.status === 'rejected' ? '#fee2e2' : '#fef9c3',
                      color: leave.status === 'approved' ? '#15803d' : leave.status === 'rejected' ? '#b91c1c' : '#854d0e',
                      border: 'none', fontWeight: 700,
                    }}>
                      {leave.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button type="button" className="action-btn secondary" style={{ padding: '6px 12px', fontSize: '12px' }}
                      onClick={() => { onOpenChat(leave); onChatTextChange(''); }}>
                      Chat with Admin
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

    {/* Leave Chat Panel */}
    {activeLeaveChat && (
      <div className="widget-card" style={{ marginTop: '24px', border: '1px solid #cbd5e1' }}>
        <div className="table-header-row" style={{ marginBottom: '16px' }}>
          <h4 className="widget-title" style={{ fontSize: '15px', color: '#1e3a8a' }}>
            Chat regarding leave request on: {new Date(activeLeaveChat.createdAt).toLocaleDateString()}
          </h4>
          <button className="action-btn secondary" onClick={onCloseChat}>Close Chat</button>
        </div>

        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
          {/* Original reason bubble */}
          <div style={{ alignSelf: 'flex-start', backgroundColor: '#e2e8f0', color: '#1e293b', padding: '10px 14px', borderRadius: '12px 12px 12px 0px', maxWidth: '80%', fontSize: '13px' }}>
            <strong>Reason for Application:</strong>
            <p style={{ margin: '4px 0 0 0' }}>{activeLeaveChat.description}</p>
            <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginTop: '4px' }}>
              {new Date(activeLeaveChat.createdAt).toLocaleTimeString()}
            </span>
          </div>

          {activeLeaveChat.messages && activeLeaveChat.messages.map((msg, i) => {
            const isMe = msg.sender === 'teacher';
            return (
              <div key={i} style={{ alignSelf: isMe ? 'flex-end' : 'flex-start', backgroundColor: isMe ? '#2563eb' : '#ffffff', color: isMe ? '#ffffff' : '#1e293b', border: isMe ? 'none' : '1px solid #e2e8f0', padding: '10px 14px', borderRadius: isMe ? '12px 12px 0px 12px' : '12px 12px 12px 0px', maxWidth: '80%', fontSize: '13px', boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)' }}>
                <strong>{msg.senderName}:</strong>
                <p style={{ margin: '4px 0 0 0' }}>{msg.text}</p>
                <span style={{ fontSize: '10px', color: isMe ? '#bfdbfe' : '#64748b', display: 'block', marginTop: '4px' }}>
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Type your message here..."
            value={leaveChatText}
            onChange={(e) => onChatTextChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') onSendChatMessage(activeLeaveChat._id); }}
          />
          <button className="action-btn" onClick={() => onSendChatMessage(activeLeaveChat._id)}>Send</button>
        </div>
      </div>
    )}
  </section>
);

export default TeacherLeaves;
