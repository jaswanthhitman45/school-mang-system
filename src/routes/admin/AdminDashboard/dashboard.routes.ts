import { Router, Request, Response } from 'express';
import { Student } from '../../../models/student.model';
import { isDbConnected, mockStudents, mockTeachers } from '../../../config/mockDb';

const router = Router();

// Get all students with comprehensive dashboard data
router.get('/students', async (req: Request, res: Response) => {
  try {
    const { class: queryClass, section: querySection } = req.query;

    if (!isDbConnected()) {
      let filteredMock = mockStudents;
      if (typeof queryClass === 'string' && queryClass) {
        filteredMock = filteredMock.filter(s => s.class === queryClass);
      }
      if (typeof querySection === 'string' && querySection) {
        filteredMock = filteredMock.filter(s => s.section.toLowerCase() === querySection.toLowerCase());
      }

      const formatted = filteredMock.map(s => {
        const teacher = mockTeachers.find(t => t._id === s.classTeacher);
        return {
          id: s._id,
          admissionNo: s.admissionNo,
          name: `${s.firstName} ${s.lastName}`,
          class: s.class,
          section: s.section,
          classTeacher: teacher ? teacher.name : 'N/A',
          feePaid: s.feePaid,
          feePending: s.feePending,
          whatsappNo: s.whatsappNo,
        };
      });
      return res.status(200).json({ success: true, data: formatted });
    }

    // Fetch all students and populate class teacher info
    const query: any = {};
    if (typeof queryClass === 'string' && queryClass) {
      query.class = queryClass;
    }
    if (typeof querySection === 'string' && querySection) {
      query.section = { $regex: new RegExp(`^${querySection}$`, 'i') };
    }

    const students = await Student.find(query).populate('classTeacher', 'name assignedClass');

    // Format the response specifically for the dashboard
    const formattedData = students.map((student: any) => ({
      id: student._id,
      admissionNo: student.admissionNo,
      name: `${student.firstName} ${student.lastName}`,
      class: student.class,
      section: student.section,
      classTeacher: student.classTeacher ? student.classTeacher.name : 'N/A',
      feePaid: student.feePaid,
      feePending: student.feePending,
      whatsappNo: student.whatsappNo,
    }));

    return res.status(200).json({ success: true, data: formattedData });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Send WhatsApp reminder for pending fee
router.post('/send-reminder', async (req: Request, res: Response) => {
  try {
    const { studentId, message: customMessage } = req.body;

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Student ID is required.' });
    }

    let recipient = '';
    let studentName = '';
    let pendingAmount = 0;

    if (!isDbConnected()) {
      const student = mockStudents.find(s => s._id === studentId);
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found.' });
      }
      recipient = student.whatsappNo;
      studentName = `${student.firstName} ${student.lastName}`;
      pendingAmount = student.feePending;
    } else {
      const student = await Student.findById(studentId).populate('classTeacher', 'name');
      if (!student) {
        return res.status(404).json({ success: false, message: 'Student not found.' });
      }
      recipient = student.whatsappNo;
      studentName = `${student.firstName} ${student.lastName}`;
      pendingAmount = student.feePending;
    }

    if (pendingAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: `Student ${studentName} has no pending fees. No reminder sent.`,
      });
    }

    const defaultMessage = `Dear Parent, this is a reminder regarding the outstanding fees of ₹${pendingAmount} for your ward ${studentName}. Please clear the dues at your earliest convenience.`;
    const finalMessage = customMessage || defaultMessage;

    // Simulate sending message
    const logMessage = `[WhatsApp API] SIMULATED SENT -> To: ${recipient} | Message: "${finalMessage}"`;
    console.log(logMessage);

    return res.status(200).json({
      success: true,
      message: 'WhatsApp fee reminder sent (Simulated).',
      details: {
        to: recipient,
        studentName,
        pendingAmount,
        messageSent: finalMessage,
        log: logMessage,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
