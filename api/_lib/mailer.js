const nodemailer = require('nodemailer');

let transporter;

const getTransporter = () => {
    if (transporter) return transporter;
    const user = (process.env.GMAIL_USER || '').trim();
    const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
    if (!user || !pass) {
        const err = new Error('Gmail is not configured');
        err.code = 'GMAIL_NOT_CONFIGURED';
        throw err;
    }
    transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    return transporter;
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const sendPaymentNotification = async ({ subject, rows }) => {
    const transport = getTransporter();
    const sender = process.env.GMAIL_USER.trim();
    const to = (process.env.NOTIFY_EMAIL || sender).trim();
    const visible = rows.filter(([, value]) => value !== undefined && value !== null && value !== '');

    const text = visible.map(([label, value]) => `${label}: ${value}`).join('\n');
    const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
<h2 style="color:#0f7a3a;margin:0 0 12px">Payment received</h2>
<table style="border-collapse:collapse;width:100%">${visible.map(([label, value]) => `
<tr><td style="padding:8px;border-bottom:1px solid #eee;color:#555;width:42%">${escapeHtml(label)}</td><td style="padding:8px;border-bottom:1px solid #eee;font-weight:600">${escapeHtml(value)}</td></tr>`).join('')}
</table>
<p style="color:#777;font-size:12px;margin-top:16px">Sent automatically by the Bonita Car Wash website after Clover confirmed the payment.</p>
</div>`;

    await transport.sendMail({
        from: `"Bonita Car Wash Payments" <${sender}>`,
        to,
        subject: subject.replace(/[\r\n]+/g, ' '),
        text,
        html
    });
};

module.exports = { sendPaymentNotification, escapeHtml };
