import type { OrderDetails } from './api-types';
import { formatDateTime } from './format';

/** Builds the PDF in the browser. The library is loaded only when someone asks for a receipt. */
export const downloadReceipt = async (order: OrderDetails): Promise<void> => {
  const { payment } = order;
  if (!payment) return;

  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a5' });
  // The built-in PDF fonts only have Latin letters, so other letters are replaced.
  const clean = (text: string) => text.replace(/[^\x20-\x7E]/g, '?');

  pdf.setFillColor('#08392c').rect(0, 0, 148, 28, 'F');
  pdf.setTextColor('#ffffff').setFont('helvetica', 'bold').setFontSize(18).text('DeshiSwap', 12, 14);
  pdf.setFont('helvetica', 'normal').setFontSize(10).text('Payment receipt', 12, 21);

  const rows: [string, string][] = [
    ['Transaction ID', payment.transactionId],
    ['Order ID', order._id],
    ['Paid on', formatDateTime(payment.paidAt)],
    ['Method', 'Card (Stripe)'],
    ['Status', payment.status === 'refunded' ? 'Refunded' : 'Paid'],
    ['Product', order.listing.title],
    ['Seller', order.sellerId?.businessName ?? order.sellerId?.name ?? 'Seller'],
    ['Buyer', order.buyerId?.name ?? 'Buyer'],
    ['Deliver to', `${order.shippingAddress.address}, ${order.shippingAddress.city}`],
  ];

  let y = 42;
  pdf.setTextColor('#12241d').setFontSize(10);
  for (const [label, value] of rows) {
    const lines = pdf.splitTextToSize(clean(value), 88) as string[];
    pdf.setFont('helvetica', 'normal').setTextColor('#55685f').text(label, 12, y);
    pdf.setFont('helvetica', 'bold').setTextColor('#12241d').text(lines, 48, y);
    y += lines.length * 5 + 4;
  }

  pdf.setDrawColor('#d9e2db').line(12, y, 136, y);
  pdf.setFontSize(14).text('Total', 12, y + 10);
  pdf.text(`BDT ${payment.amount.toLocaleString('en-US')}`, 136, y + 10, { align: 'right' });
  pdf.save(`DeshiSwap-receipt-${payment.transactionId}.pdf`);
};
