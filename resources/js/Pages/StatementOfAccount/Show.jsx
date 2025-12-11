import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ArrowLeft, Printer, FileText } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { useState } from 'react';

export default function StatementOfAccountShow({ auth, soa, invoices = [], summary = null }) {
    const { theme } = useTheme();
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);

    const handlePrint = () => {
        const params = new URLSearchParams({
            auto_print: '0',
        });
        setPreviewUrl(`${route('statement-of-account.print.id', soa.id)}?${params.toString()}`);
        setIsPreviewOpen(true);
    };

    const triggerPreviewPrint = () => {
        const frame = document.getElementById('soa-preview-frame');
        if (frame?.contentWindow) {
            frame.contentWindow.focus();
            frame.contentWindow.print();
        }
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

    const totalAmount = summary?.total_amount || soa?.total_amount || invoices.reduce((sum, invoice) => sum + Number(invoice.amount || 0), 0);

    return (
        <Layout user={auth?.user}>
            <Head title={`Statement of Account - ${soa?.customer_name || soa?.customer_code}`} />

            <div className="space-y-6">
                <div className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Statement of Account</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                {soa?.customer_name || soa?.customer_code}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Link href={route('statement-of-account.index')}>
                                <Button variant="outline" className="bg-white text-slate-800 hover:bg-slate-100">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to SOA
                                </Button>
                            </Link>
                            <Button
                                onClick={handlePrint}
                                className="bg-white text-slate-800 hover:bg-slate-100"
                            >
                                <Printer className="mr-2 h-4 w-4" />
                                Print SOA
                            </Button>
                        </div>
                    </div>
                </div>

                {summary && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Summary</CardTitle>
                            <CardDescription>Statement of Account overview</CardDescription>
                        </CardHeader>
                        <CardContent>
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
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Invoice Details</CardTitle>
                        <CardDescription>
                            {summary
                                ? `Showing invoices for ${summary.customer_name || summary.customer_code} between ${formatDate(summary.date_from)} and ${formatDate(summary.date_to)}`
                                : 'Invoice details for this Statement of Account'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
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
                                    {invoices && invoices.length > 0 ? (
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
                                                    <p>No invoice data available.</p>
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
