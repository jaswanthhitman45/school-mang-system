import mongoose, { Schema, Document } from 'mongoose';

export interface ISubjectInfo {
  name: string;
  totalMarks: number;
}

export interface IStudentMarkDetails {
  student: mongoose.Types.ObjectId;
  marks: Array<{
    subject: string;
    obtainedMarks: number;
  }>;
}

export interface IExam extends Document {
  examName: string;
  classTeacher: mongoose.Types.ObjectId;
  class: string;
  subjects: ISubjectInfo[];
  studentMarks: IStudentMarkDetails[];
}

const ExamSchema: Schema = new Schema({
  examName: { type: String, required: true },
  classTeacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
  class: { type: String, required: true },
  subjects: [
    {
      name: { type: String, required: true },
      totalMarks: { type: Number, required: true },
    },
  ],
  studentMarks: [
    {
      student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
      marks: [
        {
          subject: { type: String, required: true },
          obtainedMarks: { type: Number, required: true },
        },
      ],
    },
  ],
});

// Avoid duplicate exam names for the same class/teacher combination
ExamSchema.index({ examName: 1, classTeacher: 1 }, { unique: true });

export const Exam = mongoose.model<IExam>('Exam', ExamSchema);
