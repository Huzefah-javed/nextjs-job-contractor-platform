"use server";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { cookies } from "next/headers";

export async function getSocketToken() {
  const res = await authAndGetUser();
  if (!res.success) return null;
  if (res.profileStatus !== "approved") return null;

  return (await cookies()).get("authCookie")?.value ?? null;
}
