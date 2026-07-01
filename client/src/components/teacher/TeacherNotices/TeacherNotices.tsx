import React from 'react';
import './TeacherNotices.css';
import type { EventData } from '../../../types';

interface TeacherNoticesProps {
  events: EventData[];
}

const TeacherNotices: React.FC<TeacherNoticesProps> = ({ events }) => (
  <section className="widget-card">
    <h3 className="widget-title" style={{ marginBottom: '20px' }}>School Notice Board</h3>
    {events.length === 0 ? (
      <div className="empty-state">No active announcements.</div>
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
);

export default TeacherNotices;
