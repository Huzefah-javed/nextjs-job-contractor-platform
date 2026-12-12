"use server";

import mongoose from "mongoose";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { dbConnect } from "@/config/db.config";
import Notification from "@/schemas/notification.schema";
import { users } from "@/schemas/user.schema";

export async function fetchNotifications(limit = 10, skip = 0) {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    const safeLimit = Math.min(Math.max(1, Number(limit) || 10), 50);
    const safeSkip = Math.max(0, Number(skip) || 0);

    const receiverId = res.id;

    await dbConnect();
    const docs = await Notification.aggregate([
      {
        $match: {
          receiverId: new mongoose.Types.ObjectId(receiverId),
        },
      },
      {
        $sort: {
          createdAt: -1,
          _id: -1,
        },
      },
      {
        $skip: safeSkip,
      },
      {
        $limit: safeLimit,
      },
      {
        $project: {
          _id: 1,
          receiverId: 1,
          msg: 1,
          link: 1,
          isRead: 1,
          createdAt: 1,
        },
      },
    ]);

    const data = docs.map((doc) => ({
      _id: String(doc._id),
      receiverId: String(doc.receiverId),
      msg: doc.msg,
      link: doc.link ?? null,
      isRead: Boolean(doc.isRead),
      createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    }));

    return { success: true, data };
  } catch (err) {
    console.error("fetchNotifications error:", err);
    return { success: false, message: "something went wrong" };
  }
}

export async function markAllNotificationsRead() {
  try {
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    const receiverId = res.id;

    await dbConnect();

    await Notification.updateMany(
      {
        receiverId: new mongoose.Types.ObjectId(receiverId),
        isRead: false,
      },
      { $set: { isRead: true } },
    );

    return { success: true };
  } catch (err) {
    console.error("markAllNotificationsRead error:", err);
    return { success: false, message: "something went wrong" };
  }
}

export async function markNotificationRead(notificationId) {
  try {
    if (!notificationId || !mongoose.Types.ObjectId.isValid(notificationId)) {
      return { success: false, message: "something went wrong" };
    }
    const res = await authAndGetUser();
    if (!res.success) return { success: false, message: "Unauthorized access" };
    if (res.profileStatus !== "approved")
      return { success: false, message: "you are not approved by admin" };

    const receiverId = res.id;
    await dbConnect();

    await Notification.updateOne(
      {
        _id: new mongoose.Types.ObjectId(notificationId),
        receiverId: new mongoose.Types.ObjectId(receiverId),
      },
      { $set: { isRead: true } },
    );

    return { success: true };
  } catch (err) {
    console.error("markNotificationRead error:", err);
    return { success: false, message: "something went wrong" };
  }
}

export async function createNotification({
  receiverId = null,
  msg,
  link = null,
  forAdmin = false,
}) {
  try {
    if (
      (!receiverId || !mongoose.Types.ObjectId.isValid(receiverId)) &&
      !forAdmin
    ) {
      return { success: false, message: "failed to generate notification" };
    }

    const cleanMsg = typeof msg === "string" ? msg.trim() : "";
    if (!cleanMsg || cleanMsg.length > 500) {
      return { success: false, message: "something went wrong" };
    }

    const cleanLink =
      typeof link === "string" && link.trim().length > 0 ? link.trim() : null;

    await dbConnect();

    let targetReceiverId = receiverId;

    if (forAdmin) {
      const adminDoc = await users
        .findOne({ role: "admin" })
        .select("_id")
        .lean();

      if (!adminDoc?._id) {
        return { success: false, message: "failed to generate notification" };
      }

      targetReceiverId = String(adminDoc._id);
    }

    await Notification.create({
      receiverId: new mongoose.Types.ObjectId(targetReceiverId),
      msg: cleanMsg,
      link: cleanLink,
      isRead: false,
      createdAt: new Date(),
    });

    return { success: true };
  } catch (err) {
    console.error("createNotification error:", err);
    return { success: false, message: "something went wrong" };
  }
}
