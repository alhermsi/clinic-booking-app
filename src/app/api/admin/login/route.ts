import { NextRequest, NextResponse } from "next/server";

import { setAdminSessionCookie, signAdminToken, verifyPassword } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { adminLoginSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ message: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminLoginSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid credentials", issues: parsed.error.flatten() }, { status: 400 });
  }

  const admin = await prisma.adminUser.findUnique({ where: { email: parsed.data.email } });
  if (!admin) {
    return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  }

  const passwordValid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!passwordValid) {
    return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  }

  const token = signAdminToken({ adminId: admin.id, email: admin.email });
  setAdminSessionCookie(token);

  return NextResponse.json({ email: admin.email });
}
