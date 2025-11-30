import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

import prisma from "@/lib/prisma";

const ADMIN_COOKIE_NAME = "admin_token";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const JWT_SECRET = process.env.ADMIN_JWT_SECRET ?? "change-me";

interface AdminJwtPayload {
  adminId: string;
  email: string;
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function signAdminToken(payload: AdminJwtPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS });
}

export function verifyAdminToken(token: string): AdminJwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AdminJwtPayload;
  } catch (error) {
    return null;
  }
}

export function setAdminSessionCookie(token: string) {
  const store = cookies();
  store.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie() {
  const store = cookies();
  store.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdminFromSession() {
  const store = cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifyAdminToken(token);
  if (!payload) return null;

  const admin = await prisma.adminUser.findUnique({ where: { id: payload.adminId } });
  return admin;
}

export async function assertAdminSession() {
  const admin = await getAdminFromSession();
  if (!admin) {
    throw new Error("Not authorized");
  }
  return admin;
}

export { ADMIN_COOKIE_NAME };
