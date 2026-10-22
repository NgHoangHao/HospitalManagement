"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, DoorOpen, Loader2 } from "lucide-react";
import { Room } from "@/features/admin/types/room";

interface DeleteRoomDialogProps {
  open: boolean;
  room: Room | null;
  onClose: () => void;
  onConfirm: (roomId: string) => Promise<void>;
}

export function DeleteRoomDialog({
  open,
  room,
  onClose,
  onConfirm,
}: DeleteRoomDialogProps) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    if (!room) return;
    setDeleting(true);
    try {
      await onConfirm(room.roomId);
      onClose();
    } catch {
      // Error toast is handled in the hook.
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v && !deleting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-0 shadow-2xl">
        <div className="h-2 w-full bg-gradient-to-r from-red-400 via-red-500 to-rose-500" />

        <div className="px-6 pb-6 pt-5">
          <DialogHeader className="mb-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl from bg-red-50 border border-red-100">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <DialogTitle className="text-base font-extrabold text-gray-900 tracking-tight">
                Delete Room?
              </DialogTitle>
            </div>
            <DialogDescription className="text-xs text-gray-500 leading-relaxed mt-1">
              This action is permanent and cannot be undone. Any schedules
              referencing this room may be affected.
            </DialogDescription>
          </DialogHeader>

          {room && (
            <div className="p-3.5 rounded-2xl border border-gray-100 bg-gray-50/80 mb-5">
              <div className="flex items-center gap-2">
                <DoorOpen className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                <span className="text-xs font-bold text-gray-900 truncate">
                  {room.roomName}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-gray-500 pt-1 mt-1 border-t border-gray-200/50">
                <span>#{room.roomNumber}</span>
                <span>·</span>
                <span>Floor {room.floor}</span>
                <span>·</span>
                <span>{room.departmentName || "Unassigned"}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={deleting}
              className="h-10 rounded-xl text-xs font-semibold"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={deleting}
              className="h-10 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white"
            >
              {deleting ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <AlertTriangle className="mr-1.5 h-3.5 w-3.5" />
              )}
              Delete Room
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
