import React from "react";
import { Search, RefreshCw, Plus } from "lucide-react";
import {
  StatusFilterOption,
  FloorFilterOption,
  ViewMode,
} from "@/features/admin/types/room";
import { ROOM_STATUSES, FLOORS } from "@/features/admin/data/rooms";

interface RoomToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: StatusFilterOption;
  onStatusFilterChange: (status: StatusFilterOption) => void;
  floorFilter: FloorFilterOption;
  onFloorFilterChange: (floor: FloorFilterOption) => void;
  filteredCount: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onRefresh?: () => void;
  onAddRoom?: () => void;
}

export function RoomToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  floorFilter,
  onFloorFilterChange,
  filteredCount,
  viewMode,
  onViewModeChange,
  onRefresh,
  onAddRoom,
}: RoomToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2 flex-wrap">
        {/* Search */}
        <div className="relative">
          <Search
            size={13}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Room number, patient, doctor…"
            className="pl-8 pr-3 py-1.5 text-xs border border-border rounded-xl bg-background outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-56 transition-all"
          />
        </div>

        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-background border border-border rounded-xl px-1 py-1">
          {ROOM_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => onStatusFilterChange(s)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                statusFilter === s
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Floor filter */}
        <div className="flex items-center gap-1 bg-background border border-border rounded-xl px-1 py-1">
          {FLOORS.map((f) => (
            <button
              key={f}
              onClick={() => onFloorFilterChange(f)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                floorFilter === f
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f === "All" ? "All" : `F${f}`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {filteredCount} rooms
        </span>

        {/* View toggle */}
        <div className="flex items-center gap-1 bg-background border border-border rounded-xl px-1 py-1">
          <button
            onClick={() => onViewModeChange("grid")}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
              viewMode === "grid"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="Grid view"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <rect x="0" y="0" width="5" height="5" rx="1" />
              <rect x="7" y="0" width="5" height="5" rx="1" />
              <rect x="0" y="7" width="5" height="5" rx="1" />
              <rect x="7" y="7" width="5" height="5" rx="1" />
            </svg>
          </button>
          <button
            onClick={() => onViewModeChange("list")}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
              viewMode === "list"
                ? "bg-primary text-white"
                : "text-muted-foreground hover:text-foreground"
            }`}
            title="List view"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <rect x="0" y="1" width="12" height="2" rx="1" />
              <rect x="0" y="5" width="12" height="2" rx="1" />
              <rect x="0" y="9" width="12" height="2" rx="1" />
            </svg>
          </button>
        </div>

        <button
          onClick={onRefresh}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors"
        >
          <RefreshCw size={12} /> Refresh
        </button>
        <button
          onClick={onAddRoom}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus size={12} /> Add Room
        </button>
      </div>
    </div>
  );
}
