"use client";

import LoadingSpinner from "@/app/loading";
import SetupMilestoneModal from "@/app/components/milestoneSetup";
import socket from "@/config/socket.config";
import { transactionCreationAction } from "@/serverActions/adminTransactionCreation";
import { readMsgAction } from "@/serverActions/clientSideChatActions";
import {
  MessageAction,
  MessageLoadAction,
  MessageOfferAcceptAction,
  MessageOfferDeclineAction,
} from "@/serverActions/messagesAction";
import { ArrowLeft, Check, Loader2, PlusCircle, Send } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { authAndGetUser } from "@/helpers/authAndGetUser";

export default function ChatWindow({
  active,
  setMessages,
  messages,
  setActive,
}) {
  const [inputText, setInputText] = useState("");
  const [projectMilestoneModalStatus, setProjectMilestoneModalStatus] =
    useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchMsgs() {
      try {
        setLoading(true);
        setPage(1);
        const res = await MessageLoadAction(active.chatId, 1);
        console.log(res);
        if (res.success) {
          setMessages(res.response);
          toast.success(res.message || "Messages loaded.");
        } else {
          toast.error(res.message || "Failed to load messages.");
        }
      } catch (e) {
        toast.error(e?.message || "Error loading messages.");
      } finally {
        setLoading(false);
      }
    }
    fetchMsgs();
    return () => readMsgAction(active.chatId, active.clientId);
  }, [active.chatId]);

  const handleLoadMoreMessages = async () => {
    try {
      setIsLoadingMore(true);
      setPage((prev) => prev + 1);
      const res = await MessageLoadAction(active.chatId, page + 1);
      if (res.success) {
        if (res.response?.length !== 0) {
          setMessages((prev) => [...res.response, ...prev]);
          toast.success(res.message || "Loaded more messages.");
        } else {
          toast.error("No more messages.");
        }
      } else {
        toast.error(res.message || "Failed to load more messages.");
      }
    } catch (e) {
      toast.error(e?.message || "Error loading more messages.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    socket.emit("sendMsg", {
      roomId: active.roomId,
      chatId: active.chatId,
      messageType: "message",
      message: inputText,
      senderId: active.clientId,
    });
    setMessages((prev) => [
      ...prev,
      {
        roomId: active.roomId,
        message: inputText,
        senderId: active.clientId,
      },
    ]);
    setInputText("");
  };

  const handleDeclineOffer = async (msgId, senderId) => {
    try {
      setLoading(true);
      const response = await MessageOfferDeclineAction(msgId, senderId);
      if (response.success) {
        socket.emit("offerAction", {
          roomId: active.roomId,
          chatId: active.chatId,
          msgId,
          action: "decline",
        });
        socket.emit("notification", {
          receiverId: active.contractorId,
          msg: "Client has decline your offer !!",
          roomId: active.roomId,
        });
        toast.success(response.message || "Offer declined.");
      } else {
        toast.error(response.message || "failed to decline");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to decline offer.");
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async (milestones, msgId, senderId) => {
    try {
      setProcessingId(msgId);

      const [response, response1] = await Promise.all([
        MessageOfferAcceptAction(msgId, senderId, active.jobId),
        transactionCreationAction({
          milestones,
          senderId,
          clientId: active.clientId,
          contractorId: active.contractorId,
          projectId: active.jobId,
          selectedProposalId: active.proposalId,
        }),
      ]);
      socket.emit("offerAction", {
        roomId: active.roomId,
        chatId: active.chatId,
        msgId,
        action: "accepted",
      });

      setProcessingId(null);

      if (response?.success && response1?.success) {
        toast.success(
          response?.message ||
            response1?.message ||
            "Offer accepted and transaction created.",
        );
        socket.emit("notification", {
          receiverId: active.contractorId,
          msg: "Client has accepted your offer !! Escrow transaction has been created for that",
          roomId: active.roomId,
          link: "/contractor/myProjects",
        });
      } else if (response?.success === false || response1?.success === false) {
        toast.error(
          response?.message ||
            response1?.message ||
            "Failed while accepting offer or creating transaction.",
        );
      } else {
        toast.success("Offer accepted.");
      }
    } catch (error) {
      setProcessingId(null);
      toast.error(error?.message || "Error accepting offer.");
    }
  };

  const chatContainerRef = useRef(null);

  useEffect(() => {
    const container = chatContainerRef.current;

    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages]);

  return (
    <div className="w-full h-full min-h-0 flex-1 border border-slate-200/80 rounded-2xl lg:rounded-[2rem] bg-white p-3.5 sm:p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
      {loading && <LoadingSpinner />}

      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <button
          type="button"
          onClick={() => setActive({})}
          aria-label="Back to conversations"
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 transition-colors hover:border-emerald-500/40 hover:bg-emerald-50 hover:text-emerald-700 lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-sm font-bold text-slate-700">
          {active?.contractorName?.slice(0, 1)?.toUpperCase() ||
            active?.userName?.slice(0, 1)?.toUpperCase() ||
            "C"}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm leading-tight font-bold text-slate-800">
            {active?.contractorName}
          </h2>
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            {active?.status}
          </span>
        </div>
      </div>

      <div
        ref={chatContainerRef}
        className="flex-1 min-h-0 py-4 sm:py-6 overflow-y-auto space-y-4 sm:space-y-5 pr-0.5 sm:pr-1"
      >
        <div className="flex justify-center py-1 sm:py-2 pointer-events-none">
          <button
            type="button"
            onClick={handleLoadMoreMessages}
            disabled={isLoadingMore}
            className="pointer-events-auto bg-white hover:bg-gray-50 disabled:opacity-60 text-gray-700 border border-gray-200 px-4 sm:px-5 py-2 rounded-full text-xs font-semibold shadow-sm hover:shadow transition-all cursor-pointer disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isLoadingMore ? "Loading messages..." : "Load more messages"}
          </button>
        </div>

        {messages &&
          messages?.map((msg) => {
            const isMe = msg.senderId === active.clientId;

            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                {msg.messageType === "offer" ? (
                  <div className="w-full sm:w-auto max-w-[92%] sm:max-w-[75%] lg:max-w-[70%] bg-white border border-slate-200/80 rounded-2xl p-3.5 sm:p-5 shadow-xs space-y-3.5 sm:space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-full">
                        Custom Offer
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        Total: $
                        {msg.offerMessage
                          ?.reduce(
                            (sum, m) => sum + (parseFloat(m.amount) || 0),
                            0,
                          )
                          .toLocaleString()}
                      </span>
                    </div>

                    <div className="space-y-2 sm:space-y-2.5">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Milestones ({msg.offerMessage?.length || 0})
                      </span>
                      {msg.offerMessage?.map((milestone, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2 text-xs font-bold text-slate-800">
                            <span className="break-words min-w-0">
                              {idx + 1}. {milestone.title.split("-")[0]}
                            </span>
                            <span className="text-emerald-600 shrink-0">
                              ${parseFloat(milestone.amount).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between items-center text-[11px] text-slate-500 font-medium">
                            <span>Duration:</span>
                            <span>
                              {milestone.weeks || milestone.deadline} Weeks
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-medium">
                          {msg.timestamp}
                        </span>
                        {isMe && (
                          <span>
                            {msg.isSending ? (
                              <Loader2 className="w-3 h-3 text-slate-400 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3 text-emerald-600" />
                            )}
                          </span>
                        )}
                      </div>

                      {msg.offerStatus === "decline" ? (
                        <div className="px-3.5 py-1.5 bg-red-50 text-red-600 border border-red-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                          <span>Offer Declined</span>
                        </div>
                      ) : msg.offerStatus === "accepted" ? (
                        <div className="px-3.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                          <span>Offer Accepted</span>
                        </div>
                      ) : (
                        !isMe && (
                          <div className="flex items-center gap-2 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() =>
                                handleDeclineOffer &&
                                handleDeclineOffer(msg._id, msg.senderId)
                              }
                              className="flex-1 sm:flex-initial min-h-[36px] px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              className="flex-1 sm:flex-initial min-h-[36px] px-4 py-2 bg-[#11b017] hover:bg-[#0ea013] text-white rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                              onClick={() =>
                                handleAcceptOffer(
                                  msg.offerMessage,
                                  msg._id,
                                  msg.senderId,
                                )
                              }
                              disabled={processingId === msg._id}
                            >
                              {processingId === msg._id
                                ? "Accepting..."
                                : "Accept Offer"}
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-3.5 sm:p-4 rounded-2xl text-xs leading-relaxed break-words ${
                      isMe
                        ? "bg-[#11b017] text-white rounded-br-xs font-normal"
                        : "bg-slate-100/80 text-slate-700 rounded-bl-xs font-normal"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">
                      {msg.message}
                    </p>
                    <div
                      className={`flex items-center justify-end gap-1.5 text-[10px] mt-2 font-medium ${
                        isMe ? "text-emerald-100/80" : "text-slate-400"
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isMe && (
                        <span>
                          {msg.isSending ? (
                            <Loader2 className="w-3 h-3 text-emerald-100 animate-spin" />
                          ) : (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-1.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-slate-100 shrink-0"
      >
        <button
          type="button"
          className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 sm:py-3.5 min-h-[42px] bg-green-50 hover:bg-green-100 text-[#16A34A] border border-green-200/80 rounded-xl sm:rounded-2xl text-xs font-bold transition-all shadow-2xs shrink-0 cursor-pointer"
          title="Create a Custom Offer"
          onClick={() => setProjectMilestoneModalStatus(true)}
        >
          <PlusCircle size={16} className="shrink-0" />
          <span className="hidden sm:inline">Create Offer</span>
        </button>

        <div className="flex-1 min-w-0 relative flex items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="w-full min-h-[42px] py-2.5 sm:py-3.5 px-3.5 sm:px-5 text-xs bg-white border border-slate-200 rounded-xl sm:rounded-2xl focus:outline-none focus:border-slate-300 text-slate-700 placeholder:text-slate-400 shadow-2xs"
          />
        </div>

        <button
          type="submit"
          className="px-4 sm:px-6 py-2.5 sm:py-3.5 min-h-[42px] bg-[#16A34A] hover:bg-green-700 text-white rounded-xl sm:rounded-2xl text-xs font-bold transition-all shadow-2xs flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
        >
          <span>Send</span>
          <Send size={14} className="hidden sm:inline" />
        </button>
      </form>

      {projectMilestoneModalStatus && active && active?.roomId && (
        <SetupMilestoneModal
          onClose={() => setProjectMilestoneModalStatus(false)}
          roomId={active.roomId}
          clientId={active.clientId}
          chatId={active.chatId}
          setMessages={setMessages}
          offerMadeBy={"client"}
        />
      )}
    </div>
  );
}
