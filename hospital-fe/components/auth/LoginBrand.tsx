import React from "react";
import { Plus } from "lucide-react";

export function LoginBrand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#38BDB3] text-white shadow-xs">
        <Plus className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
      </div>
      <span className="text-xl font-bold tracking-tight text-slate-800">
        Medlink
      </span>
    </div>
  );
}
