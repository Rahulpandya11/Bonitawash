const { getConfig, fetchPayment, verifySignature, normalizeEvent } = require('./_lib/clover');
const { planByAmount, formatUsd } = require('./_lib/plans');
const { sendPaymentNotification } = require('./_lib/mailer');
const { requestRef, sendJson, readRawBody } = require('./_lib/http');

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
    const ref = requestRef(req);
    const log = (level, message, extra) => console[level](`[clover-webhook] ${message}`, { ref, method: req.method, route: '/api/clover-webhook', ...extra });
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
        log('error', 'not configured', { status: 503, reason: 'CLOVER_WEBHOOK_SECRET missing' });
        return sendJson(res, 503, { error: 'Not configured', ref });
    }
    if (!verifySignature(rawBody, req.headers['clover-signature'], secret)) {
        log('warn', 'rejected', { status: 401, reason: req.headers['clover-signature'] ? 'bad or expired signature' : 'missing Clover-Signature header', headerNames: Object.keys(req.headers) });
        return sendJson(res, 401, { error: 'Invalid signature', ref });
    }

    let event;
    try {
        event = normalizeEvent(JSON.parse(rawBody.toString('utf8')));
    } catch {
        log('warn', 'rejected', { status: 400, reason: 'payload is not JSON' });
        return sendJson(res, 400, { error: 'Invalid payload', ref });
    }

    let merchantId;
    try {
        merchantId = getConfig().merchantId;
    } catch {
        log('error', 'not configured', { status: 503, reason: 'Clover merchant id missing' });
        return sendJson(res, 503, { error: 'Not configured', ref });
    }
    if (event.merchantId && event.merchantId !== merchantId) {
        log('warn', 'rejected', { status: 403, reason: 'merchant mismatch' });
        return sendJson(res, 403, { error: 'Forbidden', ref });
    }

    if (event.type !== 'PAYMENT' || event.status !== 'APPROVED') {
        log('info', 'ignored', { status: 200, type: event.type, paymentStatus: event.status, paymentId: event.id });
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
        log('error', 'notification email failed', { status: 500, paymentId: event.id, code: err.code, message: err.message, stack: err.stack });
        return sendJson(res, 500, { error: 'Notification failed', ref });
    }

    log('info', 'notified', { status: 200, paymentId: event.id, amountCents: details.amountCents, enriched: Boolean(payment) });

    return sendJson(res, 200, { received: true, notified: true });
};

module.exports.config = { api: { bodyParser: false } };
