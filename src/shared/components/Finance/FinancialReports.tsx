import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  TablePagination,
  Tooltip,
  Alert,
  Tabs,
  Tab,
  Card,
  CardContent,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  Print as PrintIcon,
  Download as DownloadIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Timeline as TimelineIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  TableChart as TableChartIcon
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { format } from 'date-fns';
import { faIR } from 'date-fns/locale';
import axios from 'axios';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

// انواع گزارش‌های مالی
enum FinancialReportType {
  BALANCE_SHEET = 'balance_sheet',
  INCOME_STATEMENT = 'income_statement',
  CASH_FLOW = 'cash_flow',
  FINANCIAL_RATIOS = 'financial_ratios',
  BUDGET_VS_ACTUAL = 'budget_vs_actual',
  TREND_ANALYSIS = 'trend_analysis'
}

// انواع دوره‌های مالی
enum PeriodType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly'
}

// رابط ترازنامه
interface BalanceSheet {
  assets: {
    current: {
      cash: number;
      accountsReceivable: number;
      inventory: number;
      prepaidExpenses: number;
      otherCurrentAssets: number;
    };
    fixed: {
      property: number;
      equipment: number;
      accumulatedDepreciation: number;
      otherFixedAssets: number;
    };
    total: number;
  };
  liabilities: {
    current: {
      accountsPayable: number;
      shortTermLoans: number;
      accruedExpenses: number;
      otherCurrentLiabilities: number;
    };
    longTerm: {
      longTermLoans: number;
      deferredTaxes: number;
      otherLongTermLiabilities: number;
    };
    total: number;
  };
  equity: {
    capital: number;
    retainedEarnings: number;
    otherEquity: number;
    total: number;
  };
  total: number;
}

// رابط صورت سود و زیان
interface IncomeStatement {
  revenue: {
    sales: number;
    service: number;
    other: number;
    total: number;
  };
  costOfGoodsSold: {
    materials: number;
    labor: number;
    overhead: number;
    total: number;
  };
  operatingExpenses: {
    selling: number;
    administrative: number;
    depreciation: number;
    other: number;
    total: number;
  };
  otherIncome: number;
  otherExpenses: number;
  taxes: number;
  netIncome: number;
}

// رابط صورت جریان وجوه نقد
interface CashFlowStatement {
  operating: {
    netIncome: number;
    adjustments: number;
    changesInWorkingCapital: number;
    total: number;
  };
  investing: {
    capitalExpenditures: number;
    investments: number;
    other: number;
    total: number;
  };
  financing: {
    debtIssuance: number;
    equityIssuance: number;
    dividends: number;
    other: number;
    total: number;
  };
  netChange: number;
  beginningBalance: number;
  endingBalance: number;
}

// رابط نسبت‌های مالی
interface FinancialRatios {
  liquidity: {
    currentRatio: number;
    quickRatio: number;
    cashRatio: number;
  };
  profitability: {
    grossMargin: number;
    operatingMargin: number;
    netMargin: number;
    returnOnAssets: number;
    returnOnEquity: number;
  };
  efficiency: {
    assetTurnover: number;
    inventoryTurnover: number;
    receivablesTurnover: number;
  };
  leverage: {
    debtToEquity: number;
    debtToAssets: number;
    interestCoverage: number;
  };
}

// رابط کامپوننت
interface FinancialReportsProps {
  companyId: string;
}

