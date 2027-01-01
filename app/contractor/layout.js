"use client";

import { authAndGetUser } from "@/helpers/authAndGetUser";
import ContractorProfileCard from "../components/ContractorProfileBar";
import ContractorSidebar from "../components/ContractorSidebar";
import socket from "@/config/socket.config";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import NotificationDrawer from "../components/NotificationDrawer";
import { sideBarDataAction } from "@/serverActions/sideMenuData";
import { ca } from "zod/locales";

export default function ContractorLayout({ children }) {
  const [msgCount, setMsgCount] = useState(0);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  const pathname = usePathname();

  useEffect(() => {
    async function joinRooms() {
      const res = await authAndGetUser();
      if (!res.success) return;
      socket.emit("joinAllRooms", { userId: res.id });
    }
    socket.on("connect", () => {
      console.log(`Connected to server with ID: ${socket.id}`);
      joinRooms();
    });

    if (socket.disconnected) {
      socket.connect();
    } else {
      joinRooms();
    }

    socket.on("connect_error", (e) => console.log("ERR", e.message));
    return () => {
      if (socket.connected) {
        socket.disconnect();
      }
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    const handleReceiveMsg = async () => {
      if (pathname !== "/contractor/chats") {
        toast.info("New message in Chats");
        setMsgCount((prev) => prev + 1);
      }
    };
    socket.on("receiveMsg", handleReceiveMsg);
    return () => {
      socket.off("receiveMsg", handleReceiveMsg);
    };
  }, [pathname]);

  useEffect(() => {
    const handleOnlineDetected = (roomId) =>
      socket.emit("onlineStatusSend", roomId);
    socket.on("onlineUserDetected", handleOnlineDetected);
    return () => {
      socket.off("onlineUserDetected", handleOnlineDetected);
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

  useEffect(() => {
    const call = async () => {
      const result = await sideBarDataAction();
      if (result.success) {
        setNotificationCount(result.notificationCount);
        setMsgCount(result.chatCount);
      }
    };
    call();
  }, []);

  return (
    <div className="min-h-full flex ">
      <ContractorSidebar
        setMsgCount={setMsgCount}
        msgCount={msgCount}
        setIsNotificationOpen={setIsNotificationOpen}
        setNotificationCount={setNotificationCount}
        notificationCount={notificationCount}
      />
      <div className="flex-[80%]">{children}</div>
      {/* <ContractorProfileCard /> */}
      {isNotificationOpen && (
        <NotificationDrawer setIsOpen={setIsNotificationOpen} />
      )}
    </div>
  );
}
