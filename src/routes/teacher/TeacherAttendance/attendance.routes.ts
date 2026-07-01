import { Router, Request, Response } from 'express';
import { Attendance } from '../../../models/attendance.model';
import { isDbConnected, mockAttendance, mockStudents, mockTeachers } from '../../../config/mockDb';

const router = Router();

// Save or Update Attendance register
router.post('/', async (req: Request, res: Response) => {
  try {
    const { date, classTeacherId, class: className, records } = req.body;

    if (!date || !classTeacherId || !className || !records || !Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        message: 'date, classTeacherId, class, and records array are required.',
      });
    }

    const dateStr = new Date(date).toISOString().split('T')[0];
    const parsedDate = new Date(dateStr);

    if (!isDbConnected()) {
      const teacher = mockTeachers.find((t) => t._id === classTeacherId);
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Class teacher not found.' });
      }

      const index = mockAttendance.findIndex(
        (a) => a.date === dateStr && a.classTeacher === classTeacherId
      );

      const formattedRecords = records.map((r: any) => ({
        student: r.studentId,
        status: r.status as 'present' | 'absent',
      }));

      if (index !== -1) {
        mockAttendance[index].records = formattedRecords;
      } else {
        mockAttendance.push({
          _id: 'mock-a' + (mockAttendance.length + 1),
          date: dateStr,
          classTeacher: classTeacherId,
          class: className,
          records: formattedRecords,
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Attendance register saved successfully (Simulated).',
      });
    }

    const recordsToSave = records.map((r: any) => ({
      student: r.studentId,
      status: r.status,
    }));

    const filter = { date: parsedDate, classTeacher: classTeacherId };
    const update = { class: className, records: recordsToSave };
    
    await Attendance.findOneAndUpdate(filter, update, {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    });

    return res.status(201).json({
      success: true,
      message: 'Attendance register saved successfully.',
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Fetch Attendance Register History for a date
router.get('/history', async (req: Request, res: Response) => {
  try {
    const { teacherId, date } = req.query;

    if (!teacherId || !date) {
      return res.status(400).json({ success: false, message: 'teacherId and date are required.' });
    }

    const dateStr = new Date(date as string).toISOString().split('T')[0];
    const parsedDate = new Date(dateStr);

    if (!isDbConnected()) {
      const record = mockAttendance.find(
        (a) => a.date === dateStr && a.classTeacher === teacherId
      );

      if (!record) {
        return res.status(200).json({ success: true, data: null });
      }

      const formattedRecords = record.records.map((r) => ({
        studentId: r.student,
        status: r.status,
      }));

      return res.status(200).json({
        success: true,
        data: {
          date: record.date,
          classTeacherId: record.classTeacher,
          class: record.class,
          records: formattedRecords,
        },
      });
    }

    const record = await Attendance.findOne({ classTeacher: teacherId, date: parsedDate });
    if (!record) {
      return res.status(200).json({ success: true, data: null });
    }

    const formattedRecords = record.records.map((r: any) => ({
      studentId: r.student.toString(),
      status: r.status,
    }));

    return res.status(200).json({
      success: true,
      data: {
        date: record.date.toISOString().split('T')[0],
        classTeacherId: record.classTeacher.toString(),
        class: record.class,
        records: formattedRecords,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Fetch student attendance percentages stats
router.get('/student-stats', async (req: Request, res: Response) => {
  try {
    const { teacherId } = req.query;

    if (!teacherId) {
      return res.status(400).json({ success: false, message: 'teacherId is required.' });
    }

    const stats: Record<string, number> = {};

    if (!isDbConnected()) {
      const teacherRegisters = mockAttendance.filter((a) => a.classTeacher === teacherId);
      const studentsUnderTeacher = mockStudents.filter((s) => s.classTeacher === teacherId);

      studentsUnderTeacher.forEach((student) => {
        let totalDays = 0;
        let presentDays = 0;

        teacherRegisters.forEach((register) => {
          const match = register.records.find((r) => r.student === student._id);
          if (match) {
            totalDays++;
            if (match.status === 'present') {
              presentDays++;
            }
          }
        });

        stats[student._id] = totalDays === 0 ? 100 : Math.round((presentDays / totalDays) * 100);
      });

      return res.status(200).json({ success: true, stats });
    }

    const registers = await Attendance.find({ classTeacher: teacherId });
    const studentRegistersCount: Record<string, { total: number; present: number }> = {};

    registers.forEach((reg) => {
      reg.records.forEach((r: any) => {
        const sId = r.student.toString();
        if (!studentRegistersCount[sId]) {
          studentRegistersCount[sId] = { total: 0, present: 0 };
        }
        studentRegistersCount[sId].total++;
        if (r.status === 'present') {
          studentRegistersCount[sId].present++;
        }
      });
    });

    Object.keys(studentRegistersCount).forEach((sId) => {
      const counts = studentRegistersCount[sId];
      stats[sId] = counts.total === 0 ? 100 : Math.round((counts.present / counts.total) * 100);
    });

    return res.status(200).json({ success: true, stats });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
