import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { formatCurrency, formatDateFull } from './formatters';

export const generatePDF = (groupName, participants, expenses, balances, settlements, currency) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('EquiFlow', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(`Summary - ${groupName}`, 105, 30, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(`Generated on ${new Date().toLocaleDateString('en-GB')}`, 105, 37, { align: 'center' });

  let yPos = 50;

  // Participants section
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('Participants', 14, yPos);
  yPos += 7;

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  participants.forEach(p => {
    doc.text(`• ${p.name}`, 20, yPos);
    yPos += 5;
  });

  yPos += 5;

  // Expenses section
  if (expenses.length > 0) {
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Expenses', 14, yPos);
    yPos += 5;

    const expenseData = expenses.map(e => {
      const payer = participants.find(p => p.id === e.paidBy);
      return [
        e.title,
        formatDateFull(e.date),
        payer?.name || 'Unknown',
        formatCurrency(e.amount, currency)
      ];
    });

    doc.autoTable({
      startY: yPos,
      head: [['Title', 'Date', 'Paid by', 'Amount']],
      body: expenseData,
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
      margin: { bottom: 18 }
    });

    yPos = doc.lastAutoTable.finalY + 10;
  }

  // Balances section
  if (yPos > 250) {
    doc.addPage();
    yPos = 20;
  }

  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text('Final balances', 14, yPos);
  yPos += 5;

  const balanceData = participants.map(p => {
    const balance = balances[p.id] || 0;
    const status = balance > 0.01 ? 'Gets back' : 
                   balance < -0.01 ? 'Owes' : 
                   'Settled up';
    return [
      p.name,
      formatCurrency(balance, currency),
      status
    ];
  });

  doc.autoTable({
    startY: yPos,
    head: [['Participant', 'Balance', 'Status']],
    body: balanceData,
    theme: 'striped',
    styles: { fontSize: 9 },
    headStyles: { fillColor: [59, 130, 246] },
      margin: { bottom: 18 }
  });

  yPos = doc.lastAutoTable.finalY + 10;

  // Settlements section
  if (settlements.length > 0) {
    if (yPos > 250) {
      doc.addPage();
      yPos = 20;
    }

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Payments to make', 14, yPos);
    yPos += 5;

    const settlementData = settlements.map(s => {
      const fromName = participants.find(p => p.id === s.from)?.name || 'Unknown';
      const toName = participants.find(p => p.id === s.to)?.name || 'Unknown';
      return [
        fromName,
        toName,
        formatCurrency(s.amount, currency)
      ];
    });

    doc.autoTable({
      startY: yPos,
      head: [['From', 'To', 'Amount']],
      body: settlementData,
      theme: 'striped',
      styles: { fontSize: 9 },
      headStyles: { fillColor: [59, 130, 246] },
      margin: { bottom: 18 }
    });
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  const pageHeight = doc.internal.pageSize.height;
  const promo = 'Made for free with EquiFlow - split expenses with no sign-up at ';
  const promoUrl = 'equiflow.fr/en';
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128);
    doc.text(`Page ${i} of ${pageCount}`, 105, pageHeight - 6, { align: 'center' });

    // Mention EquiFlow cliquable
    const promoWidth = doc.getTextWidth(promo);
    const urlWidth = doc.getTextWidth(promoUrl);
    const startX = 105 - (promoWidth + urlWidth) / 2;
    doc.text(promo, startX, pageHeight - 11);
    doc.setTextColor(59, 130, 246);
    doc.textWithLink(promoUrl, startX + promoWidth, pageHeight - 11, {
      url: 'https://equiflow.fr/en/?utm_source=equiflow&utm_medium=pdf_export',
    });
    doc.setTextColor(128);
  }

  // Save
  doc.save(`${groupName.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.pdf`);
};
