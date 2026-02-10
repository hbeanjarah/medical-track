"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, Clock, Calendar } from "lucide-react";
import { Modal } from "@/src/components/common/modals";
import { Badge } from "@/src/components/common/feedback/badge";
import { ScheduleForm } from "./schedule-form";
import {
  useSchedulesControllerFindByMedication,
  useSchedulesControllerCreate,
  useSchedulesControllerUpdate,
  useSchedulesControllerRemove,
  getSchedulesControllerFindByMedicationQueryKey,
} from "@/src/api/endpoints/schedules/schedules";
import { getTodaySchedulesQueryKey } from "@/src/api/hooks/use-today-schedules";
import { getTodayNotificationsQueryKey } from "@/src/hooks/use-today-notifications";
import type { CreateScheduleDtoFrequency } from "@/src/api/model/createScheduleDtoFrequency";

type Medication = {
  id: string;
  name: string;
  description?: string;
  dosage: string;
  unit?: string;
  instructions?: string;
};

type Schedule = {
  id: string;
  medicationId: string;
  frequency: CreateScheduleDtoFrequency;
  time: string;
  startDate: string;
  endDate?: string;
};

type Props = {
  medication: Medication;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
};

const accentColors = [
  "border-l-teal-500",
  "border-l-violet-500",
  "border-l-amber-500",
  "border-l-rose-500",
  "border-l-sky-500",
];

const frequencyLabels: Record<string, string> = {
  DAILY: "1x/jour",
  TWICE_DAILY: "2x/jour",
  THREE_TIMES_DAILY: "3x/jour",
};

export function MedicationCard({ medication, index, onEdit, onDelete }: Props) {
  const queryClient = useQueryClient();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  const { data: schedulesData } = useSchedulesControllerFindByMedication(
    medication.id,
  );
  const schedules = (schedulesData as unknown as Schedule[]) || [];

  const createSchedule = useSchedulesControllerCreate();
  const updateSchedule = useSchedulesControllerUpdate();
  const deleteSchedule = useSchedulesControllerRemove();

  const accent = accentColors[index % accentColors.length];

  const invalidateSchedules = () => {
    queryClient.invalidateQueries({
      queryKey: getSchedulesControllerFindByMedicationQueryKey(medication.id),
    });
    queryClient.invalidateQueries({
      queryKey: getTodaySchedulesQueryKey(),
    });
    queryClient.invalidateQueries({
      queryKey: getTodayNotificationsQueryKey(),
    });
  };

  const openAddSchedule = () => {
    setEditingSchedule(null);
    setScheduleModalOpen(true);
  };

  const openEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setScheduleModalOpen(true);
  };

  const closeScheduleModal = () => {
    setScheduleModalOpen(false);
    setEditingSchedule(null);
  };

  const handleScheduleSubmit = async (data: Omit<Schedule, "id">) => {
    if (editingSchedule) {
      const { medicationId, ...updateData } = data;
      await updateSchedule.mutateAsync({
        id: editingSchedule.id,
        data: updateData,
      });
    } else {
      await createSchedule.mutateAsync({ data });
    }
    invalidateSchedules();
    closeScheduleModal();
  };

  const handleDeleteSchedule = async (id: string) => {
    if (!confirm("Supprimer ce rappel ?")) return;
    await deleteSchedule.mutateAsync({ id });
    invalidateSchedules();
  };

  return (
    <>
      <div
        className={`bg-white rounded-xl shadow-sm border border-slate-200/60 border-l-4 ${accent} hover:shadow-md transition-shadow duration-200`}
      >
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {medication.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="info">
                  {medication.dosage} {medication.unit}
                </Badge>
              </div>
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity sm:opacity-100">
              <button
                onClick={onEdit}
                className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                title="Modifier"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={onDelete}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {medication.description && (
            <p className="text-sm text-slate-600 mt-3">
              {medication.description}
            </p>
          )}

          {medication.instructions && (
            <p className="text-sm text-slate-500 mt-2 italic">
              {medication.instructions}
            </p>
          )}

          {/* Schedules */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span className="text-sm font-medium text-slate-700">
                  Rappels
                </span>
              </div>
              <button
                onClick={openAddSchedule}
                className="flex items-center gap-1 text-sm text-teal-600 hover:text-teal-700 hover:bg-teal-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </button>
            </div>

            {schedules.length === 0 ? (
              <p className="text-sm text-slate-400 italic">
                Aucun rappel configuré
              </p>
            ) : (
              <div className="space-y-2">
                {schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-center justify-between bg-slate-50 px-3 py-2.5 rounded-xl group"
                  >
                    <div className="flex items-center gap-2.5 text-sm">
                      <Clock className="w-4 h-4 text-teal-500" />
                      <span className="font-medium text-slate-700">
                        {schedule.time}
                      </span>
                      <Badge variant="neutral">
                        {frequencyLabels[schedule.frequency] ||
                          schedule.frequency}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditSchedule(schedule)}
                        className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                        title="Modifier"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={scheduleModalOpen}
        onClose={closeScheduleModal}
        title={editingSchedule ? "Modifier le rappel" : "Ajouter un rappel"}
      >
        <ScheduleForm
          medicationId={medication.id}
          schedule={editingSchedule || undefined}
          onSubmit={handleScheduleSubmit}
          onCancel={closeScheduleModal}
        />
      </Modal>
    </>
  );
}
