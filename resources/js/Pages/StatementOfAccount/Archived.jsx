import { Head, router, Link } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Label } from '@/Components/ui/label';
import { FileText, Filter, Printer, Eye, Archive, ArrowLeft, Search, ChevronDown, Check } from 'lucide-react';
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
    const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
    const [customerSearchTerm, setCustomerSearchTerm] = useState('');
    const customerDropdownRef = useRef(null);

    useEffect(() => {
        setFormState({
            customer_code: filters.customer_code || '',
            date_from: filters.date_from || '',
            date_to: filters.date_to || '',
        });
    }, [filters.customer_code, filters.date_from, filters.date_to]);

    // Close customer dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (customerDropdownRef.current && !customerDropdownRef.current.contains(event.target)) {
                setIsCustomerDropdownOpen(false);
                setCustomerSearchTerm('');
            }
        };

        if (isCustomerDropdownOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isCustomerDropdownOpen]);

    // Filter customers based on search term
    const filteredCustomers = customers.filter((customer) => {
        if (!customerSearchTerm) return true;
        const searchLower = customerSearchTerm.toLowerCase();
        const customerName = (customer.customer_name || '').toLowerCase();
        const customerCode = (customer.customer_code || '').toLowerCase();
        return customerName.includes(searchLower) || customerCode.includes(searchLower);
    });

    // Get selected customer display name
    const getSelectedCustomerDisplay = () => {
        if (!formState.customer_code) return 'All customers';
        const selectedCustomer = customers.find(c => c.customer_code === formState.customer_code);
        return selectedCustomer ? (selectedCustomer.customer_name || selectedCustomer.customer_code) : 'All customers';
    };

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
                                <div className="relative" ref={customerDropdownRef}>
                                    <Label>Customer</Label>
                                    <button
                                        type="button"
                                        onClick={() => setIsCustomerDropdownOpen(!isCustomerDropdownOpen)}
                                        className={`flex h-9 w-full items-center justify-between whitespace-nowrap rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                                            !formState.customer_code ? 'text-muted-foreground' : ''
                                        }`}
                                    >
                                        <span className="truncate text-left">
                                            {getSelectedCustomerDisplay()}
                                        </span>
                                        <ChevronDown className={`h-4 w-4 opacity-50 transition-transform ${isCustomerDropdownOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isCustomerDropdownOpen && (
                                        <>
                                            <div 
                                                className="fixed inset-0 z-[40]" 
                                                onClick={() => {
                                                    setIsCustomerDropdownOpen(false);
                                                    setCustomerSearchTerm('');
                                                }}
                                            />
                                            <div className={`absolute z-50 w-full mt-1 rounded-md border shadow-lg max-h-[300px] overflow-hidden ${
                                                theme === 'dark'
                                                    ? 'border-slate-600 bg-slate-800'
                                                    : 'border-gray-300 bg-white'
                                            }`}>
                                                {/* Search Input */}
                                                <div className={`p-3 border-b ${
                                                    theme === 'dark' ? 'border-slate-700' : 'border-gray-200'
                                                }`}>
                                                    <div className="relative">
                                                        <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 ${
                                                            theme === 'dark' ? 'text-slate-400' : 'text-gray-400'
                                                        }`} />
                                                        <Input
                                                            type="text"
                                                            placeholder="Search customers..."
                                                            value={customerSearchTerm}
                                                            onChange={(e) => setCustomerSearchTerm(e.target.value)}
                                                            onClick={(e) => e.stopPropagation()}
                                                            onFocus={(e) => e.stopPropagation()}
                                                            className={`pl-10 text-sm ${
                                                                theme === 'dark'
                                                                    ? 'border-slate-600 bg-slate-700 text-slate-200'
                                                                    : 'border-gray-300 bg-white text-gray-900'
                                                            }`}
                                                            autoFocus
                                                        />
                                                    </div>
                                                </div>

                                                {/* Customer List */}
                                                <div className="max-h-[240px] overflow-y-auto">
                                                    {/* All customers option */}
                                                    <div
                                                        className={`relative flex w-full cursor-pointer select-none items-center rounded-sm px-3 py-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground ${
                                                            !formState.customer_code
                                                                ? 'bg-accent text-accent-foreground'
                                                                : ''
                                                        }`}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            updateField('customer_code', '');
                                                            setIsCustomerDropdownOpen(false);
                                                            setCustomerSearchTerm('');
                                                        }}
                                                    >
                                                        <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
                                                            {!formState.customer_code && (
                                                                <Check className="h-4 w-4" />
                                                            )}
                                                        </span>
                                                        <span className="flex-1">All customers</span>
                                                    </div>

                                                    {/* Filtered customers */}
                                                    {filteredCustomers.length === 0 ? (
                                                        <div className={`p-3 text-center text-sm ${
                                                            theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                        }`}>
                                                            {customerSearchTerm ? 'No customers found matching your search' : 'No customers available'}
                                                        </div>
                                                    ) : (
                                                        filteredCustomers.map((customer) => (
                                                            <div
                                                                key={customer.customer_code}
                                                                className={`relative flex w-full cursor-pointer select-none items-center rounded-sm px-3 py-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground ${
                                                                    formState.customer_code === customer.customer_code
                                                                        ? 'bg-accent text-accent-foreground'
                                                                        : ''
                                                                }`}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    updateField('customer_code', customer.customer_code);
                                                                    setIsCustomerDropdownOpen(false);
                                                                    setCustomerSearchTerm('');
                                                                }}
                                                            >
                                                                <span className="absolute right-2 flex h-3.5 w-3.5 items-center justify-center">
                                                                    {formState.customer_code === customer.customer_code && (
                                                                        <Check className="h-4 w-4" />
                                                                    )}
                                                                </span>
                                                                <div className="flex-1 min-w-0">
                                                                    <div className={`font-medium truncate ${
                                                                        theme === 'dark' ? 'text-slate-100' : 'text-gray-900'
                                                                    }`}>
                                                                        {customer.customer_name || customer.customer_code}
                                                                    </div>
                                                                    {customer.customer_name && customer.customer_code && (
                                                                        <div className={`text-xs truncate ${
                                                                            theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                                                                        }`}>
                                                                            {customer.customer_code}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}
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

