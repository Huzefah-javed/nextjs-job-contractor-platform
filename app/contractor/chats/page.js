"use client";

import React, { useEffect, useRef, useState } from "react";
import ChatWindow from "./components/chatWindow";
import ChatSidebar from "./components/chatSider";
import { gettingChatsForContractors } from "@/serverActions/contractorSideChatActions";
import socket from "@/config/socket.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { toast } from "react-toastify";
import LoadingSpinner from "@/app/loading";

export default function MessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState({});
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
<<<<<<< HEAD
    const handleReceive = async (data) => {
      const res = await authAndGetUser();
      if (!res.success) return;

      if (data.senderId === res.id) {
        setMessages((prev) =>
          prev.map((chat) => {
            if (chat.isSending && chat.isSending === true) {
              return { ...chat, isSending: false };
            } else {
              return chat;
            }
          }),
        );
      } else {
        let convo = conversations.filter(
          (item) => item.roomId === data.roomId,
        )[0];

        convo.lastMessage = data.message;
        const fil = conversations.filter((item) => item.roomId !== data.roomId);

        setConversations([convo, ...fil]);

        if (Object.keys(active).length > 0 && active.roomId === data.roomId) {
          setMessages((prev) => [...prev, data]);
        } else {
          convo.unreadMsgCount = convo.unreadMsgCount + 1;
=======
    async function joinRooms() {
      try {
        setLoading(true);
        const res = await authAndGetUser();
        if (!res.success) {
          toast.error(res.message || "Failed to authenticate user.");
          return;
        }
        socket.emit("joinAllRooms", { userId: res.id });
      } catch (error) {
        toast.error(error?.message || "Failed to join chat rooms.");
      } finally {
        setLoading(false);
      }
    }
    socket.on("connect", () => {
      joinRooms();
    });

    if (socket.connected) joinRooms();
    return () => {
      const roomIds = convoRef.current.map((convo) => convo.roomId);
      socket.emit("OfflineNotifyToAll", roomIds);
      socket.off("connect");
    };
  }, []);

  useEffect(() => {
    socket.on("receiveMsg", async (data) => {
      try {
        setLoading(true);
        const res = await authAndGetUser();
        if (!res.success) {
          toast.error(res.message || "Failed to authenticate user.");
          return;
>>>>>>> 10f639f (Build basic rag)
        }

        if (data.senderId === res.id) {
          setMessages((prev) =>
            prev.map((chat) => {
              if (chat.isSending && chat.isSending === true) {
                return { ...chat, isSending: false };
              } else {
                return chat;
              }
            }),
          );
        } else {
          let convo = conversations.filter(
            (item) => item.roomId === data.roomId,
          )[0];

          convo.lastMessage = data.message;
          const fil = conversations.filter(
            (item) => item.roomId !== data.roomId,
          );

          setConversations([convo, ...fil]);

          if (Object.keys(active).length > 0 && active.roomId === data.roomId) {
            setMessages((prev) => [...prev, data]);
          } else {
            convo.unreadMsgCount = convo.unreadMsgCount + 1;
          }
        }
      } catch (error) {
        toast.error(error?.message || "Error handling received message.");
      } finally {
        setLoading(false);
      }
    }
    socket.on("receiveMsg", handleReceive)
    return () => socket.off("receiveMsg", handleReceive);
  }, [active, conversations]);

  useEffect(() => {
    socket.on("onlineUserDetected", (roomId) => {
      const isThere = conversations.find(
        (convo) => convo.roomId === roomId && convo.status === "online",
      );
      if (!isThere) {
        if (active.roomId === roomId) {
          setActive((prev) => ({ ...prev, status: "online" }));
        }
        setConversations((prev) =>
          prev.map((convo) =>
            convo.roomId === roomId ? { ...convo, status: "online" } : convo,
          ),
        );
      }
      socket.emit("onlineStatusSend", roomId);
    });

    socket.on("onlineStatusReceive", (roomId) => {
      const isThere = conversations.find(
        (convo) => convo.roomId === roomId && convo.status === "online",
      );
      if (!isThere) {
        if (active.roomId === roomId) {
          setActive((prev) => ({ ...prev, status: "online" }));
        }
        setConversations((prev) =>
          prev.map((convo) =>
            convo.roomId === roomId ? { ...convo, status: "online" } : convo,
          ),
        );
      }
    });

    socket.on("offlineUserDetected", (roomId) => {
      const isThere = conversations.find(
        (convo) => convo.roomId === roomId && convo.status === "offline",
      );
      if (!isThere) {
        if (active.roomId === roomId) {
          setActive((prev) => ({ ...prev, status: "offline" }));
        }
        setConversations((prev) =>
          prev.map((convo) =>
            convo.roomId === roomId ? { ...convo, status: "offline" } : convo,
          ),
        );
      }
    });
  }, [active, active.roomId]);

  useEffect(() => {
    socket.on("offerAction", ({ chatId, msgId, action }) => {
<<<<<<< HEAD
      console.log(chatId === active.chatId, chatId, active.chatId);
=======
>>>>>>> 10f639f (Build basic rag)
      if (chatId === active.chatId) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg._id === msgId ? { ...msg, offerStatus: action } : msg,
          ),
        );
      }
    });
  }, [active]);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await gettingChatsForContractors();
        if (result.success) {
          const roomIds = result.response.map((convo) => convo.roomId);

          socket.emit("OnlineNotifyToAll", roomIds);
          const convos = result.response.map((convo) => {
            return {
              chatId: convo._id,
              roomId: convo.roomId,
              jobId: convo.jobId,
              proposalId: convo.proposalId,
              contractorId: convo.contractorId,
              clientName: convo.client.name,
              clientId: convo.client.id,
              lastMessage: convo.lastMessage || "start conversation",
              unreadMsgCount: convo?.unreadMsgCount || 0,
              status: "offline",
            };
          });

          setConversations(convos);
          toast.success(result.message || "Conversations loaded successfully.");
        } else {
          toast.error(result.message || "Failed to load conversations.");
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
        toast.error(error?.message || "Error loading conversations.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="w-full mx-auto p-6 md:p-5 font-sans space-y-6 bg-slate-50/30 h-[80%]">
      {loading && <LoadingSpinner />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Messages
          </h1>
          <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase mt-1">
            YOU HAVE 6 UNREAD MESSAGES.
          </p>
        </div>

        <button
          type="button"
          className="px-6 py-2.5 bg-[#11b017] hover:bg-[#0ea013] text-white font-bold text-xs rounded-2xl transition-all shadow-sm"
        >
          Open Inbox
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 w-full min-h-screen max-h-screen">
        <ChatSidebar
          conversations={conversations}
          activeId={active.chatId}
          setActive={setActive}
          setConversations={setConversations}
        />
        {!active.chatId ? (
          <div className="flex-2 text-slate-400 border flex justify-center items-center border-slate-200/80 rounded-[2rem] bg-white p-6 shadow-sm flex-col relative">
            Open chat to message
          </div>
        ) : (
          <ChatWindow
            active={active}
            setMessages={setMessages}
            messages={messages}
          />
        )}
      </div>
    </div>
  );
}
