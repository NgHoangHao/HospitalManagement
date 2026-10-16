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
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 to-red-600" />

        <div className="px-6 pb-6 pt-5">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 border border-rose-100 text-rose-600">
                <LogOut className="h-5 w-5" />
              </div>
              <DialogTitle className="text-base font-bold text-foreground">
                Xác nhận đăng xuất
              </DialogTitle>
            </div>
            <DialogDescription className="text-sm text-muted-foreground leading-relaxed mt-2">
              Bạn có chắc chắn muốn đăng xuất khỏi tài khoản quản trị? Phiên làm việc hiện tại của bạn sẽ kết thúc và bạn sẽ được chuyển hướng về trang đăng nhập.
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
              Hủy bỏ
            </Button>
            <Button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 h-10 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                  Đang đăng xuất...
                </>
              ) : (
                "Đăng xuất"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
