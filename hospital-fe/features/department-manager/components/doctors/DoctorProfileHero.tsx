"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { DoctorDetail } from "@/features/department-manager/types/doctor";

interface DoctorProfileHeroProps {
  doctor: DoctorDetail;
}

export function DoctorProfileHero({ doctor }: DoctorProfileHeroProps) {
  const [imgError, setImgError] = useState(false);

  // A doctor can get a new avatar after an edit; retry the image then.
  useEffect(() => {
    setImgError(false);
  }, [doctor.avatar]);

  const initials = doctor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  const isAvailable = doctor.status === "Available";

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
      {/* Top Warm Coral Backdrop Frame */}
      <div className="coral-hero-bg h-28 relative flex justify-center items-end pb-0">
        <span className="absolute top-3 left-4 rounded-full bg-white/20 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white tracking-wide">
          #{doctor.id}
        </span>
      </div>

      {/* Avatar & Main Information Container */}
      <div className="px-5 pb-6 pt-0 flex flex-col items-center text-center relative -mt-12">
        {/* Doctor Photo Frame */}
        <div className="relative h-24 w-24 rounded-full overflow-hidden border-4 border-card bg-secondary shadow-md flex items-center justify-center mb-3">
          {!imgError && doctor.avatar ? (
            <Image
              src={doctor.avatar}
              alt={doctor.name}
              fill
              unoptimized
              className="object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-2xl font-bold text-primary">{initials}</span>
          )}
        </div>

        <h2 className="text-xl font-bold text-foreground tracking-tight">{doctor.name}</h2>
        <p className="text-xs font-medium text-muted-foreground mt-0.5">{doctor.department}</p>

        {/* Metadata Badges Strip */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4 w-full">
          <div className="rounded-xl bg-muted/60 px-3 py-1.5 text-[11px] font-semibold text-foreground">
            <span className="text-muted-foreground mr-1">Specialty:</span>
            <span>{doctor.specialty}</span>
          </div>

          <div className="rounded-xl bg-muted/60 px-3 py-1.5 text-[11px] font-semibold text-foreground">
            <span className="text-muted-foreground mr-1">Exp:</span>
            <span>{doctor.experienceYears}+ yrs</span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold ${isAvailable ? "bg-status-available" : "bg-status-unavailable"
              }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${isAvailable ? "bg-[#00BBA7] animate-pulse" : "bg-[#E05252]"
                }`}
            />
            <span>{isAvailable ? "Active" : "Unavailable"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