const FinancialReports: React.FC<FinancialReportsProps> = ({ companyId }) => {
  // حالت‌ها
  const [activeTab, setActiveTab] = useState(0);
  const [periodType, setPeriodType] = useState(PeriodType.MONTHLY);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheet | null>(null);
  const [incomeStatement, setIncomeStatement] = useState<IncomeStatement | null>(null);
  const [cashFlow, setCashFlow] = useState<CashFlowStatement | null>(null);
  const [ratios, setRatios] = useState<FinancialRatios | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // توابع API
  const fetchBalanceSheet = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/companies/${companyId}/balance-sheet`, {
        params: {
          period_type: periodType,
          start_date: startDate?.toISOString(),
          end_date: endDate?.toISOString()
        }
      });
      setBalanceSheet(response.data);
    } catch (err) {
      setError('خطا در دریافت ترازنامه');
    } finally {
      setLoading(false);
    }
  };

  const fetchIncomeStatement = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/companies/${companyId}/income-statement`, {
        params: {
          period_type: periodType,
          start_date: startDate?.toISOString(),
          end_date: endDate?.toISOString()
        }
      });
      setIncomeStatement(response.data);
    } catch (err) {
      setError('خطا در دریافت صورت سود و زیان');
    } finally {
      setLoading(false);
    }
  };

  const fetchCashFlow = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/companies/${companyId}/cash-flow`, {
        params: {
          period_type: periodType,
          start_date: startDate?.toISOString(),
          end_date: endDate?.toISOString()
        }
      });
      setCashFlow(response.data);
    } catch (err) {
      setError('خطا در دریافت صورت جریان وجوه نقد');
    } finally {
      setLoading(false);
    }
  };

  const fetchFinancialRatios = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/companies/${companyId}/financial-ratios`, {
        params: {
          period_type: periodType,
          start_date: startDate?.toISOString(),
          end_date: endDate?.toISOString()
        }
      });
      setRatios(response.data);
    } catch (err) {
      setError('خطا در دریافت نسبت‌های مالی');
    } finally {
      setLoading(false);
    }
  };

  // بارگذاری داده‌ها
  useEffect(() => {
    if (startDate && endDate) {
      switch (activeTab) {
        case 0:
          fetchBalanceSheet();
          break;
        case 1:
          fetchIncomeStatement();
          break;
        case 2:
          fetchCashFlow();
          break;
        case 3:
          fetchFinancialRatios();
          break;
      }
    }
  }, [activeTab, periodType, startDate, endDate]);

  // توابع کمکی
  const formatCurrency = (value: number) => {
    return value.toLocaleString('fa-IR');
  };

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(2)}%`;
  };

  // رندر ترازنامه
  const renderBalanceSheet = () => {
    if (!balanceSheet) return null;

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>عنوان</TableCell>
              <TableCell align="right">مبلغ</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                دارایی‌ها
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>دارایی‌های جاری</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.current.total)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 6 }}>موجودی نقد</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.current.cash)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 6 }}>حساب‌های دریافتنی</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.current.accountsReceivable)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 6 }}>موجودی کالا</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.current.inventory)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>دارایی‌های ثابت</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.fixed.total)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 6 }}>اموال و تجهیزات</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.assets.fixed.property)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع دارایی‌ها</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(balanceSheet.assets.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                بدهی‌ها
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>بدهی‌های جاری</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.liabilities.current.total)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 6 }}>حساب‌های پرداختنی</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.liabilities.current.accountsPayable)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>بدهی‌های بلندمدت</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.liabilities.longTerm.total)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع بدهی‌ها</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(balanceSheet.liabilities.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                حقوق صاحبان سهام
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>سرمایه</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.equity.capital)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>سود انباشته</TableCell>
              <TableCell align="right">
                {formatCurrency(balanceSheet.equity.retainedEarnings)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع حقوق صاحبان سهام</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(balanceSheet.equity.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع کل</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(balanceSheet.total)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  // رندر صورت سود و زیان
  const renderIncomeStatement = () => {
    if (!incomeStatement) return null;

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>عنوان</TableCell>
              <TableCell align="right">مبلغ</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                درآمد
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>فروش</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.revenue.sales)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>خدمات</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.revenue.service)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع درآمد</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(incomeStatement.revenue.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                هزینه‌های فروش
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>مواد اولیه</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.costOfGoodsSold.materials)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>دستمزد</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.costOfGoodsSold.labor)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع هزینه‌های فروش</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(incomeStatement.costOfGoodsSold.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>سود ناخالص</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(
                  incomeStatement.revenue.total -
                  incomeStatement.costOfGoodsSold.total
                )}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                هزینه‌های عملیاتی
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>فروش و بازاریابی</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.operatingExpenses.selling)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>اداری</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.operatingExpenses.administrative)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع هزینه‌های عملیاتی</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(incomeStatement.operatingExpenses.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>سود عملیاتی</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(
                  incomeStatement.revenue.total -
                  incomeStatement.costOfGoodsSold.total -
                  incomeStatement.operatingExpenses.total
                )}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell>سایر درآمدها</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.otherIncome)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>سایر هزینه‌ها</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.otherExpenses)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>مالیات</TableCell>
              <TableCell align="right">
                {formatCurrency(incomeStatement.taxes)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>سود خالص</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(incomeStatement.netIncome)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  // رندر صورت جریان وجوه نقد
  const renderCashFlow = () => {
    if (!cashFlow) return null;

    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>عنوان</TableCell>
              <TableCell align="right">مبلغ</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                فعالیت‌های عملیاتی
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>سود خالص</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.operating.netIncome)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>تعدیلات</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.operating.adjustments)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>تغییرات در سرمایه در گردش</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.operating.changesInWorkingCapital)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع فعالیت‌های عملیاتی</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(cashFlow.operating.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                فعالیت‌های سرمایه‌گذاری
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>خرید دارایی‌های ثابت</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.investing.capitalExpenditures)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>سرمایه‌گذاری‌ها</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.investing.investments)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع فعالیت‌های سرمایه‌گذاری</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(cashFlow.investing.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell colSpan={2} sx={{ fontWeight: 'bold' }}>
                فعالیت‌های تامین مالی
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>استقراض</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.financing.debtIssuance)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>افزایش سرمایه</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.financing.equityIssuance)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ pl: 4 }}>سود سهام</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.financing.dividends)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>جمع فعالیت‌های تامین مالی</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(cashFlow.financing.total)}
              </TableCell>
            </TableRow>

            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>تغییر خالص در وجه نقد</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(cashFlow.netChange)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell>موجودی اول دوره</TableCell>
              <TableCell align="right">
                {formatCurrency(cashFlow.beginningBalance)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>موجودی پایان دوره</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                {formatCurrency(cashFlow.endingBalance)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  // رندر نسبت‌های مالی
  const renderFinancialRatios = () => {
    if (!ratios) return null;

    return (
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                نسبت‌های نقدینگی
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>نسبت جاری</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.liquidity.currentRatio)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>نسبت آنی</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.liquidity.quickRatio)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>نسبت نقدی</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.liquidity.cashRatio)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                نسبت‌های سودآوری
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>حاشیه سود ناخالص</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.profitability.grossMargin)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>حاشیه سود عملیاتی</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.profitability.operatingMargin)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>حاشیه سود خالص</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.profitability.netMargin)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>بازده دارایی‌ها</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.profitability.returnOnAssets)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>بازده حقوق صاحبان سهام</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.profitability.returnOnEquity)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                نسبت‌های کارایی
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>گردش دارایی‌ها</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.efficiency.assetTurnover)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>گردش موجودی کالا</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.efficiency.inventoryTurnover)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>گردش حساب‌های دریافتنی</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.efficiency.receivablesTurnover)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                نسبت‌های اهرمی
              </Typography>
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell>نسبت بدهی به حقوق صاحبان سهام</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.leverage.debtToEquity)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>نسبت بدهی به دارایی‌ها</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.leverage.debtToAssets)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>پوشش بهره</TableCell>
                    <TableCell align="right">
                      {formatPercentage(ratios.leverage.interestCoverage)}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    );
  };

  return (
    <Box>
      {/* هدر */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">گزارش‌های مالی</Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<PrintIcon />}
            onClick={() => window.print()}
          >
            چاپ
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={() => {
              // TODO: Implement export functionality
            }}
          >
            خروجی
          </Button>
        </Box>
      </Box>

      {/* فیلترها */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>نوع دوره</InputLabel>
            <Select
              value={periodType}
              onChange={(e) => setPeriodType(e.target.value as PeriodType)}
              label="نوع دوره"
            >
              <MenuItem value={PeriodType.DAILY}>روزانه</MenuItem>
              <MenuItem value={PeriodType.WEEKLY}>هفتگی</MenuItem>
              <MenuItem value={PeriodType.MONTHLY}>ماهانه</MenuItem>
              <MenuItem value={PeriodType.QUARTERLY}>فصلی</MenuItem>
              <MenuItem value={PeriodType.YEARLY}>سالانه</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
            <DatePicker
              label="تاریخ شروع"
              value={startDate}
              onChange={setStartDate}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </LocalizationProvider>
        </Grid>
        <Grid item xs={12} sm={4}>
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={faIR}>
            <DatePicker
              label="تاریخ پایان"
              value={endDate}
              onChange={setEndDate}
              renderInput={(params) => <TextField {...params} fullWidth />}
            />
          </LocalizationProvider>
        </Grid>
      </Grid>

      {/* پیام خطا */}
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {/* تب‌ها */}
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        sx={{ mb: 3 }}
      >
        <Tab label="ترازنامه" icon={<TableChartIcon />} />
        <Tab label="صورت سود و زیان" icon={<TrendingUpIcon />} />
        <Tab label="صورت جریان وجوه نقد" icon={<TimelineIcon />} />
        <Tab label="نسبت‌های مالی" icon={<BarChartIcon />} />
      </Tabs>

      {/* نمایش بارگذاری */}
      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* محتوای تب‌ها */}
      {activeTab === 0 && renderBalanceSheet()}
      {activeTab === 1 && renderIncomeStatement()}
      {activeTab === 2 && renderCashFlow()}
      {activeTab === 3 && renderFinancialRatios()}
    </Box>
  );
};

export default FinancialReports; 