const nodemailer = require('nodemailer');

const sendLowStockEmail = async (products) => {
  if (!products || products.length === 0) return;

  const { EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASS, ALERT_EMAIL_TO } =
    process.env;

  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS || !ALERT_EMAIL_TO) {
    console.warn('Low stock email skipped: SMTP environment variables not configured.');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: EMAIL_HOST,
      port: Number(EMAIL_PORT) || 587,
      secure: Number(EMAIL_PORT) === 465,
      auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS,
      },
    });

    const rows = products
      .map(
        (p) => `
        <tr>
          <td style="padding:8px;border:1px solid #e2e8f0;">${p.name}</td>
          <td style="padding:8px;border:1px solid #e2e8f0;">${p.sku}</td>
          <td style="padding:8px;border:1px solid #e2e8f0;color:#dc2626;font-weight:bold;">${p.stock}</td>
          <td style="padding:8px;border:1px solid #e2e8f0;">${p.minStock}</td>
        </tr>`
      )
      .join('');

    const html = `
      <div style="font-family:Arial,sans-serif;color:#1e293b;">
        <h2 style="color:#dc2626;">SmartPOS Low Stock Alert</h2>
        <p>The following products have reached or fallen below their minimum stock level:</p>
        <table style="border-collapse:collapse;width:100%;max-width:600px;">
          <thead>
            <tr style="background:#f8fafc;">
              <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">Product</th>
              <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">SKU</th>
              <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">Current Stock</th>
              <th style="padding:8px;border:1px solid #e2e8f0;text-align:left;">Min Stock</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;

    await transporter.sendMail({
      from: `"SmartPOS Alerts" <${EMAIL_USER}>`,
      to: ALERT_EMAIL_TO,
      subject: `Low Stock Alert (${products.length} item${products.length > 1 ? 's' : ''})`,
      html,
    });
  } catch (error) {
    console.error('Failed to send low stock email:', error.message);
  }
};

module.exports = sendLowStockEmail;
