"use client";

import React, { useState, useRef, useCallback } from "react";
import Webcam from "react-webcam";
import { useRouter } from "next/navigation";
import { Camera, RefreshCw, Upload, AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKycStore } from "@/lib/stores/useKycStore";
import { authService } from "@/auth/services/auth.service";
import { toast } from "sonner";

const videoConstraints = {
  width: 1280,
  height: 720,
  facingMode: "environment",
};

function dataURLtoFile(dataurl: string, filename: string): File {
  const arr = dataurl.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function OcrScanner() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  const setExtractedData = useKycStore((state) => state.setExtractedData);

  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const processOcrFile = async (file: File) => {
    setLoading(true);
    setOcrError(null);

    try {
      const response = await authService.verifyCitizen(file);

      if (!response.success && response.status !== 200) {
        throw new Error(
          response.message || "Không thể đọc thông tin CCCD rõ ràng. Vui lòng thử lại."
        );
      }

      // Store OCR result in Zustand store & proceed to details page
      setExtractedData(response.data);
      toast.success(response.message || "Quét thông tin CCCD thành công!");
      router.push("/register/kyc/details");
    } catch (err: any) {
      const message =
        err.response?.data?.message ||
        err.message ||
        "Không thể đọc thông tin thẻ CCCD. Vui lòng chụp rõ nét hơn hoặc thử lại.";
      setOcrError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      const file = dataURLtoFile(imageSrc, "citizen_id.jpg");
      processOcrFile(file);
    }
  }, [webcamRef]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCapturedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
      processOcrFile(file);
    }
  };

  const handleRetry = () => {
    setCapturedImage(null);
    setOcrError(null);
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/register")}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-1" /> Quay lại
        </Button>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Quét CCCD / Định danh
        </span>
      </div>

      {/* Camera / Scanner Frame Container */}
      <div className="relative w-full aspect-[4/3] rounded-3xl bg-slate-900 overflow-hidden shadow-xl flex items-center justify-center border-4 border-white">
        {ocrError ? (
          /* Error State */
          <div className="p-6 text-center text-white space-y-3 max-w-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-rose-300">Quét CCCD Thất Bại</h3>
            <p className="text-xs text-slate-300">{ocrError}</p>
            <div className="flex justify-center gap-3 pt-2">
              <Button
                onClick={handleRetry}
                size="sm"
                className="bg-white text-slate-800 hover:bg-slate-100 font-semibold text-xs rounded-full px-4"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1" /> Thử Lại
              </Button>
              <label className="inline-flex items-center gap-1.5 cursor-pointer bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-xs px-4 py-2 rounded-full transition-colors shadow-sm">
                <Upload className="h-3.5 w-3.5" />
                <span>Tải ảnh lên</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        ) : loading ? (
          /* Scanning / Loading State */
          <div className="flex flex-col items-center justify-center text-white space-y-3">
            <RefreshCw className="h-10 w-10 text-[#38BDB3] animate-spin" />
            <p className="text-sm font-semibold tracking-wide animate-pulse">
              Đang phân tích CCCD bằng AI...
            </p>
          </div>
        ) : capturedImage ? (
          /* Preview captured image state */
          <div className="relative w-full h-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedImage}
              alt="CCCD Capture"
              className="w-full h-full object-cover"
            />
          </div>
        ) : cameraError ? (
          /* Camera Error / Fallback State */
          <div className="p-6 text-center text-white space-y-4 max-w-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 text-slate-400">
              <Camera className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Không Thể Truy Cập Camera</h3>
              <p className="text-xs text-slate-400 mt-1">
                Vui lòng cấp quyền truy cập camera hoặc tải ảnh chụp mặt trước thẻ CCCD của bạn.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-colors shadow-sm">
              <Upload className="h-4 w-4" />
              <span>Tải Ảnh CCCD</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
        ) : (
          /* Active Camera Preview */
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              onUserMediaError={() => setCameraError(true)}
              className="w-full h-full object-cover"
            />

            {/* SVG Card Overlay Frame Guidance */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
              <div className="relative w-full h-full max-w-md max-h-64 border-2 border-dashed border-[#38BDB3] rounded-2xl bg-[#38BDB3]/5 shadow-[0_0_0_9999px_rgba(15,23,42,0.6)] flex items-center justify-center">
                <div className="absolute -top-8 text-center text-xs font-semibold text-white bg-slate-800/80 backdrop-blur-xs px-3 py-1 rounded-full border border-slate-700">
                  Đặt mặt trước thẻ CCCD vào trong khung hình
                </div>

                {/* Frame Corner Accents */}
                <div className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 border-[#38BDB3] rounded-tl-xl" />
                <div className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 border-[#38BDB3] rounded-tr-xl" />
                <div className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 border-[#38BDB3] rounded-bl-xl" />
                <div className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 border-[#38BDB3] rounded-br-xl" />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Action Controls */}
      {!loading && !ocrError && !capturedImage && !cameraError && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <label className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 transition-colors">
            <Upload className="h-4 w-4" />
            <span>Tải Ảnh Từ Máy</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          <Button
            onClick={handleCapture}
            className="h-12 px-8 rounded-full bg-[#38BDB3] hover:bg-[#2fa79d] text-white font-bold text-sm shadow-md transition-transform active:scale-95"
          >
            <Camera className="h-5 w-5 mr-2" />
            Chụp & Quét CCCD
          </Button>

          <div className="w-16" />
        </div>
      )}
    </div>
  );
}
