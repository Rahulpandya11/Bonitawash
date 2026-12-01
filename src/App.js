import React from 'react';
import './styles/main.css';
import './styles/holiday.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import StickyBookingBar from './components/layout/StickyBookingBar';
import ScrollToTop from './components/utils/ScrollToTop';
import RouteScrollToTop from './components/utils/RouteScrollToTop';
import BookingModal from './components/utils/BookingModal';
import { BookingProvider, useBooking } from './context/BookingContext';
import HomePage from './pages/HomePage';
import PromoPopup from './components/sections/PromoPopup';
import DotField from './components/background/DotField';
import Snowfall from './components/holiday/Snowfall';
import SantaSleigh from './components/holiday/SantaSleigh';
import { isHolidaySeason } from './constants/holiday';

const ServicesPage = React.lazy(() => import('./pages/ServicesPage'));
const PricingPage = React.lazy(() => import('./pages/PricingPage'));
const GiftCardsPage = React.lazy(() => import('./pages/GiftCardsPage'));
const GalleryPage = React.lazy(() => import('./pages/GalleryPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const PaymentResultPage = React.lazy(() => import('./pages/PaymentResultPage'));

function AppContent() {
    const { isModalOpen, selectedPackage, openBookingModal, closeBookingModal } = useBooking();
    const [holiday] = React.useState(isHolidaySeason);

    React.useEffect(() => {
        document.body.classList.toggle('holiday-theme', holiday);
    }, [holiday]);

    // Listen for custom booking events
    React.useEffect(() => {
        const handleBookingEvent = (event) => {
            openBookingModal(event.detail.packageName);
        };
        
        window.addEventListener('openBookingModal', handleBookingEvent);
        
        return () => {
            window.removeEventListener('openBookingModal', handleBookingEvent);
        };
    }, [openBookingModal]);

    return (
        <>
            <RouteScrollToTop />
            <div className="app-dotfield-layer" aria-hidden="true">
                <DotField
                    dotRadius={1}
                    dotSpacing={window.innerWidth < 768 ? 16 : 9}
                    bulgeStrength={142}
                    glowRadius={170}
                    sparkle
                    waveAmplitude={0}
                    cursorRadius={900}
                    gradientFrom={holiday ? 'rgba(230, 57, 70, 0.26)' : 'rgba(255, 106, 61, 0.26)'}
                    gradientTo={holiday ? 'rgba(61, 220, 132, 0.2)' : 'rgba(55, 226, 213, 0.2)'}
                    glowColor="#07131f"
                />
            </div>
            {holiday && <Snowfall />}
            {holiday && <SantaSleigh />}
            <div className="App app-shell">
                <Header />
                <main className="app-main">
                    <React.Suspense fallback={<div className="route-loading" />}>
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/services" element={<ServicesPage />} />
                        <Route path="/detailing" element={<PricingPage />} />
                        <Route path="/pricing" element={<Navigate to="/detailing" replace />} />
                        <Route path="/gift-cards" element={<GiftCardsPage />} />
                        <Route path="/gallery" element={<GalleryPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/payment/success" element={<PaymentResultPage status="success" />} />
                        <Route path="/payment/failure" element={<PaymentResultPage status="failure" />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    </React.Suspense>
                </main>
                <StickyBookingBar />
                <Footer />
                <ScrollToTop />
            </div>
            <PromoPopup />
            <BookingModal 
                isOpen={isModalOpen} 
                onClose={closeBookingModal}
                selectedPackage={selectedPackage}
            />
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <BookingProvider>
                <AppContent />
            </BookingProvider>
        </BrowserRouter>
    );
}

export default App;
