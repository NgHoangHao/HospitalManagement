"use client";

import React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface PasswordInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  placeholder?: string;
  className?: string;
}

export function PasswordInput({
  value,
  onChange,
  showPassword,
  onToggleShowPassword,
  placeholder = "Enter password",
  className,
}: PasswordInputProps) {
  return (
    <div className="relative w-full">
      <Input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          "h-10 pr-10 rounded-xl bg-white border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:ring-[#38BDB3] focus-visible:border-[#38BDB3]",
          className
        )}
      />
      <button
        type="button"
        onClick={onToggleShowPassword}
        aria-label={showPassword ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
      >
        {showPassword ? (
          <EyeOff className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
