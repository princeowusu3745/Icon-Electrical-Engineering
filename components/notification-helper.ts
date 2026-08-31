"use client";

import { createSupabaseBrowserClient } from "@/lib/supabase-client";

type CreateNotificationInput = {
  userId: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
};

export async function createNotification({
  userId,
  type,
  title,
  message,
  link = null,
}: CreateNotificationInput) {
  if (!userId) {
    console.error("CREATE NOTIFICATION: Missing user ID");
    return {
      success: false,
      error: "Missing user ID",
    };
  }

  const supabase = createSupabaseBrowserClient();

  try {
    const { error } = await supabase
      .from("notifications")
      .insert({
        user_id: userId,
        type,
        title,
        message,
        link,
        is_read: false,
      });

    if (error) {
      console.error(
        "CREATE NOTIFICATION ERROR:",
        {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
        }
      );

      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: true,
      error: null,
    };
  } catch (error) {
    console.error(
      "CREATE NOTIFICATION EXCEPTION:",
      error
    );

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unknown notification error",
    };
  }
}