"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogOut, Loader2 } from "lucide-react";

interface LogoutConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function LogoutConfirmDialog({
  open,
  onClose,
  onConfirm,
  isLoading = false,
}: LogoutConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && !isLoading && onClose()}>
      <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden border-0 shadow-xl bg-card">
        {/* Top accent line */}
        <div className="h-1.5 w-full bg-[#2d9e92]" />

        <div className="px-6 pb-6 pt-5">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5f3] border border-[#2d9e92]/30 text-[#2d9e92]">
                <LogOut className="h-5 w-5" />
              </div>
              <DialogTitle className="text-base font-bold text-foreground">
                Confirm logout
              </DialogTitle>
            </div>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed mt-2">
              Are you sure you want to log out of your administrator account? Your current session will end, and you will be redirected to the login page.
            </DialogDescription>
          </DialogHeader>

          <div className="flex gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-10 rounded-xl text-xs font-semibold border-border hover:bg-muted"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 h-10 rounded-xl text-xs font-semibold bg-[#2d9e92] hover:bg-[#25877d] text-white transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Siging out..
                </>
              ) : (
                "Logout"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
