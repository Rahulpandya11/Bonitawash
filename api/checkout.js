const { getPlan } = require('./_lib/plans');
const { createCheckout } = require('./_lib/clover');
const { sendJson, readRawBody, clientIp, createRateLimiter, siteOrigin } = require('./_lib/http');

const allowRequest = createRateLimiter({ limit: 8, windowMs: 10 * 60 * 1000 });

const NAME_RE = /^[\p{L}][\p{L} .'-]{0,49}$/u;
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]{1,64}@[A-Za-z0-9.-]{1,253}\.[A-Za-z]{2,24}$/;

const clean = (value) => (typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '');

const validate = (body) => {
    const plan = getPlan(body.planId);
    const firstName = clean(body.firstName);
    const lastName = clean(body.lastName);
    const email = clean(body.email).toLowerCase();
    const phoneDigits = clean(body.phone).replace(/\D/g, '');

    if (!plan) return { error: 'Please choose a valid membership.' };
    if (!NAME_RE.test(firstName) || !NAME_RE.test(lastName)) return { error: 'Please enter your first and last name.' };
    if (email.length > 254 || !EMAIL_RE.test(email)) return { error: 'Please enter a valid email address.' };
    if (phoneDigits && (phoneDigits.length < 10 || phoneDigits.length > 11)) return { error: 'Please enter a valid US phone number.' };

    const customer = { firstName, lastName, email };
    if (phoneDigits) customer.phoneNumber = phoneDigits.slice(-10);
    return { plan, customer };
};

module.exports = async (req, res) => {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { error: 'Method not allowed' });
    }

    const origin = siteOrigin(req);
    if (req.headers.origin && req.headers.origin !== origin) {
        return sendJson(res, 403, { error: 'Forbidden' });
    }
    if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
        return sendJson(res, 415, { error: 'Unsupported content type' });
    }
    if (!allowRequest(clientIp(req))) {
        return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes and try again.' });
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
            redirectUrls: {
                success: `${origin}/payment/success`,
                failure: `${origin}/payment/failure`
            }
        });
        return sendJson(res, 200, { url: checkout.href });
    } catch (err) {
        console.error('[checkout] failed', { code: err.code, message: err.message, detail: err.detail });
        const status = err.code === 'CLOVER_NOT_CONFIGURED' ? 503 : 502;
        return sendJson(res, status, { error: 'Online payment is temporarily unavailable. Please try again or call us.' });
    }
};

module.exports.config = { api: { bodyParser: false } };
