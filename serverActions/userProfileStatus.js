"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { users } from "@/schemas/user.schema";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";

export const userProfileStatus = async (userId, status) => {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };
    if (res.role !== "admin")
      return { success: false, message: "Only admin can take this action" };

    await dbConnect();
    const objId = new mongoose.Types.ObjectId(userId);
    await users.findByIdAndUpdate(objId, { profileStatus: status });

    revalidatePath("/admin/userManagement");
  } catch (error) {
    console.error("Profile status error : ", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
};
