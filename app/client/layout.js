"use client";

import { usePathname } from "next/navigation";
import ClientSidebar from "../components/ClientSidebar";
import { useEffect, useState } from "react";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import socket from "@/config/socket.config";
import { toast } from "react-toastify";

export default function ClientLayout({ children }) {
  const [msgCount, setMsgCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    async function joinRooms() {
      const res = await authAndGetUser();
      if (!res.success) return;
      socket.emit("joinAllRooms", { userId: res.id });
    }
    socket.on("connect", () => {
      joinRooms();
    });

    if (socket.disconnected) {
      socket.connect();
    } else {
      joinRooms();
    }
    return () => {
      if (socket.connected) {
        socket.disconnect();
      }
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    const handleReceiveMsg = async () => {
      if (pathname !== "/client/chats") {
        toast.info("New message in Chats");
        setMsgCount((prev) => prev + 1);
      }
    };
    socket.on("receiveMsg", handleReceiveMsg);
    return () => socket.off("receiveMsg", handleReceiveMsg);
  }, [pathname]);

  return (
    <div className="min-h-full flex gap-4 ">
      <ClientSidebar msgCount={msgCount} setMsgCount={setMsgCount} />
      <div className="flex-[80%]">{children}</div>
      {/* <ClientProfileCard /> */}
    </div>
  );
}
