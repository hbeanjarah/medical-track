"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { useAuthControllerRegister } from "@/src/api/endpoints/auth/auth";
import { Input } from "@/src/components/common/form";
import { Button } from "@/src/components/common/buttons";
import { Card, CardBody } from "@/src/components/common/cards";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
  });

  const registerMutation = useAuthControllerRegister({
    mutation: {
      onSuccess: () => {
        router.push("/login");
      },
    },
  });

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    registerMutation.mutate({ data: form });
  };

  const update =
    (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm({ ...form, [field]: e.target.value });
    };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">
        Créer un compte
      </h2>
      <p className="text-slate-500 mb-8">
        Commencez à suivre vos traitements dès maintenant.
      </p>

      {registerMutation.error && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <span>
            {registerMutation.error instanceof Error
              ? registerMutation.error.message
              : "Une erreur est survenue"}
          </span>
        </div>
      )}

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <Input
                id="firstName"
                label="Prénom"
                autoComplete="given-name"
                value={form.firstName}
                onChange={update("firstName")}
              />
              <Input
                id="lastName"
                label="Nom"
                autoComplete="family-name"
                value={form.lastName}
                onChange={update("lastName")}
              />
            </div>

            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              required
            />

            <Input
              id="password"
              label="Mot de passe"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
              minLength={8}
              required
            />

            <Button
              type="submit"
              loading={registerMutation.isPending}
              className="w-full"
            >
              Créer un compte
            </Button>
          </form>
        </CardBody>
      </Card>

      <p className="mt-8 text-center text-sm text-slate-500">
        Avez-vous déjà un compte ?{" "}
        <Link
          href="/login"
          className="text-teal-600 font-medium hover:text-teal-700 transition-colors"
        >
          Se connecter
        </Link>
      </p>
    </div>
  );
}
