"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pill, Loader2, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/common/buttons";
import { Modal } from "@/src/components/common/modals";
import { MedicationCard } from "./medication-card";
import { MedicationForm } from "./medication-form";
import { ScheduleForm } from "./schedule-form";
import {
  useMedicationsControllerFindAll,
  useMedicationsControllerCreate,
  useMedicationsControllerUpdate,
  useMedicationsControllerRemove,
  getMedicationsControllerFindAllQueryKey,
} from "@/src/api/endpoints/medications/medications";
import {
  useSchedulesControllerCreate,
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

export default function MedicationsPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Medication | null>(null);
  const [schedulePromptOpen, setSchedulePromptOpen] = useState(false);
  const [newMedication, setNewMedication] = useState<Medication | null>(null);

  const { data, isLoading } = useMedicationsControllerFindAll();
  const createMutation = useMedicationsControllerCreate();
  const updateMutation = useMedicationsControllerUpdate();
  const deleteMutation = useMedicationsControllerRemove();
  const createSchedule = useSchedulesControllerCreate();

  const medications = (data as unknown as Medication[]) || [];

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: getMedicationsControllerFindAllQueryKey(),
    });
  };

  const invalidateSchedules = (medicationId: string) => {
    queryClient.invalidateQueries({
      queryKey: getSchedulesControllerFindByMedicationQueryKey(medicationId),
    });
    // Also invalidate dashboard's today schedules
    queryClient.invalidateQueries({
      queryKey: getTodaySchedulesQueryKey(),
    });
  };

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (med: Medication) => {
    setEditing(med);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
  };

  const handleSubmit = async (formData: Omit<Medication, "id">) => {
    if (editing) {
      await updateMutation.mutateAsync({ id: editing.id, data: formData });
      invalidate();
      closeModal();
    } else {
      const result = await createMutation.mutateAsync({ data: formData });
      const createdMed = result as unknown as Medication;
      invalidate();
      closeModal();
      // Show schedule prompt after creating
      setNewMedication(createdMed);
      setSchedulePromptOpen(true);
    }
  };

  const handleScheduleSubmit = async (data: Omit<Schedule, "id">) => {
    await createSchedule.mutateAsync({ data });
    if (newMedication) {
      invalidateSchedules(newMedication.id);
    }
    setSchedulePromptOpen(false);
    setNewMedication(null);
  };

  const skipSchedule = () => {
    setSchedulePromptOpen(false);
    setNewMedication(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce médicament?")) return;
    await deleteMutation.mutateAsync({ id });
    invalidate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Médicaments</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un médicament
        </Button>
      </div>

      {medications.length === 0 ? (
        <div className="text-center py-12">
          <Pill className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">
            Aucun médicament pour le moment.
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Ajoutez votre premier médicament pour commencer.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {medications.map((med) => (
            <MedicationCard
              key={med.id}
              medication={med}
              onEdit={() => openEdit(med)}
              onDelete={() => handleDelete(med.id)}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? "Modifier le médicament" : "Ajouter un médicament"}
      >
        <MedicationForm
          medication={editing || undefined}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </Modal>

      <Modal
        open={schedulePromptOpen}
        onClose={skipSchedule}
        title="Configurer un rappel"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Pill className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-green-900">
                {newMedication?.name} ajouté !
              </p>
              <p className="text-sm text-green-700">
                {newMedication?.dosage} {newMedication?.unit}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
            <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="font-medium text-blue-900">
                Ajouter un rappel maintenant ?
              </p>
              <p className="text-sm text-blue-700">
                Configurez quand prendre ce médicament pour recevoir des notifications.
              </p>
            </div>
          </div>

          {newMedication && (
            <ScheduleForm
              medicationId={newMedication.id}
              onSubmit={handleScheduleSubmit}
              onCancel={skipSchedule}
            />
          )}

          <button
            onClick={skipSchedule}
            className="w-full text-center text-sm text-gray-500 hover:text-gray-700 py-2"
          >
            Passer cette étape <ArrowRight className="w-4 h-4 inline ml-1" />
          </button>
        </div>
      </Modal>
    </div>
  );
}
