import { useRef, useState } from 'react';

import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Tooltip from '@mui/material/Tooltip';
import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';

import MainCard from 'components/MainCard';
import Transitions from 'components/@extended/Transitions';

import { EyeFilled } from '@ant-design/icons';
import { useAuth } from 'contexts/auth-reducer/auth';

const avatarSX = {
  width: 45,
  height: 45,
  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
  }
};

// ==============================|| HEADER CONTENT - COMPANIES ||============================== //

export default function Companies({ companies, selectedCompany, onCompanyChange }) {
  const theme = useTheme();
  const matchesXs = useMediaQuery(theme.breakpoints.down('md'));
  const { isSuperAdmin } = useAuth();

  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const handleCompanyChange = (companyId) => {
    onCompanyChange(companyId);
    setOpen(false);
  };

  const iconBackColorOpen = 'grey.100';

  if (!isSuperAdmin) return null;

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <IconButton
        color="secondary"
        variant="light"
        sx={{ color: 'text.primary', bgcolor: open ? iconBackColorOpen : 'transparent' }}
        aria-label="open companies"
        ref={anchorRef}
        aria-controls={open ? 'companies-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
      >
        <Avatar
          sx={{
            width: 32,
            height: 32,
            backgroundColor: 'primary.main',
          }}
        >
          {selectedCompany?.name?.charAt(0)?.toUpperCase() || 'A'}
        </Avatar>
      </IconButton>
      <Popper
        placement={matchesXs ? 'bottom' : 'bottom-end'}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        popperOptions={{ modifiers: [{ name: 'offset', options: { offset: [matchesXs ? -5 : 0, 9] } }] }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position={matchesXs ? 'top' : 'top-right'} in={open} {...TransitionProps}>
            <Paper sx={{ boxShadow: theme.customShadows.z1, width: '100%', minWidth: 285, maxWidth: { xs: 285, md: 420 } }}>
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard
                  title="Empresas"
                  elevation={0}
                  border={false}
                  content={false}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      overflowX: 'auto',
                      gap: 1,
                      p: 1,
                      width: '100%',
                      '&::-webkit-scrollbar': {
                        height: '8px',
                      },
                      '&::-webkit-scrollbar-track': {
                        background: '#f1f1f1',
                        borderRadius: '4px',
                      },
                      '&::-webkit-scrollbar-thumb': {
                        background: '#888',
                        borderRadius: '4px',
                      }
                    }}
                  >
                    <MenuItem
                      key={0}
                      value={"none"}
                      onClick={() => handleCompanyChange(null)}
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 1,
                        minWidth: 80,
                        borderRadius: 2,
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)',
                          transform: 'scale(1.05)'
                        }
                      }}
                    >
                      <Avatar
                        sx={{ 
                          ...avatarSX,
                          backgroundColor: 'primary.main',
                        }}
                      >
                        <EyeFilled style={{ color: 'white', fontSize: '1.2rem' }} />
                      </Avatar>
                    </MenuItem>
                    {companies.map((company) => (
                      <MenuItem
                        key={company.id}
                        value={company.id}
                        onClick={() => handleCompanyChange(company.id)}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: 1,
                          minWidth: 80,
                          borderRadius: 2,
                          transition: 'all 0.2s ease-in-out',
                          '&:hover': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            transform: 'scale(1.05)'
                          }
                        }}
                      >
                        <Tooltip title={company.name} arrow placement="bottom">
                          {company.logoUrl ? (
                            <Avatar
                              src={company.logoUrl}
                              alt={company.name}
                              sx={avatarSX}
                            />
                          ) : (
                            <Avatar sx={avatarSX}>
                              {company.name ? company.name.charAt(0).toUpperCase() : ''}
                            </Avatar>
                          )}
                        </Tooltip>
                      </MenuItem>
                    ))}
                  </Box>
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
}
