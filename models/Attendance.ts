import mongoose, { Schema, Document } from "mongoose";

export interface IAttendance extends Document {
  id: string;
  userId: string;
  userName: string;
  classId?: string;
  className?: string;
  method: "face" | "qr" | "code";
  timestamp: Date;
  date: string;
  faceImage?: string; // Ảnh khuôn mặt tại thời điểm điểm danh (Base64)
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    classId: { type: String },
    className: { type: String },
    method: { type: String, enum: ["face", "qr", "code"], required: true },
    timestamp: { type: Date, default: Date.now },
    date: { type: String, required: true },
    faceImage: { type: String }, // Ảnh khuôn mặt tại thời điểm điểm danh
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

// Add indexes for common queries
AttendanceSchema.index({ userId: 1, classId: 1, date: 1 });
AttendanceSchema.index({ userId: 1, date: 1 });
AttendanceSchema.index({ classId: 1, date: 1 });
AttendanceSchema.index({ date: 1 });
