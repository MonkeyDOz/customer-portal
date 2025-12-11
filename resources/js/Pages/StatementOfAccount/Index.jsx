import { Head, router } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Checkbox } from '@/Components/ui/checkbox';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { FileText, Filter, Printer, Eye, Archive, CheckCircle, ArchiveRestore } from 'lucide-react';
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

export default function StatementOfAccountIndex({ auth, customers = [], filters = {}, invoices = [], summary = null, savedSOAs = [] }) {
    const { theme } = useTheme();
    const [formState, setFormState] = useState({
        customer_code: filters.customer_code || '',
        date_from: filters.date_from || '',
        date_to: filters.date_to || '',
    });
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [markPaidDialog, setMarkPaidDialog] = useState({ open: false, soaId: null });
    const [archiveDialog, setArchiveDialog] = useState({ open: false, soaId: null });
    const [selectedSOAs, setSelectedSOAs] = useState([]);
    const [visibleCount, setVisibleCount] = useState(15);
    const observerTarget = useRef(null);

    useEffect(() => {
        setFormState({
            customer_code: filters.customer_code || '',
            date_from: filters.date_from || '',
            date_to: filters.date_to || '',
        });
    }, [filters.customer_code, filters.date_from, filters.date_to]);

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

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="h-4 w-4" />
                            Filter Statements
                        </CardTitle>
                        <CardDescription>Filter saved Statements of Account by customer</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleGenerate} className="space-y-6">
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
                        <CardTitle>Saved Statements of Account</CardTitle>
                        <CardDescription>
                            View previously generated Statements of Account from FBL5H uploads
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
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
                                        <TableHead>#</TableHead>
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
                                                    <div className="text-xs text-muted-foreground">{soa.customer_code}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <div className="font-medium">{soa.customer_name}</div>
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
                                                    {new Date(soa.created_at).toLocaleDateString()}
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
                                                        {soa.status !== 'paid' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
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
                                                                className="h-8 w-8 p-0 text-orange-600 hover:text-orange-700"
                                                                title="Archive"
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
        </Layout>
    );
}
