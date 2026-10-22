"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AxiosError } from "axios";
import {
  CreateRoomRequest,
  FloorFilter,
  Room,
  RoomResponse,
  RoomStatusFilter,
  RoomSummaryStats,
  RoomTypeBreakdownItem,
  RoomTypeFilter,
  UpdateRoomRequest,
  ViewMode,
} from "@/features/admin/types/room";
import { Department } from "@/features/admin/types/department";
import { roomService } from "@/features/admin/services/room.service";
import { departmentService } from "@/features/admin/services/department.service";
import { ROOM_TYPES } from "@/features/admin/data/rooms";

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AxiosError) {
    return error.response?.data?.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function enrichRoom(room: RoomResponse, departments: Department[]): Room {
  return {
    ...room,
    departmentName:
      departments.find((d) => d.departmentId === room.departmentId)
        ?.departmentName ?? undefined,
  };
}

export function useRooms() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & view
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<RoomStatusFilter>("ALL");
  const [typeFilter, setTypeFilter] = useState<RoomTypeFilter>("ALL");
  const [floorFilter, setFloorFilter] = useState<FloorFilter>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [roomsData, departmentsData] = await Promise.all([
        roomService.getAllRooms(),
        departmentService.getDepartments().catch(() => [] as Department[]),
      ]);
      setDepartments(departmentsData ?? []);
      setRooms(
        (roomsData ?? []).map((room) => enrichRoom(room, departmentsData ?? []))
      );
    } catch (err) {
      console.error("Failed to load rooms:", err);
      setError(
        getErrorMessage(
          err,
          "Failed to load rooms. Please check your connection and try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Derived data ───────────────────────────────────────────────────────────

  const floors = useMemo(() => {
    const unique = Array.from(
      new Set(rooms.map((r) => r.floor?.trim()).filter(Boolean))
    );
    return unique.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }, [rooms]);

  const summary = useMemo<RoomSummaryStats>(() => {
    const total = rooms.length;
    const active = rooms.filter((r) => r.status === "ACTIVE").length;
    const floorCount = new Set(rooms.map((r) => r.floor).filter(Boolean)).size;

    return {
      total,
      active,
      inactive: total - active,
      totalDoctorSlots: rooms.reduce(
        (sum, r) => sum + (r.capacity || 0),
        0
      ),
      floorCount,
      activePercentage: total > 0 ? Math.round((active / total) * 100) : 0,
    };
  }, [rooms]);

  const typeBreakdown = useMemo<RoomTypeBreakdownItem[]>(() => {
    return ROOM_TYPES.map((type) => {
      const ofType = rooms.filter((r) => r.roomType === type);
      return {
        type,
        total: ofType.length,
        active: ofType.filter((r) => r.status === "ACTIVE").length,
      };
    });
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rooms.filter((room) => {
      if (query) {
        const haystack = [
          room.roomName,
          room.roomNumber,
          room.floor,
          room.departmentName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (statusFilter !== "ALL" && room.status !== statusFilter) return false;
      if (typeFilter !== "ALL" && room.roomType !== typeFilter) return false;
      if (floorFilter !== "ALL" && room.floor !== floorFilter) return false;

      return true;
    });
  }, [rooms, search, statusFilter, typeFilter, floorFilter]);

  const resetFilters = useCallback(() => {
    setSearch("");
    setStatusFilter("ALL");
    setTypeFilter("ALL");
    setFloorFilter("ALL");
  }, []);

  // ── Mutations ──────────────────────────────────────────────────────────────

  const createRoom = useCallback(
    async (data: CreateRoomRequest) => {
      try {
        const created = await roomService.createRoom(data);
        const enriched = enrichRoom(created, departments);
        setRooms((prev) => [enriched, ...prev]);
        toast.success(`Room "${created.roomName}" created successfully!`);
        return enriched;
      } catch (err) {
        const message = getErrorMessage(err, "Failed to create room");
        toast.error(message);
        throw err;
      }
    },
    [departments]
  );

  const updateRoom = useCallback(
    async (roomId: string, data: UpdateRoomRequest) => {
      try {
        const updated = await roomService.updateRoom(roomId, data);
        const enriched = enrichRoom(updated, departments);
        setRooms((prev) =>
          prev.map((room) => (room.roomId === roomId ? enriched : room))
        );
        toast.success(`Room "${updated.roomName}" updated successfully!`);
        return enriched;
      } catch (err) {
        const message = getErrorMessage(err, "Failed to update room");
        toast.error(message);
        throw err;
      }
    },
    [departments]
  );

  const deleteRoom = useCallback(async (roomId: string) => {
    try {
      await roomService.deleteRoom(roomId);
      setRooms((prev) => prev.filter((room) => room.roomId !== roomId));
      toast.success("Room deleted successfully!");
    } catch (err) {
      const message = getErrorMessage(err, "Failed to delete room");
      toast.error(message);
      throw err;
    }
  }, []);

  return {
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
    resetFilters,
    createRoom,
    updateRoom,
    deleteRoom,
    refresh: loadData,
  };
}
