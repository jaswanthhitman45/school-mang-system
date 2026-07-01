import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Teacher } from './models/teacher.model';
import { Student } from './models/student.model';
import { Event } from './models/event.model';

dotenv.config();

const seedDatabase = async () => {
  try {
    const connString = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/school-erp';
    console.log(`Connecting to database: ${connString}`);
    await mongoose.connect(connString);

    console.log('Clearing existing data...');
    await Teacher.deleteMany({});
    await Student.deleteMany({});
    await Event.deleteMany({});

    console.log('Seeding teachers...');
    const teacher1 = await Teacher.create({ name: 'Alice Smith', assignedClass: '10-A, 10-B' });
    const teacher2 = await Teacher.create({ name: 'Bob Jones', assignedClass: '10-B' });
    const teacher3 = await Teacher.create({ name: 'Carol White', assignedClass: '9-A' });

    console.log('Seeding students...');
    await Student.create([
      {
        admissionNo: 'ADM-001',
        firstName: 'John',
        lastName: 'Doe',
        class: '10',
        section: 'A',
        classTeacher: teacher1._id,
        feePaid: 15000,
        feePending: 5000,
        whatsappNo: '+919876543210',
      },
      {
        admissionNo: 'ADM-002',
        firstName: 'Jane',
        lastName: 'Doe',
        class: '10',
        section: 'A',
        classTeacher: teacher1._id,
        feePaid: 20000,
        feePending: 0,
        whatsappNo: '+919876543211',
      },
      {
        admissionNo: 'ADM-003',
        firstName: 'Jack',
        lastName: 'Sparrow',
        class: '10',
        section: 'B',
        classTeacher: teacher2._id,
        feePaid: 10000,
        feePending: 10000,
        whatsappNo: '+919876543212',
      },
      {
        admissionNo: 'ADM-004',
        firstName: 'Jill',
        lastName: 'Hill',
        class: '9',
        section: 'A',
        classTeacher: teacher3._id,
        feePaid: 12000,
        feePending: 8000,
        whatsappNo: '+919876543213',
      },
    ]);

    console.log('Seeding events...');
    await Event.create([
      {
        title: 'Annual Sports Meet',
        description: 'Annual inter-house sports competitions and track events.',
        date: new Date('2026-11-15'),
        media: ['https://school-erp-media.s3.amazonaws.com/events/sports1.jpg'],
      },
      {
        title: 'Science Exhibition',
        description: 'Exhibition of physics, chemistry, and biology projects by senior classes.',
        date: new Date('2026-12-05'),
        media: [],
      },
    ]);

    console.log('Database successfully seeded!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
