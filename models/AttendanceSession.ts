import mongoose, { Schema, Document } from "mongoose";

export interface IAttendanceSession extends Document {
  id: string;
  classId: string;
  className: string;
  instructorId: string;
  instructorName: string;
  qrCode: string; // Mã QR code duy nhất
  code: string; // Mã 5 số
  status: "active" | "expired" | "closed";
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSessionSchema = new Schema<IAttendanceSession>(
  {
    classId: { type: String, required: true },
    className: { type: String, required: true },
    instructorId: { type: String, required: true },
    instructorName: { type: String, required: true },
    qrCode: { type: String, required: true, unique: true },
    code: { type: String, required: true, unique: true, length: 5 },
    status: {
      type: String,
      enum: ["active", "expired", "closed"],
      default: "active",
    },
    expiresAt: { type: Date, required: true },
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

// Index để tìm kiếm nhanh theo status và expiresAt
// Không cần index riêng cho code và qrCode vì đã có unique: true (tự động tạo index)
AttendanceSessionSchema.index({ status: 1, expiresAt: 1 });

export default mongoose.models.AttendanceSession ||
  mongoose.model<IAttendanceSession>("AttendanceSession", AttendanceSessionSchema);

