export interface PatientInfo {
    id: string;
    initials: string;
    name: string;
    gender: string;
    age: number;
    uhid: string;
    visitNo: string;
    visitDate: string;
    department: string;
}

export interface InvoiceItemType {
    id: string;
    name: string;
    type: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    amount: number;
}
