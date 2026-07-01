import { Router, Request, Response } from 'express';
import { Teacher } from '../../../models/teacher.model';
import { Student } from '../../../models/student.model';
import { isDbConnected, mockTeachers, mockStudents } from '../../../config/mockDb';

const router = Router();

// Login API
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    // 1. Check Admin Credentials
    if (username === 'admin1' && password === '123') {
      return res.status(200).json({
        success: true,
        user: {
          role: 'admin',
          name: 'Linda Adore',
        },
      });
    }

    // 2. Check Teacher Credentials (matches teacher name, password "123")
    if (password === '123') {
      if (!isDbConnected()) {
        const mockTeacher = mockTeachers.find(
          (t) => t.name.toLowerCase() === username.toLowerCase()
        );

        if (mockTeacher) {
          return res.status(200).json({
            success: true,
            user: {
              role: 'teacher',
              teacherId: mockTeacher._id,
              name: mockTeacher.name,
              assignedClass: mockTeacher.assignedClass,
            },
          });
        }
      } else {
        const teacher = await Teacher.findOne({
          name: { $regex: new RegExp(`^${username}$`, 'i') },
        });

        if (teacher) {
          return res.status(200).json({
            success: true,
            user: {
              role: 'teacher',
              teacherId: teacher._id,
              name: teacher.name,
              assignedClass: teacher.assignedClass,
            },
          });
        }
      }
    }

    // 3. Check Parent Credentials (matches student admission number case-insensitively, password "123")
    if (password === '123') {
      if (!isDbConnected()) {
        const mockStudent = mockStudents.find(
          (s) => s.admissionNo.toLowerCase() === username.toLowerCase()
        );
        if (mockStudent) {
          const sName = `${mockStudent.firstName} ${mockStudent.lastName}`;
          return res.status(200).json({
            success: true,
            user: {
              role: 'parent',
              studentId: mockStudent._id,
              name: `${sName}'s Parent`,
              studentName: sName,
              admissionNo: mockStudent.admissionNo,
            },
          });
        }
      } else {
        const student = await Student.findOne({
          admissionNo: { $regex: new RegExp(`^${username}$`, 'i') },
        });
        if (student) {
          const sName = `${student.firstName} ${student.lastName}`;
          return res.status(200).json({
            success: true,
            user: {
              role: 'parent',
              studentId: student._id,
              name: `${sName}'s Parent`,
              studentName: sName,
              admissionNo: student.admissionNo,
            },
          });
        }
      }
    }

    return res.status(401).json({ success: false, message: 'Invalid username or password.' });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
