import { Router, Request, Response } from 'express';
import { Exam } from '../../../models/exam.model';
import { isDbConnected, mockExams, mockTeachers } from '../../../config/mockDb';

const router = Router();

// Save or Update Exam Marks sheet (Teacher)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { examName, classTeacherId, class: className, subjects, studentMarks } = req.body;

    if (!examName || !classTeacherId || !className || !subjects || !studentMarks) {
      return res.status(400).json({
        success: false,
        message: 'examName, classTeacherId, class, subjects, and studentMarks arrays are required.',
      });
    }

    if (!isDbConnected()) {
      const teacher = mockTeachers.find((t) => t._id === classTeacherId);
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Class teacher not found.' });
      }

      const index = mockExams.findIndex(
        (e) => e.examName.toLowerCase() === examName.toLowerCase() && e.classTeacher === classTeacherId
      );

      const formattedSubjects = subjects.map((s: any) => ({
        name: s.name,
        totalMarks: Number(s.totalMarks),
      }));

      const formattedStudentMarks = studentMarks.map((sm: any) => ({
        student: sm.studentId,
        marks: sm.marks.map((m: any) => ({
          subject: m.subject,
          obtainedMarks: Number(m.obtainedMarks),
        })),
      }));

      if (index !== -1) {
        mockExams[index].subjects = formattedSubjects;
        mockExams[index].studentMarks = formattedStudentMarks;
      } else {
        mockExams.push({
          _id: 'mock-ex' + (mockExams.length + 1),
          examName,
          classTeacher: classTeacherId,
          class: className,
          subjects: formattedSubjects,
          studentMarks: formattedStudentMarks,
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Exam marks sheet saved successfully (Simulated).',
      });
    }

    const formattedSubjects = subjects.map((s: any) => ({
      name: s.name,
      totalMarks: Number(s.totalMarks),
    }));

    const formattedStudentMarks = studentMarks.map((sm: any) => ({
      student: sm.studentId,
      marks: sm.marks.map((m: any) => ({
        subject: m.subject,
        obtainedMarks: Number(m.obtainedMarks),
      })),
    }));

    const filter = { examName, classTeacher: classTeacherId };
    const update = { class: className, subjects: formattedSubjects, studentMarks: formattedStudentMarks };

    await Exam.findOneAndUpdate(filter, update, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Exam marks sheet saved successfully.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// List all exams registered by a teacher (Teacher)
router.get('/history', async (req: Request, res: Response) => {
  try {
    const { teacherId } = req.query;

    if (!teacherId) {
      return res.status(400).json({ success: false, message: 'teacherId is required.' });
    }

    if (!isDbConnected()) {
      const records = mockExams.filter((e) => e.classTeacher === teacherId);
      return res.status(200).json({ success: true, data: records });
    }

    const records = await Exam.find({ classTeacher: teacherId });
    return res.status(200).json({ success: true, data: records });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Load detailed grades for a specific exam ID (Teacher)
router.get('/details/:examId', async (req: Request, res: Response) => {
  try {
    const { examId } = req.params;

    if (!isDbConnected()) {
      const record = mockExams.find((e) => e._id === examId);
      if (!record) {
        return res.status(404).json({ success: false, message: 'Exam register not found.' });
      }
      return res.status(200).json({ success: true, data: record });
    }

    const record = await Exam.findById(examId).populate('studentMarks.student', 'firstName lastName admissionNo');
    if (!record) {
      return res.status(404).json({ success: false, message: 'Exam register not found.' });
    }
    return res.status(200).json({ success: true, data: record });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
