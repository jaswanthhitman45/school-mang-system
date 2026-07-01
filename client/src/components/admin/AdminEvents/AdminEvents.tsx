import React from 'react';
import './AdminEvents.css';
import { Image as ImageIcon } from 'lucide-react';
import type { EventData } from '../../../types';

interface NewEventForm {
  title: string;
  description: string;
  date: string;
  media: string;
}

interface AdminEventsProps {
  events: EventData[];
  newEvent: NewEventForm;
  uploadingMedia: boolean;
  uploadedUrl: string;
  onNewEventChange: (fields: Partial<NewEventForm>) => void;
  onCreateEvent: (e: React.FormEvent) => void;
  onMediaUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const AdminEvents: React.FC<AdminEventsProps> = ({
  events,
  newEvent,
  uploadingMedia,
  uploadedUrl,
  onNewEventChange,
  onCreateEvent,
  onMediaUpload,
}) => (
  <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
    {/* Create Event Form */}
    <section className="form-panel" style={{ flex: '1 1 350px' }}>
      <h3 className="widget-title" style={{ marginBottom: '20px' }}>Post Event Announcement</h3>
      <form onSubmit={onCreateEvent}>
        <div className="form-group">
          <label className="form-label">Event Title</label>
          <input
            type="text"
            placeholder="e.g. Annual Concert"
            className="form-input"
            required
            value={newEvent.title}
            onChange={(e) => onNewEventChange({ title: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            placeholder="Add some details about the event..."
            className="form-input"
            style={{ height: '80px', resize: 'none' }}
            value={newEvent.description}
            onChange={(e) => onNewEventChange({ description: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Event Date</label>
          <input
            type="date"
            className="form-input"
            required
            value={newEvent.date}
            onChange={(e) => onNewEventChange({ date: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Attach Cover Image</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label className="action-btn secondary" style={{ cursor: 'pointer' }}>
              <ImageIcon className="w-4 h-4" />
              <span>Choose File</span>
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={onMediaUpload} />
            </label>
            {uploadingMedia ? (
              <span style={{ fontSize: '12px', color: '#6366f1' }}>Uploading...</span>
            ) : uploadedUrl ? (
              <span style={{ fontSize: '11px', color: '#166534', fontWeight: 600 }}>Ready</span>
            ) : (
              <span style={{ fontSize: '11px', color: '#94a3b8' }}>No file selected</span>
            )}
          </div>
        </div>

        <button type="submit" className="action-btn" style={{ marginTop: '12px' }}>Publish Event</button>
      </form>
    </section>

    {/* Event Board */}
    <section className="widget-card" style={{ flex: '1 1 500px' }}>
      <h3 className="widget-title" style={{ marginBottom: '20px' }}>Current Event Board</h3>
      {events.length === 0 ? (
        <div className="empty-state">No events scheduled.</div>
      ) : (
        <div className="events-grid">
          {events.map((e) => (
            <div className="event-item-card" key={e._id}>
              {e.media && e.media[0] && (
                <div className="event-image" style={{ backgroundImage: `url(${e.media[0]})` }}></div>
              )}
              <div className="event-card-body">
                <span className="event-card-date">
                  {new Date(e.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
                <h4 className="event-card-title">{e.title}</h4>
                <p className="event-card-desc">{e.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  </div>
);

export default AdminEvents;
