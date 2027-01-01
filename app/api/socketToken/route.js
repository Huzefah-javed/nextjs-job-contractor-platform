import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authAndGetUser } from "@/helpers/authAndGetUser";

export async function GET() {
  const res = await authAndGetUser();
  if (!res?.success || res.profileStatus !== "approved") {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  const cookieStore = await cookies();
  const authCookie = cookieStore.get("authCookie")?.value;
  if (!authCookie) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  return NextResponse.json({ token: authCookie });
}
