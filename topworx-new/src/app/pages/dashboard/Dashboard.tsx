import React from 'react';
import { Grid, Paper, Typography } from '@mui/material';

export const Dashboard: React.FC = () => {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>
          Dashboard
        </Typography>
      </Grid>
      <Grid item xs={12} md={6} lg={3}>
        <Paper
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            height: 140,
          }}
        >
          <Typography variant="h6" gutterBottom>
            Total Sales
          </Typography>
          <Typography variant="h4">$24,000</Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6} lg={3}>
        <Paper
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            height: 140,
          }}
        >
          <Typography variant="h6" gutterBottom>
            Total Customers
          </Typography>
          <Typography variant="h4">150</Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6} lg={3}>
        <Paper
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            height: 140,
          }}
        >
          <Typography variant="h6" gutterBottom>
            Open Orders
          </Typography>
          <Typography variant="h4">25</Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={6} lg={3}>
        <Paper
          sx={{
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            height: 140,
          }}
        >
          <Typography variant="h6" gutterBottom>
            Revenue
          </Typography>
          <Typography variant="h4">$12,000</Typography>
        </Paper>
      </Grid>
    </Grid>
  );
}; 