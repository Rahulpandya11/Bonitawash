const { getItem } = require('./_lib/plans');
const { createCheckout } = require('./_lib/clover');
const { requestRef, sendJson, readRawBody, clientIp, createRateLimiter, siteOrigin } = require('./_lib/http');

const allowRequest = createRateLimiter({ limit: 8, windowMs: 10 * 60 * 1000 });

const NAME_RE = /^[\p{L}][\p{L} .'-]{0,49}$/u;
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '');

const NOTE_MAX = 120;

const cleanNote = (value) => clean(value).replace(/[\u0000-\u001f\u007f<>]/g, '').slice(0, NOTE_MAX);

const validate = (body) => {
    const plan = getItem(body);
    const firstName = clean(body.firstName);
    const lastName = clean(body.lastName);
    const email = clean(body.email).toLowerCase();
    const phoneDigits = clean(body.phone).replace(/\D/g, '');

    if (!plan) return { error: 'This item cannot be paid online. Please pay at the wash or call us.' };
    if (!NAME_RE.test(firstName) || !NAME_RE.test(lastName)) return { error: 'Please enter your first and last name.' };
    if (email.length > 254 || !EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' };
    if (phoneDigits && (phoneDigits.length < 10 || phoneDigits.length > 11)) return { error: 'Please enter a valid US phone number.' };

    const customer = { firstName, lastName, email };
    if (phoneDigits) customer.phoneNumber = phoneDigits.slice(-10);
    return { plan, customer, note: plan.kind === 'membership' ? 'One month of membership' : cleanNote(body.note) };
};

module.exports = async (req, res) => {
    const ref = requestRef(req);
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }

    const origin = siteOrigin(req);
    if (req.headers.origin && req.headers.origin !== origin) {
        console.warn('[checkout] refused', { ref, status: 403, reason: 'origin mismatch', origin: req.headers.origin });
        return sendJson(res, 403, { error: 'Forbidden', ref });
    }
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
        return sendJson(res, 415, { error: 'Unsupported content type' });
    }
    if (!allowRequest(clientIp(req))) {
        console.warn('[checkout] refused', { ref, status: 429, reason: 'rate limited' });
        return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes and try again.', ref });
    }

    let body;
    try {
        body = JSON.parse((await readRawBody(req, 4 * 1024)).toString('utf8') || '{}');
    } catch (err) {
        return sendJson(res, err.status || 400, { error: 'Invalid request' });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return sendJson(res, 400, { error: 'Invalid request' });
    }

    const result = validate(body);
    if (result.error) return sendJson(res, 400, { error: result.error });

    try {
        const checkout = await createCheckout({
            plan: result.plan,
            customer: result.customer,
            note: result.note,
            redirectUrls: {
                success: `${origin}/payment/success`,
                failure: `${origin}/payment/failure`
            }
        });
        return sendJson(res, 200, { url: checkout.href });
    } catch (err) {
        const status = err.code === 'CLOVER_NOT_CONFIGURED' ? 503 : 502;
        console.error('[checkout] failed', { ref, method: req.method, route: '/api/checkout', status, code: err.code, message: err.message, detail: err.detail, stack: err.stack });
        return sendJson(res, status, { error: 'Online payment is temporarily unavailable. Please try again or call us.', ref });
    }
};

module.exports.config = { api: { bodyParser: false } };
