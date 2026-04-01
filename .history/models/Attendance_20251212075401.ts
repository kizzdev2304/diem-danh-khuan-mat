import mongoose, { Schema, Document } from "mongoose";

export interface IAttendance extends Document {
  id: string;
  userId: string;
  userName: string;
  classId?: string;
  className?: string;
  method: "face" | "qr";
  timestamp: Date;
  date: string;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    classId: { type: String },
    className: { type: String },
    method: { type: String, enum: ["face", "qr"], required: true },
    timestamp: { type: Date, default: Date.now },
    date: { type: String, required: true },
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

export default mongoose.models.Attendance ||
  mongoose.model<IAttendance>("Attendance", AttendanceSchema);
