'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Loader2, Plus, Trash2 } from 'lucide-react';
import { serviceService } from '@/features/admin/services/service.service';
import { getPatientsPage } from '@/features/admin/services/patient.service';
import { PatientListItem } from '@/features/admin/types/patient';
import { HospitalService } from '@/features/admin/types/service';
import { invoiceService } from '@/features/cashier/services/invoice.service';
import { formatCurrency } from '@/features/cashier/types/invoice';

interface LineItem {
    key: string;
    serviceId: string;
    name: string;
    price: number;
}

/**
 * Creates an invoice against the real API: pick a patient and one row per service.
 * The server recomputes the totals, so the sums below are only a preview.
 */
export default function CreateInvoicePage() {
    const [patients, setPatients] = useState<PatientListItem[]>([]);
    const [services, setServices] = useState<HospitalService[]>([]);
    const [patientId, setPatientId] = useState('');
    const [appointmentId, setAppointmentId] = useState('');
    const [discount, setDiscount] = useState('0');
    const [vat, setVat] = useState('0');
    const [note, setNote] = useState('');
    const [lines, setLines] = useState<LineItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [createdCode, setCreatedCode] = useState<string | null>(null);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const [patientPage, serviceList] = await Promise.all([
                    getPatientsPage({ page: 1, size: 100 }),
                    serviceService.getAllServices(),
                ]);
                setPatients(patientPage.data ?? []);
                setServices(serviceList ?? []);
                if ((patientPage.data ?? []).length > 0) {
                    setPatientId(patientPage.data[0].id);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load patients and services');
            } finally {
                setLoading(false);
            }
        };
        void load();
    }, []);

    const subtotal = useMemo(
        () => lines.reduce((sum, line) => sum + (Number.isFinite(line.price) ? line.price : 0), 0),
        [lines]
    );
    const grandTotal = subtotal - Number(discount || 0) + Number(vat || 0);

    const addLine = () => {
        const available = services.find(
            (service) => !lines.some((line) => line.serviceId === service.serviceId)
        );
        if (!available) return;
        setLines((prev) => [
            ...prev,
            {
                key: `${available.serviceId}-${Date.now()}`,
                serviceId: available.serviceId,
                name: available.serviceName,
                price: Number(available.price ?? 0),
            },
        ]);
    };

    const changeService = (key: string, serviceId: string) => {
        const service = services.find((item) => item.serviceId === serviceId);
        if (!service) return;
        setLines((prev) =>
            prev.map((line) =>
                line.key === key
                    ? {
                          ...line,
                          serviceId,
                          name: service.serviceName,
                          price: Number(service.price ?? 0),
                      }
                    : line
            )
        );
    };

    const removeLine = (key: string) => setLines((prev) => prev.filter((line) => line.key !== key));

    const submit = async () => {
        setError(null);
        if (!patientId) {
            setError('Select a patient.');
            return;
        }
        if (lines.length === 0) {
            setError('Add at least one service.');
            return;
        }
        setSaving(true);
        try {
            const invoice = await invoiceService.create({
                patientId,
                appointmentId: appointmentId.trim() || undefined,
                serviceIds: lines.map((line) => line.serviceId),
                discountAmount: Number(discount || 0),
                vat: Number(vat || 0),
                note: note.trim() || undefined,
            });
            setCreatedCode(invoice.invoiceCode ?? invoice.invoiceId);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create the invoice');
        } finally {
            setSaving(false);
        }
    };

    if (createdCode) {
        return (
            <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                <p className="text-sm font-semibold text-emerald-800">Invoice created</p>
                <p className="font-mono text-lg font-bold text-emerald-900">{createdCode}</p>
                <Link
                    href="/cashier/invoice-management"
                    className="inline-block rounded-xl bg-[#149f87] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#11826e]"
                >
                    Back to invoice list
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-[1100px] space-y-5 p-4 lg:p-8">
            <h1 className="text-[22px] font-bold text-gray-800">Create invoice</h1>

            {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading patients and services...
                </div>
            ) : (
                <>
                    <div className="grid gap-3 rounded-2xl border border-gray-200 bg-white p-5 sm:grid-cols-2">
                        <label className="block text-xs font-semibold text-gray-600">
                            Patient
                            <select
                                value={patientId}
                                onChange={(event) => setPatientId(event.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            >
                                {patients.length === 0 && <option value="">No patients</option>}
                                {patients.map((patient) => (
                                    <option key={patient.id} value={patient.id}>
                                        {patient.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="block text-xs font-semibold text-gray-600">
                            Appointment id (optional)
                            <input
                                value={appointmentId}
                                onChange={(event) => setAppointmentId(event.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 font-mono text-xs"
                                placeholder="UUID of the visit"
                            />
                        </label>

                        <label className="block text-xs font-semibold text-gray-600">
                            Discount amount
                            <input
                                type="number"
                                min="0"
                                value={discount}
                                onChange={(event) => setDiscount(event.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            />
                        </label>

                        <label className="block text-xs font-semibold text-gray-600">
                            VAT amount
                            <input
                                type="number"
                                min="0"
                                value={vat}
                                onChange={(event) => setVat(event.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                            />
                        </label>

                        <label className="block text-xs font-semibold text-gray-600 sm:col-span-2">
                            Note
                            <input
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                                className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
                                placeholder="Optional"
                            />
                        </label>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-gray-800">
                                Services ({lines.length})
                            </h2>
                            <button
                                onClick={addLine}
                                disabled={lines.length >= services.length}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                            >
                                <Plus className="h-3.5 w-3.5" /> Add service
                            </button>
                        </div>

                        {lines.length === 0 ? (
                            <p className="py-6 text-center text-xs text-gray-400">
                                No services added yet.
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {lines.map((line) => (
                                    <div key={line.key} className="flex items-center gap-2">
                                        <select
                                            value={line.serviceId}
                                            onChange={(event) => changeService(line.key, event.target.value)}
                                            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm"
                                        >
                                            {services.map((service) => (
                                                <option key={service.serviceId} value={service.serviceId}>
                                                    {service.serviceName}
                                                </option>
                                            ))}
                                        </select>
                                        <span className="w-32 text-right text-sm font-medium text-gray-700">
                                            {formatCurrency(line.price)}
                                        </span>
                                        <button
                                            onClick={() => removeLine(line.key)}
                                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                                            aria-label="Remove service"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-4 space-y-1 border-t border-gray-100 pt-3 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>{formatCurrency(subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Discount</span>
                                <span>- {formatCurrency(Number(discount || 0))}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>VAT</span>
                                <span>{formatCurrency(Number(vat || 0))}</span>
                            </div>
                            <div className="flex justify-between text-base font-bold text-gray-900">
                                <span>Grand total</span>
                                <span>{formatCurrency(grandTotal)}</span>
                            </div>
                        </div>

                        <button
                            onClick={() => void submit()}
                            disabled={saving || lines.length === 0}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#149f87] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#11826e] disabled:opacity-60"
                        >
                            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                            Create invoice
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
