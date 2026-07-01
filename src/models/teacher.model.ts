import { Schema, model, Document } from 'mongoose';

export interface ITeacher extends Document {
  name: string;
  assignedClass: string; // e.g. "10-A"
}

const TeacherSchema = new Schema<ITeacher>(
  {
    name: { type: String, required: true },
    assignedClass: { type: String, required: true },
  },
  { timestamps: true }
);

export const Teacher = model<ITeacher>('Teacher', TeacherSchema);
