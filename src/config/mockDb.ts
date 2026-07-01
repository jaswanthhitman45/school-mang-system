import mongoose from 'mongoose';

export const isDbConnected = (): boolean => {
  return mongoose.connection.readyState === 1;
};

// Global in-memory storage fallback
export const mockTeachers = [
  { _id: 'mock-t1', name: 'Alice Smith', assignedClass: '10-A, 10-B' },
  { _id: 'mock-t2', name: 'Bob Jones', assignedClass: '10-B' },
  { _id: 'mock-t3', name: 'Carol White', assignedClass: '9-A' },
];

export const mockStudents = [
  {
    _id: 'mock-s1',
    admissionNo: 'ADM-001',
    firstName: 'John',
    lastName: 'Doe',
    class: '10',
    section: 'A',
    classTeacher: 'mock-t1',
    feePaid: 15000,
    feePending: 5000,
    whatsappNo: '+919876543210',
  },
  {
    _id: 'mock-s2',
    admissionNo: 'ADM-002',
    firstName: 'Jane',
    lastName: 'Doe',
    class: '10',
    section: 'A',
    classTeacher: 'mock-t1',
    feePaid: 20000,
    feePending: 0,
    whatsappNo: '+919876543211',
  },
  {
    _id: 'mock-s3',
    admissionNo: 'ADM-003',
    firstName: 'Jack',
    lastName: 'Sparrow',
    class: '10',
    section: 'B',
    classTeacher: 'mock-t2',
    feePaid: 10000,
    feePending: 10000,
    whatsappNo: '+919876543212',
  },
  {
    _id: 'mock-s4',
    admissionNo: 'ADM-004',
    firstName: 'Jill',
    lastName: 'Hill',
    class: '9',
    section: 'A',
    classTeacher: 'mock-t3',
    feePaid: 12000,
    feePending: 8000,
    whatsappNo: '+919876543213',
  },
];

export const mockEvents = [
  {
    _id: 'mock-e1',
    title: 'Annual Sports Meet',
    description: 'Annual inter-house sports competitions and track events.',
    date: new Date('2026-11-15'),
    media: ['https://images.unsplash.com/photo-1502086223501-7ea6ecd79368'],
  },
  {
    _id: 'mock-e2',
    title: 'Science Exhibition',
    description: 'Exhibition of physics, chemistry, and biology projects by senior classes.',
    date: new Date('2026-12-05'),
    media: [],
  },
];

export interface IMockAttendance {
  _id: string;
  date: string; // ISO date string or YYYY-MM-DD
  classTeacher: string;
  class: string;
  records: Array<{
    student: string;
    status: 'present' | 'absent';
  }>;
}

export const mockAttendance: IMockAttendance[] = [
  {
    _id: 'mock-a1',
    date: '2026-06-29',
    classTeacher: 'mock-t1',
    class: '10-A',
    records: [
      { student: 'mock-s1', status: 'present' },
      { student: 'mock-s2', status: 'present' },
    ],
  },
  {
    _id: 'mock-a2',
    date: '2026-06-28',
    classTeacher: 'mock-t1',
    class: '10-A',
    records: [
      { student: 'mock-s1', status: 'present' },
      { student: 'mock-s2', status: 'absent' },
    ],
  },
];

export interface IMockExam {
  _id: string;
  examName: string;
  classTeacher: string;
  class: string;
  subjects: Array<{ name: string; totalMarks: number }>;
  studentMarks: Array<{
    student: string;
    marks: Array<{ subject: string; obtainedMarks: number }>;
  }>;
}

export const mockExams: IMockExam[] = [
  {
    _id: 'mock-ex1',
    examName: 'Class Test 1',
    classTeacher: 'mock-t1',
    class: '10-A',
    subjects: [
      { name: 'Math', totalMarks: 100 },
      { name: 'Science', totalMarks: 50 },
    ],
    studentMarks: [
      {
        student: 'mock-s1',
        marks: [
          { subject: 'Math', obtainedMarks: 85 },
          { subject: 'Science', obtainedMarks: 42 },
        ],
      },
      {
        student: 'mock-s2',
        marks: [
          { subject: 'Math', obtainedMarks: 92 },
          { subject: 'Science', obtainedMarks: 48 },
        ],
      },
    ],
  },
];

export interface IMockLeaveMessage {
  sender: 'teacher' | 'admin';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface IMockLeave {
  _id: string;
  teacher: string;
  teacherName: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  messages: IMockLeaveMessage[];
  createdAt: string;
}

export const mockLeaves: IMockLeave[] = [
  {
    _id: 'mock-l1',
    teacher: 'mock-t1',
    teacherName: 'Alice Smith',
    description: 'Medical leave for dental appointment.',
    status: 'pending',
    messages: [
      {
        sender: 'admin',
        senderName: 'Admin',
        text: 'Can you arrange a substitute teacher for 10-A?',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        sender: 'teacher',
        senderName: 'Alice Smith',
        text: 'Yes, Carol has agreed to cover.',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];

export interface IMockFeedbackMessage {
  sender: 'parent' | 'admin';
  text: string;
  createdAt: string;
}

export interface IMockFeedback {
  _id: string;
  student: string;
  studentName: string;
  admissionNo: string;
  subject: string;
  messages: IMockFeedbackMessage[];
  createdAt: string;
}

export const mockFeedbacks: IMockFeedback[] = [
  {
    _id: 'mock-f1',
    student: 'mock-s1',
    studentName: 'John Doe',
    admissionNo: 'ADM-001',
    subject: 'Transportation query',
    messages: [
      {
        sender: 'parent',
        text: 'Is transportation provided for the sports meet on November 15?',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        sender: 'admin',
        text: 'Yes, school buses will run on normal timings.',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
];
