"use client"
import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  FilePlus, 
  Users, 
  Settings, 
  LogOut,
  Bell,
  Search,
  SlidersHorizontal,
  Plus,
  MoreVertical,
  ChevronDown
} from 'lucide-react';

const invoices = [
  { id: 'INV-2035-0416', date: 'May 24, 2025', patient: 'John Doe', department: 'Orthopedics', amount: '$160.00', status: 'Paid', paymentStatus: 'Paid' },
  { id: 'INV-2035-0457', date: 'May 24, 2025', patient: 'Jane Smith', department: 'Cardiology', amount: '$550.00', status: 'Paid', paymentStatus: 'Paid' },
  { id: 'INV-2035-0486', date: 'May 24, 2025', patient: 'Robert Brown', department: 'Neurology', amount: '$210.00', status: 'Pending', paymentStatus: 'Unpaid' },
  { id: 'INV-2035-0405', date: 'May 23, 2025', patient: 'Emily Davis', department: 'Pediatrics', amount: '$300.00', status: 'Overdue', paymentStatus: 'Unpaid' },
  { id: 'INV-2035-0454', date: 'May 23, 2025', patient: 'Michael Lee', department: 'Dermatology', amount: '$120.00', status: 'Paid', paymentStatus: 'Paid' },
  { id: 'INV-2035-0463', date: 'May 23, 2025', patient: 'Sophie Wilson', department: 'General Medicine', amount: '$85.00', status: 'Paid', paymentStatus: 'Paid' },
  { id: 'INV-2035-0452', date: 'May 22, 2025', patient: 'Daniel Martinez', department: 'Orthopedics', amount: '$780.00', status: 'Paid', paymentStatus: 'Paid' },
  { id: 'INV-2035-0461', date: 'May 22, 2025', patient: 'Olivia Taylor', department: 'Radiology', amount: '$360.00', status: 'Pending', paymentStatus: 'Unpaid' },
  { id: 'INV-2035-0460', date: 'May 21, 2025', patient: 'William Anderson', department: 'Laboratory', amount: '$80.00', status: 'Paid', paymentStatus: 'Paid' },
];

export default function InvoiceList() {
  return (
    <div className="flex h-screen bg-gray-50/50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 px-6 py-8">
            <div className="bg-teal-500 text-white p-1.5 rounded-lg flex items-center justify-center font-bold text-xl h-9 w-9">
              M
            </div>
            <span className="text-xl font-bold text-gray-800">Medlink</span>
          </div>
          
          {/* <nav className="px-4 space-y-1.5 mt-2">
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">
              <LayoutDashboard size={20} />
              <span className="font-medium text-[15px]">Dashboard</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-teal-600 text-white rounded-xl shadow-sm transition-colors">
              <FileText size={20} />
              <span className="font-medium text-[15px]">Invoice List</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">
              <FilePlus size={20} />
              <span className="font-medium text-[15px]">Generate Invoice</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">
              <Users size={20} />
              <span className="font-medium text-[15px]">Patients</span>
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors mt-2">
              <Settings size={20} />
              <span className="font-medium text-[15px]">Settings</span>
            </a>
          </nav> */}
        </div>
        
        <div className="p-4 mb-4">
          <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-lg transition-colors">
            <LogOut size={20} />
            <span className="font-medium text-[15px]">Logout</span>
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[#f8fafc]">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0">
          <h1 className="text-[22px] font-bold text-gray-800">Invoice List</h1>
          <div className="flex items-center gap-6">
            <div className="relative cursor-pointer">
              <Bell size={22} className="text-gray-500" />
              <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </div>
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="h-10 w-10 rounded-full bg-teal-600 flex items-center justify-center text-white font-medium">
                SL
              </div>
              <div className="flex flex-col">
                <span className="text-[15px] font-bold text-gray-800 leading-tight">Sarah Lee</span>
                <span className="text-[13px] text-gray-500">Cashier</span>
              </div>
              <ChevronDown size={16} className="text-gray-400 ml-1" />
            </div>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-[1200px] mx-auto">
            
            <h2 className="text-[22px] font-bold text-gray-800 mb-6">Invoice List</h2>
            
            {/* Controls */}
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-4">
                {/* Date Range */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-gray-400">Date Range</span>
                  <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[240px] shadow-sm">
                    May 01, 2025 – May 31, 2025
                    <ChevronDown size={16} className="text-gray-400" />
                  </button>
                </div>
                
                {/* Status */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-gray-400">Status</span>
                  <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[140px] shadow-sm">
                    All Status
                    <ChevronDown size={16} className="text-gray-400" />
                  </button>
                </div>

                {/* Payment Status */}
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-semibold text-gray-400">Payment Status</span>
                  <button className="flex items-center justify-between gap-3 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 min-w-[120px] shadow-sm">
                    All
                    <ChevronDown size={16} className="text-gray-400" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search invoice, patient or UHD..." 
                    className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-teal-500 w-80 shadow-sm placeholder:text-gray-400"
                  />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-[14px] font-medium text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                  <SlidersHorizontal size={16} className="text-gray-500" />
                  Filters
                </button>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[14px] font-medium transition-colors shadow-sm ml-1">
                  <Plus size={18} />
                  Generate Invoice
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[12px] shadow-sm border border-gray-200/60 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-white">
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 w-40">Invoice No.</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Date</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Patient</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Department</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Amount</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Status</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400">Payment Status</th>
                    <th className="py-4 px-6 text-[13px] font-semibold text-gray-400 text-center w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {invoices.map((invoice, index) => (
                    <tr key={index} className="hover:bg-gray-50/50 transition-colors bg-white">
                      <td className="py-4 px-6 text-[14px] font-bold text-teal-600">{invoice.id}</td>
                      <td className="py-4 px-6 text-[14px] text-gray-500">{invoice.date}</td>
                      <td className="py-4 px-6 text-[14px] font-bold text-gray-800">{invoice.patient}</td>
                      <td className="py-4 px-6 text-[14px] text-gray-400">{invoice.department}</td>
                      <td className="py-4 px-6 text-[14px] font-bold text-gray-800">{invoice.amount}</td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold ${
                          invoice.status === 'Paid' ? 'bg-emerald-100/80 text-emerald-600' :
                          invoice.status === 'Pending' ? 'bg-amber-100/80 text-amber-600' :
                          'bg-rose-100/80 text-rose-600'
                        }`}>
                          {invoice.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-[12px] font-bold ${
                          invoice.paymentStatus === 'Paid' ? 'bg-emerald-100/80 text-emerald-600' :
                          'bg-rose-100/80 text-rose-600'
                        }`}>
                          {invoice.paymentStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex justify-center">
                           <button className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-md hover:bg-gray-100">
                             <MoreVertical size={18} />
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
