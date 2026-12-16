const crypto = require('crypto');

const API_HOSTS = Object.freeze({
    sandbox: 'https://apisandbox.dev.clover.com',
    production: 'https://api.clover.com'
});

const SIGNATURE_TOLERANCE_SECONDS = 5 * 60;
const REQUEST_TIMEOUT_MS = 10000;

const getConfig = () => {
    const env = process.env.CLOVER_ENV === 'production' ? 'production' : 'sandbox';
    const merchantId = (process.env.CLOVER_MERCHANT_ID || '').trim();
    const token = (process.env.CLOVER_PRIVATE_TOKEN || '').trim();
    if (!merchantId || !token) {
        const err = new Error('Clover is not configured');
        err.code = 'CLOVER_NOT_CONFIGURED';
        throw err;
    }
    return { env, baseUrl: API_HOSTS[env], merchantId, token };
};

const authHeaders = (cfg) => ({
    accept: 'application/json',
    authorization: `Bearer ${cfg.token}`,
    'X-Clover-Merchant-Id': cfg.merchantId
});

const isCloverUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && (url.hostname === 'clover.com' || url.hostname.endsWith('.clover.com'));
    } catch {
        return false;
    }
};

const createCheckout = async ({ plan, customer, note, redirectUrls }) => {
    const cfg = getConfig();
    const response = await fetch(`${cfg.baseUrl}/invoicingcheckoutservice/v1/checkouts`, {
        method: 'POST',
        headers: { ...authHeaders(cfg), 'content-type': 'application/json' },
        body: JSON.stringify({
            customer,
            redirectUrls,
            shoppingCart: {
                lineItems: [{ name: plan.name, ...(note ? { note } : {}), price: plan.amountCents, unitQty: 1 }]
            }
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });

    if (!response.ok) {
        const detail = (await response.text().catch(() => '')).slice(0, 300);
        const err = new Error(`Clover checkout request failed with ${response.status}`);
        err.detail = detail;
        throw err;
    }

    const data = await response.json();
    if (!isCloverUrl(data.href)) throw new Error('Clover returned an unexpected checkout URL');
    return { href: data.href, checkoutSessionId: data.checkoutSessionId };
};

// Best-effort enrichment for the notification email. The webhook signature already
// proves the payment is genuine, so a failed lookup never blocks the email.
const fetchPayment = async (paymentId) => {
    if (!/^[A-Za-z0-9-]{6,64}$/.test(paymentId || '')) return null;
    try {
        const cfg = getConfig();
        const url = `${cfg.baseUrl}/v3/merchants/${encodeURIComponent(cfg.merchantId)}/payments/${encodeURIComponent(paymentId)}?expand=cardTransaction,order`;
        const response = await fetch(url, { headers: authHeaders(cfg), signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
        if (!response.ok) return null;
        return await response.json();
    } catch {
        return null;
    }
};

const parseSignatureHeader = (header) => {
    const parts = { t: null, v1: [] };
    String(header || '').split(',').forEach((piece) => {
        const index = piece.indexOf('=');
        if (index === -1) return;
        const key = piece.slice(0, index).trim();
        const value = piece.slice(index + 1).trim();
        if (key === 't') parts.t = value;
        if (key === 'v1' && value) parts.v1.push(value);
    });
    return parts;
};

const verifySignature = (rawBody, header, secret, nowMs = Date.now()) => {
    if (!secret || !header) return false;
    const { t, v1 } = parseSignatureHeader(header);
    if (!t || !/^\d+$/.test(t) || v1.length === 0) return false;

    const timestampSeconds = t.length > 11 ? Math.floor(Number(t) / 1000) : Number(t);
    if (Math.abs(nowMs / 1000 - timestampSeconds) > SIGNATURE_TOLERANCE_SECONDS) return false;

    const expected = crypto.createHmac('sha256', secret).update(`${t}.`).update(rawBody).digest();
    return v1.some((candidate) => {
        if (!/^[0-9a-fA-F]+$/.test(candidate) || candidate.length !== expected.length * 2) return false;
        return crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), expected);
    });
};

// Clover documents the payload as Id / Status / Type / MerchantId / Message / Data
// without pinning the key casing, so match keys case- and space-insensitively.
const normalizeEvent = (payload) => {
    const lookup = {};
    Object.entries(payload || {}).forEach(([key, value]) => {
        lookup[key.replace(/[\s_]/g, '').toLowerCase()] = value;
    });
    const str = (value) => (value === undefined || value === null ? '' : String(value));
    return {
        id: str(lookup.id),
        status: str(lookup.status).toUpperCase(),
        type: str(lookup.type).toUpperCase(),
        merchantId: str(lookup.merchantid),
        message: str(lookup.message),
        checkoutSessionId: str(lookup.data),
        created: str(lookup.createdtime || lookup.created)
    };
};

module.exports = { getConfig, createCheckout, fetchPayment, verifySignature, normalizeEvent, isCloverUrl };
