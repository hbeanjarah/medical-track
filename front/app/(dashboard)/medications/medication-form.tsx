"use client";

import { useState } from "react";
import { Input } from "@/src/components/common/form";
import { Textarea } from "@/src/components/common/form/textarea";
import { Button } from "@/src/components/common/buttons";

type Medication = {
  id: string;
  name: string;
  description?: string;
  dosage: string;
  unit?: string;
  instructions?: string;
};

type Props = {
  medication?: Medication;
  onSubmit: (data: Omit<Medication, "id">) => Promise<void>;
  onCancel: () => void;
};

export function MedicationForm({ medication, onSubmit, onCancel }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: medication?.name || "",
    description: medication?.description || "",
    dosage: medication?.dosage || "",
    unit: medication?.unit || "",
    instructions: medication?.instructions || "",
  });

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
    } finally {
      setLoading(false);
    }
  };

  const updateInput =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [field]: e.target.value });
    };

  const updateTextarea =
    (field: string) => (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setForm({ ...form, [field]: e.target.value });
    };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="name"
        label="Nom du médicament"
        value={form.name}
        onChange={updateInput("name")}
        required
      />

      <Textarea
        id="description"
        label="Description"
        value={form.description}
        onChange={updateTextarea("description")}
        placeholder="Description du médicament (optionnel)"
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          id="dosage"
          label="Dosage"
          value={form.dosage}
          onChange={updateInput("dosage")}
          placeholder="ex: 500"
          required
        />
        <Input
          id="unit"
          label="Unité"
          value={form.unit}
          onChange={updateInput("unit")}
          placeholder="ex: mg"
        />
      </div>

      <Textarea
        id="instructions"
        label="Instructions"
        value={form.instructions}
        onChange={updateTextarea("instructions")}
        placeholder="ex: Prendre avec de la nourriture"
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {medication ? "Mettre à jour" : "Ajouter"}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
