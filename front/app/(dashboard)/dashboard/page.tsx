"use client";

import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Pill, CheckCircle2, Clock, Plus, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/src/hooks/use-auth";
import {
  useTodayNotifications,
  getTodayNotificationsQueryKey,
  Notification,
} from "@/src/hooks/use-today-notifications";
import { useMedicationsControllerFindAll } from "@/src/api/endpoints/medications/medications";
import {
  useNotificationsControllerMarkAsTaken,
  useNotificationsControllerMarkAsSkipped,
} from "@/src/api/endpoints/notifications/notifications";
import { ProgressRing } from "@/src/components/common/feedback/progress-ring";
import { StatCard } from "@/src/components/common/data-display/stat-card";
import { Timeline } from "@/src/components/common/data-display/timeline";
import { Badge } from "@/src/components/common/feedback/badge";
import { SkeletonCard } from "@/src/components/common/feedback/skeleton";
import { useToast } from "@/src/components/common/feedback/toast";
import { Card, CardBody } from "@/src/components/common/cards";

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

function formatDate() {
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function getNotificationStatus(
  n: Notification,
): "success" | "warning" | "danger" | "neutral" {
  if (n.takenAt) return "success";
  if (n.skippedAt) return "neutral";
  if (new Date(n.scheduledFor) <= new Date()) return "danger";
  return "warning";
}

function getStatusLabel(n: Notification) {
  if (n.takenAt) return { text: "Pris", variant: "success" as const };
  if (n.skippedAt) return { text: "Passé", variant: "neutral" as const };
  if (new Date(n.scheduledFor) <= new Date())
    return { text: "Manqué", variant: "danger" as const };
  return { text: "À venir", variant: "warning" as const };
}

export default function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: medicationsData } = useMedicationsControllerFindAll();
  const {
    notifications,
    adherencePercentage,
    takenCount,
    pendingCount,
    missedCount,
    isLoading,
  } = useTodayNotifications();

  const medications = (medicationsData as unknown as { id: string }[]) || [];

  const markTaken = useNotificationsControllerMarkAsTaken({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getTodayNotificationsQueryKey(),
        });
        toast("Médicament marqué comme pris !", "success");
      },
    },
  });

  const markSkipped = useNotificationsControllerMarkAsSkipped({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getTodayNotificationsQueryKey(),
        });
        toast("Médicament passé.", "info");
      },
    },
  });

  const remaining = pendingCount + missedCount;

  const timelineItems = notifications
    .sort(
      (a, b) =>
        new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime(),
    )
    .map((n) => {
      const status = getNotificationStatus(n);
      const label = getStatusLabel(n);
      const canAct = !n.takenAt && !n.skippedAt;

      return {
        id: n.id,
        time: formatTime(n.scheduledFor),
        status,
        content: (
          <Card className="!shadow-none">
            <CardBody className="!p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900 truncate">
                      {n.schedule.medication.name}
                    </span>
                    <Badge variant={label.variant}>{label.text}</Badge>
                  </div>
                  <p className="text-sm text-slate-500">
                    {n.schedule.medication.dosage} {n.schedule.medication.unit}
                  </p>
                </div>
                {canAct && (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => markTaken.mutate({ id: n.id })}
                      disabled={markTaken.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Pris</span>
                    </button>
                    <button
                      onClick={() => markSkipped.mutate({ id: n.id })}
                      disabled={markSkipped.isPending}
                      className="px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Passer
                    </button>
                  </div>
                )}
              </div>
            </CardBody>
          </Card>
        ),
      };
    });

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Greeting + Date */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Bonjour{user?.firstName ? `, ${user.firstName}` : ""} !
        </h1>
        <p className="text-slate-500 mt-1 capitalize">{formatDate()}</p>
        <p className="text-sm text-slate-400 mt-0.5">
          Suivez bien votre programme aujourd&apos;hui.
        </p>
      </div>

      {/* Adherence Ring + Stats Row */}
      <motion.div
        className="flex flex-col sm:flex-row items-center gap-6"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <ProgressRing percentage={adherencePercentage} size={130} />
        <motion.div
          className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } },
          }}
        >
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
          >
            <StatCard
              icon={Pill}
              label="Médicaments"
              value={medications.length}
              color="teal"
            />
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
          >
            <StatCard
              icon={CheckCircle2}
              label="Pris aujourd'hui"
              value={takenCount}
              color="emerald"
            />
          </motion.div>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              show: { opacity: 1, y: 0 },
            }}
          >
            <StatCard
              icon={Clock}
              label="Restants"
              value={remaining}
              color={remaining > 0 ? "amber" : "teal"}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Today's Timeline */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Programme du jour
          </h2>
          <Link
            href="/medications"
            className="text-sm text-teal-600 hover:text-teal-700 font-medium transition-colors"
          >
            Voir les médicaments
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : timelineItems.length === 0 ? (
          <Card>
            <CardBody>
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">
                  Aucun rappel pour aujourd&apos;hui
                </p>
                <p className="text-slate-400 text-sm mt-1">
                  Ajoutez des rappels à vos médicaments pour les voir ici.
                </p>
                <Link
                  href="/medications"
                  className="inline-block mt-4 text-sm text-teal-600 hover:text-teal-700 font-medium"
                >
                  Gérer les médicaments
                </Link>
              </div>
            </CardBody>
          </Card>
        ) : (
          <Timeline items={timelineItems} />
        )}
      </div>

      {/* Quick Actions */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } },
        }}
      >
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0 },
          }}
        >
          <Link href="/medications">
            <Card className="group cursor-pointer">
              <CardBody className="!p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
                      <Plus className="w-5 h-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        Ajouter un médicament
                      </p>
                      <p className="text-sm text-slate-500">
                        Nouveau traitement
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-teal-600 transition-colors" />
                </div>
              </CardBody>
            </Card>
          </Link>
        </motion.div>
        <motion.div
          variants={{
            hidden: { opacity: 0, y: 12 },
            show: { opacity: 1, y: 0 },
          }}
        >
          <Link href="/medications">
            <Card className="group cursor-pointer">
              <CardBody className="!p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                      <Pill className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        Mes médicaments
                      </p>
                      <p className="text-sm text-slate-500">Voir et gérer</p>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                </div>
              </CardBody>
            </Card>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
