import React from "react";
import { LoginImagePanel } from "@/auth/components/login/LoginImagePanel";
import { RegisterForm } from "@/auth/components/register/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 antialiased">
      <LoginImagePanel />
      <RegisterForm />
    </div>
  );
}
