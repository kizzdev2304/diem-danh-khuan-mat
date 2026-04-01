import mongoose, { Schema, Document } from "mongoose";

export interface IClass extends Document {
  id: string;
  name: string;
  code: string;
  description?: string;
  instructorId: string;
  instructorName: string;
  studentIds: string[];
  schedule?: {
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    room?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ClassSchema = new Schema<IClass>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    description: { type: String },
    instructorId: { type: String, required: true },
    instructorName: { type: String, required: true },
    studentIds: { type: [String], default: [] },
    schedule: {
      dayOfWeek: { type: Number },
      startTime: { type: String },
      endTime: { type: String },
      room: { type: String },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        ret.id = ret._id.toString();
        const { _id, __v, ...rest } = ret;
        return rest;
      },
    },
  }
);

export default mongoose.models.Class ||
  mongoose.model<IClass>("Class", ClassSchema);
