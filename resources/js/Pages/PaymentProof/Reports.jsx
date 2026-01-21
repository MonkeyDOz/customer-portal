import { Head, router } from '@inertiajs/react';
import { useState, useEffect, useMemo } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/Components/ui/tabs';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/Components/ui/chart';
import { 
    BarChart3, 
    Search, 
    X, 
    Download, 
    RefreshCw, 
    Calendar,
    DollarSign,
    AlertTriangle,
    TrendingUp,
    FileText,
    Filter,
    CreditCard,
    Clock,
    CheckCircle2,
    XCircle
} from 'lucide-react';
import { 
    PieChart, 
    Pie, 
    Cell, 
    BarChart, 
    Bar, 
    LineChart, 
    Line,
    XAxis, 
    YAxis, 
    CartesianGrid,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { useTheme } from '@/contexts/ThemeContext';
import axios from 'axios';

export default function PaymentProofReports({ auth }) {
    const { theme } = useTheme();
    const [activeTab, setActiveTab] = useState('payment-vs-si');
    const [loading, setLoading] = useState(false);
    
    // Payment vs SI state
    const [paymentVsSI, setPaymentVsSI] = useState([]);
    const [siSearch, setSiSearch] = useState('');
    const [siStatusFilter, setSiStatusFilter] = useState('all');
    
    // Payment Frequency state
    const [frequencyStats, setFrequencyStats] = useState(null);
    const [frequencyCustomer, setFrequencyCustomer] = useState('');
    const [frequencyDateFrom, setFrequencyDateFrom] = useState('');
    const [frequencyDateTo, setFrequencyDateTo] = useState('');
    
    // Late Payments state
    const [latePayments, setLatePayments] = useState([]);
    const [lateDaysFilter, setLateDaysFilter] = useState('');
    
    // Delinquent state
    const [delinquent, setDelinquent] = useState([]);

    const formatCurrency = (amount) => {
        if (!amount) return '₱0.00';
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    };

    const getPaymentStatusBadge = (status) => {
        const configs = {
            unpaid: { label: 'Unpaid', className: 'bg-red-100 text-red-800 border-red-200' },
            partial: { label: 'Partial', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
            paid: { label: 'Paid', className: 'bg-green-100 text-green-800 border-green-200' },
            overpaid: { label: 'Overpaid', className: 'bg-blue-100 text-blue-800 border-blue-200' },
        };

        const config = configs[status] || configs.unpaid;
        return (
            <Badge className={`${config.className} border`}>
                {config.label}
            </Badge>
        );
    };

    // Load Payment vs SI report
    const loadPaymentVsSI = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (siSearch) params.append('search', siSearch);
            if (siStatusFilter !== 'all') params.append('payment_status', siStatusFilter);

            const url = `/payment-proof/payment-statuses${params.toString() ? '?' + params.toString() : ''}`;
            const response = await axios.get(url);
            setPaymentVsSI(response.data.data || []);
        } catch (error) {
            console.error('Failed to load payment vs SI data:', error);
            setPaymentVsSI([]);
        } finally {
            setLoading(false);
        }
    };

    // Load Payment Frequency stats
    const loadPaymentFrequency = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (frequencyCustomer) params.append('customer_code', frequencyCustomer);
            if (frequencyDateFrom) params.append('date_from', frequencyDateFrom);
            if (frequencyDateTo) params.append('date_to', frequencyDateTo);

            const url = `/payment-proof/payment-frequency${params.toString() ? '?' + params.toString() : ''}`;
            const response = await axios.get(url);
            setFrequencyStats(response.data.data);
        } catch (error) {
            console.error('Failed to load payment frequency:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load Late Payments
    const loadLatePayments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (lateDaysFilter) params.append('days_overdue', parseInt(lateDaysFilter));

            const url = `/payment-proof/overdue${params.toString() ? '?' + params.toString() : ''}`;
            const response = await axios.get(url);
            setLatePayments(response.data.data || []);
        } catch (error) {
            console.error('Failed to load late payments:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load Delinquent
    const loadDelinquent = async () => {
        setLoading(true);
        try {
            const response = await axios.get('/payment-proof/delinquent');
            setDelinquent(response.data.data || []);
        } catch (error) {
            console.error('Failed to load delinquent:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load data when tab changes
    useEffect(() => {
        switch (activeTab) {
            case 'payment-vs-si':
                loadPaymentVsSI();
                break;
            case 'payment-frequency':
                loadPaymentFrequency();
                break;
            case 'late-payments':
                loadLatePayments();
                break;
            case 'delinquent':
                loadDelinquent();
                break;
        }
    }, [activeTab]);

    // Filter Payment vs SI
    const filteredPaymentVsSI = paymentVsSI.filter((item) => {
        const matchesSearch = !siSearch || 
            item.sales_invoice_number?.toLowerCase().includes(siSearch.toLowerCase()) ||
            item.customer_code?.toLowerCase().includes(siSearch.toLowerCase()) ||
            item.customer_name?.toLowerCase().includes(siSearch.toLowerCase());
        
        const matchesStatus = siStatusFilter === 'all' || item.payment_status === siStatusFilter;
        
        return matchesSearch && matchesStatus;
    });

    // Calculate KPIs from paymentVsSI data
    const kpis = useMemo(() => {
        if (!paymentVsSI.length) {
            return {
                totalInvoices: 0,
                totalInvoiceAmount: 0,
                totalPaidAmount: 0,
                totalRemainingBalance: 0,
                paidCount: 0,
                unpaidCount: 0,
                partialCount: 0,
                lateCount: 0,
                delinquentCount: 0,
                paymentRate: 0,
            };
        }

        const totalInvoices = paymentVsSI.length;
        const totalInvoiceAmount = paymentVsSI.reduce((sum, item) => sum + (parseFloat(item.invoice_amount) || 0), 0);
        const totalPaidAmount = paymentVsSI.reduce((sum, item) => sum + (parseFloat(item.total_paid_amount) || 0), 0);
        const totalRemainingBalance = paymentVsSI.reduce((sum, item) => sum + (parseFloat(item.remaining_balance) || 0), 0);
        const paidCount = paymentVsSI.filter(item => item.payment_status === 'paid').length;
        const unpaidCount = paymentVsSI.filter(item => item.payment_status === 'unpaid').length;
        const partialCount = paymentVsSI.filter(item => item.payment_status === 'partial').length;
        const lateCount = paymentVsSI.filter(item => item.is_late).length;
        const delinquentCount = paymentVsSI.filter(item => item.is_delinquent).length;
        const paymentRate = totalInvoiceAmount > 0 ? (totalPaidAmount / totalInvoiceAmount) * 100 : 0;

        return {
            totalInvoices,
            totalInvoiceAmount,
            totalPaidAmount,
            totalRemainingBalance,
            paidCount,
            unpaidCount,
            partialCount,
            lateCount,
            delinquentCount,
            paymentRate: Math.round(paymentRate * 100) / 100,
        };
    }, [paymentVsSI]);

    // Prepare chart data for Payment vs SI
    const paymentStatusChartData = useMemo(() => {
        const statusCounts = {
            unpaid: paymentVsSI.filter(item => item.payment_status === 'unpaid').length,
            partial: paymentVsSI.filter(item => item.payment_status === 'partial').length,
            paid: paymentVsSI.filter(item => item.payment_status === 'paid').length,
            overpaid: paymentVsSI.filter(item => item.payment_status === 'overpaid').length,
        };

        return [
            { name: 'Unpaid', value: statusCounts.unpaid, color: '#ef4444' },
            { name: 'Partial', value: statusCounts.partial, color: '#f59e0b' },
            { name: 'Paid', value: statusCounts.paid, color: '#10b981' },
            { name: 'Overpaid', value: statusCounts.overpaid, color: '#3b82f6' },
        ].filter(item => item.value > 0);
    }, [paymentVsSI]);

    // Prepare amount breakdown chart data
    const amountBreakdownData = useMemo(() => {
        return [
            { name: 'Invoice Amount', amount: kpis.totalInvoiceAmount, type: 'Invoice' },
            { name: 'Paid Amount', amount: kpis.totalPaidAmount, type: 'Paid' },
            { name: 'Remaining Balance', amount: kpis.totalRemainingBalance, type: 'Remaining' },
        ];
    }, [kpis]);

    // Prepare late payments distribution chart
    const latePaymentsDistribution = useMemo(() => {
        const ranges = [
            { range: '1-15 days', min: 1, max: 15 },
            { range: '16-30 days', min: 16, max: 30 },
            { range: '31-60 days', min: 31, max: 60 },
            { range: '61-90 days', min: 61, max: 90 },
            { range: '90+ days', min: 91, max: 9999 },
        ];

        return ranges.map(range => ({
            range: range.range,
            count: latePayments.filter(item => 
                item.days_overdue >= range.min && item.days_overdue <= range.max
            ).length,
            amount: latePayments
                .filter(item => item.days_overdue >= range.min && item.days_overdue <= range.max)
                .reduce((sum, item) => sum + (parseFloat(item.remaining_balance) || 0), 0),
        })).filter(item => item.count > 0);
    }, [latePayments]);

    // Chart config
    const getChartConfig = (theme) => ({
        unpaid: {
            label: 'Unpaid',
            color: theme === 'dark' ? '#ef4444' : '#ef4444',
        },
        partial: {
            label: 'Partial',
            color: theme === 'dark' ? '#f59e0b' : '#f59e0b',
        },
        paid: {
            label: 'Paid',
            color: theme === 'dark' ? '#10b981' : '#10b981',
        },
        overpaid: {
            label: 'Overpaid',
            color: theme === 'dark' ? '#3b82f6' : '#3b82f6',
        },
        invoice: {
            label: 'Invoice Amount',
            color: theme === 'dark' ? '#6366f1' : '#6366f1',
        },
        remaining: {
            label: 'Remaining Balance',
            color: theme === 'dark' ? '#ef4444' : '#ef4444',
        },
    });

    return (
        <Layout user={auth?.user}>
            <Head title="Payment Proof Reports" />

            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    {/* Header */}
                    <div className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-3">
                                    <BarChart3 className="h-8 w-8" />
                                    Payment Proof Reports
                                </h1>
                                <p className="text-slate-300 text-sm sm:text-base mt-2">
                                    Analyze payment status, frequency, and delinquencies
                                </p>
                            </div>
                            <Button 
                                variant="outline" 
                                className="bg-white text-slate-700 hover:bg-slate-100"
                                onClick={() => router.visit(route('payment-proof.index'))}
                            >
                                Back to Uploads
                            </Button>
                        </div>
                    </div>

                    {/* Overall KPIs */}
                    {paymentVsSI.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Total Invoices</p>
                                            <p className="text-2xl font-bold mt-1">{kpis.totalInvoices}</p>
                                        </div>
                                        <FileText className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Total Invoice Amount</p>
                                            <p className="text-2xl font-bold mt-1">{formatCurrency(kpis.totalInvoiceAmount)}</p>
                                        </div>
                                        <DollarSign className="h-8 w-8 text-muted-foreground" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Total Paid</p>
                                            <p className="text-2xl font-bold mt-1 text-green-600">{formatCurrency(kpis.totalPaidAmount)}</p>
                                        </div>
                                        <CheckCircle2 className="h-8 w-8 text-green-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Remaining Balance</p>
                                            <p className="text-2xl font-bold mt-1 text-red-600">{formatCurrency(kpis.totalRemainingBalance)}</p>
                                        </div>
                                        <CreditCard className="h-8 w-8 text-red-600" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">Payment Rate</p>
                                            <p className="text-2xl font-bold mt-1">{kpis.paymentRate}%</p>
                                        </div>
                                        <TrendingUp className="h-8 w-8 text-blue-600" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Reports Tabs */}
                    <Card className={`border-0 shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-white'
                    }`}>
                        <CardContent className="p-6">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className={`flex w-full h-auto p-1 gap-1 transition-colors duration-200 ${
                                    theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'
                                }`}>
                                    <TabsTrigger 
                                        value="payment-vs-si"
                                        className={`flex-1 flex items-center justify-center gap-2 data-[state=active]:bg-slate-600 data-[state=active]:text-white ${
                                            theme === 'dark' ? 'data-[state=inactive]:text-slate-300' : 'data-[state=inactive]:text-slate-600'
                                        }`}
                                    >
                                        <FileText className="h-4 w-4" />
                                        <span>Payment vs SI</span>
                                    </TabsTrigger>
                                    <TabsTrigger 
                                        value="payment-frequency"
                                        className={`flex-1 flex items-center justify-center gap-2 data-[state=active]:bg-slate-600 data-[state=active]:text-white ${
                                            theme === 'dark' ? 'data-[state=inactive]:text-slate-300' : 'data-[state=inactive]:text-slate-600'
                                        }`}
                                    >
                                        <TrendingUp className="h-4 w-4" />
                                        <span>Payment Frequency</span>
                                    </TabsTrigger>
                                    <TabsTrigger 
                                        value="late-payments"
                                        className={`flex-1 flex items-center justify-center gap-2 data-[state=active]:bg-slate-600 data-[state=active]:text-white ${
                                            theme === 'dark' ? 'data-[state=inactive]:text-slate-300' : 'data-[state=inactive]:text-slate-600'
                                        }`}
                                    >
                                        <Clock className="h-4 w-4" />
                                        <span>Late Payments</span>
                                    </TabsTrigger>
                                    <TabsTrigger 
                                        value="delinquent"
                                        className={`flex-1 flex items-center justify-center gap-2 data-[state=active]:bg-slate-600 data-[state=active]:text-white ${
                                            theme === 'dark' ? 'data-[state=inactive]:text-slate-300' : 'data-[state=inactive]:text-slate-600'
                                        }`}
                                    >
                                        <AlertTriangle className="h-4 w-4" />
                                        <span>Delinquent</span>
                                    </TabsTrigger>
                                </TabsList>

                        {/* Payment vs SI Report */}
                        <TabsContent value="payment-vs-si" className="space-y-6">
                            {/* Charts Row */}
                            {paymentVsSI.length > 0 && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Payment Status Distribution Pie Chart */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Payment Status Distribution</CardTitle>
                                            <CardDescription>Breakdown of invoices by payment status</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ChartContainer config={getChartConfig(theme)}>
                                                <PieChart>
                                                    <Pie
                                                        data={paymentStatusChartData}
                                                        cx="50%"
                                                        cy="50%"
                                                        labelLine={false}
                                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                                        outerRadius={100}
                                                        fill="#8884d8"
                                                        dataKey="value"
                                                    >
                                                        {paymentStatusChartData.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <ChartTooltip content={<ChartTooltipContent />} />
                                                </PieChart>
                                            </ChartContainer>
                                        </CardContent>
                                    </Card>

                                    {/* Amount Breakdown Bar Chart */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Amount Breakdown</CardTitle>
                                            <CardDescription>Invoice vs Paid vs Remaining amounts</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ChartContainer config={getChartConfig(theme)}>
                                                <BarChart data={amountBreakdownData}>
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="name" />
                                                    <YAxis />
                                                    <ChartTooltip 
                                                        content={<ChartTooltipContent />}
                                                        formatter={(value) => formatCurrency(value)}
                                                    />
                                                    <Bar dataKey="amount" fill={theme === 'dark' ? '#6366f1' : '#6366f1'} />
                                                </BarChart>
                                            </ChartContainer>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Payment vs SI Report</CardTitle>
                                    <CardDescription>
                                        View payment status for each Sales Invoice
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {/* Filters */}
                                    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
                                        <div className="relative flex-1 max-w-md">
                                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                placeholder="Search by SI number, customer code, or name..."
                                                value={siSearch}
                                                onChange={(e) => setSiSearch(e.target.value)}
                                                className="pl-9"
                                            />
                                        </div>
                                        <Select value={siStatusFilter} onValueChange={setSiStatusFilter}>
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="All Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Status</SelectItem>
                                                <SelectItem value="unpaid">Unpaid</SelectItem>
                                                <SelectItem value="partial">Partial</SelectItem>
                                                <SelectItem value="paid">Paid</SelectItem>
                                                <SelectItem value="overpaid">Overpaid</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Button
                                            variant="outline"
                                            onClick={loadPaymentVsSI}
                                            disabled={loading}
                                        >
                                            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                            Refresh
                                        </Button>
                                    </div>

                                    {/* Table */}
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>SI Number</TableHead>
                                                    <TableHead>Customer</TableHead>
                                                    <TableHead>Invoice Amount</TableHead>
                                                    <TableHead>Paid Amount</TableHead>
                                                    <TableHead>Remaining Balance</TableHead>
                                                    <TableHead>Payment Status</TableHead>
                                                    <TableHead>Payment Count</TableHead>
                                                    <TableHead>Due Date</TableHead>
                                                    <TableHead>Days Overdue</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {loading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={9} className="text-center py-8">
                                                            <RefreshCw className="h-6 w-6 animate-spin mx-auto" />
                                                            <p className="mt-2 text-muted-foreground">Loading...</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : filteredPaymentVsSI.length > 0 ? (
                                                    filteredPaymentVsSI.map((item) => (
                                                        <TableRow key={item.id}>
                                                            <TableCell className="font-medium">{item.sales_invoice_number}</TableCell>
                                                            <TableCell>
                                                                <div>{item.customer_name}</div>
                                                                <div className="text-xs text-muted-foreground">{item.customer_code}</div>
                                                            </TableCell>
                                                            <TableCell>{formatCurrency(item.invoice_amount)}</TableCell>
                                                            <TableCell className="text-green-600 font-medium">
                                                                {formatCurrency(item.total_paid_amount)}
                                                            </TableCell>
                                                            <TableCell className={item.remaining_balance > 0 ? 'text-red-600 font-medium' : ''}>
                                                                {formatCurrency(item.remaining_balance)}
                                                            </TableCell>
                                                            <TableCell>{getPaymentStatusBadge(item.payment_status)}</TableCell>
                                                            <TableCell>{item.payment_count || 0}</TableCell>
                                                            <TableCell>{formatDate(item.due_date)}</TableCell>
                                                            <TableCell>
                                                                {item.days_overdue > 0 ? (
                                                                    <span className="text-red-600 font-medium">{item.days_overdue} days</span>
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={9} className="text-center py-8">
                                                            <FileText className="h-12 w-12 text-slate-400 mx-auto" />
                                                            <p className="mt-2 text-slate-600">No data available</p>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Payment Frequency Report */}
                        <TabsContent value="payment-frequency" className="space-y-6">
                            {/* Payment Frequency Charts */}
                            {frequencyStats && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Payment Rate Visualization */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Payment Rate</CardTitle>
                                            <CardDescription>Overall payment completion rate</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-sm font-medium">Payment Rate</span>
                                                    <span className="text-2xl font-bold">{frequencyStats.payment_rate || 0}%</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-4">
                                                    <div 
                                                        className="bg-green-600 h-4 rounded-full transition-all"
                                                        style={{ width: `${frequencyStats.payment_rate || 0}%` }}
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4 mt-4">
                                                    <div>
                                                        <div className="text-sm text-muted-foreground">Paid Invoices</div>
                                                        <div className="text-xl font-bold text-green-600">{frequencyStats.paid_invoices || 0}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-sm text-muted-foreground">Total Invoices</div>
                                                        <div className="text-xl font-bold">{frequencyStats.total_invoices || 0}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* Average Days to Payment */}
                                    {frequencyStats.average_days_to_payment && (
                                        <Card>
                                            <CardHeader>
                                                <CardTitle>Average Days to Payment</CardTitle>
                                                <CardDescription>Time taken from invoice to first payment</CardDescription>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="flex items-center justify-center h-full">
                                                    <div className="text-center">
                                                        <div className="text-5xl font-bold text-blue-600">
                                                            {frequencyStats.average_days_to_payment}
                                                        </div>
                                                        <div className="text-lg text-muted-foreground mt-2">days</div>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </div>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Payment Frequency Report</CardTitle>
                                    <CardDescription>
                                        Analyze payment patterns and frequency
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {/* Filters */}
                                    <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <div>
                                            <Label>Customer Code (Optional)</Label>
                                            <Input
                                                placeholder="Filter by customer..."
                                                value={frequencyCustomer}
                                                onChange={(e) => setFrequencyCustomer(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>Date From</Label>
                                            <Input
                                                type="date"
                                                value={frequencyDateFrom}
                                                onChange={(e) => setFrequencyDateFrom(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div>
                                            <Label>Date To</Label>
                                            <Input
                                                type="date"
                                                value={frequencyDateTo}
                                                onChange={(e) => setFrequencyDateTo(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <div className="flex items-end">
                                            <Button
                                                onClick={loadPaymentFrequency}
                                                disabled={loading}
                                                className="w-full"
                                            >
                                                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                                Load Stats
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Statistics */}
                                    {frequencyStats && (
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                            <Card>
                                                <CardContent className="pt-6">
                                                    <div className="text-sm font-medium text-muted-foreground">Total Invoices</div>
                                                    <div className="text-2xl font-bold mt-2">{frequencyStats.total_invoices || 0}</div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardContent className="pt-6">
                                                    <div className="text-sm font-medium text-muted-foreground">Paid Invoices</div>
                                                    <div className="text-2xl font-bold mt-2 text-green-600">{frequencyStats.paid_invoices || 0}</div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardContent className="pt-6">
                                                    <div className="text-sm font-medium text-muted-foreground">Payment Rate</div>
                                                    <div className="text-2xl font-bold mt-2">{frequencyStats.payment_rate || 0}%</div>
                                                </CardContent>
                                            </Card>
                                            <Card>
                                                <CardContent className="pt-6">
                                                    <div className="text-sm font-medium text-muted-foreground">Avg Days to Payment</div>
                                                    <div className="text-2xl font-bold mt-2">
                                                        {frequencyStats.average_days_to_payment ? `${frequencyStats.average_days_to_payment} days` : 'N/A'}
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    )}

                                    {/* Frequency by Status */}
                                    {frequencyStats?.frequency_by_status && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-semibold">Frequency by Status</h3>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {/* Status Counts */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="rounded-lg border p-4">
                                                        <div className="text-sm text-muted-foreground">Unpaid</div>
                                                        <div className="text-xl font-bold text-red-600">
                                                            {frequencyStats.frequency_by_status.unpaid || 0}
                                                        </div>
                                                    </div>
                                                    <div className="rounded-lg border p-4">
                                                        <div className="text-sm text-muted-foreground">Partial</div>
                                                        <div className="text-xl font-bold text-yellow-600">
                                                            {frequencyStats.frequency_by_status.partial || 0}
                                                        </div>
                                                    </div>
                                                    <div className="rounded-lg border p-4">
                                                        <div className="text-sm text-muted-foreground">Paid</div>
                                                        <div className="text-xl font-bold text-green-600">
                                                            {frequencyStats.frequency_by_status.paid || 0}
                                                        </div>
                                                    </div>
                                                    <div className="rounded-lg border p-4">
                                                        <div className="text-sm text-muted-foreground">Overpaid</div>
                                                        <div className="text-xl font-bold text-blue-600">
                                                            {frequencyStats.frequency_by_status.overpaid || 0}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Status Distribution Bar Chart */}
                                                <Card>
                                                    <CardHeader>
                                                        <CardTitle className="text-base">Status Distribution</CardTitle>
                                                    </CardHeader>
                                                    <CardContent>
                                                        <ChartContainer config={getChartConfig(theme)}>
                                                            <BarChart 
                                                                data={[
                                                                    { name: 'Unpaid', count: frequencyStats.frequency_by_status.unpaid || 0 },
                                                                    { name: 'Partial', count: frequencyStats.frequency_by_status.partial || 0 },
                                                                    { name: 'Paid', count: frequencyStats.frequency_by_status.paid || 0 },
                                                                    { name: 'Overpaid', count: frequencyStats.frequency_by_status.overpaid || 0 },
                                                                ]}
                                                            >
                                                                <CartesianGrid strokeDasharray="3 3" />
                                                                <XAxis dataKey="name" />
                                                                <YAxis />
                                                                <ChartTooltip content={<ChartTooltipContent />} />
                                                                <Bar dataKey="count" fill={theme === 'dark' ? '#6366f1' : '#6366f1'} />
                                                            </BarChart>
                                                        </ChartContainer>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Late Payments Report */}
                        <TabsContent value="late-payments" className="space-y-6">
                            {/* Late Payments KPI and Chart */}
                            {latePayments.length > 0 && (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Late Payments KPIs */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-sm font-medium text-muted-foreground">Total Late Payments</div>
                                                <div className="text-2xl font-bold mt-1 text-orange-600">{latePayments.length}</div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-sm font-medium text-muted-foreground">Total Late Amount</div>
                                                <div className="text-2xl font-bold mt-1 text-red-600">
                                                    {formatCurrency(latePayments.reduce((sum, item) => sum + (parseFloat(item.remaining_balance) || 0), 0))}
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-sm font-medium text-muted-foreground">Avg Days Overdue</div>
                                                <div className="text-2xl font-bold mt-1">
                                                    {Math.round(latePayments.reduce((sum, item) => sum + (item.days_overdue || 0), 0) / latePayments.length)} days
                                                </div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardContent className="pt-6">
                                                <div className="text-sm font-medium text-muted-foreground">Max Days Overdue</div>
                                                <div className="text-2xl font-bold mt-1 text-red-600">
                                                    {Math.max(...latePayments.map(item => item.days_overdue || 0))} days
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </div>

                                    {/* Days Overdue Distribution */}
                                    <Card>
                                        <CardHeader>
                                            <CardTitle>Days Overdue Distribution</CardTitle>
                                            <CardDescription>Number of invoices by overdue range</CardDescription>
                                        </CardHeader>
                                        <CardContent>
                                            <ChartContainer config={getChartConfig(theme)}>
                                                <BarChart data={latePaymentsDistribution}>
                                                    <CartesianGrid strokeDasharray="3 3" />
                                                    <XAxis dataKey="range" />
                                                    <YAxis />
                                                    <ChartTooltip content={<ChartTooltipContent />} />
                                                    <Bar dataKey="count" fill={theme === 'dark' ? '#f59e0b' : '#f59e0b'} />
                                                </BarChart>
                                            </ChartContainer>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Late Payments Report</CardTitle>
                                    <CardDescription>
                                        View invoices that are past their due date
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {/* Filters */}
                                    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
                                        <div className="flex-1 max-w-md">
                                            <Label>Minimum Days Overdue (Optional)</Label>
                                            <Input
                                                type="number"
                                                placeholder="e.g., 30"
                                                value={lateDaysFilter}
                                                onChange={(e) => setLateDaysFilter(e.target.value)}
                                                className="mt-1"
                                            />
                                        </div>
                                        <Button
                                            onClick={loadLatePayments}
                                            disabled={loading}
                                        >
                                            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                            Load Late Payments
                                        </Button>
                                    </div>

                                    {/* Table */}
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>SI Number</TableHead>
                                                    <TableHead>Customer</TableHead>
                                                    <TableHead>Invoice Amount</TableHead>
                                                    <TableHead>Paid Amount</TableHead>
                                                    <TableHead>Remaining Balance</TableHead>
                                                    <TableHead>Due Date</TableHead>
                                                    <TableHead>Days Overdue</TableHead>
                                                    <TableHead>Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {loading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">
                                                            <RefreshCw className="h-6 w-6 animate-spin mx-auto" />
                                                            <p className="mt-2 text-muted-foreground">Loading...</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : latePayments.length > 0 ? (
                                                    latePayments.map((item) => (
                                                        <TableRow key={item.id}>
                                                            <TableCell className="font-medium">{item.sales_invoice_number}</TableCell>
                                                            <TableCell>
                                                                <div>{item.customer_name}</div>
                                                                <div className="text-xs text-muted-foreground">{item.customer_code}</div>
                                                            </TableCell>
                                                            <TableCell>{formatCurrency(item.invoice_amount)}</TableCell>
                                                            <TableCell className="text-green-600">
                                                                {formatCurrency(item.total_paid_amount)}
                                                            </TableCell>
                                                            <TableCell className="text-red-600 font-medium">
                                                                {formatCurrency(item.remaining_balance)}
                                                            </TableCell>
                                                            <TableCell>{formatDate(item.due_date)}</TableCell>
                                                            <TableCell>
                                                                <span className="text-red-600 font-medium">{item.days_overdue} days</span>
                                                            </TableCell>
                                                            <TableCell>{getPaymentStatusBadge(item.payment_status)}</TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">
                                                            <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto" />
                                                            <p className="mt-2 text-slate-600">No late payments found</p>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        {/* Delinquent Report */}
                        <TabsContent value="delinquent" className="space-y-6">
                            {/* Delinquent KPIs */}
                            {delinquent.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <Card className="bg-red-50 border-red-200">
                                        <CardContent className="pt-6">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-red-700">Delinquent Accounts</p>
                                                    <p className="text-3xl font-bold text-red-900 mt-1">{delinquent.length}</p>
                                                </div>
                                                <AlertTriangle className="h-10 w-10 text-red-600" />
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-red-50 border-red-200">
                                        <CardContent className="pt-6">
                                            <div>
                                                <p className="text-sm font-medium text-red-700">Total Delinquent Amount</p>
                                                <p className="text-3xl font-bold text-red-900 mt-1">
                                                    {formatCurrency(delinquent.reduce((sum, item) => sum + (parseFloat(item.remaining_balance) || 0), 0))}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-red-50 border-red-200">
                                        <CardContent className="pt-6">
                                            <div>
                                                <p className="text-sm font-medium text-red-700">Avg Days Overdue</p>
                                                <p className="text-3xl font-bold text-red-900 mt-1">
                                                    {Math.round(delinquent.reduce((sum, item) => sum + (item.days_overdue || 0), 0) / delinquent.length)} days
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-red-50 border-red-200">
                                        <CardContent className="pt-6">
                                            <div>
                                                <p className="text-sm font-medium text-red-700">Max Days Overdue</p>
                                                <p className="text-3xl font-bold text-red-900 mt-1">
                                                    {Math.max(...delinquent.map(item => item.days_overdue || 0), 0)} days
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Delinquent Accounts Report</CardTitle>
                                    <CardDescription>
                                        View significantly overdue invoices (30+ days past due)
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="mb-6">
                                        <Button
                                            onClick={loadDelinquent}
                                            disabled={loading}
                                        >
                                            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                            Load Delinquent Accounts
                                        </Button>
                                    </div>

                                    {/* Table */}
                                    <div className="overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>SI Number</TableHead>
                                                    <TableHead>Customer</TableHead>
                                                    <TableHead>Invoice Amount</TableHead>
                                                    <TableHead>Paid Amount</TableHead>
                                                    <TableHead>Remaining Balance</TableHead>
                                                    <TableHead>Due Date</TableHead>
                                                    <TableHead>Days Overdue</TableHead>
                                                    <TableHead>Status</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {loading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">
                                                            <RefreshCw className="h-6 w-6 animate-spin mx-auto" />
                                                            <p className="mt-2 text-muted-foreground">Loading...</p>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : delinquent.length > 0 ? (
                                                    delinquent.map((item) => (
                                                        <TableRow key={item.id} className="bg-red-50">
                                                            <TableCell className="font-medium">{item.sales_invoice_number}</TableCell>
                                                            <TableCell>
                                                                <div>{item.customer_name}</div>
                                                                <div className="text-xs text-muted-foreground">{item.customer_code}</div>
                                                            </TableCell>
                                                            <TableCell>{formatCurrency(item.invoice_amount)}</TableCell>
                                                            <TableCell className="text-green-600">
                                                                {formatCurrency(item.total_paid_amount)}
                                                            </TableCell>
                                                            <TableCell className="text-red-600 font-bold">
                                                                {formatCurrency(item.remaining_balance)}
                                                            </TableCell>
                                                            <TableCell>{formatDate(item.due_date)}</TableCell>
                                                            <TableCell>
                                                                <span className="text-red-600 font-bold">{item.days_overdue} days</span>
                                                            </TableCell>
                                                            <TableCell>{getPaymentStatusBadge(item.payment_status)}</TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">
                                                            <AlertTriangle className="h-12 w-12 text-slate-400 mx-auto" />
                                                            <p className="mt-2 text-slate-600">No delinquent accounts found</p>
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
}
