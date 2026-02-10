"use client";

import { useState } from "react";
import { Input } from "@/src/components/common/form";
import { Select } from "@/src/components/common/form/select";
import { Button } from "@/src/components/common/buttons";
import { CreateScheduleDtoFrequency } from "@/src/api/model/createScheduleDtoFrequency";

type Schedule = {
  id: string;
  medicationId: string;
  frequency: CreateScheduleDtoFrequency;
  time: string;
  startDate: string;
  endDate?: string;
};

type Props = {
  medicationId: string;
  schedule?: Schedule;
  onSubmit: (data: Omit<Schedule, "id">) => Promise<void>;
  onCancel: () => void;
};

const frequencyOptions = [
  { value: "DAILY", label: "1 fois par jour" },
  { value: "TWICE_DAILY", label: "2 fois par jour" },
  { value: "THREE_TIMES_DAILY", label: "3 fois par jour" },
];

export function ScheduleForm({
  medicationId,
  schedule,
  onSubmit,
  onCancel,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    frequency: schedule?.frequency || ("DAILY" as CreateScheduleDtoFrequency),
    time: schedule?.time || "08:00",
    startDate:
      schedule?.startDate?.split("T")[0] ||
      new Date().toISOString().split("T")[0],
    endDate: schedule?.endDate?.split("T")[0] || "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({
        medicationId,
        frequency: form.frequency,
        time: form.time,
        startDate: form.startDate,
        endDate: form.endDate || undefined,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        id="frequency"
        label="Fréquence"
        value={form.frequency}
        onChange={(e) =>
          setForm({
            ...form,
            frequency: e.target.value as CreateScheduleDtoFrequency,
          })
        }
        options={frequencyOptions}
      />

      <Input
        id="time"
        label="Heure de prise"
        type="time"
        value={form.time}
        onChange={(e) => setForm({ ...form, time: e.target.value })}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          id="startDate"
          label="Date de début"
          type="date"
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          required
        />
        <Input
          id="endDate"
          label="Date de fin (optionnel)"
          type="date"
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {schedule ? "Mettre à jour" : "Ajouter"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
