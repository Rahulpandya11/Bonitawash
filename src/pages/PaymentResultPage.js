import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT_DETAILS } from '../constants/siteData';
import '../components/payment/PaymentResult.css';

const CONTENT = {
    success: {
        icon: 'fa-check-circle',
        title: 'Payment received. Thank you!',
        body: 'Your membership payment went through. Clover will email your receipt shortly. Show it at the counter on your next visit.'
    },
    failure: {
        icon: 'fa-times-circle',
        title: "Your payment didn't go through",
        body: 'You have not been charged. Please try again with another card, or call us and we will sign you up over the phone.'
    }
};

const PaymentResultPage = ({ status }) => {
    const content = CONTENT[status] || CONTENT.failure;
    return (
        <section className={`payment-result payment-result-${status}`}>
            <div className="main-container payment-result-card">
                <i className={`fas ${content.icon}`} aria-hidden="true"></i>
                <h1>{content.title}</h1>
                <p>{content.body}</p>
                <div className="payment-result-actions">
                    {status === 'success' ? (
                        <Link to="/" className="btn btn-primary">Back to Home</Link>
                    ) : (
                        <Link to="/services#membership" className="btn btn-primary">Try Again</Link>
                    )}
                    <a href={`tel:${CONTACT_DETAILS.phoneDial}`} className="btn btn-outline">Call {CONTACT_DETAILS.phoneDisplay}</a>
                </div>
            </div>
        </section>
    );
};

export default PaymentResultPage;
