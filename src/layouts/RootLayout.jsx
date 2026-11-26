import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import ScrollToTop from '../components/ScrollToTop';
import WhyUs from '../components/WhyUs';
import BrandsMarquee from '../components/BrandsMarquee';

export default function RootLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flat-design min-h-screen bg-white text-gray-800 font-sans antialiased selection:bg-brand-orange selection:text-white flex flex-col justify-between">
      <ScrollToTop />
      <Header />
      <main className="flex-grow">
        <Outlet />
        <WhyUs />
        {pathname === '/about' && <BrandsMarquee />}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
