"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import ChatRoom from "@/schemas/chatRoom.schema";
import mongoose from "mongoose";

export const gettingChatsForContractors = async () => {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };

  const contractorId = res.id;

  const objId = new mongoose.Types.ObjectId(contractorId);

  try {
    await dbConnect();
    const response = await ChatRoom.aggregate([
      { $match: { contractorId: objId } },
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
                  { $match: { read: false, senderId: { $ne: objId } } },
                  { $count: "count" },
                ],
                lastMsg: [{ $sort: { createdAt: -1 } }, { $limit: 1 }],
              },
            },
          ],
        },
      },
      { $unwind: "$chats" },
      { $unwind: "$chats.lastMsg" },
      {
        $unwind: {
          path: "$chats.unreadMsgCount",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "clientId",
          foreignField: "_id",
          as: "client",
        },
      },
      { $unwind: "$client" },
      {
        $project: {
          roomId: 1,
          _id: 1,
          contractorId: 1,
          jobId: 1,
          proposalId: 1,
          client: {
            id: "$client._id",
            name: "$client.name",
            email: "$client.email",
          },
          lastMessage: "$chats.lastMsg.message",
          unreadMsgCount: "$chats.unreadMsgCount.count",
        },
      },
    ]);
    return { success: true, response };
  } catch (error) {
    console.log(error);
    return { success: false, error: "something went wrong" };
  }
};
