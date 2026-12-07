"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import ChatRoom from "@/schemas/chatRoom.schema";
import Message from "@/schemas/message.schema";
import { users } from "@/schemas/user.schema";
import mongoose from "mongoose";

export const gettingChatsForClients = async () => {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };
  const clientId = new mongoose.Types.ObjectId(res.id);

  try {
    await dbConnect();
    const response = await ChatRoom.aggregate([
      { $match: { clientId } },
      {
        $lookup: {
          from: "messages",
          localField: "_id",
          foreignField: "chatId",
          as: "chats",
          pipeline: [
            {
              $facet: {
                unreadMsgCount: [
                  { $match: { read: false, senderId: { $ne: clientId } } },
                  { $count: "count" },
                ],
                lastMsg: [{ $sort: { createdAt: -1 } }, { $limit: 1 }],
              },
            },
          ],
        },
      },
      {
        $unwind: {
          path: "$chats",
          preserveNullAndEmptyArrays: true,
        },
      },
      { $unwind: { path: "$chats.lastMsg", preserveNullAndEmptyArrays: true } },
      {
        $unwind: {
          path: "$chats.unreadMsgCount",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "contractorId",
          foreignField: "_id",
          as: "contractor",
          pipeline: [{ $project: { _id: 1, name: 1 } }],
        },
      },
      { $unwind: "$contractor" },
      {
        $project: {
          contractor: 1,
          clientId: 1,
          jobId: 1,
          proposalId: 1,
          roomId: 1,
          chatId: "$_id",
          lastMessage: "$chats.lastMsg.message",
          unreadMessageCount: "$chats.unreadMsgCount.count",
        },
      },
    ]);

    return { success: true, response: JSON.parse(JSON.stringify(response)) };
  } catch (error) {
    console.log(error);
    return { success: false, error: error };
  }
};

export const readMsgAction = async (chatId, senderId) => {
  if (!senderId || !chatId) return false;
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };
    await dbConnect();
    await Message.updateMany(
      { chatId, senderId: { $ne: senderId } },
      { read: true },
    );
    return { success: true };
  } catch (err) {
    console.log(err);
    return { success: false };
  }
};
