"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { CalendarToolbar } from "@/admin/components/calendar/CalendarToolbar";
import { CalendarGrid } from "@/admin/components/calendar/CalendarGrid";
import { ScheduleDetailDialog } from "@/admin/components/calendar/ScheduleDetailDialog";
import { NewScheduleDialog } from "@/admin/components/calendar/NewScheduleDialog";
import { useCalendar } from "@/features/admin/hooks/useCalendar";
import { cn } from "@/lib/utils";

export default function CalendarPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    selectedRoom,
    currentWeekStart,
    viewMode,
    setViewMode,
    selectedDayDate,
    setSelectedDayDate,
    schedules,
    daySlotsInfo,
    weekTotalSlots,
    monSlotCount,
    handleNavigateWeek,
    selectedSchedule,
    isDetailOpen,
    setIsDetailOpen,
    handleOpenDetail,
    isNewScheduleOpen,
    setIsNewScheduleOpen,
    handleAddSchedule,
    handleDeleteSchedule,
  } = useCalendar();

  return (
    <div className="min-h-screen bg-[#FAFCFF] font-sans antialiased text-gray-900 flex flex-col">
      {/* Fixed Left Sidebar */}
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-4">
          {/* Section 1: Page Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Room Schedule
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Manage room reservations, doctor duty shifts, and clinical schedules
              </p>
            </div>
          </div>

          {/* Section 2: Calendar Toolbar */}
          <CalendarToolbar
            rooms={rooms}
            selectedRoom={selectedRoom}
            onRoomSelect={setSelectedRoomId}
            weekTotalSlots={weekTotalSlots}
            monSlotCount={monSlotCount}
            currentWeekStart={currentWeekStart}
            onNavigateWeek={handleNavigateWeek}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onNewScheduleClick={() => setIsNewScheduleOpen(true)}
          />

          {/* Section 3: Timetable Grid */}
          <CalendarGrid
            daySlotsInfo={daySlotsInfo}
            schedules={schedules}
            viewMode={viewMode}
            selectedDayDate={selectedDayDate}
            onSelectDay={setSelectedDayDate}
            onScheduleClick={handleOpenDetail}
          />
        </main>
      </div>

      {/* Detail Dialog */}
      <ScheduleDetailDialog
        schedule={selectedSchedule}
        room={selectedRoom}
        open={isDetailOpen}
        onOpenChange={setIsDetailOpen}
        onDelete={handleDeleteSchedule}
      />

      {/* New Schedule Modal Dialog */}
      <NewScheduleDialog
        rooms={rooms}
        defaultRoomId={selectedRoomId}
        open={isNewScheduleOpen}
        onOpenChange={setIsNewScheduleOpen}
        onSubmit={handleAddSchedule}
      />

      {/* Mobile Sidebar Overlay Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
