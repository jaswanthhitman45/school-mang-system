import { Router, Request, Response } from 'express';
import { Feedback } from '../../../models/feedback.model';
import { isDbConnected, mockFeedbacks } from '../../../config/mockDb';

const router = Router();

// Get all feedbacks (Admin)
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!isDbConnected()) {
      const sorted = [...mockFeedbacks].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      return res.status(200).json({ success: true, data: sorted });
    }

    const records = await Feedback.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, data: records });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Reply to a feedback thread (Admin)
router.post('/:feedbackId/reply', async (req: Request, res: Response) => {
  try {
    const { feedbackId } = req.params;
    const { sender, text } = req.body;

    if (!sender || !text || sender !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'sender ("admin") and text are required.',
      });
    }

    if (!isDbConnected()) {
      const index = mockFeedbacks.findIndex((f) => f._id === feedbackId);
      if (index === -1) {
        return res.status(404).json({ success: false, message: 'Feedback thread not found.' });
      }

      const newMsg = {
        sender: 'admin' as const,
        text,
        createdAt: new Date().toISOString(),
      };
      mockFeedbacks[index].messages.push(newMsg);
      return res.status(200).json({ success: true, data: mockFeedbacks[index] });
    }

    // Real DB Mode
    const record = await Feedback.findById(feedbackId);
    if (!record) {
      return res.status(404).json({ success: false, message: 'Feedback thread not found.' });
    }

    record.messages.push({
      sender: 'admin',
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
