// src/pages/dentists/index.jsx

import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import DentistsHeader from './components/DentistsHeader';
import DentistsHero from './components/DentistsHero';
import ServicesSection from './components/ServicesSection';
import BeforeAfterSection from './components/BeforeAfterSection';
import TestimonialsSection from './components/TestimonialsSection';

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
    // TODO: Implementar navegação
    console.log('Navegando para:', key);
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
      <ServicesSection />

      {/* ANTES E DEPOIS - Resultados reais */}
      <BeforeAfterSection />

      {/* DEPOIMENTOS - Prova social */}
      <TestimonialsSection />
    </Box>
  );
}
