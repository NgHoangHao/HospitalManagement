"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, DoorOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CreateRoomRequest,
  Room,
  RoomStatus,
  RoomType,
  UpdateRoomRequest,
} from "@/features/admin/types/room";
import { Department } from "@/features/admin/types/department";
import { ROOM_TYPES, ROOM_TYPE_CONFIG, STATUS_CONFIG } from "@/features/admin/data/rooms";

interface RoomFormModalProps {
  open: boolean;
  onClose: () => void;
  room?: Room | null;
  departments: Department[];
  onSubmit: (data: CreateRoomRequest | UpdateRoomRequest) => Promise<void>;
}

interface FormState {
  roomName: string;
  roomNumber: string;
  floor: string;
  departmentId: string;
  roomType: RoomType;
  status: RoomStatus;
  capacity: string;
}

const DEFAULT_FORM: FormState = {
  roomName: "",
  roomNumber: "",
  floor: "",
  departmentId: "",
  roomType: "CONSULTATION",
  status: "ACTIVE",
  capacity: "1",
};

/** Base UI Select needs a concrete value; this maps to "no department". */
const UNASSIGNED_DEPARTMENT = "__UNASSIGNED__";

export function RoomFormModal({
  open,
  onClose,
  room,
  departments,
  onSubmit,
}: RoomFormModalProps) {
  const isEdit = !!room;
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (room) {
      setForm({
        roomName: room.roomName ?? "",
        roomNumber: room.roomNumber ?? "",
        floor: room.floor ?? "",
        departmentId: room.departmentId ?? "",
        roomType: room.roomType,
        status: room.status,
        capacity: room.capacity != null ? String(room.capacity) : "1",
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setErrors({});
  }, [open, room]);

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};

    if (!form.roomName.trim()) {
      next.roomName = "Room name is required.";
    } else if (form.roomName.trim().length > 255) {
      next.roomName = "Room name must not exceed 255 characters.";
    }

    if (!form.roomNumber.trim()) {
      next.roomNumber = "Room number is required.";
    } else if (form.roomNumber.trim().length > 20) {
      next.roomNumber = "Room number must not exceed 20 characters.";
    }

    if (!form.floor.trim()) {
      next.floor = "Floor is required.";
    } else if (form.floor.trim().length > 20) {
      next.floor = "Floor must not exceed 20 characters.";
    }

    const capacity = Number(form.capacity);
    if (!form.capacity.trim() || Number.isNaN(capacity)) {
      next.capacity = "Doctor slots must be a valid number.";
    } else if (!Number.isInteger(capacity) || capacity < 1) {
      next.capacity = "Doctor slots must be a whole number of at least 1.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload: CreateRoomRequest | UpdateRoomRequest = {
        roomName: form.roomName.trim(),
        roomNumber: form.roomNumber.trim(),
        floor: form.floor.trim(),
        departmentId: form.departmentId || null,
        roomType: form.roomType,
        status: form.status,
        capacity: Number(form.capacity),
        // Required by the BE DTO but not persisted on the Room entity yet.
        description: `${form.roomName.trim()} (#${form.roomNumber.trim()})`,
      };
      await onSubmit(payload);
      onClose();
    } catch {
      // Errors are surfaced by the hook via toast.
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass = (hasError?: string) =>
    cn(
      "h-10 text-xs rounded-xl border-gray-200 focus-visible:ring-teal-500",
      hasError && "border-red-400 focus-visible:ring-red-400"
    );

  const labelClass = "text-xs font-bold text-gray-700 mb-1.5 block";

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !submitting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-primary/60 via-secondary-foreground/80 to-secondary-foreground" />

        <div className="px-6 pt-5 pb-6">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 border border-teal-100">
                <DoorOpen className="h-4 w-4 text-teal-600" />
              </div>
              <DialogTitle className="text-lg font-extrabold text-gray-900 tracking-tight">
                {isEdit ? "Edit Room" : "Create New Room"}
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-gray-500">
              {isEdit
                ? "Update room details, doctor scheduling slots, department assignment, or status."
                : "Register a new room in the hospital room directory."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  Room Name <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="e.g. Cardiology Consultation 1"
                  value={form.roomName}
                  onChange={(e) => setForm({ ...form, roomName: e.target.value })}
                  className={fieldClass(errors.roomName)}
                  disabled={submitting}
                />
                {errors.roomName && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.roomName}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Room Number <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="e.g. 101"
                  value={form.roomNumber}
                  onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                  className={fieldClass(errors.roomNumber)}
                  disabled={submitting}
                />
                {errors.roomNumber && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.roomNumber}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Floor <span className="text-red-500">*</span>
                </label>
                <Input
                  placeholder="e.g. 1, 2A"
                  value={form.floor}
                  onChange={(e) => setForm({ ...form, floor: e.target.value })}
                  className={fieldClass(errors.floor)}
                  disabled={submitting}
                />
                {errors.floor && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.floor}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>
                  Doctor Slots <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 2"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                  className={fieldClass(errors.capacity)}
                  disabled={submitting}
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  How many doctors can be scheduled in this room.
                </p>
                {errors.capacity && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium">{errors.capacity}</p>
                )}
              </div>

              <div>
                <label className={labelClass}>Room Type</label>
                <Select
                  value={form.roomType}
                  onValueChange={(value) => {
                    if (value) {
                      setForm({ ...form, roomType: value as RoomType });
                    }
                  }}
                >
                  <SelectTrigger
                    className="w-full h-10 rounded-xl border-gray-200 bg-white text-xs font-medium text-gray-800"
                    disabled={submitting}
                  >
                    <SelectValue placeholder="Select room type">
                      {(value) =>
                        value
                          ? ROOM_TYPE_CONFIG[value as RoomType]?.label
                          : "Select room type"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-200">
                    {ROOM_TYPES.map((type) => (
                      <SelectItem key={type} value={type} className="text-xs">
                        {ROOM_TYPE_CONFIG[type].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className={labelClass}>Status</label>
                <Select
                  value={form.status}
                  onValueChange={(value) => {
                    if (value) {
                      setForm({ ...form, status: value as RoomStatus });
                    }
                  }}
                >
                  <SelectTrigger
                    className="w-full h-10 rounded-xl border-gray-200 bg-white text-xs font-medium text-gray-800"
                    disabled={submitting}
                  >
                    <SelectValue placeholder="Select status">
                      {(value) =>
                        value
                          ? STATUS_CONFIG[value as RoomStatus]?.label
                          : "Select status"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-gray-200">
                    <SelectItem value="ACTIVE" className="text-xs">
                      {STATUS_CONFIG.ACTIVE.label}
                    </SelectItem>
                    <SelectItem value="INACTIVE" className="text-xs">
                      {STATUS_CONFIG.INACTIVE.label}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className={labelClass}>Department</label>
              <Select
                value={form.departmentId || UNASSIGNED_DEPARTMENT}
                onValueChange={(value) =>
                  setForm({
                    ...form,
                    departmentId:
                      !value || value === UNASSIGNED_DEPARTMENT ? "" : value,
                  })
                }
              >
                <SelectTrigger
                  className="w-full h-10 rounded-xl border-gray-200 bg-white text-xs font-medium text-gray-800"
                  disabled={submitting}
                >
                  <SelectValue placeholder="Unassigned">
                    {(value) =>
                      !value || value === UNASSIGNED_DEPARTMENT
                        ? "Unassigned"
                        : departments.find((d) => d.departmentId === value)
                            ?.departmentName ?? "Unassigned"
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="rounded-xl border-gray-200">
                  <SelectItem value={UNASSIGNED_DEPARTMENT} className="text-xs">
                    Unassigned
                  </SelectItem>
                  {departments.map((dept) => (
                    <SelectItem
                      key={dept.departmentId}
                      value={dept.departmentId}
                      className="text-xs"
                    >
                      {dept.departmentName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={submitting}
                className="h-10 rounded-xl text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="h-10 rounded-xl text-xs font-bold"
              >
                {submitting && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
                {isEdit ? "Save Changes" : "Create Room"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
