"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
    <Card>
      <CardBody>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Create account
        </h2>

        {(registerMutation.error as { message: string }) && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
            {registerMutation.error instanceof Error
              ? registerMutation.error.message
              : "Something went wrong"}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="firstName"
              label="First name"
              value={form.firstName}
              onChange={update("firstName")}
            />
            <Input
              id="lastName"
              label="Last name"
              value={form.lastName}
              onChange={update("lastName")}
            />
          </div>

          <Input
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={update("email")}
            required
          />

          <Input
            id="password"
            label="Password"
            type="password"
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

        <p className="mt-6 text-center text-sm text-gray-500">
          Avez-vous déjà un compte ?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </CardBody>
    </Card>
  );
}
