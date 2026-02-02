"use client";

import { useState } from "react";
import Link from "next/link";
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
        // Cookie is set by the backend, just trigger auth refresh
        login();
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ data: form });
  };

  return (
    <Card>
      <CardBody>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Se connecter
        </h2>

        {(loginMutation.error as { message?: string })?.message && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
            {(loginMutation.error as { message?: string }).message ||
              "Une erreur est survenue lors de la connexion."}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />

          <Input
            id="password"
            label="Mot de passe"
            type="password"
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

        <p className="mt-6 text-center text-sm text-gray-500">
          Vous n&apos;avez pas de compte ?{" "}
          <Link href="/register" className="text-blue-600 hover:underline">
            S&apos;inscrire
          </Link>
        </p>
      </CardBody>
    </Card>
  );
}
