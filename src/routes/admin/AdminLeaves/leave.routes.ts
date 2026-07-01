import { Router, Request, Response } from 'express';
import { Leave } from '../../../models/leave.model';
import { isDbConnected, mockLeaves } from '../../../config/mockDb';

const router = Router();

// List all leave requests (Admin)
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!isDbConnected()) {
      const sorted = [...mockLeaves].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return res.status(200).json({ success: true, data: sorted });
    }

    const records = await Leave.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: records });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Approve or Reject a leave application (Admin)
router.patch('/:leaveId', async (req: Request, res: Response) => {
  try {
    const { leaveId } = req.params;
    const { status } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status ("approved" or "rejected") is required.',
      });
    }

    if (!isDbConnected()) {
      const index = mockLeaves.findIndex((l) => l._id === leaveId);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Leave request not found.' });
      }

      mockLeaves[index].status = status;
      return res.status(200).json({
        success: true,
        message: `Leave application status set to "${status}" (Simulated).`,
        data: mockLeaves[index],
      });
    }

    const record = await Leave.findByIdAndUpdate(
      leaveId,
      { status },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ success: false, message: 'Leave request not found.' });
    }

    return res.status(200).json({
      success: true,
      message: `Leave application status set to "${status}".`,
      data: record,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Admin comments/reply messages on a leave request
router.post('/:leaveId/message', async (req: Request, res: Response) => {
  try {
    const { leaveId } = req.params;
    const { sender, senderName, text } = req.body;

    if (!sender || !senderName || !text || sender !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'sender ("admin"), senderName, and text are required.',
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
        sender: 'admin' as const,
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
      sender: 'admin',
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
