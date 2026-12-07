const PDFDocument = require('pdfkit');

function generateBookingInvoicePdf(booking, passengers = [], res) {
  const doc = new PDFDocument({ size: 'A4', margin: 45 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="AzureLagoon-Invoice-${booking.booking_code}.pdf"`
  );

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 110).fill('#0A192F');
  doc
    .fillColor('#FFFFFF')
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('AZURELAGOON BOATING', 45, 32);
  doc
    .fillColor('#14B8A6')
    .fontSize(10)
    .font('Helvetica')
    .text('PREMIUM BACKWATER & COASTAL VOYAGES • PUDUCHERRY', 45, 62);

  doc
    .fillColor('#FFFFFF')
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('TAX INVOICE / BOARDING PASS', 350, 36, { align: 'right' });
  doc
    .fontSize(10)
    .font('Helvetica')
    .text(`Booking ID: ${booking.booking_code}`, 350, 56, { align: 'right' })
    .text(`Status: ${String(booking.booking_status).toUpperCase()}`, 350, 72, { align: 'right' });

  doc.moveDown(3);
  let y = 135;

  // Customer & Trip Info Box
  doc.fillColor('#0F2942').fontSize(12).font('Helvetica-Bold').text('Guest & Voyage Details', 45, y);
  y += 18;
  doc.moveTo(45, y).lineTo(550, y).strokeColor('#CBD5E1').stroke();
  y += 12;

  doc.fontSize(10).font('Helvetica').fillColor('#334155');
  const leftDetails = [
    ['Customer Name:', booking.customer_name],
    ['Email Address:', booking.customer_email || 'Not provided'],
    ['Phone Number:', booking.customer_phone],
    ['Issued On:', new Date(booking.created_at).toLocaleString('en-IN')],
  ];

  const rightDetails = [
    ['Destination:', booking.destination_name],
    ['Package:', booking.package_name],
    ['Boat:', `${booking.boat_name} (${booking.boat_category})`],
    ['Date & Slot:', `${booking.booking_date} • ${booking.slot_label}`],
  ];

  leftDetails.forEach(([label, value], i) => {
    const rowY = y + i * 18;
    doc.font('Helvetica-Bold').text(label, 45, rowY);
    doc.font('Helvetica').text(String(value || '-'), 135, rowY, { width: 155 });
  });

  rightDetails.forEach(([label, value], i) => {
    const rowY = y + i * 18;
    doc.font('Helvetica-Bold').text(label, 305, rowY);
    doc.font('Helvetica').text(String(value || '-'), 385, rowY, { width: 165 });
  });

  y += 95;

  // Passengers Section
  if (passengers.length > 0) {
    doc.fillColor('#0F2942').fontSize(12).font('Helvetica-Bold').text(`Manifest (${passengers.length} Passengers)`, 45, y);
    y += 16;
    doc.moveTo(45, y).lineTo(550, y).strokeColor('#CBD5E1').stroke();
    y += 10;
    doc.fontSize(9.5).font('Helvetica').fillColor('#334155');
    passengers.forEach((p, idx) => {
      doc.text(
        `${idx + 1}. ${p.full_name}${p.age ? ` (Age ${p.age})` : ''}${p.gender ? ` • ${p.gender}` : ''}`,
        50,
        y
      );
      y += 15;
    });
    y += 10;
  }

  // Fare Breakdown Table
  doc.fillColor('#0F2942').fontSize(12).font('Helvetica-Bold').text('Fare Summary (INR)', 45, y);
  y += 18;

  doc.rect(45, y, 505, 24).fill('#F1F5F9');
  doc.fillColor('#0F2942').fontSize(10).font('Helvetica-Bold');
  doc.text('Description', 55, y + 7);
  doc.text('Amount', 450, y + 7, { width: 90, align: 'right' });
  y += 28;

  const fareRows = [
    [`Package Fare (${booking.passenger_count} guest${booking.passenger_count > 1 ? 's' : ''})`, Number(booking.base_amount)],
    ['Boat Selection / Charter Fee', Number(booking.boat_amount)],
    ['GST & Marine Conservation Tax (5%)', Number(booking.tax_amount)],
  ];
  if (Number(booking.discount_amount) > 0) {
    fareRows.push([
      `Coupon Discount${booking.coupon_code ? ` (${booking.coupon_code})` : ''}`,
      -Number(booking.discount_amount),
    ]);
  }

  doc.font('Helvetica').fillColor('#334155');
  fareRows.forEach(([desc, amt]) => {
    doc.text(desc, 55, y);
    doc.text(
      `${amt < 0 ? '-' : ''}INR ${Math.abs(amt).toFixed(2)}`,
      440,
      y,
      { width: 100, align: 'right' }
    );
    y += 20;
  });

  doc.moveTo(45, y).lineTo(550, y).strokeColor('#94A3B8').stroke();
  y += 10;

  doc.font('Helvetica-Bold').fontSize(11).fillColor('#0A192F');
  doc.text('Total Booking Amount', 55, y);
  doc.text(`INR ${Number(booking.total_amount).toFixed(2)}`, 440, y, { width: 100, align: 'right' });
  y += 20;

  doc.fillColor('#0D9488').fontSize(10);
  doc.text(`Paid Online (${booking.payment_option === 'advance' ? 'Advance 30%' : 'Full Payment'})`, 55, y);
  doc.text(`INR ${Number(booking.paid_amount).toFixed(2)}`, 440, y, { width: 100, align: 'right' });
  y += 18;

  doc.fillColor(Number(booking.due_amount) > 0 ? '#B45309' : '#334155');
  doc.text('Balance Due at Boarding Jetty', 55, y);
  doc.text(`INR ${Number(booking.due_amount).toFixed(2)}`, 440, y, { width: 100, align: 'right' });
  y += 35;

  // Boarding Instructions Footer
  doc.rect(45, y, 505, 78).fill('#FAF7F2').strokeColor('#E6D5B8').stroke();
  doc
    .fillColor('#0F2942')
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('Boarding & Safety Guidelines', 58, y + 12);
  doc
    .font('Helvetica')
    .fontSize(9)
    .fillColor('#475569')
    .text(
      '• Report at AzureLagoon Main Jetty 20 minutes before your scheduled slot.\n' +
        '• Life jackets are mandatory for all guests throughout the voyage.\n' +
        '• Present this digital/printed invoice along with a valid government photo ID.',
      58,
      y + 28,
      { width: 480, lineGap: 3 }
    );

  doc
    .fontSize(8.5)
    .fillColor('#64748B')
    .text(
      'AzureLagoon Boating Pvt. Ltd. • Chunnambar Backwater Jetty, Puducherry 605007 • Support: +91 98765 43210',
      45,
      775,
      { align: 'center', width: 505 }
    );

  doc.end();
}

module.exports = { generateBookingInvoicePdf };
