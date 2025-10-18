import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
} from '@mui/material';

const mockOpportunities = [
  {
    id: 1,
    name: 'New Software Implementation',
    customer: 'ABC Corp',
    value: 50000,
    stage: 'Proposal',
    probability: 60,
  },
  {
    id: 2,
    name: 'Hardware Upgrade',
    customer: 'XYZ Ltd',
    value: 25000,
    stage: 'Negotiation',
    probability: 80,
  },
];

export const Opportunities: React.FC = () => {
  const getStageColor = (stage: string) => {
    switch (stage.toLowerCase()) {
      case 'proposal':
        return 'primary';
      case 'negotiation':
        return 'secondary';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Opportunities
      </Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell align="right">Value</TableCell>
              <TableCell>Stage</TableCell>
              <TableCell align="right">Probability (%)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {mockOpportunities.map((opportunity) => (
              <TableRow key={opportunity.id}>
                <TableCell>{opportunity.name}</TableCell>
                <TableCell>{opportunity.customer}</TableCell>
                <TableCell align="right">
                  ${opportunity.value.toLocaleString()}
                </TableCell>
                <TableCell>
                  <Chip
                    label={opportunity.stage}
                    color={getStageColor(opportunity.stage)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">{opportunity.probability}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}; 