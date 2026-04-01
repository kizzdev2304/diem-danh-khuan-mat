import { getAdmins, getUsers, getAdminByUsername, getUserByEmail } from "./db-mongodb";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

let _jwtSecret: string | null = null;

function getJwtSecret(): string {
  if (!_jwtSecret) {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('Please define the JWT_SECRET environment variable inside .env.local');
    }
    _jwtSecret = secret;
  }
  return _jwtSecret;
}

export async function verifyAdmin(
  username: string,
  password: string
): Promise<boolean> {
  const admin = await getAdminByUsername(username);

  if (!admin) {
    return false;
  }

  return await bcrypt.compare(password, admin.password);
}

export async function verifyUser(
  email: string,
  password: string
): Promise<{ id: string; name: string; email: string; status?: string; role?: string } | null> {
  const user = await getUserByEmail(email);

  if (!user || !user.password) {
    return null;
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    status: user.status || "approved", // Default to approved for backward compatibility
    role: user.role || "user", // Default to user for backward compatibility
  };
}

export function generateToken(username: string): string {
  return jwt.sign({ username }, getJwtSecret(), { expiresIn: "7d" });
}

export function generateUserToken(userId: string, email: string): string {
  return jwt.sign({ userId, email, type: "user" }, getJwtSecret(), {
    expiresIn: "7d",
  });
}

export function verifyToken(token: string): { username: string } | null {
  try {
    return jwt.verify(token, getJwtSecret()) as { username: string };
  } catch {
    return null;
  }
}

export function verifyUserToken(
  token: string
): { userId: string; email: string; type: string } | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as {
      userId: string;
      email: string;
      type: string;
    };
    if (decoded.type === "user") {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}
