"use client";

import { AdminPageShell } from "@/features/admin/components/layout/AdminPageShell";
import { AlertCircle, CalendarX2, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCalendar } from "@/features/admin/hooks/useCalendar";
import { CalendarToolbar } from "@/features/admin/components/calendar/CalendarToolbar";
import { CalendarGrid } from "@/features/admin/components/calendar/CalendarGrid";
import { ScheduleDetailDialog } from "@/features/admin/components/calendar/ScheduleDetailDialog";
import { NewScheduleDialog } from "@/features/admin/components/calendar/NewScheduleDialog";

export default function CalendarPage() {

  const {
    rooms,
    shifts,
    doctors,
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
    selectedDaySlots,
    loading,
    error,
    cancellingId,
    refresh,
    handleNavigate,
    handleSelectDate,
    selectedSchedule,
    isDetailOpen,
    setIsDetailOpen,
    handleOpenDetail,
    isNewScheduleOpen,
    setIsNewScheduleOpen,
    handleAddSchedule,
    handleDeleteSchedule,
  } = useCalendar();

  const isInitialLoading = loading && !selectedRoom;

    return (
        <AdminPageShell>
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Room Schedule
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Manage room reservations, doctor duty shifts, and clinical
                schedules
              </p>
            </div>
            <button
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", loading && "animate-spin")}
              />
              Refresh
            </button>
          </div>

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="flex-1">{error}</span>
              <button
                onClick={refresh}
                className="font-bold underline underline-offset-2"
              >
                Retry
              </button>
            </div>
          )}

          {/* Initial loading */}
          {isInitialLoading && (
            <div className="space-y-4">
              <div className="h-16 rounded-2xl border border-gray-200/80 bg-white animate-pulse" />
              <div className="h-[520px] rounded-2xl border border-gray-200/80 bg-white animate-pulse" />
            </div>
          )}

          {/* No active rooms */}
          {!isInitialLoading && !selectedRoom && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-gray-200 bg-white py-16 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <CalendarX2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">
                  No active rooms available
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Add or activate a room in Room Management to start scheduling.
                </p>
              </div>
            </div>
          )}

          {/* Calendar */}
          {selectedRoom && (
            <>
              <CalendarToolbar
                rooms={rooms}
                selectedRoom={selectedRoom}
                onRoomSelect={setSelectedRoomId}
                weekTotalSlots={weekTotalSlots}
                monSlotCount={monSlotCount}
                selectedDaySlots={selectedDaySlots}
                selectedDayDate={selectedDayDate}
                currentWeekStart={currentWeekStart}
                onNavigate={handleNavigate}
                onSelectDate={handleSelectDate}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onNewScheduleClick={() => setIsNewScheduleOpen(true)}
              />

              <div className="relative">
                <CalendarGrid
                  daySlotsInfo={daySlotsInfo}
                  schedules={schedules}
                  viewMode={viewMode}
                  selectedDayDate={selectedDayDate}
                  onSelectDay={setSelectedDayDate}
                  onScheduleClick={handleOpenDetail}
                />
                {loading && schedules.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/60 backdrop-blur-[1px]">
                    <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                  </div>
                )}
              </div>
            </>
            )}

        <ScheduleDetailDialog
          schedule={selectedSchedule}
          room={selectedRoom}
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          onDelete={handleDeleteSchedule}
          cancellingId={cancellingId}
        />

        {/* New Schedule Dialog */}
        {selectedRoom && (
          <NewScheduleDialog
            key={`${selectedRoomId}-${selectedDayDate}`}
            rooms={rooms}
            doctors={doctors}
            shifts={shifts}
            defaultRoomId={selectedRoomId}
            defaultDate={selectedDayDate}
            open={isNewScheduleOpen}
            onOpenChange={setIsNewScheduleOpen}
            onSubmit={handleAddSchedule}
          />
        )}
        </AdminPageShell>
    );
}