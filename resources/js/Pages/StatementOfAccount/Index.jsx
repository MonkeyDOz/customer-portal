import { Head, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { FileText, Filter, Printer } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';

export default function StatementOfAccountIndex({ auth, customers = [], filters = {}, invoices = [], summary = null }) {
    const { theme } = useTheme();
    const [formState, setFormState] = useState({
        customer_code: filters.customer_code || '',
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        setFormState({
            customer_code: filters.customer_code || '',
            date_from: filters.date_from || '',
            date_to: filters.date_to || '',
        });
    }, [filters.customer_code, filters.date_from, filters.date_to]);

    const handleGenerate = (event) => {
        event.preventDefault();

        router.get(route('statement-of-account.index'), formState, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleReset = () => {
        setFormState({
            customer_code: '',
            date_from: '',
            date_to: '',
        });
        router.get(route('statement-of-account.index'));
    };

    const handlePrint = () => {
        if (!summary) return;
        const params = new URLSearchParams({
            customer_code: summary.customer_code,
            date_from: summary.date_from,
            date_to: summary.date_to,
            auto_print: '0',
        });
        setPreviewUrl(`${route('statement-of-account.print')}?${params.toString()}`);
        setIsPreviewOpen(true);
    };

    const triggerPreviewPrint = () => {
        const frame = document.getElementById('soa-preview-frame');
        if (frame?.contentWindow) {
            frame.contentWindow.focus();
            frame.contentWindow.print();
        }
    };

    const updateField = (field, value) => {
        setFormState((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount || 0);
    };

    const formatDate = (value) => {
        if (!value) return '-';
        return new Date(value).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
        });
    };

    const totalAmount = useMemo(() => {
        if (summary?.total_amount) {
            return summary.total_amount;
        }
        return invoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0);
    }, [invoices, summary]);

    const hasData = invoices.length > 0;

    return (
        <Layout user={auth.user}>
            <Head title="Statement of Account" />

            <div className="space-y-6">
                <div
                    className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                    }`}
                >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Statement of Account</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                Generate a Statement of Account from uploaded billing information records.
                            </p>
                        </div>
                        <Button
                            type="button"
                            onClick={handlePrint}
                            disabled={!summary}
                            className="bg-white text-slate-800 hover:bg-slate-100"
                        >
                            <Printer className="mr-2 h-4 w-4" />
                            Print SOA
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Generate Statement
                        </CardTitle>
                        <CardDescription>Select a customer and date range to retrieve invoices.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label>Customer</Label>
                                    <Select
                                        value={formState.customer_code}
                                        onValueChange={(value) => updateField('customer_code', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select customer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {customers.length === 0 && (
                                                <SelectItem value="" disabled>
                                                    No customers found
                                                </SelectItem>
                                            )}
                                            {customers.map((customer) => (
                                                <SelectItem key={customer.customer_code} value={customer.customer_code}>
                                                    {customer.customer_name || customer.customer_code}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="date_from">Document Date (From)</Label>
                                    <Input
                                        id="date_from"
                                        type="date"
                                        value={formState.date_from}
                                        onChange={(event) => updateField('date_from', event.target.value)}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="date_to">Document Date (To)</Label>
                                    <Input
                                        id="date_to"
                                        type="date"
                                        value={formState.date_to}
                                        onChange={(event) => updateField('date_to', event.target.value)}
                                        min={formState.date_from || undefined}
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button type="submit" className="gap-2">
                                    Generate SOA
                                </Button>
                                <Button type="button" variant="outline" onClick={handleReset}>
                                    Clear Filters
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Statement Preview</CardTitle>
                        <CardDescription>
                            {summary
                                ? `Showing invoices for ${summary.customer_name || summary.customer_code} between ${formatDate(summary.date_from)} and ${formatDate(summary.date_to)}`
                                : 'Select a customer and date range to generate a statement.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {summary && (
                            <div className="grid grid-cols-1 gap-4 rounded-lg border p-4 md:grid-cols-4">
                                <div>
                                    <div className="text-xs text-muted-foreground">Customer</div>
                                    <div className="font-semibold">{summary.customer_name || summary.customer_code}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Date Range</div>
                                    <div className="font-semibold">
                                        {formatDate(summary.date_from)} - {formatDate(summary.date_to)}
                                    </div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Invoices</div>
                                    <div className="font-semibold">{summary.records_count}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Total Amount</div>
                                    <div className="font-semibold text-green-600">{formatCurrency(totalAmount)}</div>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>Document Date</TableHead>
                                        <TableHead>Due Date</TableHead>
                                        <TableHead>Document No.</TableHead>
                                        <TableHead>PO Number</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead>Remarks</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {hasData ? (
                                        <>
                                            {invoices.map((invoice, index) => (
                                                <TableRow key={invoice.id ?? index}>
                                                    <TableCell>{index + 1}</TableCell>
                                                    <TableCell>{formatDate(invoice.document_date)}</TableCell>
                                                    <TableCell>{formatDate(invoice.due_date)}</TableCell>
                                                    <TableCell className="font-medium">
                                                        {invoice.sales_invoice_number || invoice.document_number || '-'}
                                                    </TableCell>
                                                    <TableCell>{invoice.po_number || '-'}</TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {formatCurrency(invoice.amount)}
                                                    </TableCell>
                                                    <TableCell>{invoice.remarks || '-'}</TableCell>
                                                </TableRow>
                                            ))}
                                            <TableRow>
                                                <TableCell colSpan={5} className="text-right font-semibold">
                                                    Total
                                                </TableCell>
                                                <TableCell className="text-right font-semibold">
                                                    {formatCurrency(totalAmount)}
                                                </TableCell>
                                                <TableCell />
                                            </TableRow>
                                        </>
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} className="py-10">
                                                <div className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
                                                    <FileText className="h-10 w-10" />
                                                    <p>No data yet. Generate a Statement of Account to see invoice details.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                <DialogContent className="max-w-6xl">
                    <DialogHeader>
                        <DialogTitle>Statement of Account Preview</DialogTitle>
                        <DialogDescription>
                            Review the generated Statement of Account. Use the Print button to print or save as PDF.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-between gap-4 py-2">
                        <div className="text-sm text-muted-foreground">
                            {summary
                                ? `${summary.customer_name || summary.customer_code} • ${formatDate(summary.date_from)} - ${formatDate(summary.date_to)}`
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
                            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                                Generating preview...
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </Layout>
    );
}
