import { Schema, model, Document, Types } from 'mongoose';

export interface IStudent extends Document {
  admissionNo: string;
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  classTeacher: Types.ObjectId;
  feePaid: number;
  feePending: number;
  whatsappNo: string;
}

const StudentSchema = new Schema<IStudent>(
  {
    admissionNo: { type: String, required: true, unique: true },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    class: { type: String, required: true },
    section: { type: String, required: true },
    classTeacher: { type: Schema.Types.ObjectId, ref: 'Teacher', required: true },
    feePaid: { type: Number, default: 0 },
    feePending: { type: Number, default: 0 },
    whatsappNo: { type: String, required: true },
  },
  { timestamps: true }
);

export const Student = model<IStudent>('Student', StudentSchema);
