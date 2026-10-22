"use client";

import { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { useSidebarStore } from "@/stores/sidebar-store";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { cn } from "@/lib/utils";
import {
  CreateRoomRequest,
  Room,
  RoomTypeFilter,
  UpdateRoomRequest,
} from "@/features/admin/types/room";
import { useRooms } from "@/features/admin/hooks/useRooms";
import { RoomStatsCards } from "@/admin/components/room-management/RoomStatsCards";
import { RoomTypeOverview } from "@/admin/components/room-management/RoomTypeOverview";
import { RoomToolbar } from "@/admin/components/room-management/RoomToolbar";
import { RoomGrid } from "@/admin/components/room-management/RoomGrid";
import { RoomTable } from "@/admin/components/room-management/RoomTable";
import { RoomDetailModal } from "@/admin/components/room-management/RoomDetailModal";
import { RoomFormModal } from "@/admin/components/room-management/RoomFormModal";
import { DeleteRoomDialog } from "@/admin/components/room-management/DeleteRoomDialog";
import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export default function RoomManagementPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const collapsed = useSidebarStore((state) => state.collapsed);

  const {
    rooms,
    filteredRooms,
    departments,
    floors,
    loading,
    error,
    summary,
    typeBreakdown,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    typeFilter,
    setTypeFilter,
    floorFilter,
    setFloorFilter,
    viewMode,
    setViewMode,
    createRoom,
    updateRoom,
    deleteRoom,
    refresh,
  } = useRooms();

  // Modal / dialog state
  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [detailRoom, setDetailRoom] = useState<Room | null>(null);
  const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);

  const openCreateForm = () => {
    setEditingRoom(null);
    setFormOpen(true);
  };

  const openEditForm = (room: Room) => {
    setDetailRoom(null);
    setEditingRoom(room);
    setFormOpen(true);
  };

  const handleFormSubmit = async (
    data: CreateRoomRequest | UpdateRoomRequest
  ) => {
    if (editingRoom) {
      await updateRoom(editingRoom.roomId, data as UpdateRoomRequest);
    } else {
      await createRoom(data as CreateRoomRequest);
    }
  };

  const handleDeleteConfirm = async (roomId: string) => {
    await deleteRoom(roomId);
    setDetailRoom((current) =>
      current?.roomId === roomId ? null : current
    );
  };

  const handleSelectType = (type: RoomTypeFilter) => setTypeFilter(type);

  const isEmpty = !loading && !error && rooms.length === 0;

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
      {/* Fixed Left Sidebar */}
      <Sidebar
        className={cn(
          "transition-transform duration-300 ease-in-out z-40",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:-translate-x-full" : "lg:translate-x-0"
        )}
      />

      {/* Main Content Area */}
      <div
        className={`flex flex-col min-h-screen transition-[padding-left] duration-300 ${
          collapsed ? "lg:pl-0" : "lg:pl-64"
        }`}
      >
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Section 1: Page Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Room Management
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Manage hospital rooms, doctor scheduling slots, department
                assignment, and availability status
              </p>
            </div>
          </div>

          {/* Section 2: Stats Cards */}
          <RoomStatsCards summary={summary} />

          {/* Section 3: Room Type Breakdown Overview */}
          <RoomTypeOverview
            breakdown={typeBreakdown}
            typeFilter={typeFilter}
            onSelectType={handleSelectType}
          />

          {/* Section 4: Toolbar Controls */}
          <RoomToolbar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            typeFilter={typeFilter}
            onTypeFilterChange={setTypeFilter}
            floorFilter={floorFilter}
            onFloorFilterChange={setFloorFilter}
            floors={floors}
            filteredCount={filteredRooms.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            loading={loading}
            onRefresh={refresh}
            onAddRoom={openCreateForm}
          />

          {/* Section 5: Grid or List View */}
          {error ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50/60 px-6 py-14 text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <div>
                <p className="text-sm font-bold text-red-700">
                  Could not load rooms
                </p>
                <p className="text-xs text-red-600/80 mt-1 max-w-md">{error}</p>
              </div>
              <button
                onClick={refresh}
                className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
              >
                <RefreshCw size={12} /> Try again
              </button>
            </div>
          ) : loading && rooms.length === 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-border bg-card"
                />
              ))}
              <div className="col-span-full flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading rooms…
              </div>
            </div>
          ) : isEmpty ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <p className="text-sm font-bold text-foreground">No rooms yet</p>
              <p className="text-xs text-muted-foreground">
                Create the first room to start assigning doctor schedules.
              </p>
              <button
                onClick={openCreateForm}
                className="mt-2 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white hover:bg-primary/90 transition-colors"
              >
                Add Room
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <RoomGrid rooms={filteredRooms} onSelectRoom={setDetailRoom} />
          ) : (
            <RoomTable
              rooms={filteredRooms}
              onSelectRoom={setDetailRoom}
              onEditRoom={openEditForm}
              onDeleteRoom={setDeletingRoom}
            />
          )}

          {/* Section 6: Footer */}
          <Footer />
        </main>
      </div>

      {/* Room Detail / Edit / Delete */}
      <RoomDetailModal
        room={detailRoom}
        onClose={() => setDetailRoom(null)}
        onEdit={openEditForm}
        onDelete={(room) => {
          setDetailRoom(null);
          setDeletingRoom(room);
        }}
      />

      <RoomFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingRoom(null);
        }}
        room={editingRoom}
        departments={departments}
        onSubmit={handleFormSubmit}
      />

      <DeleteRoomDialog
        open={!!deletingRoom}
        room={deletingRoom}
        onClose={() => setDeletingRoom(null)}
        onConfirm={handleDeleteConfirm}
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
