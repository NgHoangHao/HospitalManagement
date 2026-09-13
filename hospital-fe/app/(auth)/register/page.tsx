import React from "react";
import { LoginImagePanel } from "@/components/auth/login/LoginImagePanel";
import { RegisterForm } from "@/components/auth/register/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 antialiased">
      <LoginImagePanel />
      <RegisterForm />
    </div>
  );
}
