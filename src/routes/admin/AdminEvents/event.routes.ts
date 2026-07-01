import { Router, Request, Response } from 'express';
import { Event } from '../../../models/event.model';
import { isDbConnected, mockEvents } from '../../../config/mockDb';

const router = Router();

// Create a new event
router.post('/', async (req: Request, res: Response) => {
  try {
    const { title, description, date, media } = req.body;

    if (!title || !date) {
      return res.status(400).json({ success: false, message: 'Title and date are required.' });
    }

    if (!isDbConnected()) {
      const newE = {
        _id: 'mock-e' + (mockEvents.length + 1),
        title,
        description: description || '',
        date: new Date(date).toISOString(),
        media: media || [],
      };
      mockEvents.push(newE as any);
      return res.status(201).json({ success: true, data: newE });
    }

    const event = new Event({
      title,
      description: description || '',
      date: new Date(date),
      media: media || [],
    });

    await event.save();
    return res.status(201).json({ success: true, data: event });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Get all events
router.get('/', async (req: Request, res: Response) => {
  try {
    if (!isDbConnected()) {
      const sorted = [...mockEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      return res.status(200).json({ success: true, data: sorted });
    }
    const events = await Event.find({}).sort({ date: 1 });
    return res.status(200).json({ success: true, data: events });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Mock media upload endpoint
router.post('/media/upload', async (req: Request, res: Response) => {
  try {
    const { fileName } = req.body;
    
    // Create a unique name
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const name = fileName ? fileName.replace(/\s+/g, '-') : 'media.jpg';
    const mockUrl = `https://school-erp-media.s3.amazonaws.com/events/${uniqueSuffix}-${name}`;

    return res.status(200).json({
      success: true,
      message: 'Media uploaded successfully (Simulated).',
      url: mockUrl,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
