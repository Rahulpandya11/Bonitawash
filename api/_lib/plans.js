// Prices come from the same list the website shows (src/constants/siteData.js).
// The browser only sends an item name or membership id, so it can never set the amount.
const { MEMBERSHIP, buildPayableCatalog } = require('../../src/constants/siteData.js');

const CATALOG = buildPayableCatalog();
const MEMBERSHIP_IDS = new Map(MEMBERSHIP.plans.map((plan) => [plan.id, plan.name]));

const getItem = ({ planId, item }) => {
    const name = typeof planId === 'string' && MEMBERSHIP_IDS.has(planId) ? MEMBERSHIP_IDS.get(planId) : item;
    return typeof name === 'string' && CATALOG.has(name) ? CATALOG.get(name) : null;
};

const itemByAmount = (amountCents) => {
    const matches = [...CATALOG.values()].filter((entry) => entry.amountCents === amountCents);
    return matches.length === 1 ? matches[0] : null;
};

const formatUsd = (cents) => `$${(cents / 100).toFixed(2)}`;

module.exports = { getItem, itemByAmount, formatUsd };
