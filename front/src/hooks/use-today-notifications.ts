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
  acknowledgedAt?: string | null;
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
  /** Derived: true when status is ACKNOWLEDGED */
  takenAt?: string | null;
  /** Derived: true when status is SENT (used as "skipped") */
  skippedAt?: string | null;
};

export function useTodayNotifications() {
  const { data, isLoading, error } = useNotificationsControllerFindToday();

  const rawNotifications = (data as unknown as Notification[]) || [];

  // Derive takenAt/skippedAt from backend fields
  const notifications = rawNotifications.map((n) => ({
    ...n,
    takenAt:
      n.status === "ACKNOWLEDGED" ? (n.acknowledgedAt ?? n.scheduledFor) : null,
    skippedAt: n.status === "SENT" ? n.scheduledFor : null,
  }));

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
