import React from 'react';
import { Box, Typography } from '@mui/material';

// Função para separar o texto destacado (bold) do restante (thin)
function splitFeatureText(fullText, highlight) {
  const index = fullText.indexOf(highlight);
  if (index === -1) {
    return { before: fullText, highlight: '', after: '' };
  }
  const before = fullText.substring(0, index);
  const after = fullText.substring(index + highlight.length);
  return { before, highlight, after };
}

function FeaturesCarousel() {
  const features = [
    {
      fullText: 'Gerenciamento de horas por Kanban',
      highlight: 'Kanban',
    },
    {
      fullText: 'Controle de vendas em tempo real',
      highlight: 'vendas',
    },
    {
      fullText: 'Sua loja virtual em minutos',
      highlight: 'loja virtual',
    },
    {
      fullText: 'Relatórios avançados e insights estratégicos',
      highlight: 'Relatórios',
    },
    {
      fullText: 'Integração com marketplaces e meios de pagamento',
      highlight: 'marketplaces',
    },
    {
      fullText: 'Gestão financeira completa',
      highlight: 'financeira',
    },
    {
      fullText: 'Automação e personalização do sistema',
      highlight: 'Automação',
    },
  ];

  const [currentIndex, setCurrentIndex] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % features.length);
    }, 4000); // alterna a cada 4 segundos
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <Box sx={{ overflow: 'hidden', width: '100%', mt: 4, mb: 4 }}>
      <Box
        sx={{
          display: 'flex',
          transition: 'transform 0.8s ease-in-out',
          transform: `translateX(-${currentIndex * 100}%)`,
        }}
      >
        {features.map((feature, index) => {
          const { before, highlight, after } = splitFeatureText(
            feature.fullText,
            feature.highlight
          );
          return (
            <Box
              key={index}
              sx={{
                minWidth: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                px: 2,
              }}
            >
              <Typography variant="h2" textAlign="center">
                <Box component="span" sx={{ fontWeight: 300 }}>
                  {before}
                </Box>
                <Box
                  component="span"
                  sx={{ fontWeight: 700, color: 'primary.main', mx: 0.5 }}
                >
                  {highlight}
                </Box>
                <Box component="span" sx={{ fontWeight: 300 }}>
                  {after}
                </Box>
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

export default FeaturesCarousel;
