const { getConfig, fetchPayment, verifySignature, normalizeEvent } = require('./_lib/clover');
const { planByAmount, formatUsd } = require('./_lib/plans');
const { sendPaymentNotification } = require('./_lib/mailer');
const { sendJson, readRawBody } = require('./_lib/http');

const amountFromMessage = (message) => {
    const match = /(\d+(?:\.\d{1,2})?)/.exec(message || '');
    if (!match) return null;
    return match[1].includes('.') ? Math.round(Number(match[1]) * 100) : Number(match[1]);
};

const describePayment = (event, payment) => {
    const amountCents = Number.isInteger(payment?.amount) ? payment.amount : amountFromMessage(event.message);
    const plan = Number.isInteger(amountCents) ? planByAmount(amountCents) : null;
    const lineItems = payment?.order?.lineItems?.elements || [];
    const card = payment?.cardTransaction || {};

    return {
        amountCents,
        rows: [
            ['Amount', Number.isInteger(amountCents) ? formatUsd(amountCents) : event.message],
            ['Membership', lineItems.map((item) => item.name).filter(Boolean).join(', ') || plan?.name],
            ['Status', event.status],
            ['Card', card.cardType && card.last4 ? `${card.cardType} ending ${card.last4}` : ''],
            ['Paid at', new Date(payment?.createdTime || Number(event.created) || Date.now()).toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }) + ' (Pacific)'],
            ['Clover payment ID', event.id],
            ['Checkout session ID', event.checkoutSessionId],
            ['Customer details', 'Clover Dashboard > Transactions > Payments']
        ],
        planName: plan?.name || lineItems[0]?.name || 'Membership'
    };
};

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }

    let rawBody;
    try {
        rawBody = await readRawBody(req, 64 * 1024);
    } catch (err) {
        return sendJson(res, err.status || 400, { error: 'Invalid request' });
    }

    const secret = (process.env.CLOVER_WEBHOOK_SECRET || '').trim();
    if (!secret) {
        console.error('[clover-webhook] CLOVER_WEBHOOK_SECRET is not set');
        return sendJson(res, 503, { error: 'Not configured' });
    }
    if (!verifySignature(rawBody, req.headers['clover-signature'], secret)) {
        console.warn('[clover-webhook] rejected: invalid or missing signature');
        return sendJson(res, 401, { error: 'Invalid signature' });
    }

    let event;
    try {
        event = normalizeEvent(JSON.parse(rawBody.toString('utf8')));
    } catch {
        return sendJson(res, 400, { error: 'Invalid payload' });
    }

    let merchantId;
    try {
        merchantId = getConfig().merchantId;
    } catch {
        return sendJson(res, 503, { error: 'Not configured' });
    }
    if (event.merchantId && event.merchantId !== merchantId) {
        console.warn('[clover-webhook] rejected: merchant mismatch');
        return sendJson(res, 403, { error: 'Forbidden' });
    }

    if (event.type !== 'PAYMENT' || event.status !== 'APPROVED') {
        return sendJson(res, 200, { received: true, notified: false });
    }

    const payment = await fetchPayment(event.id);
    const details = describePayment(event, payment);

    try {
        await sendPaymentNotification({
            subject: `Payment received: ${Number.isInteger(details.amountCents) ? formatUsd(details.amountCents) : ''} ${details.planName}`.replace(/\s+/g, ' ').trim(),
            rows: details.rows
        });
    } catch (err) {
        console.error('[clover-webhook] notification email failed', { code: err.code, message: err.message });
        return sendJson(res, 500, { error: 'Notification failed' });
    }

    return sendJson(res, 200, { received: true, notified: true });
};

module.exports.config = { api: { bodyParser: false } };
