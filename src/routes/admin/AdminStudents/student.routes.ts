import { Router, Request, Response } from 'express';
import { Student } from '../../../models/student.model';
import { Teacher } from '../../../models/teacher.model';
import { isDbConnected, mockStudents, mockTeachers } from '../../../config/mockDb';

const router = Router();

// Create new student
router.post('/', async (req: Request, res: Response) => {
  try {
    const {
      admissionNo,
      firstName,
      lastName,
      class: className,
      section,
      classTeacherId,
      feePaid,
      feePending,
      whatsappNo,
    } = req.body;

    if (
      !admissionNo ||
      !firstName ||
      !lastName ||
      !className ||
      !section ||
      !classTeacherId ||
      !whatsappNo
    ) {
      return res.status(400).json({
        success: false,
        message:
          'admissionNo, firstName, lastName, class, section, classTeacherId, and whatsappNo are required.',
      });
    }

    if (!isDbConnected()) {
      const teacher = mockTeachers.find(t => t._id === classTeacherId);
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Class teacher not found.' });
      }
      const existing = mockStudents.find(s => s.admissionNo === admissionNo);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Student with admission number ${admissionNo} already exists.`,
        });
      }
      const newS = {
        _id: 'mock-s' + (mockStudents.length + 1),
        admissionNo,
        firstName,
        lastName,
        class: className,
        section,
        classTeacher: classTeacherId,
        feePaid: feePaid || 0,
        feePending: feePending || 0,
        whatsappNo,
      };
      mockStudents.push(newS);
      const populated = {
        ...newS,
        classTeacher: { _id: teacher._id, name: teacher.name, assignedClass: teacher.assignedClass }
      };
      return res.status(201).json({ success: true, data: populated });
    }

    const teacher = await Teacher.findById(classTeacherId);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Class teacher not found.' });
    }

    const existingStudent = await Student.findOne({ admissionNo });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: `Student with admission number ${admissionNo} already exists.`,
      });
    }

    const student = new Student({
      admissionNo,
      firstName,
      lastName,
      class: className,
      section,
      classTeacher: classTeacherId,
      feePaid: feePaid || 0,
      feePending: feePending || 0,
      whatsappNo,
    });

    await student.save();
    
    const populatedStudent = await Student.findById(student._id).populate('classTeacher', 'name assignedClass');

    return res.status(201).json({ success: true, data: populatedStudent });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// List all students
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!isDbConnected()) {
      const populated = mockStudents.map(s => {
        const teacher = mockTeachers.find(t => t._id === s.classTeacher);
        return {
          ...s,
          classTeacher: teacher ? { _id: teacher._id, name: teacher.name, assignedClass: teacher.assignedClass } : null
        };
      });
      return res.status(200).json({ success: true, data: populated });
    }
    const students = await Student.find({}).populate('classTeacher', 'name assignedClass');
    return res.status(200).json({ success: true, data: students });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
