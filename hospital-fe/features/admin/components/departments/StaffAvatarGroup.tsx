import React from "react";
import { StaffAvatar } from "@/features/admin/types/department";
import { cn } from "@/lib/utils";

interface StaffAvatarGroupProps {
  avatars?: StaffAvatar[];
  staffCount: number;
}

export function StaffAvatarGroup({ avatars, staffCount }: StaffAvatarGroupProps) {
  const defaultAvatars: StaffAvatar[] = [
    { initials: "AH", bgColor: "bg-teal-100", textColor: "text-teal-800" },
    { initials: "RP", bgColor: "bg-amber-100", textColor: "text-amber-800" },
    { initials: "SL", bgColor: "bg-blue-100", textColor: "text-blue-800" },
  ];

  const list = avatars && avatars.length > 0 ? avatars : defaultAvatars;

  return (
    <div className="flex items-center gap-2">
      <div className="flex -space-x-2 overflow-hidden">
        {list.slice(0, 3).map((av, index) => (
          <div
            key={index}
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-white font-bold text-[10px]",
              av.bgColor,
              av.textColor
            )}
          >
            {av.initials}
          </div>
        ))}
      </div>
      <span className="text-xs font-medium text-gray-500">
        {staffCount} Staff
      </span>
    </div>
  );
}
