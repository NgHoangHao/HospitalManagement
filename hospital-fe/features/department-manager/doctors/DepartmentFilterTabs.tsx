"use client";

import React from "react";

interface DepartmentFilterTabsProps {
  departments: string[];
  selectedDepartment: string;
  onSelectDepartment: (dept: string) => void;
}

export function DepartmentFilterTabs({
  departments,
  selectedDepartment,
  onSelectDepartment,
}: DepartmentFilterTabsProps) {
  // Ensure default required tabs exist
  const defaultTabs = [
    "All",
    "General Medicine",
    "Pediatrics",
    "Cardiology",
    "Orthopedics",
    "Dermatology",
    "Neurology",
  ];

  // Merge extra departments naturally
  const allTabs = Array.from(new Set([...defaultTabs, ...departments]));

  return (
    <div className="w-full overflow-x-auto no-scrollbar scroll-smooth py-1">
      <div className="flex items-center gap-2 min-w-max border-b border-border/50 pb-2">
        {allTabs.map((dept) => {
          const isActive = selectedDepartment.toLowerCase() === dept.toLowerCase();
          return (
            <button
              key={dept}
              onClick={() => onSelectDepartment(dept)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-card text-muted-foreground hover:bg-muted hover:text-foreground border border-border/60"
              }`}
              aria-selected={isActive}
              role="tab"
            >
              {dept}
            </button>
          );
        })}
      </div>
    </div>
  );
}
