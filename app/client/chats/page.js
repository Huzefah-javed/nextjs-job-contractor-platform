"use client";

import React, { useEffect, useRef, useState } from "react";
import socket from "@/config/socket.config";
import ChatWindow from "./components/chatWindow";
import ChatSidebar from "./components/chatSider";
import { gettingChatsForClients } from "@/serverActions/clientSideChatActions";
import { authAndGetUser } from "@/helpers/authAndGetUser";
import { useSearchParams } from "next/navigation";
import LoadingSpinner from "@/app/loading";
import { toast } from "react-toastify";

export default function MessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [active, setActive] = useState({});
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const convoRef = useRef(conversations);
  useEffect(() => {
    convoRef.current = conversations;
  }, [conversations]);

  const params = useSearchParams();
  const chaIdQuery = params.get("chatId");

  useEffect(() => {
    async function joinRooms() {
      try {
        setLoading(true);
        const res = await authAndGetUser();
        if (!res?.success) {
          toast.error(res?.message || "Failed to authenticate user.");
          return;
        }

        socket.emit("joinAllRooms", { userId: res.id });
      } catch (err) {
        toast.error(err?.message || "Error joining chat rooms.");
      } finally {
        setLoading(false);
      }
    }

    const handleConnect = () => {
      joinRooms();
    };

    socket.on("connect", handleConnect);
    if (socket.connected) joinRooms();

    return () => {
      const roomIds = convoRef.current.map((convo) => convo.roomId);
      socket.emit("OfflineNotifyToAll", roomIds);
      socket.off("connect", handleConnect);
    };
  }, []);

  useEffect(() => {
    const handleReceiveMsg = async (data) => {
      try {
        const res = await authAndGetUser();
        if (!res?.success) {
          toast.error(
            res?.message || "Failed to verify user for incoming message.",
          );
          return;
        }

        if (data.senderId === res.id) {
          setMessages((prev) =>
            prev.map((chat) => {
              if (chat.isSending && chat.isSending === true) {
                return { ...chat, isSending: false };
              }
              return chat;
            }),
          );
        } else {
          const convo = conversations.find(
            (item) => item.roomId === data.roomId,
          );
          if (!convo) return;

          const fil = conversations.filter(
            (item) => item.roomId !== data.roomId,
          );
          const updatedConvo = {
            ...convo,
            lastMessage: data.message,
            unreadMessageCount:
              Object.keys(active).length > 0 && active.roomId === data.roomId
                ? convo.unreadMessageCount
                : (convo.unreadMessageCount || 0) + 1,
          };

          setConversations([updatedConvo, ...fil]);
          if (Object.keys(active).length > 0 && active.roomId === data.roomId) {
            setMessages((prev) => [...prev, data]);
          }
        }
      } catch (err) {
        toast.error(err?.message || "Error handling incoming message.");
      }
    };

    socket.on("receiveMsg", handleReceiveMsg);
    return () => socket.off("receiveMsg", handleReceiveMsg);
  }, [active, conversations]);

  useEffect(() => {
    const handleOfferAction = ({ chatId, msgId, action }) => {
      if (chatId === active.chatId) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg._id === msgId ? { ...msg, offerStatus: action } : msg,
          ),
        );
        toast.success(`Offer ${action}.`);
      }
    };

    socket.on("offerAction", handleOfferAction);
    return () => socket.off("offerAction", handleOfferAction);
  }, [active]);

  useEffect(() => {
    const handleOnlineDetected = (roomId) => {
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
    };

    const handleOnlineReceive = (roomId) => {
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
    };

    const handleOfflineDetected = (roomId) => {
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
    };

    socket.on("onlineUserDetected", handleOnlineDetected);
    socket.on("onlineStatusReceive", handleOnlineReceive);
    socket.on("offlineUserDetected", handleOfflineDetected);

    return () => {
      socket.off("onlineUserDetected", handleOnlineDetected);
      socket.off("onlineStatusReceive", handleOnlineReceive);
      socket.off("offlineUserDetected", handleOfflineDetected);
    };
  }, [active, active.roomId, conversations]);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const result = await gettingChatsForClients();
        if (result?.success) {
          const roomIds = result.response.map((convo) => convo.roomId);
          socket.emit("OnlineNotifyToAll", roomIds);
          const convos = result.response.map((convo) => {
            const obj = {
              chatId: convo.chatId,
              roomId: convo.roomId,
              jobId: convo.jobId,
              proposalId: convo.proposalId,
              clientId: convo.clientId,
              contractorId: convo.contractor._id,
              contractorName: convo.contractor.name,
              lastMessage: convo.lastMessage,
              unreadMessageCount: convo?.unreadMessageCount || 0,
              status: "offline",
            };
            if (chaIdQuery && chaIdQuery === obj.chatId) setActive(obj);
            return obj;
          });

          setConversations(convos);
          toast.success(result.message || "Conversations loaded.");
        } else {
          toast.error(result?.message || "Failed to load conversations.");
        }
      } catch (err) {
        toast.error(err?.message || "Error loading conversations.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [chaIdQuery]);

  return (
    <div className="w-full mx-auto p-6 md:p-5 font-sans space-y-6 bg-slate-50/30 h-[80%] relative">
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
          setConversations={setConversations}
          activeId={active.chatId}
          setActive={setActive}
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
