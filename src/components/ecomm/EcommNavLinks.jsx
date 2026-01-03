import React from 'react';
import { Stack, Button, Box } from '@mui/material';

export default function EcommNavLinks({ items, activeKey, onNavClick }) {
  return (
    <Stack direction="row" spacing={0.5}>
      {items.map((item) => {
        const isActive = activeKey === item.key;
        return (
          <Box key={item.key} sx={{ position: 'relative' }}>
            <Button
              onClick={() => onNavClick && onNavClick(item.key)}
              sx={{
                textTransform: 'none',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#111' : '#6b7280',
                borderRadius: 999,
                px: 2.5,
                py: 0.9,
                fontSize: 14,
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                backgroundColor: isActive ? 'rgba(102, 126, 234, 0.08)' : 'transparent',
                '&:hover': {
                  color: '#111',
                  backgroundColor: isActive
                    ? 'rgba(102, 126, 234, 0.12)'
                    : 'rgba(0, 0, 0, 0.04)',
                  transform: 'translateY(-2px)',
                  boxShadow: isActive
                    ? '0 4px 12px rgba(102, 126, 234, 0.15)'
                    : '0 2px 8px rgba(0, 0, 0, 0.08)',
                },
                '&::before': isActive ? {
                  content: '""',
                  position: 'absolute',
                  bottom: 0,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '60%',
                  height: '2px',
                  background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '2px 2px 0 0',
                } : {},
              }}
            >
              {item.label}
            </Button>
          </Box>
        );
      })}
    </Stack>
  );
}
