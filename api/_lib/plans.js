// Server-side source of truth for what each membership costs. The browser only
// ever sends a plan id, so a tampered request can never change the amount.
const PLANS = Object.freeze({
    vip: Object.freeze({ name: 'VIP Wash Membership', amountCents: 29999 }),
    'exterior-supreme': Object.freeze({ name: 'Exterior Supreme Membership', amountCents: 14995 }),
    works: Object.freeze({ name: 'Works Wash Membership', amountCents: 10900 })
});

const getPlan = (id) => (typeof id === 'string' && Object.prototype.hasOwnProperty.call(PLANS, id) ? PLANS[id] : null);

const planByAmount = (amountCents) => Object.values(PLANS).find((plan) => plan.amountCents === amountCents) || null;

const formatUsd = (cents) => `$${(cents / 100).toFixed(2)}`;

module.exports = { PLANS, getPlan, planByAmount, formatUsd };
