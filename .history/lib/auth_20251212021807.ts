import { getAdmins } from "./db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-secret-key-change-in-production";

export async function verifyAdmin(
  username: string,
  password: string
): Promise<boolean> {
  const admins = getAdmins();
  const admin = admins.find((a) => a.username === username);

  if (!admin) {
    return false;
  }

  return await bcrypt.compare(password, admin.password);
}

export function generateToken(username: string): string {
  return jwt.sign({ username }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): { username: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { username: string };
  } catch {
    return null;
  }
}
