import React from "react";
import { LoginImagePanel } from "@/auth/components/login/LoginImagePanel";
import { LoginForm } from "@/auth/components/login/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-2 antialiased">
      <LoginImagePanel />
      <LoginForm />
    </div>
  );
}
