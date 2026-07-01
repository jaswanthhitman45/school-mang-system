import { Schema, model, Document } from 'mongoose';

export interface IEvent extends Document {
  title: string;
  description: string;
  date: Date;
  media: string[];
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    media: [{ type: String }],
  },
  { timestamps: true }
);

export const Event = model<IEvent>('Event', EventSchema);
