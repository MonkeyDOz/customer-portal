import React, { useState } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { useTheme } from '@/contexts/ThemeContext';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { FileText, Printer, Calendar, DollarSign, Filter, X } from 'lucide-react';

export default function CustomerStatementOfAccountIndex({ auth, soas = [], customer, filters = {} }) {
    const { theme } = useTheme();
    const [dateFilters, setDateFilters] = useState({
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [selectedSOA, setSelectedSOA] = useState(null);

    const handleFilter = (e) => {
        e.preventDefault();
        router.get(route('customer.statements.index'), dateFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setDateFilters({
            date_from: '',
            date_to: '',
        });
        router.get(route('customer.statements.index'));
    };

    const handlePrint = (soa) => {
        const params = new URLSearchParams({
            auto_print: '0',
        });
        const printUrl = `${route('customer.statements.print', { id: soa.id })}?${params.toString()}`;
        setPreviewUrl(printUrl);
        setSelectedSOA(soa);
        setIsPreviewOpen(true);
    };

    const triggerPreviewPrint = () => {
        const frame = document.getElementById('soa-preview-frame');
        if (frame?.contentWindow) {
            frame.contentWindow.focus();
            frame.contentWindow.print();
        }
    };

    const formatCurrency = (amount, currency = 'PHP') => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
        }).format(amount);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            generated: { label: 'Generated', className: 'bg-blue-100 text-blue-800 border-blue-200' },
            pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
            sent: { label: 'Sent', className: 'bg-green-100 text-green-800 border-green-200' },
            paid: { label: 'Paid', className: 'bg-purple-100 text-purple-800 border-purple-200' },
        };

        const config = statusConfig[status] || { label: status, className: 'bg-gray-100 text-gray-800 border-gray-200' };

        return (
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${config.className}`}>
                {config.label}
            </span>
        );
    };

    return (
        <Layout auth={auth}>
            <Head title="Statement of Account" />
            <div className="space-y-6">
                {/* Header */}
                <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Statement of Account</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                View and print your account statements
                            </p>
                        </div>
                        <Link href={route('customer.dashboard')}>
                            <Button variant="outline" className="text-white border-white hover:bg-white/10">
                                Back to Dashboard
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <Card className={`transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                    <CardHeader>
                        <CardTitle className={`flex items-center gap-2 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                        }`}>
                            <Filter className="h-5 w-5" />
                            Filter Statements
                        </CardTitle>
                        <CardDescription>
                            Filter statements by date range
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleFilter} className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-1">
                                <label className={`text-sm font-medium mb-2 block ${
                                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                }`}>
                                    From Date
                                </label>
                                <Input
                                    type="date"
                                    value={dateFilters.date_from}
                                    onChange={(e) => setDateFilters({ ...dateFilters, date_from: e.target.value })}
                                    className={theme === 'dark' ? 'bg-slate-700 border-slate-600' : ''}
                                />
                            </div>
                            <div className="flex-1">
                                <label className={`text-sm font-medium mb-2 block ${
                                    theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                }`}>
                                    To Date
                                </label>
                                <Input
                                    type="date"
                                    value={dateFilters.date_to}
                                    onChange={(e) => setDateFilters({ ...dateFilters, date_to: e.target.value })}
                                    className={theme === 'dark' ? 'bg-slate-700 border-slate-600' : ''}
                                />
                            </div>
                            <div className="flex items-end gap-2">
                                <Button type="submit" className="flex-1 sm:flex-none">
                                    Apply Filters
                                </Button>
                                {(dateFilters.date_from || dateFilters.date_to) && (
                                    <Button type="button" variant="outline" onClick={handleReset}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {/* Statements List */}
                <Card className={`transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'
                }`}>
                    <CardHeader>
                        <CardTitle className={theme === 'dark' ? 'text-slate-100' : 'text-slate-900'}>
                            Your Statements
                        </CardTitle>
                        <CardDescription>
                            {soas.length === 0 
                                ? 'No statements found for your account.'
                                : `Found ${soas.length} statement${soas.length !== 1 ? 's' : ''}`
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {soas.length === 0 ? (
                            <div className={`text-center py-12 ${
                                theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
                            }`}>
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium">No statements available</p>
                                <p className="text-sm mt-2">
                                    Statements will appear here once they are generated for your account.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className={theme === 'dark' ? 'border-slate-700' : ''}>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Period</TableHead>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Records</TableHead>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Total Amount</TableHead>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Payment Terms</TableHead>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Status</TableHead>
                                            <TableHead className={theme === 'dark' ? 'text-slate-300' : ''}>Created</TableHead>
                                            <TableHead className={`text-right ${theme === 'dark' ? 'text-slate-300' : ''}`}>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {soas.map((soa) => (
                                            <TableRow 
                                                key={soa.id}
                                                className={theme === 'dark' ? 'border-slate-700 hover:bg-slate-700/50' : 'hover:bg-slate-50'}
                                            >
                                                <TableCell className={theme === 'dark' ? 'text-slate-200' : ''}>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-4 w-4 opacity-50" />
                                                        <div>
                                                            <div className="font-medium">{soa.date_from_formatted}</div>
                                                            <div className="text-xs opacity-70">to {soa.date_to_formatted}</div>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className={theme === 'dark' ? 'text-slate-200' : ''}>
                                                    {soa.records_count}
                                                </TableCell>
                                                <TableCell className={theme === 'dark' ? 'text-slate-200' : ''}>
                                                    <div className="flex items-center gap-2">
                                                        <DollarSign className="h-4 w-4 opacity-50" />
                                                        <span className="font-semibold">
                                                            {formatCurrency(soa.total_amount, soa.currency)}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className={theme === 'dark' ? 'text-slate-200' : ''}>
                                                    {soa.payment_terms}
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(soa.status)}
                                                </TableCell>
                                                <TableCell className={theme === 'dark' ? 'text-slate-200' : ''}>
                                                    <div className="text-sm">
                                                        {soa.created_at_formatted}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        onClick={() => handlePrint(soa)}
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-2"
                                                    >
                                                        <Printer className="h-4 w-4" />
                                                        Print
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Print Preview Dialog */}
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                    <DialogContent className="max-w-6xl">
                        <DialogHeader>
                            <DialogTitle>Statement of Account Preview</DialogTitle>
                            <DialogDescription>
                                Review the generated Statement of Account. Use the Print button to print or save as PDF.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-between gap-4 py-2">
                            <div className={`text-sm ${
                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                            }`}>
                                {selectedSOA
                                    ? `${selectedSOA.customer_name || selectedSOA.customer_code} • ${selectedSOA.date_from_formatted} - ${selectedSOA.date_to_formatted}`
                                    : ''}
                            </div>
                            <div className="space-x-2">
                                <Button size="sm" onClick={triggerPreviewPrint} disabled={!previewUrl}>
                                    <Printer className="mr-2 h-4 w-4" />
                                    Print
                                </Button>
                                <Button size="sm" variant="outline" onClick={() => setIsPreviewOpen(false)}>
                                    Close
                                </Button>
                            </div>
                        </div>
                        <div className="h-[70vh] overflow-hidden rounded-lg border">
                            {previewUrl ? (
                                <iframe
                                    id="soa-preview-frame"
                                    title="Statement of Account Preview"
                                    src={previewUrl}
                                    className="h-full w-full"
                                    frameBorder="0"
                                />
                            ) : (
                                <div className={`flex h-full items-center justify-center text-sm ${
                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                }`}>
                                    Generating preview...
                                </div>
                            )}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </Layout>
    );
}

