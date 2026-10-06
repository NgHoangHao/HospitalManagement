export interface PatientInfo {
    id: string;
    initials: string;
    name: string;
    gender: string;
    age: number;
    uhid: string;
    phone: string;
}

export interface InvoiceItem {
    id: string;
    name: string;
    amount: number;
}

export interface PaymentTimelineStep {
    id: string;
    status: 'completed' | 'current' | 'pending';
    title: string;
    time: string;
}

export interface InvoiceDetailData {
    invoiceNo: string;
    receiptNo: string;
    date: string;
    status: string;
    
    patient: PatientInfo;
    
    paymentDetails: {
        invoiceAmount: number;
        discount: number;
        tax: number;
        totalAmount: number;
        amountPaid: number;
        paymentMethod: string;
        transactionId: string;
        paidBy: string;
    };
    
    timeline: PaymentTimelineStep[];
    
    items: InvoiceItem[];
}
