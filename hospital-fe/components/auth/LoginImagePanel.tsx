"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";

const HOSPITAL_LOGIN_IMAGE =
  "https://images.unsplash.com/photo-1764727291644-5dcb0b1a0375?w=1200&h=900&fit=crop&auto=format";

export function LoginImagePanel() {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative hidden min-h-screen w-full overflow-hidden lg:block">
      <div className="relative h-full w-full overflow-hidden rounded-r-3xl shadow-sm bg-slate-100">
        {!imageError ? (
          <Image
            src={HOSPITAL_LOGIN_IMAGE}
            alt="Hospital reception environment"
            fill
            priority
            sizes="50vw"
            className="object-cover transition-opacity duration-300"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-teal-500/20 to-teal-700/30 text-teal-800 p-8 text-center">
            <Building2 className="h-16 w-16 text-teal-600/70 mb-4" />
            <h3 className="text-2xl font-bold">Medlink Healthcare</h3>
            <p className="text-sm font-medium mt-2 max-w-md opacity-80">
              Integrated Hospital Management SaaS platform for medical professionals and administrative excellence.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
