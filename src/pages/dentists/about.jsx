// src/pages/dentists/about.jsx

import React, { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';

import DentistsHeader from './components/DentistsHeader';
import AboutSection from './components/AboutSection';
import DentistsFooter from './components/DentistsFooter';

export default function DentistsAboutPage() {
  const navigate = useNavigate();
  const [activeNavKey, setActiveNavKey] = useState('about');

  useEffect(() => {
    const prev = document.body.style.backgroundColor;
    document.body.style.backgroundColor = '#f8fffe';
    return () => {
      document.body.style.backgroundColor = prev;
    };
  }, []);

  const handleNavClick = (key) => {
    setActiveNavKey(key);

    switch(key) {
      case 'home':
        navigate('/dentistas');
        break;
      case 'treatments':
        navigate('/dentistas#treatments');
        break;
      case 'about':
        navigate('/dentistas/sobre');
        break;
      case 'contact':
        navigate('/dentistas#contact');
        break;
      default:
        break;
    }
  };

  const handleScheduleClick = () => {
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

      {/* SOBRE NÓS */}
      <AboutSection />

      {/* FOOTER */}
      <DentistsFooter />
    </Box>
  );
}
