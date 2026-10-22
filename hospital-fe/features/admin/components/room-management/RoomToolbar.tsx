import React from "react";
import { Search, RefreshCw, Plus } from "lucide-react";
import {
  FloorFilter,
  RoomStatusFilter,
  RoomType,
  RoomTypeFilter,
  ViewMode,
} from "@/features/admin/types/room";
import { ROOM_TYPES, ROOM_TYPE_CONFIG, STATUS_CONFIG } from "@/features/admin/data/rooms";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RoomToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: RoomStatusFilter;
  onStatusFilterChange: (status: RoomStatusFilter) => void;
  typeFilter: RoomTypeFilter;
  onTypeFilterChange: (type: RoomTypeFilter) => void;
  floorFilter: FloorFilter;
  onFloorFilterChange: (floor: FloorFilter) => void;
  floors: string[];
  filteredCount: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  loading?: boolean;
  onRefresh?: () => void;
  onAddRoom?: () => void;
}

const STATUS_TABS: RoomStatusFilter[] = ["ALL", "ACTIVE", "INACTIVE"];

function tabLabel(value: RoomStatusFilter) {
  return value === "ALL" ? "All" : STATUS_CONFIG[value].label;
}

export function RoomToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  floorFilter,
  onFloorFilterChange,
  floors,
  filteredCount,
  viewMode,
  onViewModeChange,
  loading = false,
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
            placeholder="Room name, number, floor, department…"
            className="pl-8 pr-3 py-1.5 text-xs border border-border rounded-xl bg-background outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary w-56 transition-all"
          />
        </div>

        {/* Status tabs */}
        <div className="flex items-center gap-1 bg-background border border-border rounded-xl px-1 py-1">
          {STATUS_TABS.map((s) => (
            <button
              key={s}
              onClick={() => onStatusFilterChange(s)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all ${
                statusFilter === s
                  ? "bg-primary text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tabLabel(s)}
            </button>
          ))}
        </div>

        {/* Type filter */}
        <Select
          value={typeFilter}
          onValueChange={(value) =>
            onTypeFilterChange((value ?? "ALL") as RoomTypeFilter)
          }
        >
          <SelectTrigger
            size="sm"
            className="h-7 rounded-xl bg-background px-2.5 text-[11px] font-semibold"
            aria-label="Filter by room type"
          >
            <SelectValue placeholder="All types">
              {(value) =>
                !value || value === "ALL"
                  ? "All types"
                  : ROOM_TYPE_CONFIG[value as RoomType].label
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="ALL" className="text-xs">
              All types
            </SelectItem>
            {ROOM_TYPES.map((type) => (
              <SelectItem key={type} value={type} className="text-xs">
                {ROOM_TYPE_CONFIG[type].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Floor filter */}
        <Select
          value={floorFilter}
          onValueChange={(value) =>
            onFloorFilterChange((value ?? "ALL") as FloorFilter)
          }
        >
          <SelectTrigger
            size="sm"
            className="h-7 rounded-xl bg-background px-2.5 text-[11px] font-semibold"
            aria-label="Filter by floor"
          >
            <SelectValue placeholder="All floors">
              {(value) =>
                !value || value === "ALL" ? "All floors" : `Floor ${value}`
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="ALL" className="text-xs">
              All floors
            </SelectItem>
            {floors.map((floor) => (
              <SelectItem key={floor} value={floor} className="text-xs">
                Floor {floor}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">
          {filteredCount} {filteredCount === 1 ? "room" : "rooms"}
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
            aria-label="Grid view"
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
            aria-label="List view"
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
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border text-xs font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
        >
          <RefreshCw size={12} className={loading ? "animate-spin" : undefined} />{" "}
          Refresh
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
