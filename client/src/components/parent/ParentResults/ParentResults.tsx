import React from 'react';
import { BookOpen } from 'lucide-react';
import './ParentResults.css';
import type { StudentExamResult } from '../../../types';

interface ParentResultsProps {
  examResults: StudentExamResult[];
}

const ParentResults: React.FC<ParentResultsProps> = ({ examResults }) => {
  if (examResults.length === 0) {
    return (
      <div className="empty-state">
        <BookOpen size={40} style={{ margin: '0 auto 12px', color: '#cbd5e1' }} />
        <p style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>No exam results published yet.</p>
        <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: '#94a3b8' }}>Results will appear here once the class teacher enters marks.</p>
      </div>
    );
  }

  return (
    <>
      {examResults.map((result) => {
        const pct = result.percentage;
        const pctClass = pct >= 75 ? 'high' : pct >= 50 ? 'medium' : 'low';
        return (
          <div key={result._id} className="exam-result-card">
            <div className="exam-result-header">
              <div>
                <div className="exam-result-name">{result.examName}</div>
                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '2px' }}>
                  Total: {result.totalObtained} / {result.totalPossible}
                </div>
              </div>
              <div className={`exam-percentage-badge ${pctClass}`}>{pct}%</div>
            </div>

            {result.subjects.map((sub) => {
              const markEntry = result.marks.find((m) => m.subject === sub.name);
              return (
                <div key={sub.name} className="subject-score-row">
                  <span className="subject-score-name">{sub.name}</span>
                  <span className="subject-score-value">
                    {markEntry ? `${markEntry.obtainedMarks} / ${sub.totalMarks}` : 'N/A'}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

export default ParentResults;
