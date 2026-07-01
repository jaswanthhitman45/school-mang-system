import React from 'react';
import './ParentProfile.css';
import type { StudentData, EventData, UserProfile } from '../../../types';

interface ParentProfileProps {
  ward: StudentData | undefined;
  user: UserProfile;
  events: EventData[];
}

const ParentProfile: React.FC<ParentProfileProps> = ({ ward, user, events }) => {
  if (!ward) {
    return (
      <div className="widget-card empty-state">
        Student record not found for admission number: {user.admissionNo}
      </div>
    );
  }

  const feePaidPct = Math.round((ward.feePaid / (ward.feePaid + ward.feePending || 1)) * 100);
  const initials = ward.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="ward-profile-card">
      <div className="ward-profile-header">
        <div className="ward-avatar-circle">{initials}</div>
        <div>
          <h2 className="ward-name">{ward.name}</h2>
          <p className="ward-meta">Admission No: {ward.admissionNo} · Class {ward.class}-{ward.section}</p>
        </div>
      </div>

      <div className="ward-info-grid">
        <div className="ward-info-item">
          <span className="ward-info-label">Class Teacher</span>
          <span className="ward-info-value">{ward.classTeacher}</span>
        </div>
        <div className="ward-info-item">
          <span className="ward-info-label">Class & Section</span>
          <span className="ward-info-value">{ward.class} - {ward.section}</span>
        </div>
        <div className="ward-info-item">
          <span className="ward-info-label">Fee Paid</span>
          <span className="ward-info-value" style={{ color: '#15803d' }}>₹{ward.feePaid.toLocaleString()}</span>
        </div>
        <div className="ward-info-item">
          <span className="ward-info-label">Fee Pending</span>
          <span className="ward-info-value" style={{ color: ward.feePending > 0 ? '#b91c1c' : '#15803d' }}>
            {ward.feePending > 0 ? `₹${ward.feePending.toLocaleString()}` : 'Cleared ✓'}
          </span>
        </div>
      </div>

      <div className="fee-bar-wrapper">
        <div className="fee-bar-label-row">
          <span>Fee Payment Progress</span>
          <span style={{ color: '#22c55e', fontWeight: 700 }}>{feePaidPct}% Paid</span>
        </div>
        <div className="fee-bar-track">
          <div className="fee-bar-fill" style={{ width: `${feePaidPct}%` }} />
        </div>
      </div>

      {events.length > 0 && (
        <div>
          <h4 className="widget-title" style={{ fontSize: '14px', marginBottom: '12px' }}>Upcoming School Events</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {events.slice(0, 3).map((ev) => (
              <div key={ev._id} style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6366f1', flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>{ev.title}</span>
                  <span style={{ fontSize: '12px', color: '#64748b', marginLeft: '8px' }}>
                    {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ParentProfile;
