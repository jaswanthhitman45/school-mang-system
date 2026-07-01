// ─── Domain Models ─────────────────────────────────────────────────────────

export interface StudentData {
  id: string;
  admissionNo: string;
  name: string;
  class: string;
  section: string;
  classTeacher: string;
  feePaid: number;
  feePending: number;
  whatsappNo: string;
}

export interface TeacherData {
  _id: string;
  name: string;
  assignedClass: string;
}

export interface EventData {
  _id: string;
  title: string;
  description: string;
  date: string;
  media: string[];
}

// ─── Auth / User ────────────────────────────────────────────────────────────

export interface UserProfile {
  role: 'admin' | 'teacher' | 'parent';
  name: string;
  teacherId?: string;
  assignedClass?: string;
  studentId?: string;
  studentName?: string;
  admissionNo?: string;
}

// ─── Leave ──────────────────────────────────────────────────────────────────

export interface LeaveMessage {
  sender: 'admin' | 'teacher';
  senderName: string;
  text: string;
  createdAt: string;
}

export interface LeaveData {
  _id: string;
  teacher: string;
  teacherName: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  messages?: LeaveMessage[];
}

// ─── Feedback ───────────────────────────────────────────────────────────────

export interface FeedbackMessage {
  sender: 'admin' | 'parent';
  text: string;
  createdAt: string;
}

export interface FeedbackData {
  _id: string;
  student: string;
  studentName: string;
  admissionNo: string;
  subject: string;
  messages: FeedbackMessage[];
  createdAt: string;
}

// ─── Marks / Exams ──────────────────────────────────────────────────────────

export interface ExamSubject {
  name: string;
  totalMarks: number;
}

export interface ExamStudentMarkRecord {
  subject: string;
  obtainedMarks: number;
}

export interface ExamStudentEntry {
  student: string | { _id: string };
  marks: ExamStudentMarkRecord[];
}

export interface ExamData {
  _id: string;
  examName: string;
  classTeacher: string;
  class: string;
  subjects: ExamSubject[];
  studentMarks: ExamStudentEntry[];
}

export interface StudentExamResult {
  _id: string;
  examName: string;
  class: string;
  subjects: ExamSubject[];
  marks: ExamStudentMarkRecord[];
  totalObtained: number;
  totalPossible: number;
  percentage: number;
}

// ─── Attendance ──────────────────────────────────────────────────────────────

export interface AttendanceRecord {
  student: string;
  status: 'present' | 'absent';
}

export interface AttendanceEntry {
  _id: string;
  date: string;
  classTeacher: string;
  class: string;
  records: AttendanceRecord[];
}

// ─── Toast ───────────────────────────────────────────────────────────────────

export interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'error';
}
