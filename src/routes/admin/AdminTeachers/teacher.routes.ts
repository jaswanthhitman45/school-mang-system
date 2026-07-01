import { Router, Request, Response } from 'express';
import { Teacher } from '../../../models/teacher.model';
import { Student } from '../../../models/student.model';
import { isDbConnected, mockTeachers, mockStudents } from '../../../config/mockDb';

const router = Router();

// Create new teacher
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, assignedClass } = req.body;
    if (!name || !assignedClass) {
      return res.status(400).json({ success: false, message: 'Name and assignedClass are required.' });
    }

    if (!isDbConnected()) {
      const newT = { _id: 'mock-t' + (mockTeachers.length + 1), name, assignedClass };
      mockTeachers.push(newT);
      return res.status(201).json({ success: true, data: newT });
    }

    const teacher = new Teacher({ name, assignedClass });
    await teacher.save();
    return res.status(201).json({ success: true, data: teacher });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// List all teachers
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json({ success: true, data: mockTeachers });
    }
    const teachers = await Teacher.find({});
    return res.status(200).json({ success: true, data: teachers });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// View assigned class and respective students for a teacher
router.get('/:id/students', async (req: Request, res: Response) => {
  try {
    const teacherId = req.params.id;

    if (!isDbConnected()) {
      const teacher = mockTeachers.find(t => t._id === teacherId);
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Teacher not found.' });
      }
      const students = mockStudents
        .filter(s => s.classTeacher === teacherId)
        .map(s => ({ ...s, classTeacher: { _id: teacher._id, name: teacher.name } }));
      return res.status(200).json({
        success: true,
        data: {
          teacherName: teacher.name,
          assignedClass: teacher.assignedClass,
          studentCount: students.length,
          students,
        },
      });
    }

    const teacher = await Teacher.findById(teacherId);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found.' });
    }

    const students = await Student.find({ classTeacher: teacherId }).populate('classTeacher', 'name');
    return res.status(200).json({
      success: true,
      data: {
        teacherName: teacher.name,
        assignedClass: teacher.assignedClass,
        studentCount: students.length,
        students,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
