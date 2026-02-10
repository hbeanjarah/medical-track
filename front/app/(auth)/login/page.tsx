"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/src/hooks/use-auth";
import { useAuthControllerLogin } from "@/src/api/endpoints/auth/auth";
import { Input } from "@/src/components/common/form";
import { Button } from "@/src/components/common/buttons";
import { Card, CardBody } from "@/src/components/common/cards";

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  const loginMutation = useAuthControllerLogin({
    mutation: {
      onSuccess: () => {
        login();
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: form });
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Se connecter</h2>
      <p className="text-slate-500 mb-8">
        Accédez à votre espace de suivi médical.
      </p>

      {(loginMutation.error as { message?: string })?.message && (
        <div className="mb-6 flex items-start gap-3 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <span>
            {(loginMutation.error as { message?: string }).message ||
              "Une erreur est survenue lors de la connexion."}
          </span>
        </div>
      )}

      <Card>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />

            <Input
              id="password"
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

            <Button
              type="submit"
              loading={loginMutation.isPending}
              className="w-full"
            >
              Se connecter
            </Button>
          </form>
        </CardBody>
      </Card>

      <p className="mt-8 text-center text-sm text-slate-500">
        Vous n&apos;avez pas de compte ?{" "}
        <Link
          href="/register"
          className="text-teal-600 font-medium hover:text-teal-700 transition-colors"
        >
          S&apos;inscrire
        </Link>
      </p>
    </div>
  );
}
