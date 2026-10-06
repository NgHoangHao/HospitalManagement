"use client";

import { useState } from "react";
import { Sidebar } from "@/components/auth/layout/Sidebar";
import { DashboardHeader } from "@/components/auth/layout/DashboardHeader";
import { Footer } from "@/components/auth/layout/Footer";
import { cn } from "@/lib/utils";
import {
  Room,
  RoomStatus,
  TypeFilterOption,
  StatusFilterOption,
  FloorFilterOption,
  ViewMode,
} from "@/features/admin/types/room";
import { roomData } from "@/features/admin/data/rooms";
import { RoomStatsCards } from "@/admin/components/room-management/RoomStatsCards";
import { RoomTypeOverview } from "@/admin/components/room-management/RoomTypeOverview";
import { RoomToolbar } from "@/admin/components/room-management/RoomToolbar";
import { RoomGrid } from "@/admin/components/room-management/RoomGrid";
import { RoomTable } from "@/admin/components/room-management/RoomTable";
import { RoomDetailModal } from "@/admin/components/room-management/RoomDetailModal";

export default function RoomManagementPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rooms, setRooms] = useState<Room[]>(roomData);
  const [typeFilter, setTypeFilter] = useState<TypeFilterOption>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilterOption>("All");
  const [floorFilter, setFloorFilter] = useState<FloorFilterOption>("All");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selected, setSelected] = useState<Room | null>(null);
  const [editStatus, setEditStatus] = useState<RoomStatus | null>(null);

  const filtered = rooms.filter((r) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      r.number.includes(q) ||
      r.type.toLowerCase().includes(q) ||
      (r.patient ?? "").toLowerCase().includes(q) ||
      (r.doctor ?? "").toLowerCase().includes(q);
    const matchType = typeFilter === "All" || r.type === typeFilter;
    const matchStatus = statusFilter === "All" || r.status === statusFilter;
    const matchFloor = floorFilter === "All" || r.floor === floorFilter;
    return matchSearch && matchType && matchStatus && matchFloor;
  });

  const handleSelectRoom = (room: Room) => {
    setSelected(room);
    setEditStatus(room.status);
  };

  const handleCloseModal = () => {
    setSelected(null);
    setEditStatus(null);
  };

  const handleSaveChanges = () => {
    if (selected && editStatus) {
      setRooms((prev) =>
        prev.map((r) =>
          r.id === selected.id ? { ...r, status: editStatus } : r
        )
      );
      setSelected((prev) => (prev ? { ...prev, status: editStatus } : null));
    }
    handleCloseModal();
  };

  return (
    <div className="min-h-screen bg-background font-sans antialiased text-foreground">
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

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto space-y-5 lg:space-y-6">
          {/* Section 1: Page Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                Room Management
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Monitor bed occupancy, ward allocation, equipment availability, and room maintenance status
              </p>
            </div>
          </div>

          {/* Section 2: Stats Cards */}
          <RoomStatsCards rooms={rooms} />

          {/* Section 3: Room Type Breakdown Overview */}
          <RoomTypeOverview
            rooms={rooms}
            typeFilter={typeFilter}
            onSelectType={setTypeFilter}
          />

          {/* Section 4: Toolbar Controls */}
          <RoomToolbar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            floorFilter={floorFilter}
            onFloorFilterChange={setFloorFilter}
            filteredCount={filtered.length}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onRefresh={() => setRooms([...roomData])}
            onAddRoom={() => alert("Add Room clicked")}
          />

          {/* Section 5: Grid or List View */}
          {viewMode === "grid" ? (
            <RoomGrid rooms={filtered} onSelectRoom={handleSelectRoom} />
          ) : (
            <RoomTable rooms={filtered} onSelectRoom={handleSelectRoom} />
          )}

          {/* Section 6: Footer */}
          <Footer />
        </main>
      </div>

      {/* Room Detail / Edit Modal */}
      <RoomDetailModal
        room={selected}
        editStatus={editStatus}
        onStatusChange={setEditStatus}
        onClose={handleCloseModal}
        onSave={handleSaveChanges}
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