"use client";

import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/serverActions/notificationActions";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

export default function NotificationDrawer({ setIsOpen }) {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const pageSize = 10;

  useEffect(() => {
    async function loadInitialNotifications() {
      setIsLoading(true);
      try {
        const res = await fetchNotifications(pageSize, 0);
        const list = res?.success && Array.isArray(res.data) ? res.data : [];
        setNotifications(list);
        setHasMore(list.length === pageSize);
      } finally {
        setIsLoading(false);
      }
    }

    loadInitialNotifications();
  }, []);

  async function handleLoadMore() {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const res = await fetchNotifications(pageSize, notifications.length);
      const list = res?.success && Array.isArray(res.data) ? res.data : [];
      setNotifications((prev) => [...prev, ...list]);
      setHasMore(list.length === pageSize);
    } finally {
      setIsLoadingMore(false);
    }
  }

  async function handleReadAll() {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));

    try {
      await markAllNotificationsRead();
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  }

  async function handleItemClick(item) {
    const targetId = item._id || item.id;

    setNotifications((prev) =>
      prev.map((n) =>
        (n._id || n.id) === targetId ? { ...n, isRead: true } : n,
      ),
    );

    try {
      if (targetId) {
        await markNotificationRead(targetId);
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }

    if (item.link) {
      window.location.assign(item.link);
    }
  }

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <div
      className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px]"
      aria-hidden="true"
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen(false);
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        aria-label="Notifications"
        className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-zinc-200 bg-white text-zinc-900 shadow-2xl sm:w-80 lg:w-[25vw]"
      >
        <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700 transition-colors hover:border-[#22C55E]/50 hover:bg-[#22C55E]/10 hover:text-[#22C55E] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-semibold tracking-tight">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[11px] font-semibold text-[#22C55E]">
                {unreadCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleReadAll}
            className="cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-[#22C55E] transition-colors hover:bg-[#22C55E]/10"
          >
            Read all notification
          </button>
        </div>

        <div className="flex-1 divide-y divide-zinc-200/70 overflow-y-auto">
          {isLoading ? (
            <div className="flex h-full items-center justify-center px-6 py-12 text-xs text-zinc-500">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-600">
                No notifications yet
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                New updates will appear here.
              </p>
            </div>
          ) : (
            <>
              {notifications.map((item) => {
                const isUnread = !item.isRead;
                const formattedDate = item.createdAt
                  ? new Date(item.createdAt).toLocaleString()
                  : "";

                return (
                  <div
                    key={item._id}
                    onClick={() => handleItemClick(item)}
                    className={`group flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors ${
                      isUnread
                        ? "bg-zinc-200/85 hover:bg-zinc-200"
                        : "bg-white hover:bg-zinc-50"
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                        isUnread ? "bg-[#22C55E]" : "bg-transparent"
                      }`}
                    />

                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-xs leading-5 break-words ${
                          isUnread
                            ? "font-semibold text-zinc-950"
                            : "font-normal text-zinc-600"
                        }`}
                      >
                        {item.msg}
                      </p>

                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-zinc-400">
                          {formattedDate}
                        </span>

                        {item.link && (
                          <span className="text-[11px] font-medium text-[#22C55E] opacity-80 group-hover:opacity-100">
                            Open →
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {hasMore && (
                <div className="bg-white p-3">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                    className="w-full cursor-pointer rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-800 transition-colors hover:border-[#22C55E]/50 hover:bg-[#22C55E]/10 hover:text-[#22C55E] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isLoadingMore ? "Loading..." : "Load more"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
