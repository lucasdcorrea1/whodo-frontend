// CustomToast.jsx
import React from 'react';
import { Box, Typography } from '@mui/material';
import { SyncOutlined } from '@ant-design/icons';
// import styled from '@emotion/styled';
// import { keyframes } from '@emotion/react';

// Define a animação de rotação 360°
  // const spin = keyframes
  //   from { transform: rotate(0deg); }
  //   to { transform: rotate(360deg); }
  // `;

// Componente de ícone animado
  // const AnimatedIcon = styled(SyncOutlined)`
  //   animation: ${spin} 1.4s linear infinite;
  // `;

const CustomToast = ({ card }) => {
  const { title } = card;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', paddingTop: "18px" }}>
      <Box sx={{ mr: 2 }}>
        {/* <AnimatedIcon style={{ fontSize: 20, color: '#1890ff' }} /> */}
      </Box>
      <Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
          {title} foi atualizado
        </Typography>
        {/* {message && (
          <Typography variant="body2">
            {message}
          </Typography>
        )} */}
      </Box>
    </Box>
  );
};

export default CustomToast;
