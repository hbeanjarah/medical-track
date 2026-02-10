"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Pill, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/src/components/common/buttons";
import { Modal } from "@/src/components/common/modals";
import { SkeletonCard } from "@/src/components/common/feedback/skeleton";
import { EmptyState } from "@/src/components/common/data-display/empty-state";
import { useToast } from "@/src/components/common/feedback/toast";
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

export default function MedicationsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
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
    queryClient.invalidateQueries({
      queryKey: getTodaySchedulesQueryKey(),
    });
    queryClient.invalidateQueries({
      queryKey: getTodayNotificationsQueryKey(),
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
      toast("Médicament mis à jour avec succès.", "success");
    } else {
      const result = await createMutation.mutateAsync({ data: formData });
      const createdMed = result as unknown as Medication;
      invalidate();
      closeModal();
      toast("Médicament ajouté avec succès !", "success");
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
    toast("Rappel configuré avec succès.", "success");
  };

  const skipSchedule = () => {
    setSchedulePromptOpen(false);
    setNewMedication(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer ce médicament ?")) return;
    await deleteMutation.mutateAsync({ id });
    invalidate();
    toast("Médicament supprimé.", "info");
  };

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 w-40 bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-10 w-48 bg-slate-200 rounded-lg animate-pulse" />
        </div>
        <div className="grid gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Médicaments</h1>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un médicament
        </Button>
      </div>

      {medications.length === 0 ? (
        <EmptyState
          icon={Pill}
          title="Aucun médicament"
          description="Ajoutez votre premier médicament pour commencer le suivi de vos traitements."
          action={
            <Button onClick={openCreate}>
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un médicament
            </Button>
          }
        />
      ) : (
        <motion.div
          className="grid gap-6"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {medications.map((med, index) => (
            <motion.div
              key={med.id}
              variants={{
                hidden: { opacity: 0, y: 16 },
                show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
              }}
            >
              <MedicationCard
                medication={med}
                index={index}
                onEdit={() => openEdit(med)}
                onDelete={() => handleDelete(med.id)}
              />
            </motion.div>
          ))}
        </motion.div>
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
          <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl">
            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
              <Pill className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="font-medium text-emerald-900">
                {newMedication?.name} ajouté !
              </p>
              <p className="text-sm text-emerald-700">
                {newMedication?.dosage} {newMedication?.unit}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 bg-teal-50 rounded-xl">
            <Clock className="w-5 h-5 text-teal-600 mt-0.5" />
            <div>
              <p className="font-medium text-teal-900">
                Ajouter un rappel maintenant ?
              </p>
              <p className="text-sm text-teal-700">
                Configurez quand prendre ce médicament pour recevoir des
                notifications.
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
            className="w-full text-center text-sm text-slate-500 hover:text-slate-700 py-2 cursor-pointer transition-colors"
          >
            Passer cette étape <ArrowRight className="w-4 h-4 inline ml-1" />
          </button>
        </div>
      </Modal>
    </div>
  );
}
