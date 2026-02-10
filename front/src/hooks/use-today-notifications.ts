"use client";

import { useMemo } from "react";
import {
  useNotificationsControllerFindToday,
  getNotificationsControllerFindTodayQueryKey,
} from "@/src/api/endpoints/notifications/notifications";

export type Notification = {
  id: string;
  scheduledFor: string;
  status: "PENDING" | "SENT" | "FAILED" | "ACKNOWLEDGED";
  takenAt?: string | null;
  skippedAt?: string | null;
  schedule: {
    id: string;
    frequency: string;
    time: string;
    medication: {
      id: string;
      name: string;
      dosage: string;
      unit?: string;
    };
  };
};

export function useTodayNotifications() {
  const { data, isLoading, error } = useNotificationsControllerFindToday();

  const notifications = (data as unknown as Notification[]) || [];

  const derived = useMemo(() => {
    const now = new Date();

    const taken = notifications.filter((n) => n.takenAt != null);
    const skipped = notifications.filter((n) => n.skippedAt != null);
    const pending = notifications.filter(
      (n) => !n.takenAt && !n.skippedAt && new Date(n.scheduledFor) > now,
    );
    const missed = notifications.filter(
      (n) =>
        !n.takenAt &&
        !n.skippedAt &&
        new Date(n.scheduledFor) <= now &&
        n.status === "PENDING",
    );

    const total = notifications.length;
    const acknowledged = taken.length + skipped.length;
    const adherencePercentage = total > 0 ? (acknowledged / total) * 100 : 100;

    return {
      notifications,
      taken,
      skipped,
      pending,
      missed,
      takenCount: taken.length,
      skippedCount: skipped.length,
      pendingCount: pending.length,
      missedCount: missed.length,
      total,
      adherencePercentage,
    };
  }, [notifications]);

  return {
    ...derived,
    isLoading,
    error,
  };
}

export const getTodayNotificationsQueryKey =
  getNotificationsControllerFindTodayQueryKey;
