"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Pill,
  Activity,
  HeartPulse,
  Calendar,
  Stethoscope,
  AlertCircle,
  FileCheck,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { patientService } from "@/patient/services/patientService";
import { MedicalRecord } from "@/patient/types";

export default function MedicalRecordDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [record, setRecord] = useState<MedicalRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    patientService.getMedicalRecordById(id).then((data) => {
      setRecord(data || null);
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500">Đang tải chi tiết bệnh án...</p>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="max-w-md mx-auto py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
        <HeartPulse className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Không tìm thấy bệnh án</h2>
        <Link
          href="/patient/records"
          className="inline-block px-5 py-2.5 bg-teal-600 text-white rounded-2xl text-xs font-bold"
        >
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/patient/records"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại sổ bệnh án</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>In bệnh án</span>
        </button>
      </div>

      {/* Main Medical Record Document */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b-2 border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
              {record.departmentName}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              Hồ Sơ Khám Bệnh & Đơn Thuốc Điện Tử
            </h1>
            <p className="text-xs text-slate-400">
              Mã hồ sơ: {record.code} • Ngày khám: {record.visitDate}
            </p>
          </div>

          <div className="text-left sm:text-right text-xs">
            <span className="text-slate-400 block text-[11px]">Bác sĩ điều trị</span>
            <span className="font-bold text-slate-800 text-sm">
              {record.doctorTitle} {record.doctorName}
            </span>
          </div>
        </div>

        {/* Vital Signs Grid */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <HeartPulse className="w-4 h-4 text-teal-600" />
            <span>Chỉ Số Sinh Hiệu Tại Thời Điểm Khám</span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Huyết áp</span>
              <span className="font-black text-teal-900 text-sm">{record.vitals.bloodPressure}</span>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Nhịp tim</span>
              <span className="font-black text-teal-900 text-sm">{record.vitals.heartRate} bpm</span>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Thân nhiệt</span>
              <span className="font-black text-teal-900 text-sm">{record.vitals.temperature} °C</span>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Nồng độ SpO2</span>
              <span className="font-black text-teal-900 text-sm">{record.vitals.spo2} %</span>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Cân nặng / Cao</span>
              <span className="font-bold text-slate-800 text-xs">{record.vitals.weight}kg / {record.vitals.height}cm</span>
            </div>
            <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-100">
              <span className="text-slate-500 block text-[10px]">Chỉ số BMI</span>
              <span className="font-black text-teal-900 text-sm">{record.vitals.bmi}</span>
            </div>
          </div>
        </div>

        {/* Clinical Diagnosis & Notes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
            <span className="font-bold text-slate-700 block">Chẩn đoán xác định:</span>
            <p className="font-bold text-teal-800 text-sm">{record.diagnosis}</p>
            <span className="font-bold text-slate-700 block pt-1">Triệu chứng lâm sàng:</span>
            <p className="text-slate-600 leading-relaxed">{record.symptoms}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
            <span className="font-bold text-slate-700 block">Lời dặn của Bác sĩ:</span>
            <p className="text-slate-700 leading-relaxed italic bg-white p-3 rounded-xl border border-slate-200">
              "{record.doctorAdvice}"
            </p>
            {record.followUpDate && (
              <div className="pt-2 flex items-center gap-1.5 text-teal-700 font-bold">
                <Calendar className="w-4 h-4" />
                <span>Hẹn ngày tái khám: {record.followUpDate}</span>
              </div>
            )}
          </div>
        </div>

        {/* Prescription Section */}
        {record.prescription && (
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-teal-600" />
                <span>Đơn Thuốc Điện Tử ({record.prescription.daysCount} ngày)</span>
              </h3>
              <span className="text-xs text-slate-400 font-mono">Mã đơn: {record.prescription.id}</span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">STT</th>
                    <th className="py-2.5 px-3 font-bold">Tên thuốc & Hàm lượng</th>
                    <th className="py-2.5 px-3 font-bold">Số lượng</th>
                    <th className="py-2.5 px-3 font-bold">Cách dùng & Hướng dẫn uống</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.prescription.medicines.map((med, idx) => (
                    <tr key={med.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-800 block">{med.name}</span>
                        <span className="text-[11px] text-teal-700">{med.dosage}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        {med.quantity} {med.unit}
                      </td>
                      <td className="py-3 px-3 text-slate-600 font-medium">
                        {med.usage}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Lưu ý đơn thuốc:</strong> {record.prescription.advice}
            </div>
          </div>
        )}

        {/* Lab Results Section */}
        {record.labResults && record.labResults.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-cyan-600" />
              <span>Kết Quả Xét Nghiệm & Chẩn Đoán Hình Ảnh</span>
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-bold">Tên xét nghiệm</th>
                    <th className="py-2.5 px-3 font-bold">Kết quả ghi nhận</th>
                    <th className="py-2.5 px-3 font-bold">Ngưỡng bình thường</th>
                    <th className="py-2.5 px-3 font-bold text-center">Đánh giá</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.labResults.map((lab) => (
                    <tr key={lab.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 font-bold text-slate-800">{lab.testName}</td>
                      <td className="py-3 px-3 font-semibold text-teal-800">{lab.resultValue}</td>
                      <td className="py-3 px-3 text-slate-500">{lab.normalRange}</td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          {lab.status === "HIGH" ? "Cần theo dõi" : "Bình thường"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
