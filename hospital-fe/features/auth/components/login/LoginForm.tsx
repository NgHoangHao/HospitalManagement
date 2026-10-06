"use client";

import React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { LoginBrand } from "./LoginBrand";
import { PasswordInput } from "./PasswordInput";
import { SocialLoginButton } from "./SocialLoginButton";
import { useLogin } from "@/features/admin/hooks/useLogin";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

export function LoginForm() {
  const {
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
  } = useLogin();

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-[390px] space-y-6">
        {/* Brand Logo */}
        <LoginBrand />

        {/* Welcome Section */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Welcome Back!
          </h1>
          <p className="text-xs text-slate-400 font-normal">
            Sign in to continue to your account
          </p>
        </div>

        {/* Error Alert Message */}
        {errorMessage && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 animate-fadeIn">
            {errorMessage}
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email or Phone Field */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              Email or Phone
            </label>
            <Input
              type="text"
              placeholder="Enter email or phone number"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              className="h-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-[#38BDB3] focus-visible:border-[#38BDB3]"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-[#38BDB3] hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showPassword={showPassword}
              onToggleShowPassword={toggleShowPassword}
              placeholder="Enter password"
            />
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center space-x-2 pt-1">
            <Checkbox
              id="remember-me"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(!!checked)}
              className="rounded-md border-slate-300 data-[state=checked]:bg-[#38BDB3] data-[state=checked]:border-[#38BDB3]"
            />
            <label
              htmlFor="remember-me"
              className="text-xs font-medium text-slate-600 cursor-pointer select-none"
            >
              Remember me
            </label>
          </div>

          {/* Sign In CTA Button */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-sm shadow-sm transition-colors mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing In...
              </span>
            ) : (
              "Sign In"
            )}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 py-1">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">
            Or continue with
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        {/* Google Sign In */}
        <SocialLoginButton
          onClick={() => {
            console.log("Google login initiated");
          }}
        />

        {/* Register Link */}
        <p className="text-center text-xs text-slate-500 font-normal pt-2">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-bold text-[#38BDB3] hover:underline ml-1"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
