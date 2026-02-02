"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, Clock, Calendar } from "lucide-react";
import { Card, CardBody } from "@/src/components/common/cards";
import { Modal } from "@/src/components/common/modals";
import { ScheduleForm } from "./schedule-form";
import {
  useSchedulesControllerFindByMedication,
  useSchedulesControllerCreate,
  useSchedulesControllerUpdate,
  useSchedulesControllerRemove,
  getSchedulesControllerFindByMedicationQueryKey,
} from "@/src/api/endpoints/schedules/schedules";
import { getTodaySchedulesQueryKey } from "@/src/api/hooks/use-today-schedules";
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
  onEdit: () => void;
  onDelete: () => void;
};

const frequencyLabels: Record<string, string> = {
  DAILY: "1x/jour",
  TWICE_DAILY: "2x/jour",
  THREE_TIMES_DAILY: "3x/jour",
};

export function MedicationCard({ medication, onEdit, onDelete }: Props) {
  const queryClient = useQueryClient();
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);

  const { data: schedulesData } = useSchedulesControllerFindByMedication(medication.id);
  const schedules = (schedulesData as unknown as Schedule[]) || [];

  const createSchedule = useSchedulesControllerCreate();
  const updateSchedule = useSchedulesControllerUpdate();
  const deleteSchedule = useSchedulesControllerRemove();

  const invalidateSchedules = () => {
    queryClient.invalidateQueries({
      queryKey: getSchedulesControllerFindByMedicationQueryKey(medication.id),
    });
    // Also invalidate dashboard's today schedules
    queryClient.invalidateQueries({
      queryKey: getTodaySchedulesQueryKey(),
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
      // Don't send medicationId when updating
      const { medicationId, ...updateData } = data;
      await updateSchedule.mutateAsync({ id: editingSchedule.id, data: updateData });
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
      <Card>
        <CardBody>
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium text-gray-900">{medication.name}</h3>
              <p className="text-sm text-gray-500 mt-1">
                {medication.dosage} {medication.unit}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                onClick={onEdit}
                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Modifier"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={onDelete}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Supprimer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {medication.description && (
            <p className="text-sm text-gray-600 mt-3">{medication.description}</p>
          )}

          {medication.instructions && (
            <p className="text-sm text-gray-500 mt-2 italic">
              {medication.instructions}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Rappels</span>
              </div>
              <button
                onClick={openAddSchedule}
                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Ajouter
              </button>
            </div>

            {schedules.length === 0 ? (
              <p className="text-sm text-gray-400 italic">Aucun rappel configuré</p>
            ) : (
              <div className="space-y-2">
                {schedules.map((schedule) => (
                  <div
                    key={schedule.id}
                    className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="font-medium text-gray-700">{schedule.time}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-500">
                        {frequencyLabels[schedule.frequency] || schedule.frequency}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditSchedule(schedule)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="Modifier"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSchedule(schedule.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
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
        </CardBody>
      </Card>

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
