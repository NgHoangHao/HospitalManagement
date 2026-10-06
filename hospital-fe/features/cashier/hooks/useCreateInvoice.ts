import { useState, useMemo } from 'react';
import { PatientInfo, InvoiceItemType } from '../types/create-invoice';

export const useCreateInvoice = () => {
    const [patientInfo, setPatientInfo] = useState<PatientInfo>({
        id: '1',
        initials: 'JD',
        name: 'John Doe',
        gender: 'Male',
        age: 25,
        uhid: 'UHID-000123',
        visitNo: 'VIS-2025-0432',
        visitDate: 'May 24, 2025, 10:30 AM',
        department: 'Orthopedics'
    });

    const [items, setItems] = useState<InvoiceItemType[]>([
        { id: '1', name: 'Consultation Fee (Dr. Williams)', type: 'Consultation', quantity: 1, unitPrice: 100, discount: 0, amount: 100 },
        { id: '2', name: 'X-Ray Knee', type: 'Radiology', quantity: 1, unitPrice: 80, discount: 0, amount: 80 },
        { id: '3', name: 'Pain Relief Medicine', type: 'Pharmacy', quantity: 1, unitPrice: 15, discount: 0, amount: 15 },
    ]);

    const [notes, setNotes] = useState('');

    const addItem = () => {
        const newItem: InvoiceItemType = {
            id: Date.now().toString(),
            name: '',
            type: 'Consultation',
            quantity: 1,
            unitPrice: 0,
            discount: 0,
            amount: 0
        };
        setItems([...items, newItem]);
    };

    const removeItem = (id: string) => {
        setItems(items.filter(item => item.id !== id));
    };

    const updateItem = (id: string, field: keyof InvoiceItemType, value: any) => {
        setItems(items.map(item => {
            if (item.id === id) {
                const updatedItem = { ...item, [field]: value };
                if (field === 'quantity' || field === 'unitPrice' || field === 'discount') {
                    const subtotal = updatedItem.quantity * updatedItem.unitPrice;
                    const discountAmt = (subtotal * updatedItem.discount) / 100;
                    updatedItem.amount = subtotal - discountAmt;
                }
                return updatedItem;
            }
            return item;
        }));
    };

    const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.amount, 0), [items]);
    const totalDiscount = useMemo(() => items.reduce((sum, item) => sum + ((item.quantity * item.unitPrice * item.discount) / 100), 0), [items]);
    const tax = useMemo(() => subtotal * 0.05, [subtotal]); // 5% tax
    const totalAmount = useMemo(() => subtotal + tax, [subtotal, tax]);

    return {
        patientInfo,
        items,
        notes,
        setNotes,
        addItem,
        removeItem,
        updateItem,
        subtotal,
        totalDiscount,
        tax,
        totalAmount
    };
};
