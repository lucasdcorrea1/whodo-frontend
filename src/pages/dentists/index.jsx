// src/pages/dentists/index.jsx

import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import DentistsHeader from './components/DentistsHeader';
import DentistsHero from './components/DentistsHero';
import ServicesSection from './components/ServicesSection';
import BeforeAfterSection from './components/BeforeAfterSection';
import LocationSection from './components/LocationSection';
import DentistsFooter from './components/DentistsFooter';

export default function DentistsPage() {
  const navigate = useNavigate();
  const [activeNavKey, setActiveNavKey] = useState('home');

  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#f8fffe';
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  const handleNavClick = (key) => {
    setActiveNavKey(key);

    // Scroll suave para as seções
    const scrollToSection = (id) => {
      const element = document.getElementById(id);
      if (element) {
        const offset = 80; // Altura do header
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    };

    switch(key) {
      case 'home':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'treatments':
        scrollToSection('treatments');
        break;
      case 'about':
        navigate('/dentistas/sobre');
        break;
      case 'contact':
        scrollToSection('contact');
        break;
      default:
        break;
    }
  };

  const handleScheduleClick = () => {
    // Abre WhatsApp do Dr Douglas Muniz
    const phoneNumber = '5516991589830';
    const message = encodeURIComponent('Olá! Gostaria de agendar uma avaliação gratuita.');
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: '#f8fffe',
      }}
    >
      {/* HEADER */}
      <DentistsHeader activeNavKey={activeNavKey} onNavClick={handleNavClick} />

      {/* HERO - Conversão Imediata + Vídeo do Dr Douglas */}
      <DentistsHero onScheduleClick={handleScheduleClick} />

      {/* SERVIÇOS - Tratamentos oferecidos */}
      <Box id="treatments">
        <ServicesSection />
      </Box>

      {/* ANTES E DEPOIS - Resultados reais */}
      <BeforeAfterSection onScheduleClick={handleScheduleClick} />

      {/* LOCALIZAÇÃO - Como chegar */}
      <Box id="contact">
        <LocationSection />
      </Box>

      {/* FOOTER - Rodapé com redes sociais */}
      <DentistsFooter />
    </Box>
  );
}
