import React from 'react';
import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import { AppBar } from '../components/layout/AppBar';
import { Sidebar } from '../components/layout/Sidebar';

export const MainLayout: React.FC = () => {
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar />
      <Sidebar />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - 240px)` },
          ml: { sm: '240px' },
          mt: '64px',
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}; 