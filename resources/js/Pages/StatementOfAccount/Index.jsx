import { Head, router } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Checkbox } from '@/Components/ui/checkbox';
import { Label } from '@/Components/ui/label';
import { Separator } from '@/Components/ui/separator';
import { FileText, Filter, Printer, Eye, Archive, CheckCircle, ArchiveRestore, Send, X, Search, ChevronDown, Check } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useTheme } from '@/contexts/ThemeContext';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';

export default function StatementOfAccountIndex({ auth, customers = [], filters = {}, invoices = [], summary = null, savedSOAs = [], flash = {}, email_results = [] }) {
    const { theme } = useTheme();
    const [formState, setFormState] = useState({
        customer_code: filters.customer_code || '',
        document_number: filters.document_number || '',
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [markPaidDialog, setMarkPaidDialog] = useState({ open: false, soaId: null });
    const [archiveDialog, setArchiveDialog] = useState({ open: false, soaId: null });
    const [sendSOADialog, setSendSOADialog] = useState({ open: false, sendEmail: true });
    const [selectedSOAs, setSelectedSOAs] = useState([]);
    const [visibleCount, setVisibleCount] = useState(15);
    const [isSending, setIsSending] = useState(false);
    const [emailResults, setEmailResults] = useState(email_results || []);
    const observerTarget = useRef(null);
    const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
    const [customerSearchTerm, setCustomerSearchTerm] = useState('');
    const customerDropdownRef = useRef(null);

    useEffect(() => {
        setFormState({
            customer_code: filters.customer_code || '',
            document_number: filters.document_number || '',
            date_from: filters.date_from || '',
            date_to: filters.date_to || '',
        });
        // Clear selections when filters change
        setSelectedSOAs([]);
    }, [filters.customer_code, filters.document_number, filters.date_from, filters.date_to]);

    // Reset visible count when savedSOAs changes
    useEffect(() => {
        setVisibleCount(15);
    }, [savedSOAs]);

    // Infinite scroll observer
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && savedSOAs && visibleCount < savedSOAs.length) {
                    setVisibleCount((prev) => Math.min(prev + 15, savedSOAs.length));
                }
            },
            { threshold: 0.1 }
        );

        const currentTarget = observerTarget.current;
        if (currentTarget) {
            observer.observe(currentTarget);
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget);
            }
        };
    }, [savedSOAs, visibleCount]);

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
            document_number: '',
            date_from: '',
            date_to: '',
        });
        router.get(route('statement-of-account.index'));
    };

    const handleMarkAsPaid = (soaId) => {
        setMarkPaidDialog({ open: true, soaId });
    };

    const confirmMarkAsPaid = () => {
        if (markPaidDialog.soaId) {
            router.post(route('statement-of-account.mark-paid', markPaidDialog.soaId), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    setMarkPaidDialog({ open: false, soaId: null });
                    router.reload({ only: ['savedSOAs'] });
                },
            });
        }
    };

    const handleArchive = (soaId) => {
        setArchiveDialog({ open: true, soaId });
    };

    const confirmArchive = () => {
        if (archiveDialog.soaId) {
            router.post(route('statement-of-account.archive', archiveDialog.soaId), {}, {
                preserveScroll: true,
                onSuccess: () => {
                    setArchiveDialog({ open: false, soaId: null });
                    router.reload({ only: ['savedSOAs'] });
                },
            });
        }
    };

    const handleSendSOA = () => {
        if (selectedSOAs.length === 0) {
            return;
        }
        setSendSOADialog({ open: true });
    };

    const confirmSendSOA = () => {
        if (selectedSOAs.length === 0) return;
        
        setIsSending(true);
        router.post(route('statement-of-account.send'), {
            soa_ids: selectedSOAs,
            send_email: sendSOADialog.sendEmail
        }, {
            preserveScroll: true,
            onSuccess: (page) => {
                setSendSOADialog({ open: false, sendEmail: true });
                setSelectedSOAs([]);
                setIsSending(false);
                // Update email results if provided
                if (page.props.email_results) {
                    setEmailResults(page.props.email_results);
                }
                router.reload({ only: ['savedSOAs'] });
            },
            onError: (errors) => {
                setIsSending(false);
                console.error('Error sending SOA notifications:', errors);
            },
        });
    };

    const handleClearSelection = () => {
        setSelectedSOAs([]);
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
                        <div className="flex gap-2">
                            <Link href={route('statement-of-account.archived')}>
                                <Button variant="outline" className="bg-white text-slate-800 hover:bg-slate-100">
                                    <ArchiveRestore className="mr-2 h-4 w-4" />
                                    View Archived
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Success Messages */}
                {flash?.success && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <CheckCircle className="h-5 w-5 text-green-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-green-800">{flash.success}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Error Messages */}
                {(flash?.error || Object.keys(flash?.errors || {}).length > 0) && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <X className="h-5 w-5 text-red-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm font-medium text-red-800">
                                    {flash?.error || Object.values(flash?.errors || {}).flat().join(', ')}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Email Results Details */}
                {emailResults.length > 0 && (
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle>Email Notification Results</CardTitle>
                            <CardDescription>
                                Details about the email notifications that were sent
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {emailResults.map((result, index) => (
                                    <div
                                        key={index}
                                        className={`p-4 rounded-lg border ${
                                            result.success
                                                ? 'bg-green-50 border-green-200'
                                                : 'bg-red-50 border-red-200'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex-shrink-0 mt-0.5">
                                                {result.success ? (
                                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                                ) : (
                                                    <X className="h-5 w-5 text-red-600" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <p className={`font-semibold text-sm ${
                                                        result.success ? 'text-green-900' : 'text-red-900'
                                                    }`}>
                                                        {result.customer_name} ({result.customer_code})
                                                    </p>
                                                </div>
                                                <p className={`text-sm mt-1 ${
                                                    result.success ? 'text-green-700' : 'text-red-700'
                                                }`}>
                                                    {result.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                <Card>
                    <CardHeader>
                        <CardTitle>Saved Statements of Account</CardTitle>
                        <CardDescription>
                            View previously generated Statements of Account from FBL5H uploads
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Filter Section */}
                        <div className="mb-6 rounded-lg border bg-slate-50 p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <Filter className="h-4 w-4 text-slate-600" />
                                <h3 className="text-sm font-semibold text-slate-700">Filter Statements</h3>
                            </div>
                            <form onSubmit={handleGenerate} className="space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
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
                                    <Label htmlFor="document_number">Document Number</Label>
                                    <Input
                                        id="document_number"
                                        type="text"
                                        placeholder="Search document..."
                                        value={formState.document_number}
                                        onChange={(event) => updateField('document_number', event.target.value)}
                                    />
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
                                    <Button type="submit" variant="outline" size="sm" className="gap-2">
                                    <Filter className="h-4 w-4" />
                                    Apply Filter
                                </Button>
                                    <Button type="button" variant="outline" size="sm" onClick={handleReset}>
                                    Clear Filters
                                    </Button>
                                </div>
                            </form>
                        </div>

                        {selectedSOAs.length > 0 && (
                            <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 p-4 border border-blue-200">
                                <div className="flex items-center gap-3">
                                    <div className="text-sm font-medium text-blue-900">
                                        {selectedSOAs.length} Statement{selectedSOAs.length !== 1 ? 's' : ''} selected
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleClearSelection}
                                        className="h-7 px-2 text-blue-700 hover:text-blue-900 hover:bg-blue-100"
                                    >
                                        <X className="h-4 w-4 mr-1" />
                                        Clear
                                    </Button>
                                </div>
                                <Button
                                    onClick={handleSendSOA}
                                    className="bg-blue-600 hover:bg-blue-700 text-white"
                                    disabled={isSending}
                                >
                                    <Send className="h-4 w-4 mr-2" />
                                    {isSending ? 'Sending...' : 'Send SOA'}
                                </Button>
                            </div>
                        )}
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[50px]">
                                            <Checkbox
                                                checked={savedSOAs.length > 0 && selectedSOAs.length === savedSOAs.length && savedSOAs.length > 0}
                                                onCheckedChange={(checked) => {
                                                    if (checked) {
                                                        setSelectedSOAs(savedSOAs.map(soa => soa.id));
                                                    } else {
                                                        setSelectedSOAs([]);
                                                    }
                                                }}
                                            />
                                        </TableHead>
                                        <TableHead>Customer Code</TableHead>
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Date Range</TableHead>
                                        <TableHead>Records</TableHead>
                                        <TableHead className="text-right">Total Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Generated</TableHead>
                                        <TableHead className="w-[120px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {savedSOAs && savedSOAs.length > 0 ? (
                                        savedSOAs.slice(0, visibleCount).map((soa, index) => (
                                            <TableRow key={soa.id}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedSOAs.includes(soa.id)}
                                                        onCheckedChange={(checked) => {
                                                            if (checked) {
                                                                setSelectedSOAs([...selectedSOAs, soa.id]);
                                                            } else {
                                                                setSelectedSOAs(selectedSOAs.filter(id => id !== soa.id));
                                                            }
                                                        }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-mono text-xs font-medium text-blue-600">{soa.customer_code}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium text-slate-900">{soa.customer_name || 'N/A'}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <div className="font-medium">{formatDate(soa.date_from)}</div>
                                                        <div className="text-xs text-muted-foreground">to {formatDate(soa.date_to)}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{soa.records_count}</div>
                                                    <div className="text-xs text-muted-foreground">record{soa.records_count !== 1 ? 's' : ''}</div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="font-semibold text-green-700">
                                                    {formatCurrency(soa.total_amount)}
                                                    </div>
                                                    {soa.currency && soa.currency !== 'PHP' && (
                                                        <div className="text-xs text-muted-foreground">{soa.currency}</div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                                        soa.status === 'generated' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                                                        soa.status === 'sent' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                                        soa.status === 'paid' ? 'bg-green-50 text-green-700 border border-green-200' :
                                                        'bg-gray-50 text-gray-700 border border-gray-200'
                                                    }`}>
                                                        {soa.status === 'generated' && <CheckCircle className="h-3 w-3" />}
                                                        {soa.status === 'sent' && <Send className="h-3 w-3" />}
                                                        {soa.status === 'paid' && <CheckCircle className="h-3 w-3" />}
                                                        {soa.status}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <div className="font-medium">{new Date(soa.created_at).toLocaleDateString()}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {new Date(soa.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Link href={route('statement-of-account.show', soa.id)}>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-600"
                                                                title="View Details"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 hover:bg-slate-100"
                                                            title="Print SOA"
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
                                                        {soa.status !== 'paid' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                                                                title="Mark as Paid"
                                                                onClick={() => handleMarkAsPaid(soa.id)}
                                                            >
                                                                <CheckCircle className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                        {soa.status === 'paid' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                                                                title="Archive SOA"
                                                                onClick={() => handleArchive(soa.id)}
                                                            >
                                                                <Archive className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={9} className="text-center py-8">
                                                <div className="flex flex-col items-center gap-2">
                                                    <FileText className="h-12 w-12 text-slate-400" />
                                                    <p className="text-slate-600">No saved Statements of Account yet</p>
                                                    <p className="text-sm text-slate-500">Upload FBL5H files to auto-generate SOAs</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        {savedSOAs && savedSOAs.length > visibleCount && (
                            <div ref={observerTarget} className="flex justify-center py-4">
                                <div className="text-sm text-muted-foreground">
                                    Loading more...
                                </div>
                            </div>
                        )}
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

            {/* Mark as Paid Alert Dialog */}
            <AlertDialog open={markPaidDialog.open} onOpenChange={(open) => setMarkPaidDialog({ open, soaId: open ? markPaidDialog.soaId : null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-green-600">
                            <CheckCircle className="h-5 w-5" />
                            Mark as Paid
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to mark this Statement of Account as paid? This action will update the status to "paid" and allow you to archive it later.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmMarkAsPaid}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            Yes, Mark as Paid
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Archive Alert Dialog */}
            <AlertDialog open={archiveDialog.open} onOpenChange={(open) => setArchiveDialog({ open, soaId: open ? archiveDialog.soaId : null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-orange-600">
                            <Archive className="h-5 w-5" />
                            Archive Statement
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to archive this Statement of Account? Archived statements will be hidden from the main list but can still be accessed if needed.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmArchive}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                        >
                            Yes, Archive It
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Send SOA Alert Dialog */}
            <AlertDialog open={sendSOADialog.open} onOpenChange={(open) => setSendSOADialog({ open, sendEmail: sendSOADialog.sendEmail })}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-blue-600">
                            <Send className="h-5 w-5" />
                            Send Statement(s) of Account
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            You are about to mark {selectedSOAs.length} Statement{selectedSOAs.length !== 1 ? 's' : ''} of Account as sent.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="py-4">
                        <Separator className="my-4" />
                        <div className="flex items-center space-x-3">
                            <Checkbox
                                id="send-email-notification"
                                checked={sendSOADialog.sendEmail}
                                onCheckedChange={(checked) => setSendSOADialog({ ...sendSOADialog, sendEmail: checked === true })}
                            />
                            <div className="flex-1">
                                <Label
                                    htmlFor="send-email-notification"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                                >
                                    Send email notification to customers
                                </Label>
                                <p className="text-xs text-muted-foreground mt-1">
                                    Customers will receive an email with their Statement of Account details and download links.
                                </p>
                            </div>
                        </div>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isSending}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmSendSOA}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                            disabled={isSending}
                        >
                            {isSending ? 'Sending...' : `Send ${selectedSOAs.length} Statement${selectedSOAs.length !== 1 ? 's' : ''}`}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Layout>
    );
}
