"use client";

import Link from "next/link";
import {
  FormEvent,
  Suspense,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type Job = {
  id: string;
  customer_id: string;
  electrician_id: string | null;
  service_title: string;
  status: string | null;
};

type Message = {
  id: string;
  job_id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  business_name: string | null;
  avatar_url: string | null;
};

function formatTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("en-GH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-GH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getSupabaseErrorMessage(error: unknown) {
  if (!error) {
    return "Unknown Supabase error.";
  }

  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  const supabaseError = error as {
    message?: string;
    details?: string;
    hint?: string;
    code?: string;
  };

  const parts = [
    supabaseError.message,
    supabaseError.details,
    supabaseError.hint,
    supabaseError.code
      ? `Code: ${supabaseError.code}`
      : "",
  ].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(" — ");
  }

  try {
    return JSON.stringify(error);
  } catch {
    return "Unknown Supabase error.";
  }
}

function MessagesPageContent() {
  const supabase = createSupabaseBrowserClient();
  const searchParams = useSearchParams();

  const selectedJobId =
    searchParams.get("job") || "";

  const [userId, setUserId] =
    useState<string | null>(null);

  const [job, setJob] =
    useState<Job | null>(null);

  const [otherUser, setOtherUser] =
    useState<Profile | null>(null);

  const [messages, setMessages] =
    useState<Message[]>([]);

  const [text, setText] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const [lastChecked, setLastChecked] =
    useState("");

  async function loadConversation() {
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError(
          "Please log in to use messages."
        );

        return;
      }

      setUserId(user.id);

      if (!selectedJobId) {
        setError(
          "No job conversation was selected."
        );

        return;
      }

      const {
        data: jobData,
        error: jobError,
      } = await supabase
        .from("service_requests")
        .select(`
          id,
          customer_id,
          electrician_id,
          service_title,
          status
        `)
        .eq("id", selectedJobId)
        .or(
          `customer_id.eq.${user.id},electrician_id.eq.${user.id}`
        )
        .maybeSingle();

      if (jobError) {
        console.error(
          "MESSAGE JOB ERROR:",
          {
            message: jobError.message,
            details: jobError.details,
            hint: jobError.hint,
            code: jobError.code,
          }
        );

        setError(
          getSupabaseErrorMessage(jobError)
        );

        return;
      }

      if (!jobData) {
        setError(
          "This job was not found or you do not have permission to view it."
        );

        return;
      }

      const loadedJob =
        jobData as Job;

      setJob(loadedJob);

      const otherUserId =
        loadedJob.customer_id === user.id
          ? loadedJob.electrician_id
          : loadedJob.customer_id;

      if (!otherUserId) {
        setOtherUser(null);
      } else {
        const {
          data: profileData,
          error: profileError,
        } = await supabase
          .from("profiles")
          .select(`
            id,
            full_name,
            business_name,
            avatar_url
          `)
          .eq("id", otherUserId)
          .maybeSingle();

        if (profileError) {
          console.error(
            "MESSAGE PROFILE ERROR:",
            {
              message: profileError.message,
              details: profileError.details,
              hint: profileError.hint,
              code: profileError.code,
            }
          );
        }

        setOtherUser(
          profileData as Profile | null
        );
      }

      await loadMessages(
        selectedJobId,
        user.id
      );
    } catch (err) {
      console.error(
        "MESSAGES PAGE ERROR:",
        err
      );

      setError(
        getSupabaseErrorMessage(err)
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadMessages(
    jobId: string,
    currentUserId: string
  ) {
    const {
      data,
      error: messageError,
    } = await supabase
      .from("messages")
      .select(`
        id,
        job_id,
        sender_id,
        receiver_id,
        message,
        is_read,
        created_at
      `)
      .eq("job_id", jobId)
      .order("created_at", {
        ascending: true,
      });

    if (messageError) {
      console.error(
        "LOAD MESSAGES ERROR:",
        {
          message: messageError.message,
          details: messageError.details,
          hint: messageError.hint,
          code: messageError.code,
        }
      );

      setError(
        getSupabaseErrorMessage(
          messageError
        )
      );

      return;
    }

    const loadedMessages =
      (data || []) as Message[];

    setMessages(
      loadedMessages
    );

    setLastChecked(
      new Date().toLocaleTimeString(
        "en-GH",
        {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }
      )
    );

    const unreadIds =
      loadedMessages
        .filter(
          (message) =>
            message.receiver_id ===
              currentUserId &&
            !message.is_read
        )
        .map(
          (message) =>
            message.id
        );

    if (unreadIds.length > 0) {
      const {
        error: readError,
      } = await supabase
        .from("messages")
        .update({
          is_read: true,
        })
        .in("id", unreadIds);

      if (readError) {
        console.error(
          "MARK MESSAGE READ ERROR:",
          {
            message:
              readError.message,
            details:
              readError.details,
            hint:
              readError.hint,
            code:
              readError.code,
          }
        );
      }
    }
  }

  useEffect(() => {
    if (!selectedJobId) {
      setLoading(false);
      setError(
        "No job conversation was selected."
      );

      return;
    }

    loadConversation();
  }, [selectedJobId]);

  useEffect(() => {
    if (
      !selectedJobId ||
      !userId
    ) {
      return;
    }

    const timer =
      window.setInterval(() => {
        loadMessages(
          selectedJobId,
          userId
        );
      }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [
    selectedJobId,
    userId,
  ]);

  async function sendMessage(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const cleanMessage =
      text.trim();

    if (!cleanMessage) {
      return;
    }

    if (!job) {
      setError(
        "No job conversation is active."
      );

      return;
    }

    if (!userId) {
      setError(
        "Please log in again."
      );

      return;
    }

    const receiverId =
      job.customer_id === userId
        ? job.electrician_id
        : job.customer_id;

    if (!receiverId) {
      setError(
        "There is no other participant assigned to this job yet."
      );

      return;
    }

    if (sending) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const {
        error: sendError,
      } = await supabase
        .from("messages")
        .insert({
          job_id: job.id,
          sender_id: userId,
          receiver_id: receiverId,
          message: cleanMessage,
          is_read: false,
        });

      if (sendError) {
        console.error(
          "SEND MESSAGE ERROR:",
          {
            message:
              sendError.message,
            details:
              sendError.details,
            hint:
              sendError.hint,
            code:
              sendError.code,
            fullError:
              sendError,
          }
        );

        setError(
          `Unable to send message: ${getSupabaseErrorMessage(
            sendError
          )}`
        );

        return;
      }

      setText("");

      await loadMessages(
        job.id,
        userId
      );
    } catch (err) {
      console.error(
        "SEND MESSAGE PAGE ERROR:",
        err
      );

      setError(
        `Unable to send message: ${getSupabaseErrorMessage(
          err
        )}`
      );
    } finally {
      setSending(false);
    }
  }

  const groupedMessages =
    useMemo(() => {
      const groups: Record<
        string,
        Message[]
      > = {};

      messages.forEach(
        (message) => {
          const date =
            formatDate(
              message.created_at
            );

          if (!groups[date]) {
            groups[date] = [];
          }

          groups[date].push(
            message
          );
        }
      );

      return Object.entries(groups);
    }, [messages]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl animate-pulse">

          <div className="h-5 w-32 rounded bg-white/10" />

          <div className="mt-6 h-16 w-80 rounded bg-white/10" />

          <div className="mt-8 h-[650px] rounded-3xl bg-white/[0.04]" />

        </div>
      </main>
    );
  }

  if (error && !job) {
    return (
      <main className="min-h-screen bg-[#050708] px-4 py-16 text-white sm:px-6 lg:px-8">

        <div className="mx-auto max-w-2xl">

          <Link
            href="/dashboard"
            className="text-sm font-bold text-cyan-400"
          >
            ← Back to Dashboard
          </Link>

          <div className="mt-10 rounded-3xl border border-red-400/20 bg-red-400/[0.05] px-6 py-16 text-center">

            <div className="text-5xl">
              ⚠️
            </div>

            <h1 className="mt-5 text-3xl font-black">
              Conversation Unavailable
            </h1>

            <p className="mt-3 text-sm leading-6 text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                setLoading(true);
                loadConversation();
              }}
              className="mt-7 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-7 py-4 font-black text-black"
            >
              Try Again
            </button>

          </div>

        </div>

      </main>
    );
  }

  const otherName =
    otherUser?.business_name ||
    otherUser?.full_name ||
    "Electrician";

  return (
    <main className="min-h-screen bg-[#050708] px-4 pb-10 pt-6 text-white sm:px-6 lg:px-8">

      <div className="mx-auto max-w-5xl">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div>

            <Link
              href={
                job?.customer_id === userId
                  ? `/job/${job?.id}`
                  : "/electrician-dashboard"
              }
              className="text-sm font-bold text-slate-500 transition hover:text-cyan-400"
            >
              ← Back to Job
            </Link>

            <div className="mt-5 flex items-center gap-4">

              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-400 to-emerald-400 font-black text-black">

                {otherUser?.avatar_url ? (
                  <img
                    src={
                      otherUser.avatar_url
                    }
                    alt={otherName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  otherName
                    .slice(0, 2)
                    .toUpperCase()
                )}

              </div>

              <div>

                <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-400">
                  ICON Messages
                </p>

                <h1 className="mt-1 text-2xl font-black sm:text-3xl">
                  {otherName}
                </h1>

                <p className="mt-1 text-xs text-slate-600">
                  {job?.service_title}
                </p>

              </div>

            </div>

          </div>

          {job && (
            <span className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-4 py-2 text-xs font-black text-cyan-300">
              Job: {job.id.slice(0, 8)}
            </span>
          )}

        </div>

        {error && job && (
          <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-5 py-4 text-sm leading-6 text-red-300">

            <div className="font-black">
              Message could not be sent
            </div>

            <div className="mt-1">
              {error}
            </div>

          </div>
        )}

        <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.025]">

          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4 sm:px-6">

            <div>

              <p className="text-sm font-black">
                {job?.service_title}
              </p>

              <p className="mt-1 text-xs text-slate-600">
                Messages are connected to this job.
              </p>

            </div>

            <div className="text-xs text-slate-700">
              {lastChecked
                ? `Updated ${lastChecked}`
                : "Loading..."}
            </div>

          </div>

          <div className="h-[520px] overflow-y-auto px-4 py-6 sm:px-6">

            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">

                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-400/10 text-3xl">
                  💬
                </div>

                <h2 className="mt-5 text-xl font-black">
                  Start the conversation
                </h2>

                <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                  Send a message to discuss the electrical work,
                  location, timing or any other details.
                </p>

              </div>
            ) : (
              <div className="space-y-7">

                {groupedMessages.map(
                  ([date, dateMessages]) => (
                    <div key={date}>

                      <div className="mb-5 flex items-center gap-3">

                        <div className="h-px flex-1 bg-white/[0.05]" />

                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                          {date}
                        </span>

                        <div className="h-px flex-1 bg-white/[0.05]" />

                      </div>

                      <div className="space-y-3">

                        {dateMessages.map(
                          (message) => {
                            const mine =
                              message.sender_id ===
                              userId;

                            return (
                              <div
                                key={message.id}
                                className={`flex ${
                                  mine
                                    ? "justify-end"
                                    : "justify-start"
                                }`}
                              >

                                <div
                                  className={`max-w-[85%] sm:max-w-[70%] ${
                                    mine
                                      ? "items-end"
                                      : "items-start"
                                  }`}
                                >

                                  <div
                                    className={`rounded-2xl px-4 py-3 ${
                                      mine
                                        ? "rounded-br-md bg-gradient-to-r from-cyan-400 to-emerald-400 text-black"
                                        : "rounded-bl-md border border-white/[0.07] bg-black/30 text-slate-200"
                                    }`}
                                  >

                                    <p className="whitespace-pre-wrap text-sm leading-6">
                                      {
                                        message.message
                                      }
                                    </p>

                                  </div>

                                  <p
                                    className={`mt-1 px-1 text-[10px] text-slate-700 ${
                                      mine
                                        ? "text-right"
                                        : "text-left"
                                    }`}
                                  >
                                    {formatTime(
                                      message.created_at
                                    )}
                                  </p>

                                </div>

                              </div>
                            );
                          }
                        )}

                      </div>

                    </div>
                  )
                )}

              </div>
            )}

          </div>

          <form
            onSubmit={sendMessage}
            className="border-t border-white/[0.06] p-4 sm:p-5"
          >

            <div className="flex items-end gap-3">

              <textarea
                value={text}
                onChange={(event) => {
                  setText(
                    event.target.value
                  );

                  if (error) {
                    setError("");
                  }
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();

                    const form =
                      event.currentTarget
                        .form;

                    if (form) {
                      form.requestSubmit();
                    }
                  }
                }}
                rows={2}
                placeholder="Type your message..."
                disabled={sending}
                className="min-h-[56px] flex-1 resize-none rounded-2xl border border-white/[0.08] bg-black/30 px-4 py-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-400/40 focus:ring-2 focus:ring-cyan-400/10 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={
                  sending ||
                  !text.trim()
                }
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-4 text-sm font-black text-black transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending
                  ? "Sending..."
                  : "Send"}
              </button>

            </div>

            <p className="mt-2 px-1 text-[10px] text-slate-700">
              Press Enter to send • Shift + Enter for a new line
            </p>

          </form>

        </section>

      </div>

    </main>
  );
}

function MessagesLoading() {
  return (
    <main className="min-h-screen bg-[#050708] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl animate-pulse">

        <div className="h-5 w-32 rounded bg-white/10" />

        <div className="mt-6 h-16 w-80 rounded bg-white/10" />

        <div className="mt-8 h-[650px] rounded-3xl bg-white/[0.04]" />

      </div>
    </main>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<MessagesLoading />}>
      <MessagesPageContent />
    </Suspense>
  );
}