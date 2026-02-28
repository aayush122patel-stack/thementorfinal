import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Courses } from './components/Courses';
import { Gallery } from './components/Gallery';
import { Testimonials } from './components/Testimonials';
import { ContactSection } from './components/ContactSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { AdmissionPopup } from './components/AdmissionPopup';
import { ConfirmationPage } from './components/ConfirmationPage';

const App: React.FC = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    // Show popup after 2 seconds
    const timer = setTimeout(() => {
      setShowPopup(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleEnquire = () => {
    setShowPopup(true);
  };

  if (isSubmitted) {
    return <ConfirmationPage onBack={() => setIsSubmitted(false)} />;
  }

  return (
    <div className="min-h-screen bg-white">
      <Header onEnquire={handleEnquire} />
      
      <main>
        <Hero onEnquire={handleEnquire} />
        <About />
        <Courses onEnquire={handleEnquire} />
        <Gallery />
        <Testimonials />
      </main>

      <ContactSection />
      
      <FloatingWhatsApp />

      <AdmissionPopup 
        isOpen={showPopup} 
        onClose={() => setShowPopup(false)} 
        onSuccess={() => setIsSubmitted(true)}
      />
    </div>
  );
};

export default App;
