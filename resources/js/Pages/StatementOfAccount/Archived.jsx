import { Head, router, Link } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { FileText, Filter, Printer, Eye, Archive, ArrowLeft } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';

export default function StatementOfAccountArchived({ auth, customers = [], filters = {}, archivedSOAs = [] }) {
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

    const handleFilter = (event) => {
        event.preventDefault();

        router.get(route('statement-of-account.archived'), formState, {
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
        router.get(route('statement-of-account.archived'));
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

    return (
        <Layout user={auth.user}>
            <Head title="Archived Statements of Account" />

            <div className="space-y-6">
                <div
                    className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                    }`}
                >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Archived Statements of Account</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                View archived Statements of Account that have been marked as paid and archived.
                            </p>
                        </div>
                        <Link href={route('statement-of-account.index')}>
                            <Button className="bg-white text-slate-800 hover:bg-slate-100">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to SOA
                            </Button>
                        </Link>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filter Archived Statements
                        </CardTitle>
                        <CardDescription>Filter archived Statements of Account by customer and date range</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleFilter} className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <Label>Customer</Label>
                                    <Select
                                        value={formState.customer_code || 'all'}
                                        onValueChange={(value) => updateField('customer_code', value === 'all' ? '' : value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="All customers" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All customers</SelectItem>
                                            {customers.length === 0 ? (
                                                <SelectItem value="no-customers" disabled>
                                                    No customers found
                                                </SelectItem>
                                            ) : (
                                                customers.map((customer) => (
                                                    <SelectItem key={customer.customer_code} value={customer.customer_code}>
                                                        {customer.customer_name || customer.customer_code}
                                                    </SelectItem>
                                                ))
                                            )}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="date_from">Date From</Label>
                                    <Input
                                        id="date_from"
                                        type="date"
                                        value={formState.date_from}
                                        onChange={(event) => updateField('date_from', event.target.value)}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="date_to">Date To</Label>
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
                                <Button type="submit" variant="outline" className="gap-2">
                                    <Filter className="h-4 w-4" />
                                    Apply Filter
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
                        <CardTitle>Archived Statements of Account</CardTitle>
                        <CardDescription>
                            View archived Statements of Account that have been marked as paid and archived
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Date Range</TableHead>
                                        <TableHead>Records</TableHead>
                                        <TableHead className="text-right">Total Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Archived Date</TableHead>
                                        <TableHead className="w-[120px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {archivedSOAs && archivedSOAs.length > 0 ? (
                                        archivedSOAs.map((soa, index) => (
                                            <TableRow key={soa.id}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{soa.customer_name || soa.customer_code}</div>
                                                        <div className="text-xs text-muted-foreground">{soa.customer_code}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {formatDate(soa.date_from)} - {formatDate(soa.date_to)}
                                                </TableCell>
                                                <TableCell>{soa.records_count}</TableCell>
                                                <TableCell className="text-right font-medium">
                                                    {formatCurrency(soa.total_amount)}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                                                        soa.status === 'generated' ? 'bg-blue-100 text-blue-800' :
                                                        soa.status === 'sent' ? 'bg-yellow-100 text-yellow-800' :
                                                        soa.status === 'paid' ? 'bg-green-100 text-green-800' :
                                                        'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {soa.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {formatDate(soa.archived_at)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Link href={route('statement-of-account.show', soa.id)}>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0"
                                                                title="View"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                            title="Print"
                                                            onClick={() => {
                                                                const params = new URLSearchParams({
                                                                    auto_print: '0',
                                                                });
                                                                setPreviewUrl(`${route('statement-of-account.print.id', soa.id)}?${params.toString()}`);
                                                                setIsPreviewOpen(true);
                                                            }}
                                                        >
                                                            <Printer className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Archive className="h-12 w-12 text-slate-400" />
                                                    <p className="text-slate-600">No archived Statements of Account found</p>
                                                    <p className="text-sm text-slate-500">Archived SOAs will appear here</p>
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
                            Review the archived Statement of Account. Use the Print button to print or save as PDF.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-between gap-4 py-2">
                        <div className="text-sm text-muted-foreground">
                            Archived Statement of Account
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

