import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db';

// Import Routes - Admin
import adminTeacherRoutes from './routes/admin/AdminTeachers/teacher.routes';
import adminStudentRoutes from './routes/admin/AdminStudents/student.routes';
import adminDashboardRoutes from './routes/admin/AdminDashboard/dashboard.routes';
import adminEventRoutes from './routes/admin/AdminEvents/event.routes';
import adminLeaveRoutes from './routes/admin/AdminLeaves/leave.routes';
import adminFeedbackRoutes from './routes/admin/AdminFeedbacks/feedback.routes';

// Import Routes - Teacher
import teacherAttendanceRoutes from './routes/teacher/TeacherAttendance/attendance.routes';
import teacherMarksRoutes from './routes/teacher/TeacherMarks/marks.routes';
import teacherLeaveRoutes from './routes/teacher/TeacherLeaves/leave.routes';

// Import Routes - Parent
import parentResultsRoutes from './routes/parent/ParentResults/marks.routes';
import parentFeedbackRoutes from './routes/parent/ParentFeedback/feedback.routes';

// Import Routes - Shared
import sharedAuthRoutes from './routes/shared/LoginPage/auth.routes';

// Load Env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/teachers', adminTeacherRoutes);
app.use('/api/students', adminStudentRoutes);
app.use('/api/dashboard', adminDashboardRoutes);
app.use('/api/events', adminEventRoutes);
app.use('/api/auth', sharedAuthRoutes);

// Attendance routes (Teacher)
app.use('/api/attendance', teacherAttendanceRoutes);

// Marks/Exams routes (Teacher & Parent)
app.use('/api/marks', teacherMarksRoutes);
app.use('/api/marks', parentResultsRoutes);

// Leaves routes (Admin & Teacher)
app.use('/api/leaves', adminLeaveRoutes);
app.use('/api/leaves', teacherLeaveRoutes);

// Feedback routes (Admin & Parent)
app.use('/api/feedbacks', adminFeedbackRoutes);
app.use('/api/feedbacks', parentFeedbackRoutes);

// Base Route
app.get('/', (req, res) => {
  res.send('School ERP Admin API is running...');
});

// Start Server after DB Connection
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
