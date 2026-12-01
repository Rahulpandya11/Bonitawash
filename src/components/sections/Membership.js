import React, { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './Membership.css';
import { openBookingForm } from '../utils/booking';
import CheckoutModal from '../payment/CheckoutModal';
import { CONTACT_DETAILS, MEMBERSHIP, SERVICE_PACKAGES } from '../../constants/siteData';

const packageFeatures = (title) => SERVICE_PACKAGES.find((pkg) => pkg.title === title)?.features || [];

const Membership = () => {
    const { hash } = useLocation();
    const [checkoutPlan, setCheckoutPlan] = useState(null);
    const closeCheckout = useCallback(() => setCheckoutPlan(null), []);

    useEffect(() => {
        if (hash !== '#membership') return;
        const timer = setTimeout(() => {
            document.getElementById('membership')?.scrollIntoView({ behavior: 'smooth' });
        }, 500);
        return () => clearTimeout(timer);
    }, [hash]);

    const handleBuy = (e, plan) => {
        e.stopPropagation();
        setCheckoutPlan(plan);
    };

    return (
        <section className="membership" id="membership">
            <div className="main-container">
                <div className="membership-eyebrow"><i className="fas fa-snowflake"></i> {MEMBERSHIP.eyebrow}</div>
                <h2 className="section-title">{MEMBERSHIP.title}</h2>
                <p className="section-subtitle">{MEMBERSHIP.subtitle}</p>
                <div className="membership-perk">
                    <i className="fas fa-gift"></i> {MEMBERSHIP.perk} <span>on every membership</span>
                </div>

                <div className="membership-grid">
                    {MEMBERSHIP.plans.map((plan) => {
                        const features = packageFeatures(plan.packageTitle);
                        return (
                            <div
                                className={`membership-card ${plan.featured ? 'featured' : ''}`}
                                key={plan.name}
                                onClick={() => openBookingForm(plan.name)}
                            >
                                {plan.featured && <div className="membership-badge">Most Popular</div>}
                                {plan.note && <div className="membership-badge limited">{plan.note}</div>}
                                <h3>{plan.name}</h3>
                                <div className="membership-price">
                                    {plan.price}<span>/month</span>
                                </div>
                                <div className="membership-washes">{plan.washes}</div>
                                <div className="membership-wax">
                                    <i className="fas fa-star"></i> {MEMBERSHIP.perk}
                                </div>
                                {features.length > 0 && (
                                    <ul className="membership-features">
                                        {features.map((feature) => (
                                            <li key={feature}><i className="fas fa-check"></i> {feature}</li>
                                        ))}
                                    </ul>
                                )}
                                <button className="btn btn-primary" onClick={(e) => handleBuy(e, plan)}>
                                    <i className="fas fa-lock"></i> Buy Online
                                </button>
                            </div>
                        );
                    })}
                </div>

                <p className="membership-disclaimer">{MEMBERSHIP.disclaimer}</p>

                <div className="membership-benefits">
                    <ul>
                        {MEMBERSHIP.benefits.map((benefit) => (
                            <li key={benefit}><i className="fas fa-check-circle"></i> {benefit}</li>
                        ))}
                    </ul>
                    <p className="membership-join">{MEMBERSHIP.howToJoin}</p>
                    <div className="membership-actions">
                        <a href={`tel:${CONTACT_DETAILS.phoneDial}`} className="btn btn-primary">
                            Call {CONTACT_DETAILS.phoneDisplay}
                        </a>
                    </div>
                </div>
            </div>
            <CheckoutModal plan={checkoutPlan} onClose={closeCheckout} />
        </section>
    );
};

export default Membership;
