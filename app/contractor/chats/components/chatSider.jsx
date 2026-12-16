"use client";

import LoadingSpinner from "@/app/loading";
import { readMsgAction } from "@/serverActions/clientSideChatActions";
import React, { useState } from "react";
import { toast } from "react-toastify";

export default function ChatSidebar({
  conversations,
  activeId,
  setActive,
  setConversations,
}) {
  const handleClick = async (item) => {
    setActive(item);
    const response = await readMsgAction(item.chatId, item.contractorId);
    if (response.success) {
      setConversations((prev) =>
        prev.map((chat) =>
          chat.chatId === item.chatId ? { ...chat, unreadMsgCount: 0 } : chat,
        ),
      );
    }
  };
  return (
    <div className="relative flex h-full w-full flex-1 w- flex-col gap-4 rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="px-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
        Clients chat rooms
      </h2>

      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1">
        {conversations.map((item) => {
          const isActive = item.chatId === activeId;
          const unreadCount = Number(item?.unreadMsgCount) || 0;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                isActive
                  ? "border-emerald-500 bg-slate-50/80 shadow-sm ring-1 ring-emerald-500/20"
                  : "border-slate-200/80 bg-white hover:bg-slate-50/60"
              }`}
            >
              {/* Avatar Container */}
              <div className="relative shrink-0">
                <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-lg font-bold text-slate-700">
                  {item.clientName?.slice(0, 1)?.toUpperCase() || "C"}
                </div>
                {item.status === "online" && (
                  <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="truncate text-xs leading-tight font-bold text-slate-800">
                    {item?.clientName}
                  </h3>
                </div>

                <p
                  className={`mt-0.5 truncate text-[11px] leading-tight ${
                    unreadCount > 0
                      ? "font-semibold text-slate-900"
                      : "text-slate-500"
                  }`}
                >
                  {item?.lastMessage
                    ? item.lastMessage.length > 15
                      ? item.lastMessage.slice(0, 15) + "..."
                      : item.lastMessage
                    : "start conversation"}
                </p>
              </div>

              {unreadCount > 0 && (
                <div className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold tracking-tight text-white shadow-sm">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
