"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useState,
} from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Notification = {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

function formatNotificationTime(
  value: string
) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const now = new Date();

  const difference =
    now.getTime() - date.getTime();

  const minutes = Math.floor(
    difference / 60000
  );

  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes}m ago`;
  }

  const hours = Math.floor(
    minutes / 60
  );

  if (hours < 24) {
    return `${hours}h ago`;
  }

  const days = Math.floor(
    hours / 24
  );

  if (days < 7) {
    return `${days}d ago`;
  }

  return date.toLocaleDateString(
    "en-GH",
    {
      day: "numeric",
      month: "short",
    }
  );
}

export default function NotificationBell() {
  const supabase =
    createSupabaseBrowserClient();

  const [notifications, setNotifications] =
    useState<Notification[]>([]);

  const [unreadCount, setUnreadCount] =
    useState(0);

  const [open, setOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const loadNotifications =
    useCallback(async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setNotifications([]);
          setUnreadCount(0);
          return;
        }

        const {
          data,
          error,
        } = await supabase
          .from("notifications")
          .select(`
            id,
            user_id,
            type,
            title,
            message,
            link,
            is_read,
            created_at
          `)
          .eq("user_id", user.id)
          .order("created_at", {
            ascending: false,
          })
          .limit(20);

        if (error) {
          console.error(
            "LOAD NOTIFICATIONS ERROR:",
            error
          );

          return;
        }

        const loaded =
          (data || []) as Notification[];

        setNotifications(loaded);

        setUnreadCount(
          loaded.filter(
            (notification) =>
              !notification.is_read
          ).length
        );
      } catch (error) {
        console.error(
          "NOTIFICATION LOAD ERROR:",
          error
        );
      }
    }, [supabase]);

  useEffect(() => {
    loadNotifications();

    const timer =
      window.setInterval(() => {
        loadNotifications();
      }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [loadNotifications]);

  async function markAsRead(
    notificationId: string
  ) {
    try {
      const { error } =
        await supabase
          .from("notifications")
          .update({
            is_read: true,
          })
          .eq("id", notificationId);

      if (error) {
        console.error(
          "MARK NOTIFICATION READ ERROR:",
          error
        );

        return;
      }

      setNotifications(
        (current) =>
          current.map(
            (notification) =>
              notification.id ===
              notificationId
                ? {
                    ...notification,
                    is_read: true,
                  }
                : notification
          )
      );

      setUnreadCount(
        (current) =>
          Math.max(0, current - 1)
      );
    } catch (error) {
      console.error(
        "MARK NOTIFICATION ERROR:",
        error
      );
    }
  }

  async function markAllAsRead() {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return;
      }

      const { error } =
        await supabase
          .from("notifications")
          .update({
            is_read: true,
          })
          .eq("user_id", user.id)
          .eq("is_read", false);

      if (error) {
        console.error(
          "MARK ALL NOTIFICATIONS ERROR:",
          error
        );

        return;
      }

      setNotifications(
        (current) =>
          current.map(
            (notification) => ({
              ...notification,
              is_read: true,
            })
          )
      );

      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }

  function handleNotificationClick(
    notification: Notification
  ) {
    if (!notification.is_read) {
      markAsRead(notification.id);
    }

    setOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() =>
          setOpen((current) => !current)
        }
        aria-label="Notifications"
        className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/[0.05]"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.857 17.082a23.848 23.848 0 0 1-5.714 0A3.005 3.005 0 0 0 12 20a3.005 3.005 0 0 0 2.857-2.918ZM18 8.25a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-black text-white shadow-lg shadow-red-500/20">
            {unreadCount > 99
              ? "99+"
              : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <div className="absolute right-0 z-50 mt-3 w-[350px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0b0f10] shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-4">
              <div>
                <h3 className="text-sm font-black text-white">
                  Notifications
                </h3>

                <p className="mt-1 text-[11px] text-slate-600">
                  {unreadCount > 0
                    ? `${unreadCount} unread`
                    : "You're all caught up"}
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  disabled={loading}
                  className="text-[11px] font-bold text-cyan-400 transition hover:text-cyan-300 disabled:opacity-50"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[430px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-2xl">
                    🔔
                  </div>

                  <p className="mt-4 text-sm font-black text-white">
                    No notifications
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-600">
                    New service requests and
                    important updates will appear
                    here.
                  </p>
                </div>
              ) : (
                notifications.map(
                  (notification) => {
                    const content = (
                      <div
                        className={`flex gap-3 px-4 py-4 transition hover:bg-white/[0.03] ${
                          notification.is_read
                            ? ""
                            : "bg-cyan-400/[0.035]"
                        }`}
                      >
                        <div
                          className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            notification.is_read
                              ? "bg-white/[0.05]"
                              : "bg-cyan-400/10"
                          }`}
                        >
                          {notification.type ===
                          "service_request"
                            ? "⚡"
                            : "🔔"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-black text-white">
                              {notification.title}
                            </p>

                            {!notification.is_read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-cyan-400" />
                            )}
                          </div>

                          <p className="mt-1 text-xs leading-5 text-slate-500">
                            {notification.message}
                          </p>

                          <p className="mt-2 text-[10px] font-bold text-slate-700">
                            {formatNotificationTime(
                              notification.created_at
                            )}
                          </p>
                        </div>
                      </div>
                    );

                    if (
                      notification.link
                    ) {
                      return (
                        <Link
                          key={
                            notification.id
                          }
                          href={
                            notification.link
                          }
                          onClick={() =>
                            handleNotificationClick(
                              notification
                            )
                          }
                          className="block border-b border-white/[0.04]"
                        >
                          {content}
                        </Link>
                      );
                    }

                    return (
                      <button
                        type="button"
                        key={
                          notification.id
                        }
                        onClick={() =>
                          handleNotificationClick(
                            notification
                          )
                        }
                        className="block w-full border-b border-white/[0.04] text-left"
                      >
                        {content}
                      </button>
                    );
                  }
                )
              )}
            </div>

            <div className="border-t border-white/[0.06] px-4 py-3">
              <Link
                href="/dashboard"
                onClick={() =>
                  setOpen(false)
                }
                className="block text-center text-xs font-bold text-slate-500 transition hover:text-cyan-400"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}