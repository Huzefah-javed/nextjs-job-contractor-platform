"use server";

import { dbConnect } from "@/config/db.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import Message from "@/schemas/message.schema";
import { ProjectPost } from "@/schemas/project.schema";
import { Proposal } from "@/schemas/proposal.schema";
import mongoose from "mongoose";

export const MessageAction = async (
  chatId,
  message,
  messageType = "message",
) => {
  const res = await authAndGetUser();
  if (!res.success) return { success: false, message: "Unauthorized access" };
  if (res.profileStatus !== "approved")
    return { success: false, message: "you are not approved by admin" };
  const senderId = res.id;

  try {
    await dbConnect();
    if (messageType === "offerMessage") {
      await Message.create({
        chatId,
        offerMessage: message,
        senderId,
        messageType: "offer",
      });
    } else if (messageType === "message") {
      await Message.create({ chatId, message, senderId });
    }
    return { success: true };
  } catch (error) {
    console.log(error);
    return { success: false };
  }
};

export const MessageLoadAction = async (chatId, pageNo = 1) => {
  const res = await authAndGetUser();
  if (!res.success) return { success: false };
  const skip = pageNo * 20 - 20;
  console.log(skip);
  try {
    await dbConnect();
    const chatObjectId = new mongoose.Types.ObjectId(chatId);
    const response = await Message.aggregate([
      { $match: { chatId: chatObjectId } },
      { $sort: { createdAt: -1, _id: -1 } },
      { $skip: skip },
      { $limit: 20 },
      { $sort: { createdAt: 1, _id: 1 } },
    ]);
    return { success: true, response: JSON.parse(JSON.stringify(response)) };
  } catch (error) {
    console.log(error);
    return { success: false };
  }
};

export const MessageOfferDeclineAction = async (msgId, senderId) => {
  if (!msgId) return false;

  const res = await authAndGetUser();
  if (!res.success) return false;
  if (res.id === senderId)
    return { success: false, message: "you are unable to perform this action" };

  try {
    await dbConnect();
    const updatedMessage = await Message.findByIdAndUpdate(msgId, {
      offerStatus: "decline",
    });

    if (!updatedMessage) return false;
    return { success: true };
  } catch (error) {
    console.log(error);
    return false;
  }
};

export const MessageOfferAcceptAction = async (msgId, senderId, projectId) => {
  if (!msgId) return false;

  const res = await authAndGetUser();
  if (!res.success) return false;
  if (res.id === senderId)
    return { success: false, message: "you are unable to perform this action" };

  try {
    await dbConnect();
    const [updatedMessage, res2] = await Promise.all([
      Message.findByIdAndUpdate(msgId, {
        offerStatus: "accepted",
      }),
      ProjectPost.updateOne(
        { _id: projectId },
        { projectPhase: "underEscrow" },
      ),
    ]);

    if (!updatedMessage || res2) return false;
    return { success: true };
  } catch (error) {
    console.log(error);
    return false;
  }
};
