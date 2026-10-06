"use client";

import React from "react";
import { Transaction } from "@/features/admin/types/payment";
import { PaymentStatusBadge } from "./PaymentStatusBadge";
import { PaymentMethodBadge } from "./PaymentMethodBadge";
import { formatVND } from "@/features/admin/services/payment.service";

interface TransactionsTableProps {
  transactions: Transaction[];
  totalCount: number;
}

export function TransactionsTable({
  transactions,
  totalCount,
}: TransactionsTableProps) {
  return (
    <div className="w-full">
      <div className="overflow-x-auto border border-gray-100 rounded-xl">
        <table className="w-full text-left text-xs">
          {/* Table Header */}
          <thead className="bg-gray-50/80 border-b border-gray-100 text-gray-400 uppercase tracking-wider font-semibold">
            <tr>
              <th className="py-3.5 px-4">Invoice ID</th>
              <th className="py-3.5 px-4">Patient</th>
              <th className="py-3.5 px-4">Department / Doctor</th>
              <th className="py-3.5 px-4">Amount</th>
              <th className="py-3.5 px-4">Method</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Date</th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-100 bg-white font-normal text-gray-800">
            {transactions.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400 font-medium">
                  No transactions found matching your criteria.
                </td>
              </tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="transition-colors hover:bg-teal-50/20">
                  {/* Invoice ID */}
                  <td className="py-3.5 px-4 font-bold text-gray-900 font-mono text-[11px]">
                    {tx.invoiceId}
                  </td>

                  {/* Patient Name */}
                  <td className="py-3.5 px-4 font-semibold text-gray-900">
                    {tx.patientName}
                  </td>

                  {/* Department & Doctor */}
                  <td className="py-3.5 px-4">
                    <div>
                      <p className="font-semibold text-gray-900 leading-tight">
                        {tx.department}
                      </p>
                      <p className="text-[11px] text-gray-400 font-medium">
                        {tx.doctorName}
                      </p>
                    </div>
                  </td>

                  {/* Amount */}
                  <td className="py-3.5 px-4 font-extrabold text-gray-900">
                    {formatVND(tx.amount)}
                  </td>

                  {/* Method */}
                  <td className="py-3.5 px-4">
                    <PaymentMethodBadge method={tx.method} />
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 px-4">
                    <PaymentStatusBadge status={tx.status} />
                  </td>

                  {/* Date & Time */}
                  <td className="py-3.5 px-4">
                    <div>
                      <p className="font-medium text-gray-900">{tx.date}</p>
                      <p className="text-[11px] text-gray-400 font-medium">
                        {tx.time}
                      </p>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Item Summary */}
      <div className="flex items-center justify-between mt-4 text-xs text-gray-500 font-medium">
        <div>
          Showing <span className="font-bold text-gray-800">{transactions.length}</span> of{" "}
          <span className="font-bold text-gray-800">{totalCount}</span> transactions
        </div>
      </div>
    </div>
  );
}
