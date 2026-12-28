"use client";

import SetupMilestoneModal from "@/app/components/milestoneSetup";
import LoadingSpinner from "@/app/loading";
import socket from "@/config/socket.config";
import { authAndGetUser } from "@/helpers/authAndGetUser";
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
          toast.error("No more messages left.");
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
      senderId: active.contractorId,
    });
    setMessages((prev) => [
      ...prev,
      {
        roomId: active.roomId,
        message: inputText,
        senderId: active.contractorId,
        isSending: true,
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
          roomId:active.roomId,
          chatId: active.chatId,
          msgId,
          action: "decline",
        });
        toast.success(response.message || "Offer declined.");
        socket.emit("notification", {
          receiverId: active.clientId,
          msg: "Contractor has decline your offer !!",
          roomId: active.roomId,
        });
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
      setLoading(true);
      setProcessingId(msgId);
      const [response, response2] = await Promise.all([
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
      if (response?.success && response2?.success) {
        toast.success(
          response?.message ||
            response2?.message ||
            "Offer accepted and transaction created.",
        );
        socket.emit("notification", {
          receiverId: active.clientId,
          msg: "Contractor has accepted your offer !! Escrow transaction has been created for that",
          roomId: active.roomId,
          link: "/client/hiredProjects",
        });
      } else if (response?.success === false || response2?.success === false) {
        toast.error(
          response?.message ||
            response2?.message ||
            "Failed while accepting offer or creating transaction.",
        );
      } else {
        toast.success("Offer accepted.");
      }
    } catch (error) {
      toast.error(error?.message || "Error accepting offer.");
    } finally {
      setLoading(false);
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
    <div className="relative flex h-full w-full min-w-0 flex-3 flex-col justify-between rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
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
          {active?.clientName?.slice(0, 1)?.toUpperCase() ||
            active?.userName?.slice(0, 1)?.toUpperCase() ||
            "C"}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm leading-tight font-bold text-slate-800">
            {active?.clientName}
          </h2>
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            {active?.status}
          </span>
        </div>
      </div>

      <div
        ref={chatContainerRef}
        className="min-h-0 flex-1 space-y-5 overflow-y-auto py-6"
      >
        <div className="pointer-events-none flex justify-center py-2">
          <button
            type="button"
            onClick={handleLoadMoreMessages}
            disabled={isLoadingMore}
            className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2 text-xs font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoadingMore ? "Loading messages..." : "Load more messages"}
          </button>
        </div>

        {messages &&
          messages?.map((msg) => {
            const isMe = msg.senderId === active.contractorId;

            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                {msg.messageType === "offer" ? (
                  <div className="max-w-[85%] space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:max-w-[70%]">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-600 uppercase">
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

                    <div className="space-y-2.5">
                      <span className="block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                        Milestones ({msg.offerMessage?.length || 0})
                      </span>
                      {msg.offerMessage?.map((milestone, idx) => (
                        <div
                          key={idx}
                          className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                            <span>
                              {idx + 1}. {milestone.title.split("-")[0]}
                            </span>
                            <span className="text-emerald-600">
                              ${parseFloat(milestone.amount).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Duration:</span>
                            <span>
                              {milestone.weeks || milestone.deadline} Weeks
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-medium text-slate-400">
                          {msg.timestamp}
                        </span>
                        {isMe && (
                          <span>
                            {msg.isSending ? (
                              <Loader2 className="h-3 w-3 animate-spin text-slate-400" />
                            ) : (
                              <Check className="h-3 w-3 text-emerald-600" />
                            )}
                          </span>
                        )}
                      </div>
                      {msg.offerStatus === "decline" ? (
                        <div className="flex items-center gap-1.5 rounded-xl border border-red-100 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-600">
                          <span>Offer Declined</span>
                        </div>
                      ) : msg.offerStatus === "accepted" ? (
                        <div className="flex items-center gap-1.5 rounded-xl border border-emerald-100 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700">
                          <span>Offer Accepted</span>
                        </div>
                      ) : (
                        !isMe && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleDeclineOffer &&
                                handleDeclineOffer(msg._id, msg.senderId)
                              }
                              className="cursor-pointer rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-600 shadow-2xs transition-all hover:bg-slate-200"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              className="cursor-pointer rounded-xl bg-[#11b017] px-4 py-2 text-xs font-bold text-white shadow-2xs transition-all hover:bg-[#0ea013]"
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
                    className={`max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed ${
                      isMe
                        ? "rounded-br-xs bg-[#11b017] font-normal text-white"
                        : "rounded-bl-xs bg-slate-100/80 font-normal text-slate-700"
                    }`}
                  >
                    <p>{msg.message}</p>
                    <div
                      className={`mt-2 flex items-center justify-end gap-1.5 text-[10px] font-medium ${
                        isMe ? "text-emerald-100/80" : "text-slate-400"
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      {isMe && (
                        <span>
                          {msg.isSending ? (
                            <Loader2 className="h-3 w-3 animate-spin text-emerald-100" />
                          ) : (
                            <Check className="h-3 w-3 text-white" />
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

      <form onSubmit={handleSend} className="flex items-center gap-2 pt-2">
        <button
          type="button"
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border border-green-200/80 bg-green-50 px-4 py-3.5 text-xs font-bold text-[#16A34A] shadow-2xs transition-all hover:bg-green-100"
          title="Create a Custom Offer"
          onClick={() => setProjectMilestoneModalStatus(true)}
        >
          <PlusCircle size={16} />
          <span className="hidden sm:inline">Create Offer</span>
        </button>

        <div className="relative flex flex-1 items-center">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pr-12 pl-5 text-xs text-slate-700 shadow-2xs placeholder:text-slate-400 focus:border-slate-300 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-2xl bg-[#16A34A] px-6 py-3.5 text-xs font-bold text-white shadow-2xs transition-all hover:bg-green-700"
        >
          <span>Send</span>
          <Send size={14} className="hidden sm:inline" />
        </button>
      </form>

      {projectMilestoneModalStatus && active && active?.roomId && (
        <SetupMilestoneModal
          onClose={() => setProjectMilestoneModalStatus(false)}
          roomId={active.roomId}
          contractorId={active.contractorId}
          chatId={active.chatId}
          setMessages={setMessages}
          offerMadeBy={"contractor"}
        />
      )}
    </div>
  );
}
