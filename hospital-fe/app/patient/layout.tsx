import React from "react";
import { PatientNavbar } from "@/components/patient/layout/PatientNavbar";
import { PatientBottomNav } from "@/components/patient/layout/PatientBottomNav";

export const metadata = {
  title: "Medlink - Cổng Thông Tin & Dịch Vụ Bệnh Nhân",
  description: "Đặt lịch khám, thanh toán QR, theo dõi hàng đợi thời gian thực và quản lý sổ sức khỏe điện tử.",
};

export default function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col font-sans antialiased pb-16 lg:pb-0">
      {/* Top Navbar */}
      <PatientNavbar />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Bottom Footer (Desktop) */}
      <footer className="hidden lg:block bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>© 2026 Medlink Hospital Management System - Eastern International University (EIU).</p>
          <div className="flex items-center gap-4 text-slate-500">
            <span>Chăm sóc khách hàng: 1900 1234</span>
            <span>•</span>
            <span>Hỗ trợ kỹ thuật: support@medlink.eiu.vn</span>
          </div>
        </div>
      </footer>

      {/* Bottom Nav (Mobile) */}
      <PatientBottomNav />
    </div>
  );
}
