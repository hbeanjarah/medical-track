"use client";

import { useAuth } from "@/src/hooks/use-auth";
import { Card, CardBody } from "@/src/components/common/cards";
import { useMedicationsControllerFindAll } from "@/src/api/endpoints/medications/medications";
import { useTodaySchedules, TodaySchedule } from "@/src/api/hooks/use-today-schedules";
import { Pill, Clock, Calendar, CheckCircle2, Bell, Loader2 } from "lucide-react";
import Link from "next/link";

const frequencyLabels: Record<string, string> = {
  DAILY: "1x/jour",
  TWICE_DAILY: "2x/jour",
  THREE_TIMES_DAILY: "3x/jour",
};

function formatTime(time: string) {
  return time.slice(0, 5);
}

function isUpcoming(time: string) {
  const now = new Date();
  const [hours, minutes] = time.split(":").map(Number);
  const scheduleTime = new Date();
  scheduleTime.setHours(hours, minutes, 0, 0);
  return scheduleTime > now;
}

function isPast(time: string) {
  const now = new Date();
  const [hours, minutes] = time.split(":").map(Number);
  const scheduleTime = new Date();
  scheduleTime.setHours(hours, minutes, 0, 0);
  return scheduleTime < now;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: medicationsData } = useMedicationsControllerFindAll();
  const { data: todaySchedules, isLoading: schedulesLoading } = useTodaySchedules();

  const medications = (medicationsData as unknown as { id: string }[]) || [];
  const schedules = todaySchedules || [];

  const upcomingSchedules = schedules.filter((s) => isUpcoming(s.time));
  const pastSchedules = schedules.filter((s) => isPast(s.time));

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Bonjour";
    if (hour < 18) return "Bon après-midi";
    return "Bonsoir";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {getGreeting()}
          {user?.firstName ? `, ${user.firstName}` : ""} !
        </h1>
        <p className="text-gray-500 mt-1">
          Voici votre programme de médicaments pour aujourd&apos;hui.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Pill className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Médicaments</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {medications.length}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Rappels aujourd&apos;hui</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {schedules.length}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Bell className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">À venir</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {upcomingSchedules.length}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Today's Schedule */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Programme du jour
          </h2>
          <Link
            href="/medications"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            Voir tous les médicaments
          </Link>
        </div>

        {schedulesLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          </div>
        ) : schedules.length === 0 ? (
          <Card>
            <CardBody>
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun rappel pour aujourd&apos;hui</p>
                <p className="text-gray-400 text-sm mt-1">
                  Ajoutez des rappels à vos médicaments pour les voir ici.
                </p>
                <Link
                  href="/medications"
                  className="inline-block mt-4 text-sm text-blue-600 hover:text-blue-700"
                >
                  Gérer les médicaments
                </Link>
              </div>
            </CardBody>
          </Card>
        ) : (
          <div className="space-y-3">
            {/* Upcoming */}
            {upcomingSchedules.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  À venir
                </p>
                {upcomingSchedules.map((schedule) => (
                  <ScheduleCard key={schedule.id} schedule={schedule} variant="upcoming" />
                ))}
              </div>
            )}

            {/* Past */}
            {pastSchedules.length > 0 && (
              <div className="space-y-2 mt-6">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                  Passés
                </p>
                {pastSchedules.map((schedule) => (
                  <ScheduleCard key={schedule.id} schedule={schedule} variant="past" />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ScheduleCard({
  schedule,
  variant,
}: {
  schedule: TodaySchedule;
  variant: "upcoming" | "past";
}) {
  const isUpcomingVariant = variant === "upcoming";

  return (
    <Card>
      <CardBody>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                isUpcomingVariant ? "bg-blue-100" : "bg-gray-100"
              }`}
            >
              <Clock
                className={`w-6 h-6 ${
                  isUpcomingVariant ? "text-blue-600" : "text-gray-400"
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`text-lg font-semibold ${
                    isUpcomingVariant ? "text-gray-900" : "text-gray-500"
                  }`}
                >
                  {formatTime(schedule.time)}
                </span>
                <span className="text-sm text-gray-400">
                  {frequencyLabels[schedule.frequency] || schedule.frequency}
                </span>
              </div>
              <p
                className={`font-medium ${
                  isUpcomingVariant ? "text-gray-900" : "text-gray-500"
                }`}
              >
                {schedule.medication.name}
              </p>
              <p className="text-sm text-gray-500">
                {schedule.medication.dosage} {schedule.medication.unit}
              </p>
            </div>
          </div>

          {!isUpcomingVariant && (
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              <span className="text-sm font-medium">Pris</span>
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
