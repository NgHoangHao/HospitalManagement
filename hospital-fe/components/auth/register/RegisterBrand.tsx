import React from "react";
import Image from "next/image";

export function RegisterBrand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#38BDB3] text-white shadow-xs">
        <Image src="/icon.png" alt="Logo" width={32} height={32} className="rounded-xl" />
      </div>
      <span className="text-xl font-bold tracking-tight text-slate-800">
        SMARTCARE HMS
      </span>
    </div>
  );
}
