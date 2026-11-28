import React from 'react';
import GiftCards from '../components/sections/GiftCards';
import PageHero from '../components/layout/PageHero';

const GiftCardsPage = () => {
    return (
        <>
            <PageHero
                title="Gift Cards"
                subtitle="Give the gift of a clean car, or save with our multi-wash packages."
                ctaText="Book A Detail"
                secondaryText="View Memberships"
                secondaryPath="/services#membership"
            />
            <GiftCards />
        </>
    );
};

export default GiftCardsPage;
