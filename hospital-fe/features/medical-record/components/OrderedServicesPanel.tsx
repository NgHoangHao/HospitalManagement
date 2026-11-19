"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Loader2,
  Play,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { serviceService } from "@/features/admin/services/service.service";
import { HospitalService } from "@/features/admin/types/service";
import { medicalRecordKeys } from "../hooks/useMedicalRecords";
import {
  serviceRequestKeys,
  useCancelService,
  useResumeService,
  useServiceRequests,
  useStartService,
} from "../hooks/useServiceRequests";
import { serviceRequestService } from "../services/serviceRequest.service";
import {
  SERVICE_REQUEST_STATUS_LABEL,
  SERVICE_REQUEST_STATUS_STYLE,
  ServiceRequest,
  ServiceRequestStatus,
} from "../types/serviceRequest";

interface OrderedServicesPanelProps {
  recordId: string | null;
  recordStatus: "DRAFT" | "CONFIRMED" | "CANCELLED";
  readOnly?: boolean;
  /**
   * Optional hook invoked when ordering the first service before a draft record exists.
   * Should create the draft medical record and return its recordId.
   */
  onEnsureRecord?: () => Promise<string | null>;
}

function formatMoney(value: number | null | undefined): string {
  if (value == null) return "—";
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);
}

function formatTime(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("vi-VN");
}

function StatusPill({ status }: { status: ServiceRequestStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide",
        SERVICE_REQUEST_STATUS_STYLE[status]
      )}
    >
      {SERVICE_REQUEST_STATUS_LABEL[status]}
    </span>
  );
}

/**
 * Services ordered during a visit, with inline controls to start, mark completed, or cancel.
 */
