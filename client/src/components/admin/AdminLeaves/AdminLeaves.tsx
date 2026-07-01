import React from 'react';
import './AdminLeaves.css';
import type { LeaveData } from '../../../types';

interface ChatBubbleProps {
  isMe: boolean;
  name: string;
  text: string;
  createdAt: string;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ isMe, name, text, createdAt }) => (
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
    <strong>{name}:</strong>
    <p style={{ margin: '4px 0 0 0' }}>{text}</p>
    <span style={{ fontSize: '10px', color: isMe ? '#bfdbfe' : '#64748b', display: 'block', marginTop: '4px' }}>
      {new Date(createdAt).toLocaleTimeString()}
    </span>
  </div>
);

interface AdminLeavesProps {
  leavesList: LeaveData[];
  activeLeaveChat: LeaveData | null;
  leaveChatText: string;
  onLeaveAction: (leaveId: string, status: 'approved' | 'rejected') => void;
  onOpenChat: (leave: LeaveData) => void;
  onCloseChat: () => void;
  onChatTextChange: (text: string) => void;
  onSendChatMessage: (leaveId: string) => void;
}

const AdminLeaves: React.FC<AdminLeavesProps> = ({
  leavesList,
  activeLeaveChat,
  leaveChatText,
  onLeaveAction,
  onOpenChat,
  onCloseChat,
  onChatTextChange,
  onSendChatMessage,
}) => (
  <section className="dashboard-table-view">
    <div className="table-header-row" style={{ marginBottom: '20px' }}>
      <h3 className="widget-title">Teacher Leave Applications</h3>
    </div>

    <div className="responsive-table-container">
      <table className="student-table">
        <thead>
          <tr>
            <th>Date Requested</th>
            <th>Teacher Name</th>
            <th>Reason / Description</th>
            <th style={{ textAlign: 'center' }}>Approval Status</th>
            <th style={{ textAlign: 'center' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {leavesList.length === 0 ? (
            <tr>
              <td colSpan={5} className="empty-state">No leave applications registered.</td>
            </tr>
          ) : (
            leavesList.map((leave) => (
              <tr key={leave._id}>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {new Date(leave.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </td>
                <td><strong>{leave.teacherName}</strong></td>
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
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                    {leave.status === 'pending' ? (
                      <>
                        <button className="action-btn" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => onLeaveAction(leave._id, 'approved')}>Approve</button>
                        <button className="action-btn secondary" style={{ padding: '6px 12px', fontSize: '12px', color: '#ef4444', borderColor: '#fca5a5' }} onClick={() => onLeaveAction(leave._id, 'rejected')}>Reject</button>
                      </>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>Reviewed</span>
                    )}
                    <button type="button" className="action-btn secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => onOpenChat(leave)}>Chat</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    {/* Leave Chat Panel */}
    {activeLeaveChat && (
      <div className="widget-card" style={{ marginTop: '24px', border: '1px solid #cbd5e1' }}>
        <div className="table-header-row" style={{ marginBottom: '16px' }}>
          <h4 className="widget-title" style={{ fontSize: '15px', color: '#1e3a8a' }}>
            Chat with {activeLeaveChat.teacherName} (Applied: {new Date(activeLeaveChat.createdAt).toLocaleDateString()})
          </h4>
          <button className="action-btn secondary" onClick={onCloseChat}>Close Chat</button>
        </div>

        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '16px', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
          {/* Application reason bubble */}
          <div style={{ alignSelf: 'flex-start', backgroundColor: '#e2e8f0', color: '#1e293b', padding: '10px 14px', borderRadius: '12px 12px 12px 0px', maxWidth: '80%', fontSize: '13px' }}>
            <strong>Reason for Application:</strong>
            <p style={{ margin: '4px 0 0 0' }}>{activeLeaveChat.description}</p>
            <span style={{ fontSize: '10px', color: '#64748b', display: 'block', marginTop: '4px' }}>
              {new Date(activeLeaveChat.createdAt).toLocaleTimeString()}
            </span>
          </div>

          {activeLeaveChat.messages && activeLeaveChat.messages.map((msg, i) => (
            <ChatBubble
              key={i}
              isMe={msg.sender === 'admin'}
              name={msg.senderName}
              text={msg.text}
              createdAt={msg.createdAt}
            />
          ))}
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

export default AdminLeaves;
