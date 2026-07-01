import { Router, Request, Response } from 'express';
import { Exam } from '../../../models/exam.model';
import { isDbConnected, mockExams } from '../../../config/mockDb';

const router = Router();

// Get all exams with marks for a specific student (Parent portal)
router.get('/student/:studentId', async (req: Request, res: Response) => {
  try {
    const { studentId } = req.params;

    if (!isDbConnected()) {
      const exams = mockExams
        .filter((e) => e.studentMarks.some((sm) => sm.student === studentId))
        .map((e) => {
          const sm = e.studentMarks.find((sm) => sm.student === studentId);
          const totalObtained = sm ? sm.marks.reduce((acc, m) => acc + m.obtainedMarks, 0) : 0;
          const totalPossible = e.subjects.reduce((acc, s) => acc + s.totalMarks, 0);
          const percentage = totalPossible > 0 ? Math.round((totalObtained / totalPossible) * 100) : 0;
          return {
            _id: e._id,
            examName: e.examName,
            class: e.class,
            subjects: e.subjects,
            marks: sm ? sm.marks : [],
            totalObtained,
            totalPossible,
            percentage,
          };
        });
      return res.status(200).json({ success: true, data: exams });
    }

    const records = await Exam.find({ 'studentMarks.student': studentId });
    const exams = records.map((e) => {
      const sm = e.studentMarks.find((sm: any) => sm.student.toString() === studentId);
      const totalObtained = sm ? sm.marks.reduce((acc: number, m: any) => acc + m.obtainedMarks, 0) : 0;
      const totalPossible = e.subjects.reduce((acc: number, s: any) => acc + s.totalMarks, 0);
      const percentage = totalPossible > 0 ? Math.round((totalObtained / totalPossible) * 100) : 0;
      return {
        _id: e._id,
        examName: e.examName,
        class: e.class,
        subjects: e.subjects,
        marks: sm ? sm.marks : [],
        totalObtained,
        totalPossible,
        percentage,
      };
    });
    return res.status(200).json({ success: true, data: exams });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
