import { Router, Request, Response } from 'express';
import { Leave } from '../../../models/leave.model';
import { isDbConnected, mockLeaves, mockTeachers } from '../../../config/mockDb';

const router = Router();

// Submit a new Leave Request (Teacher)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { teacherId, teacherName, description } = req.body;

    if (!teacherId || !teacherName || !description) {
      return res.status(400).json({
        success: false,
        message: 'teacherId, teacherName, and description are required.',
      });
    }

    if (!isDbConnected()) {
      const teacher = mockTeachers.find((t) => t._id === teacherId);
      if (!teacher) {
        return res.status(404).json({ success: false, message: 'Teacher not found.' });
      }

      const newLeave = {
        _id: 'mock-l' + (mockLeaves.length + 1),
        teacher: teacherId,
        teacherName,
        description,
        status: 'pending' as const,
        messages: [],
        createdAt: new Date().toISOString(),
      };
      mockLeaves.push(newLeave);

      return res.status(201).json({
        success: true,
        message: 'Leave application submitted successfully (Simulated).',
        data: newLeave,
      });
    }

    const newLeave = new Leave({
      teacher: teacherId,
      teacherName,
      description,
      status: 'pending',
      messages: [],
    });
    await newLeave.save();

    return res.status(201).json({
      success: true,
      message: 'Leave application submitted successfully.',
      data: newLeave,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// List leave history for a teacher
router.get('/teacher/:teacherId', async (req: Request, res: Response) => {
  try {
    const { teacherId } = req.params;

    if (!isDbConnected()) {
      const records = mockLeaves
        .filter((l) => l.teacher === teacherId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return res.status(200).json({ success: true, data: records });
    }

    const records = await Leave.find({ teacher: teacherId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: records });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Teacher comments/reply messages on a leave request
router.post('/:leaveId/message', async (req: Request, res: Response) => {
  try {
    const { leaveId } = req.params;
    const { sender, senderName, text } = req.body;

    if (!sender || !senderName || !text || sender !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'sender ("teacher"), senderName, and text are required.',
      });
    }

    if (!isDbConnected()) {
      const index = mockLeaves.findIndex((l) => l._id === leaveId);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Leave request not found.' });
      }

      if (!mockLeaves[index].messages) {
        mockLeaves[index].messages = [];
      }

      const newMsg = {
        sender: 'teacher' as const,
        senderName,
        text,
        createdAt: new Date().toISOString(),
      };
      mockLeaves[index].messages.push(newMsg);

      return res.status(200).json({ success: true, data: mockLeaves[index] });
    }

    const record = await Leave.findById(leaveId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    record.messages.push({
      sender: 'teacher',
      senderName,
      text,
      createdAt: new Date(),
    });
    await record.save();

    return res.status(200).json({ success: true, data: record });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
