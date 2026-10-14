import React from "react";
import { LoginImagePanel } from "@/auth/components/login/LoginImagePanel";
import { ForgotPasswordForm } from "@/auth/components/forgot-password/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 antialiased">
      <LoginImagePanel />
      <ForgotPasswordForm />
    </div>
  );
}
