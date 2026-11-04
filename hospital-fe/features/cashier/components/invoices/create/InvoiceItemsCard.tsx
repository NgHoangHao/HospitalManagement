import React from 'react';
import { Trash2, Plus, ChevronDown } from 'lucide-react';
import { InvoiceItemType } from '@/features/cashier/types/create-invoice';

interface InvoiceItemsCardProps {
    items: InvoiceItemType[];
    notes: string;
    subtotal: number;
    totalDiscount: number;
    tax: number;
    totalAmount: number;
    onNotesChange: (val: string) => void;
    onAddItem: () => void;
    onRemoveItem: (id: string) => void;
    onUpdateItem: (id: string, field: keyof InvoiceItemType, value: InvoiceItemType[keyof InvoiceItemType]) => void;
}

export function InvoiceItemsCard({
    items,
    notes,
    subtotal,
    totalDiscount,
    tax,
    totalAmount,
    onNotesChange,
    onAddItem,
    onRemoveItem,
    onUpdateItem
}: InvoiceItemsCardProps) {
    return (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-6">Add Services / Items</h3>

            <div className="mb-6">
                <input 
                    type="text" 
                    placeholder="Search service, test or medicine..." 
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-[#149f87] transition-colors"
                />
            </div>

            <div className="overflow-x-auto mb-4">
                <table className="w-full text-sm text-left">
                    <thead className="text-gray-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="pb-3 font-medium">Item</th>
                            <th className="pb-3 font-medium">Type</th>
                            <th className="pb-3 font-medium">Qty</th>
                            <th className="pb-3 font-medium">Unit Price</th>
                            <th className="pb-3 font-medium">Discount</th>
                            <th className="pb-3 font-medium text-right">Amount</th>
                            <th className="pb-3 font-medium text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.id} className="border-b border-slate-100 last:border-0">
                                <td className="py-4 pr-4">
                                    <span className="text-gray-800">{item.name || 'New Item'}</span>
                                </td>
                                <td className="py-4 pr-4">
                                    <div className="relative inline-block w-full min-w-[120px]">
                                        <select 
                                            value={item.type}
                                            onChange={(e) => onUpdateItem(item.id, 'type', e.target.value)}
                                            className="appearance-none w-full bg-transparent text-gray-500 pr-6 outline-none cursor-pointer"
                                        >
                                            <option value="Consultation">Consultation</option>
                                            <option value="Radiology">Radiology</option>
                                            <option value="Pharmacy">Pharmacy</option>
                                            <option value="Laboratory">Laboratory</option>
                                        </select>
                                        <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </td>
                                <td className="py-4 pr-4">
                                    <span className="text-gray-800">{item.quantity}</span>
                                </td>
                                <td className="py-4 pr-4">
                                    <span className="text-gray-500">$ {item.unitPrice}</span>
                                </td>
                                <td className="py-4 pr-4">
                                    <div className="flex items-center gap-1">
                                        <span className="text-gray-800">{item.discount}</span>
                                        <span className="text-gray-400">%</span>
                                    </div>
                                </td>
                                <td className="py-4 pr-4 text-right">
                                    <span className="font-medium text-gray-900">${item.amount.toFixed(2)}</span>
                                </td>
                                <td className="py-4 text-center">
                                    <button 
                                        onClick={() => onRemoveItem(item.id)}
                                        className="text-gray-400 hover:text-red-500 transition-colors inline-flex justify-center w-full"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <button 
                onClick={onAddItem}
                className="flex items-center gap-2 text-[#149f87] text-sm font-medium hover:text-[#11826e] transition-colors mb-8"
            >
                <Plus className="w-4 h-4" />
                Add Another Item
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                <div>
                    <h4 className="text-sm font-medium text-gray-800 mb-2">Notes (Optional)</h4>
                    <textarea 
                        value={notes}
                        onChange={(e) => onNotesChange(e.target.value)}
                        placeholder="Add notes here..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm h-[120px] resize-none outline-none focus:border-[#149f87] transition-colors"
                    />
                </div>
                
                <div className="flex flex-col gap-3 pt-2 max-w-sm ml-auto w-full">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Subtotal</span>
                        <span className="text-gray-900 font-medium">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Discount</span>
                        <span className="text-gray-900 font-medium">-${totalDiscount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Tax (5%)</span>
                        <span className="text-gray-900 font-medium">${tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 mt-1 border-t border-slate-100">
                        <span className="text-gray-900 font-bold">Total Amount</span>
                        <span className="text-[#149f87] font-bold text-lg">${totalAmount.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
