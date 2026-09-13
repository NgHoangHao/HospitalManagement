import React from "react";
import { LoginImagePanel } from "@/components/auth/login/LoginImagePanel";
import { LoginForm } from "@/components/auth/login/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 antialiased">
      <LoginImagePanel />
      <LoginForm />
    </div>
  );
}
