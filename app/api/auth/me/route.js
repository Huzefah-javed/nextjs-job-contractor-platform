import { authAndGetUser } from "@/helpers/authAndGetUser";
import { NextResponse } from "next/server";

export const GET = async () => {
  const response = await authAndGetUser();
  if (response.success) {
    return NextResponse.json({
      success: true,
      redirectUrl: `/${response.role}/dashboard`,
    });
  } else {
    return NextResponse.json({
      success: false,
    });
  }
};
