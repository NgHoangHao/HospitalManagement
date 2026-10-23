"use client";

import React from "react";
import { DoctorFeedbackItem } from "@/features/department-manager/types/doctor";
import { Star, MoreHorizontal } from "lucide-react";

interface DoctorFeedbackListProps {
  feedbackList: DoctorFeedbackItem[];
}

export function DoctorFeedbackList({ feedbackList }: DoctorFeedbackListProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base text-foreground tracking-tight">Patient Feedback</h3>
        <button
          className="p-1 rounded-lg text-muted-foreground hover:bg-muted cursor-pointer"
          aria-label="Feedback options"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Reviews List */}
      <div className="space-y-3.5 divide-y divide-border/40">
        {feedbackList.map((item, idx) => (
          <div key={item.id} className={`${idx > 0 ? "pt-3.5" : ""} space-y-2`}>
            {/* Patient Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-full bg-secondary text-primary font-bold text-xs flex items-center justify-center border border-primary/20 shrink-0">
                  {item.avatarInitial}
                </div>
                <div>
                  <h4 className="font-bold text-xs text-foreground">{item.patientName}</h4>
                  <span className="text-[10px] text-muted-foreground">{item.date}</span>
                </div>
              </div>

              {/* Star Rating Badge */}
              <div className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span>{item.rating.toFixed(1)}</span>
              </div>
            </div>

            {/* Comment */}
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 pl-1">
              &quot;{item.comment}&quot;
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
