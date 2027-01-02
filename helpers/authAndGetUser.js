"use server";

import jwt from "jsonwebtoken";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export const authAndGetUser = async () => {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get("authCookie")?.value;
  const sessionCookie = cookieStore.get("sessionCookie")?.value;

  if (authCookie) {
    const token = jwt.verify(authCookie, process.env.JWT_SECRET);
    if (!token) return { success: false };
    return { success: true, ...token };
  }

  if (sessionCookie) {
    try {
      const h = await headers();
      const host = h.get("host");
      const proto = h.get("x-forwarded-proto") ?? "http";
      const origin = `${proto}://${host}`;
      const value = jwt.verify(sessionCookie, process.env.JWT_SECRET);
      if (!value) return redirect("/login");

      console.log("that is origin : ", { origin });

      const response = await fetch(`${origin}/api/refreshToken`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: value.userId,
          sessionId: value.sessionId,
        }),
      });

      if (!response.ok) {
        return { success: false };
      }

      const data = await response.json();
      const token = jwt.sign(data.data, process.env.JWT_SECRET, {
        expiresIn: "15m",
      });

      cookieStore.set("authCookie", token, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 15 * 60,
      });
      return { success: true, ...data.data };
    } catch (err) {
      console.log(err);
      return { success: false };
    }
  }

  return redirect("/login");
};