export function OrderedServicesPanel({
  recordId,
  recordStatus,
  readOnly = false,
  onEnsureRecord,
}: OrderedServicesPanelProps) {
  const queryClient = useQueryClient();
  const { data: requests = [], isLoading } = useServiceRequests(recordId ?? undefined);
  const startMutation = useStartService(recordId ?? undefined);
  const resumeMutation = useResumeService(recordId ?? undefined);
  const cancelMutation = useCancelService(recordId ?? undefined);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<HospitalService | null>(null);
  const [reason, setReason] = useState("");
  const [instructions, setInstructions] = useState("");
  const [ordering, setOrdering] = useState(false);

  // Inline completion & cancel UI state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completionNotes, setCompletionNotes] = useState("");
  const [completingBusy, setCompletingBusy] = useState(false);

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const { data: catalog = [] } = useQuery({
    queryKey: ["services", "catalog"],
    queryFn: () => serviceService.getAllServices(),
    enabled: pickerOpen,
  });

  const filteredCatalog = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (catalog ?? [])
      .filter((service) => service.isActive)
      .filter((service) =>
        term.length === 0
          ? true
          : service.serviceName.toLowerCase().includes(term) ||
            (service.description ?? "").toLowerCase().includes(term)
      )
      .slice(0, 40);
  }, [catalog, search]);

  const canManage = !readOnly && recordStatus === "DRAFT";
  const pendingRequests = requests.filter(
    (request) => request.status !== "COMPLETED" && request.status !== "CANCELLED"
  );

  const invalidateRecordServices = (targetRecordId?: string | null) => {
    const id = targetRecordId ?? recordId;
    if (id) {
      void queryClient.invalidateQueries({ queryKey: serviceRequestKeys.byRecord(id) });
      void queryClient.invalidateQueries({ queryKey: medicalRecordKeys.detail(id) });
    }
    void queryClient.invalidateQueries({ queryKey: ["service-requests"] });
  };

  const resetPicker = () => {
    setSelected(null);
    setReason("");
    setInstructions("");
    setSearch("");
    setPickerOpen(false);
  };

  const submitOrder = async () => {
    if (!selected) return;
    setOrdering(true);
    try {
      let targetRecordId = recordId;
      if (!targetRecordId && onEnsureRecord) {
        targetRecordId = await onEnsureRecord();
      }
      if (!targetRecordId) {
        toast.error("Chưa thể tạo hồ sơ nháp để chỉ định dịch vụ.");
        return;
      }
      const created = await serviceRequestService.order(targetRecordId, {
        serviceId: selected.serviceId,
        clinicalReason: reason.trim() || undefined,
        instructions: instructions.trim() || undefined,
      });
      toast.success("Đã chỉ định dịch vụ", {
        description: created.roomName
          ? `${created.serviceName} — ${created.roomName}`
          : `${created.serviceName} — đang chờ phân phòng`,
      });
      invalidateRecordServices(targetRecordId);
      resetPicker();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể chỉ định dịch vụ");
    } finally {
      setOrdering(false);
    }
  };

  const openCompleteBox = (request: ServiceRequest) => {
    setCancellingId(null);
    setCompletingId(request.recordServiceId);
    setCompletionNotes(request.completionNotes ?? "");
  };

  const confirmComplete = async (request: ServiceRequest) => {
    setCompletingBusy(true);
    try {
      // Backend state machine requires QUEUED -> IN_PROGRESS -> COMPLETED.
      if (request.status === "QUEUED") {
        await serviceRequestService.start(request.recordServiceId);
      }
      await serviceRequestService.complete(request.recordServiceId, {
        completionNotes: completionNotes.trim() || undefined,
      });
      toast.success(`Đã đánh dấu hoàn thành: ${request.serviceName}`);
      setCompletingId(null);
      setCompletionNotes("");
      invalidateRecordServices();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không thể hoàn thành dịch vụ");
    } finally {
      setCompletingBusy(false);
    }
  };

  const openCancelBox = (request: ServiceRequest) => {
    setCompletingId(null);
    setCancellingId(request.recordServiceId);
    setCancelReason("");
  };

  const confirmCancel = (request: ServiceRequest) => {
    const trimmed = cancelReason.trim();
    if (!trimmed) {
      toast.error("Vui lòng nhập lý do hủy dịch vụ.");
      return;
    }
    cancelMutation.mutate(
      { requestId: request.recordServiceId, reason: trimmed },
      {
        onSuccess: () => {
          setCancellingId(null);
          setCancelReason("");
        },
      }
    );
  };

  const actionBusy =
    ordering ||
    completingBusy ||
    startMutation.isPending ||
    resumeMutation.isPending ||
    cancelMutation.isPending;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-foreground">
            Dịch vụ cận lâm sàng ({requests.length})
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Chỉ định dịch vụ cần làm. Khi bệnh nhân thực hiện xong, bấm{" "}
            <strong>Đánh dấu hoàn thành</strong> trước khi ký bệnh án.
          </p>
        </div>
        {canManage && (
          <Button
            size="sm"
            variant={pickerOpen ? "ghost" : "outline"}
            onClick={() => setPickerOpen((open) => !open)}
          >
            {pickerOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {pickerOpen ? "Đóng" : "Chỉ định dịch vụ"}
          </Button>
        )}
      </div>

      {canManage && pickerOpen && (
        <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
          {!selected ? (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm dịch vụ (VD: Điện tâm đồ, Siêu âm, Xét nghiệm máu...)"
                  className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {filteredCatalog.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">
                    Không tìm thấy dịch vụ phù hợp.
                  </p>
                ) : (
                  filteredCatalog.map((service) => (
                    <button
                      key={service.serviceId}
                      type="button"
                      onClick={() => setSelected(service)}
                      className="flex w-full items-start justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-left hover:border-primary/40 hover:bg-primary/5"
                    >
                      <span>
                        <span className="block text-xs font-semibold text-foreground">
                          {service.serviceName}
                        </span>
                        <span className="block text-[11px] text-muted-foreground">
                          {service.departmentName ?? "Chưa gắn khoa"}
                          {service.description ? ` · ${service.description}` : ""}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-foreground">
                        {formatMoney(Number(service.price ?? 0))}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-primary/30 bg-primary/5 px-3 py-2">
                <p className="text-xs font-semibold text-foreground">{selected.serviceName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {selected.departmentName ?? "Chưa gắn khoa"} ·{" "}
                  {formatMoney(Number(selected.price ?? 0))}
                </p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  Lý do chỉ định (tùy chọn)
                  <input
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    maxLength={1000}
                    placeholder="VD: Kiểm tra nhịp tim"
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  Hướng dẫn bệnh nhân (tùy chọn)
                  <input
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                    maxLength={1000}
                    placeholder="VD: Nhịn ăn 4 giờ trước khi lấy máu"
                    className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </label>
              </div>
              <div className="flex items-center justify-between gap-2">
                <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>
                  Chọn dịch vụ khác
                </Button>
                <Button size="sm" onClick={submitOrder} disabled={ordering}>
                  {ordering && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Xác nhận chỉ định
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      {isLoading ? (
        <p className="py-5 text-center text-xs text-muted-foreground">Đang tải danh sách dịch vụ...</p>
      ) : requests.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border py-5 text-center text-xs text-muted-foreground">
          Chưa chỉ định thêm dịch vụ nào. Nếu không chỉ định, hệ thống vẫn tự động tính phí khám chuyên khoa khi ký bệnh án.
        </p>
      ) : (
        <ol className="space-y-2">
          {requests.map((request, index) => {
            const isCompleting = completingId === request.recordServiceId;
            const isCancelling = cancellingId === request.recordServiceId;
            const canDirectComplete =
              canManage &&
              (request.status === "QUEUED" ||
                request.status === "IN_PROGRESS" ||
                request.status === "ON_HOLD");

            return (
              <li
                key={request.recordServiceId}
                className="rounded-xl border border-border bg-background p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-foreground">{request.serviceName}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {request.roomName
                          ? `${request.roomName}${request.roomNumber ? ` (${request.roomNumber})` : ""}`
                          : "Chưa phân phòng thực hiện"}
                        {` · ${formatMoney(request.lineTotal)}`}
                      </p>
                    </div>
                  </div>
                  <StatusPill status={request.status} />
                </div>

                {(request.clinicalReason || request.instructions) && (
                  <div className="pl-7 space-y-0.5 text-[11px] text-muted-foreground">
                    {request.clinicalReason && (
                      <p>
                        <span className="font-semibold text-foreground">Lý do: </span>
                        {request.clinicalReason}
                      </p>
                    )}
                    {request.instructions && (
                      <p>
                        <span className="font-semibold text-foreground">Hướng dẫn: </span>
                        {request.instructions}
                      </p>
                    )}
                  </div>
                )}

                {/* Action buttons right on each active service */}
                {canManage &&
                  request.status !== "COMPLETED" &&
                  request.status !== "CANCELLED" &&
                  !isCompleting &&
                  !isCancelling && (
                    <div className="pl-7 flex flex-wrap items-center gap-2 pt-1">
                      {request.status === "QUEUED" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actionBusy}
                          onClick={() => startMutation.mutate(request.recordServiceId)}
                        >
                          <Play className="h-3.5 w-3.5" />
                          Bắt đầu khám DV
                        </Button>
                      )}
                      {request.status === "ON_HOLD" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={actionBusy}
                          onClick={() => resumeMutation.mutate(request.recordServiceId)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Tiếp tục
                        </Button>
                      )}
                      {canDirectComplete && (
                        <Button
                          size="sm"
                          disabled={actionBusy}
                          onClick={() => openCompleteBox(request)}
                          className="bg-emerald-600 text-white hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Đánh dấu hoàn thành
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actionBusy}
                        onClick={() => openCancelBox(request)}
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        Hủy
                      </Button>
                    </div>
                  )}

                {/* Inline Complete Confirmation */}
                {isCompleting && (
                  <div className="ml-7 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-2">
                    <label className="block text-[11px] font-semibold text-emerald-900">
                      Kết quả / Ghi chú hoàn thành dịch vụ (tùy chọn)
                      <input
                        value={completionNotes}
                        onChange={(e) => setCompletionNotes(e.target.value)}
                        placeholder="VD: Nhịp xoang đều 76 lần/phút, chưa thấy bất thường..."
                        className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-emerald-400/30"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        disabled={actionBusy}
                        onClick={() => confirmComplete(request)}
                        className="bg-emerald-600 text-white hover:bg-emerald-500"
                      >
                        {completingBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Xác nhận đã hoàn thành
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actionBusy}
                        onClick={() => setCompletingId(null)}
                      >
                        Đóng
                      </Button>
                    </div>
                  </div>
                )}

                {/* Inline Cancel Confirmation */}
                {isCancelling && (
                  <div className="ml-7 rounded-xl border border-rose-200 bg-rose-50/70 p-3 space-y-2">
                    <label className="block text-[11px] font-semibold text-rose-900">
                      Lý do hủy dịch vụ
                      <input
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="VD: Bệnh nhân từ chối thực hiện"
                        className="mt-1 w-full rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-rose-400/30"
                      />
                    </label>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={actionBusy}
                        onClick={() => confirmCancel(request)}
                      >
                        Xác nhận hủy
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={actionBusy}
                        onClick={() => setCancellingId(null)}
                      >
                        Đóng
                      </Button>
                    </div>
                  </div>
                )}

                {request.status === "COMPLETED" && (
                  <div className="ml-7 space-y-0.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Đã hoàn thành bởi {request.performedByName ?? "nhân viên"} ·{" "}
                      {formatTime(request.completedAt)}
                    </p>
                    {request.completionNotes && (
                      <p className="text-[11px] text-emerald-900">{request.completionNotes}</p>
                    )}
                  </div>
                )}

                {request.status === "IN_PROGRESS" && !isCompleting && (
                  <p className="pl-7 flex items-center gap-1.5 text-[11px] text-indigo-700">
                    <Play className="h-3 w-3" />
                    Đang thực hiện từ {formatTime(request.startedAt)}
                  </p>
                )}

                {request.status === "ON_HOLD" && !isCompleting && (
                  <p className="pl-7 flex items-center gap-1.5 text-[11px] text-orange-700">
                    <RotateCcw className="h-3 w-3" />
                    Đang tạm hoãn{request.holdReason ? `: ${request.holdReason}` : ""}
                  </p>
                )}

                {request.status === "CANCELLED" && (
                  <p className="pl-7 flex items-center gap-1.5 text-[11px] text-rose-700">
                    <Ban className="h-3 w-3" />
                    Đã hủy{request.cancelReason ? `: ${request.cancelReason}` : ""} — không tính phí
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {pendingRequests.length > 0 && recordStatus === "DRAFT" && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-800">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Còn <strong>{pendingRequests.length}</strong> dịch vụ chưa hoàn thành. Cần bấm{" "}
            <strong>Đánh dấu hoàn thành</strong> (hoặc Hủy) tất cả dịch vụ trước khi Ký &amp; Hoàn thành khám.
          </span>
        </div>
      )}
    </section>
  );
}
