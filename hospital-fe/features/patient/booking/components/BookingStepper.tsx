"use client";

import { Check } from "lucide-react";
import { usePathname } from "next/navigation";

const STEPS = [
  { label: "Department", path: "/patient/appointments/booking" },
  { label: "Date & Time", path: "/patient/appointments/booking/time" },
  { label: "Doctor", path: "/patient/appointments/booking/doctor" },
  { label: "Review", path: "/patient/appointments/booking/review" },
  { label: "Payment", path: "/patient/appointments/booking/payment" },
  { label: "Complete", path: "/patient/appointments/booking/complete" },
];

export function BookingStepper() {
  const pathname = usePathname().replace(/\/$/, "");
  const current = Math.max(
    0,
    STEPS.findIndex((s) => s.path === pathname)
  );

  return (
    <div className="flex items-start w-full mb-8">
      {STEPS.map((step, i) => {
        const done = i < current || current === STEPS.length - 1;
        const active = i === current && !done;
        return (
          <div key={step.label} className="flex-1 flex flex-col items-center relative">
            {i > 0 && (
              <div
                className={`absolute top-3 right-1/2 w-full h-0.5 ${
                  i <= current ? "bg-teal-500" : "bg-slate-200"
                }`}
              />
            )}
            <div
              className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                done
                  ? "bg-teal-500 border-teal-500 text-white"
                  : active
                  ? "bg-teal-500 border-teal-500 text-white"
                  : "bg-white border-slate-200 text-slate-400"
              }`}
            >
              {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </div>
            <span
              className={`mt-1.5 text-[10px] font-medium ${
                active || done ? "text-slate-800" : "text-slate-400"
              }`}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

