import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { ArrowLeft, Printer, Download, FileText } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function BillingInfoShow({ auth, billingInfo, billingInfoData = [], flash }) {
    const { theme } = useTheme();
    const invoices = Array.isArray(billingInfoData)
        ? billingInfoData
        : (Array.isArray(billingInfo?.rawData) ? billingInfo.rawData : []);

    const handlePrint = () => {
        window.open(route('billing-info.print', billingInfo.id), '_blank');
    };

    const handleDownload = () => {
        window.location.href = route('billing-info.download', billingInfo.id);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    };

    const totalAmount = invoices.reduce((sum, item) => sum + parseFloat(item.amount || 0), 0) || 0;

    return (
        <Layout user={auth?.user}>
            <Head title={`Billing Information - ${billingInfo.customer_code}`} />

            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <Link href={route('billing-info.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Billing Information
                            </Button>
                        </Link>
                        
                        <div className="flex gap-2">
                            <Button onClick={handlePrint} variant="outline">
                                <Printer className="mr-2 h-4 w-4" />
                                Print
                            </Button>
                            <Button onClick={handleDownload}>
                                <Download className="mr-2 h-4 w-4" />
                                Download PDF
                            </Button>
                        </div>
                    </div>

                    {/* Warning Messages */}
                    {(flash?.warning || billingInfo.warning_message) && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-yellow-800">
                                        {flash?.warning || billingInfo.warning_message}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Success Messages */}
                    {flash?.success && (
                        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <div className="ml-3">
                                    <p className="text-sm font-medium text-green-800">{flash.success}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Billing Information Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>FBL5H Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <div className="text-xs text-muted-foreground">Customer Code</div>
                                    <div className="font-medium">{billingInfo.customer_code}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">File Name</div>
                                    <div className="font-medium">{billingInfo.file_name}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Upload Date</div>
                                    <div className="font-medium">{formatDate(billingInfo.created_at)}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Total Records</div>
                                    <div className="font-medium">{billingInfo.records_count}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Total Amount</div>
                                    <div className="font-medium text-lg text-green-600">{formatCurrency(totalAmount)}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground">Status</div>
                                    <div className="font-medium">{billingInfo.upload_status}</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Billing Information Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Billing Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>#</TableHead>
                                            <TableHead>Document Number</TableHead>
                                            <TableHead>Customer Account</TableHead>
                                            <TableHead>Document Date</TableHead>
                                            <TableHead>Due Date</TableHead>
                                            <TableHead>Customer Code</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead>Remarks</TableHead>
                                            <TableHead className="w-[120px]">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {invoices && invoices.length > 0 ? (
                                            invoices.map((invoice, index) => (
                                                <TableRow key={invoice.id}>
                                                    <TableCell>{index + 1}</TableCell>
                                                    <TableCell className="font-medium">
                                                        {invoice.document_number || '-'}
                                                    </TableCell>
                                                    <TableCell>{invoice.customer_name || '-'}</TableCell>
                                                    <TableCell>{formatDate(invoice.document_date)}</TableCell>
                                                    <TableCell>{formatDate(invoice.posting_date)}</TableCell>
                                                    <TableCell>{invoice.customer_code || '-'}</TableCell>
                                                    <TableCell className="text-right font-medium">
                                                        {formatCurrency(invoice.amount)}
                                                    </TableCell>
                                                    <TableCell>{invoice.remarks || '-'}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0"
                                                                title="Print"
                                                                onClick={() => handlePrint()}
                                                            >
                                                                <Printer className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0"
                                                                title="Download PDF"
                                                                onClick={() => handleDownload()}
                                                            >
                                                                <Download className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={10} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <FileText className="h-12 w-12 text-slate-400" />
                                                        <p className="text-slate-600">No billing information found</p>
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
            </div>
        </Layout>
    );
}
