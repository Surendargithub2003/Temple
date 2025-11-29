import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Transaction, Category } from '../models/core.model';

@Injectable({
    providedIn: 'root'
})
export class ExportService {

    constructor() { }

    async exportToPdf(transactions: Transaction[], categories: Category[], title: string = 'Transaction Report') {
        const doc = new jsPDF();
        const html2canvas = (await import('html2canvas')).default;

        // Summary Calculations
        const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((acc, t) => acc + t.amount, 0);

        const totalExpense = transactions
            .filter(t => t.type === 'expense')
            .reduce((acc, t) => acc + t.amount, 0);

        const balance = totalIncome - totalExpense;

        // Create temporary HTML for Header & Summary (to support Tamil & Symbols)
        const tempDiv = document.createElement('div');
        tempDiv.style.position = 'absolute';
        tempDiv.style.top = '-9999px';
        tempDiv.style.left = '-9999px';
        tempDiv.style.width = '595px'; // A4 width in px (approx)
        tempDiv.style.padding = '20px';
        tempDiv.style.fontFamily = 'Arial, sans-serif';
        tempDiv.style.color = '#000';
        tempDiv.style.background = '#fff';

        tempDiv.innerHTML = `
            <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="color: #6366f1; font-size: 24px; margin: 0;">அருள்மிகு மரகதாம்பிகை சமேத மரகதீஸ்வரர் திருக்கோவில்</h1>
                <h2 style="color: #4b5563; font-size: 18px; margin: 5px 0;">பள்ளியறை நன்கொடை</h2>
            </div>
            <div style="margin-bottom: 10px; font-size: 12px; color: #6b7280;">
                Generated on: ${new Date().toLocaleDateString()}
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; border-top: 1px solid #e5e7eb; padding-top: 10px;">
                <span style="color: #10b981;">Total Income: Rs. ${totalIncome.toFixed(2)}</span>
                <span style="color: #f43f5e;">Total Expense: Rs. ${totalExpense.toFixed(2)}</span>
                <span style="color: #111827;">Net Balance: Rs. ${balance.toFixed(2)}</span>
            </div>
        `;

        document.body.appendChild(tempDiv);

        try {
            const canvas = await html2canvas(tempDiv, { scale: 2 });
            const imgData = canvas.toDataURL('image/png');
            const imgProps = doc.getImageProperties(imgData);
            const pdfWidth = doc.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            doc.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);

            // Table
            const tableData = transactions.map(t => {
                const admin = t.type === 'expense' ? (t.purchaser || '-') : 'Self';
                const party = t.type === 'income' ? (t.dealer || '-') : '-';
                const details = t.type === 'expense' ? (t.productName || '-') : (t.note || '-');

                return [
                    new Date(t.date).toLocaleDateString(),
                    admin,
                    party,
                    details,
                    t.paymentMethod.toUpperCase(),
                    t.type === 'income' ? `+Rs. ${t.amount.toFixed(2)}` : `-Rs. ${t.amount.toFixed(2)}`
                ];
            });

            autoTable(doc, {
                head: [['Date', 'Admin', 'Party', 'Details', 'Mode', 'Amount']],
                body: tableData,
                startY: pdfHeight + 15, // Start below the image
                theme: 'grid',
                headStyles: { fillColor: [99, 102, 241] }, // Indigo
                alternateRowStyles: { fillColor: [245, 247, 255] },
                styles: { fontSize: 9 },
                columnStyles: {
                    5: { halign: 'right', fontStyle: 'bold' }
                },
                didParseCell: (data) => {
                    if (data.section === 'body' && data.column.index === 5) {
                        const raw = data.cell.raw as string;
                        if (raw.startsWith('+')) {
                            data.cell.styles.textColor = [16, 185, 129]; // Emerald
                        } else {
                            data.cell.styles.textColor = [244, 63, 94]; // Rose
                        }
                    }
                }
            });

            doc.save('fintrack-report.pdf');
        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            document.body.removeChild(tempDiv);
        }
    }

    exportToExcel(transactions: Transaction[], categories: Category[]) {
        const data = transactions.map(t => {
            const category = categories.find(c => c.id === t.categoryId);
            return {
                Date: new Date(t.date).toLocaleDateString(),
                Type: t.type,
                Category: category ? category.name : 'Unknown',
                Details: t.type === 'income' ? t.dealer : t.productName,
                Purchaser: t.purchaser || '-',
                Note: t.note || '',
                PaymentMode: t.paymentMethod,
                Amount: t.type === 'income' ? t.amount : -t.amount,
                Proof: t.proofImage ? 'Yes' : 'No'
            };
        });

        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Transactions');

        XLSX.writeFile(wb, 'fintrack-export.xlsx');
    }
}
