import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  id: string;
  name: string;
  email: string;
  password?: string;
  studentId?: string;
  faceDescriptor?: number[];
  qrCode?: string;
  status: "pending" | "approved" | "rejected";
  role: "user" | "admin" | "instructor";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    studentId: { type: String },
    faceDescriptor: { type: [Number] },
    qrCode: { type: String },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    role: {
      type: String,
      enum: ["user", "admin", "instructor"],
      default: "user",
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

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);
