import type {
  AttendanceEntry,
  ExamData,
  FeedbackData,
  LeaveData,
} from '../types';

// ─── API Base URL ─────────────────────────────────────────────────────────────

export const API_BASE = 'http://localhost:5000/api';

// ─── Mock Attendance Data ─────────────────────────────────────────────────────

export const mockAttendance: AttendanceEntry[] = [];

// ─── Mock Exam Data ───────────────────────────────────────────────────────────

export const mockExams: ExamData[] = [];

// ─── Mock Leave Data ──────────────────────────────────────────────────────────

export const mockLeaves: LeaveData[] = [
  {
    _id: 'mock-l1',
    teacher: 'mock-t1',
    teacherName: 'Alice Smith',
    description: 'Urgent family matter requiring immediate attention.',
    status: 'pending',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    messages: [],
  },
  {
    _id: 'mock-l2',
    teacher: 'mock-t2',
    teacherName: 'Bob Jones',
    description: 'Medical appointment scheduled for routine check-up.',
    status: 'approved',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    messages: [
      {
        sender: 'admin',
        senderName: 'Linda Adore',
        text: 'Approved. Please coordinate with the substitute teacher.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
  },
];

// ─── Mock Feedback Data ───────────────────────────────────────────────────────

export const mockFeedbacks: FeedbackData[] = [
  {
    _id: 'mock-f1',
    student: 'mock-s1',
    studentName: 'John Doe',
    admissionNo: 'ADM-001',
    subject: 'Transport timing concern',
    messages: [
      {
        sender: 'parent',
        text: 'The school bus has been arriving 20 minutes late every day this week.',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];
