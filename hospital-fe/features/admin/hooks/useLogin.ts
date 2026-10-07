"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoginCredentials } from "@/features/admin/types/auth";
import { authService } from "@/features/admin/services/auth.service";

export function useLogin() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const toggleShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Client-side validation
    if (!emailOrPhone.trim()) {
      setErrorMessage("Email or phone is required.");
      return;
    }

    if (!password) {
      setErrorMessage("Password is required.");
      return;
    }

    setLoading(true);

    try {
      const credentials: LoginCredentials = {
        emailOrPhone,
        password,
        rememberMe,
      };

      const res = await authService.login(credentials);

      if (res.success) {
        // Redirect to admin dashboard on success
        router.push("/admin");
      } else {
        setErrorMessage(res.message || "Invalid email/phone or password.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setErrorMessage("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return {
    emailOrPhone,
    setEmailOrPhone,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    showPassword,
    toggleShowPassword,
    loading,
    errorMessage,
    handleSubmit,
  };
}
