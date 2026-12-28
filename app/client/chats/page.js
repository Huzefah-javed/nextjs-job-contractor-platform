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

  const params = useSearchParams();
  const chaIdQuery = params.get("chatId");

  useEffect(() => {
    const handleReceive = async (data) => {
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

    socket.on("receiveMsg", handleReceive);
    return () => socket.off("receiveMsg", handleReceive);
  }, [active, conversations]);

  useEffect(() => {
    const handleOfferAction = ({ chatId, msgId, action }) => {
      console.log({ chatId, msgId, action });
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
  }, [active, messages]);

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
    <div className="w-full mx-auto p-3 sm:p-5 md:p-6 font-sans space-y-3 sm:space-y-5 bg-slate-50/30 min-h-screen lg:min-h-[80%] relative flex flex-col">
      {loading && <LoadingSpinner />}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Messages
          </h1>
        </div>
      </div>
      {/* WhatsApp-Style Split Container */}
      <div className="flex h-[calc(100vh-9rem)] min-h-[520px] w-full flex-row items-stretch gap-3 overflow-hidden">
        {/* Sidebar Pane: Full-screen on mobile when no chat active; left column on lg+ */}
        <div
          className={`${
            active?.chatId ? "hidden lg:flex" : "flex"
          } h-full w-full flex-1`}
        >
          <ChatSidebar
            conversations={conversations}
            setConversations={setConversations}
            activeId={active.chatId}
            setActive={setActive}
          />
        </div>

        <div
          className={`${
            active.chatId ? "flex justify-start" : "hidden lg:flex"
          } h-full min-w-0 flex-3`}
        >
          {!active.chatId ? (
            <div className="hidden lg:flex flex-1 min-w-0 text-slate-400 text-sm font-medium border justify-center items-center border-slate-200/80 rounded-[2rem] bg-white p-6 shadow-sm flex-col relative">
              Open chat to message
            </div>
          ) : (
            <ChatWindow
              active={active}
              setMessages={setMessages}
              messages={messages}
              setActive={setActive}
            />
          )}
        </div>
      </div>
    </div>
  );
}
