import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import '../utils/BookingModal.css';
import './CheckoutModal.css';
import { CONTACT_DETAILS } from '../../constants/siteData';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', phone: '' };

const isCloverUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && (url.hostname === 'clover.com' || url.hostname.endsWith('.clover.com'));
    } catch {
        return false;
    }
};

const CheckoutModal = ({ plan, onClose, initialValues, note }) => {
    const [form, setForm] = useState(() => ({ ...EMPTY_FORM, ...initialValues }));
    const [agreed, setAgreed] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!plan) return undefined;
        document.body.style.overflow = 'hidden';
        const onKey = (e) => { if (e.key === 'Escape' && !submitting) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', onKey);
        };
    }, [plan, submitting, onClose]);

    if (!plan) return null;

    const isMembership = Boolean(plan.id) || plan.kind === 'membership';

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;
        setError('');
        setSubmitting(true);
        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...(plan.id ? { planId: plan.id } : { item: plan.name, note }), ...form })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !isCloverUrl(data.url)) {
                throw new Error(data.error || 'Online payment is temporarily unavailable. Please try again or call us.');
            }
            window.location.assign(data.url);
        } catch (err) {
            setError(err.message);
            setSubmitting(false);
        }
    };

    const close = () => { if (!submitting) onClose(); };

    return createPortal(
        <div className="booking-modal-overlay" onClick={close}>
            <div className="booking-modal-content checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title" onClick={(e) => e.stopPropagation()}>
                <button type="button" className="modal-close-btn" onClick={close} disabled={submitting} aria-label="Close">
                    <i className="fas fa-times"></i>
                </button>

                <div className="checkout-header">
                    <h2 id="checkout-title"><i className="fas fa-lock"></i> Secure Checkout</h2>
                    <div className="checkout-summary">
                        <span>{plan.name}</span>
                        <strong>{plan.price}</strong>
                    </div>
                    <p className="checkout-note">{isMembership ? 'Covers one month of membership.' : 'Prepay for your booking. Any price difference for vehicle size or condition is settled at the wash.'}</p>
                </div>

                <form className="booking-form" onSubmit={handleSubmit} noValidate={false}>
                    <div className="checkout-row">
                        <div className="form-group">
                            <label htmlFor="co-first">First name *</label>
                            <input id="co-first" name="firstName" value={form.firstName} onChange={handleChange} autoComplete="given-name" maxLength={50} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="co-last">Last name *</label>
                            <input id="co-last" name="lastName" value={form.lastName} onChange={handleChange} autoComplete="family-name" maxLength={50} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label htmlFor="co-email">Email (for your receipt) *</label>
                        <input id="co-email" type="email" name="email" value={form.email} onChange={handleChange} autoComplete="email" maxLength={254} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="co-phone">Phone</label>
                        <input id="co-phone" type="tel" name="phone" value={form.phone} onChange={handleChange} autoComplete="tel" maxLength={20} />
                    </div>

                    <label className="checkout-agree">
                        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} required />
                        <span>{isMembership ? `I agree to pay ${plan.price} for one month of the ${plan.name}.` : `I agree to pay ${plan.price} for ${plan.name}.`}</span>
                    </label>

                    {error && (
                        <div className="alert alert-error" role="alert">
                            <i className="fas fa-exclamation-circle"></i> {error}
                        </div>
                    )}

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={close} disabled={submitting}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={submitting || !agreed}>
                            {submitting ? <><i className="fas fa-spinner fa-spin"></i> Redirecting…</> : <>Continue to Payment</>}
                        </button>
                    </div>

                    <p className="checkout-secure">
                        <i className="fas fa-shield-alt"></i> You'll pay on Clover's secure checkout page. We never see or store your card details.
                        Questions? Call <a href={`tel:${CONTACT_DETAILS.phoneDial}`}>{CONTACT_DETAILS.phoneDisplay}</a>.
                    </p>
                </form>
            </div>
        </div>,
        document.body
    );
};

export default CheckoutModal;
