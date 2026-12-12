"use client";

import AdminSidebar from "@/app/components/AdminSidebar";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import NotificationDrawer from "../components/NotificationDrawer";
import { useEffect, useState } from "react";
import socket from "@/config/socket.config";
import { toast } from "react-toastify";

export default function AdminLayout({ children }) {
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  useEffect(() => {
    async function joinAdminRoom() {
      const res = await authAndGetUser();
      if (!res.success) return;
      socket.emit("joinAdminRoom");
    }
    socket.on("connect", () => {
      joinAdminRoom();
    });

    if (socket.disconnected) {
      socket.connect();
    } else {
      joinAdminRoom();
    }
    return () => {
      if (socket.connected) {
        socket.disconnect();
      }
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    const handleNotification = async () => {
      toast.info("you have new notification");
      setNotificationCount((prev) => prev + 1);
    };
    socket.on("notification", handleNotification);
    return () => {
      socket.off("notification", handleNotification);
    };
  }, []);

  return (
    <div className="min-h-full flex ">
      <AdminSidebar
        setIsNotificationOpen={setIsNotificationOpen}
        setNotificationCount={setNotificationCount}
        notificationCount={notificationCount}
      />
      <div className="flex-[80%]">{children}</div>
      {isNotificationOpen && (
        <NotificationDrawer setIsOpen={setIsNotificationOpen} />
      )}
    </div>
  );
}
