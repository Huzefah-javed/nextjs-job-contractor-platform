"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import ChatRoom from "@/schemas/chatRoom.schema";
import Notification from "@/schemas/notification.schema";
import mongoose from "mongoose";

export async function sideBarDataAction() {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };
  try {
    await dbConnect();
    const userId = new mongoose.Types.ObjectId(res.id);
    const [res1, res2] = await Promise.all([
      Notification.countDocuments({ receiverId: res.id, isRead: false }),
      ChatRoom.aggregate([
        {
          $match: {
            $or: [{ clientId: userId }, { contractorId: userId }],
          },
        },
        {
          $lookup: {
            from: "messages",
            foreignField: "chatId",
            localField: "_id",
            as: "latestMsgs",
            pipeline: [
              { $sort: { createdAt: -1 } },
              { $match: { senderId: { $ne: userId }, read: false } },
              { $limit: 1 },
            ],
          },
        },
        { $unwind: "$latestMsgs" },
        {
          $project: {
            _id: 1,
          },
        },
      ]),
    ]);
    return { success: true, notificationCount: res1, chatCount: res2.length };
  } catch (error) {
    return { success: false };
  }
}
