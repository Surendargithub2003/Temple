export type TransactionType = 'income' | 'expense';

export interface Category {
    id: string;
    name: string;
    color: string;
    type: TransactionType;
    icon?: string;
}

export interface Transaction {
    id: string;
    amount: number;
    type: TransactionType;
    categoryId: string;
    date: Date;
    note?: string;

    // New Fields
    paymentMethod: 'cash' | 'gpay';
    proofImage?: string; // Base64
    dealer?: string; // For Income
    productName?: string; // For Expense
    purchaser?: string; // For Expense
}

export const DEFAULT_CATEGORIES: Category[] = [
    { id: '1', name: 'Salary', color: '#4ade80', type: 'income', icon: 'wallet' },
    { id: '2', name: 'Freelance', color: '#22d3ee', type: 'income', icon: 'briefcase' },
    { id: '3', name: 'Food', color: '#f87171', type: 'expense', icon: 'utensils' },
    { id: '4', name: 'Transport', color: '#fbbf24', type: 'expense', icon: 'car' },
    { id: '5', name: 'Utilities', color: '#a78bfa', type: 'expense', icon: 'zap' },
    { id: '6', name: 'Entertainment', color: '#f472b6', type: 'expense', icon: 'film' },
];
