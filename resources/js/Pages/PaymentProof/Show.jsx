import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Badge } from '@/Components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import { ArrowLeft, Download, Eye, RefreshCw, Search, X, FileText, CheckCircle, XCircle, AlertCircle, Link2 } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import axios from 'axios';

export default function PaymentProofShow({ auth, upload, flash }) {
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewingFile, setViewingFile] = useState(null);
    const [isRematching, setIsRematching] = useState(false);

    const paymentProofs = upload?.payment_proofs || [];
    const uploader = upload?.uploader;

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        });
    };

    const formatDateTime = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₱0.00';
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const getMappingStatusBadge = (status) => {
        const configs = {
            matched: { label: 'Matched', className: 'bg-green-100 text-green-800 border-green-200' },
            unmatched: { label: 'Unmatched', className: 'bg-orange-100 text-orange-800 border-orange-200' },
            error: { label: 'Error', className: 'bg-red-100 text-red-800 border-red-200' },
            duplicate: { label: 'Duplicate', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
            pending: { label: 'Pending', className: 'bg-gray-100 text-gray-800 border-gray-200' },
        };

        const config = configs[status] || configs.pending;
        return (
            <Badge className={`${config.className} border`}>
                {config.label}
            </Badge>
        );
    };

    const getUploadStatusBadge = (status) => {
        const configs = {
            pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
            processing: { label: 'Processing', className: 'bg-blue-100 text-blue-800 border-blue-200' },
            completed: { label: 'Completed', className: 'bg-green-100 text-green-800 border-green-200' },
            failed: { label: 'Failed', className: 'bg-red-100 text-red-800 border-red-200' },
            cancelled: { label: 'Cancelled', className: 'bg-gray-100 text-gray-800 border-gray-200' },
        };

        const config = configs[status] || configs.pending;
        return (
            <Badge className={`${config.className} border`}>
                {config.label}
            </Badge>
        );
    };

    // Filter payment proofs
    const filteredProofs = paymentProofs.filter((proof) => {
        const matchesSearch = !searchQuery || 
            proof.original_filename?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            proof.sales_invoice_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            proof.extracted_si_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            proof.billing_info?.customer_code?.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || proof.mapping_status === statusFilter;
        
        return matchesSearch && matchesStatus;
    });

    const handleDownload = (proofId) => {
        window.location.href = route('payment-proof.download', proofId);
    };

    const handleView = (proofId) => {
        const url = route('payment-proof.view', proofId);
        setViewingFile({ id: proofId, url });
    };

    const handleBatchRematch = async () => {
        if (!confirm('Are you sure you want to rematch all unmatched files? This will attempt to match them again using updated logic.')) {
            return;
        }

        setIsRematching(true);
        try {
            const response = await axios.post(route('payment-proof.batch-rematch', upload.id));
            router.reload();
        } catch (error) {
            console.error('Rematch failed:', error);
            alert('Failed to rematch files. Please try again.');
        } finally {
            setIsRematching(false);
        }
    };

    const stats = {
        total: paymentProofs.length,
        matched: paymentProofs.filter(p => p.mapping_status === 'matched').length,
        unmatched: paymentProofs.filter(p => p.mapping_status === 'unmatched').length,
        error: paymentProofs.filter(p => p.mapping_status === 'error').length,
        duplicate: paymentProofs.filter(p => p.mapping_status === 'duplicate').length,
    };

    return (
        <Layout user={auth?.user}>
            <Head title={`Payment Proof Batch - ${upload.batch_name || `#${upload.id}`}`} />

            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <Link href={route('payment-proof.index')}>
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Uploads
                            </Button>
                        </Link>
                        
                        <div className="flex gap-2">
                            {stats.unmatched > 0 && (
                                <Button 
                                    onClick={handleBatchRematch} 
                                    variant="outline"
                                    disabled={isRematching}
                                >
                                    <RefreshCw className={`mr-2 h-4 w-4 ${isRematching ? 'animate-spin' : ''}`} />
                                    {isRematching ? 'Rematching...' : 'Rematch Unmatched'}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Flash Messages */}
                    {flash?.success && (
                        <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                            <p className="text-sm font-medium text-green-800">{flash.success}</p>
                        </div>
                    )}

                    {flash?.warning && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                            <p className="text-sm font-medium text-yellow-800">{flash.warning}</p>
                        </div>
                    )}

                    {upload.warning_message && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                            <p className="text-sm font-medium text-yellow-800">{upload.warning_message}</p>
                        </div>
                    )}

                    {/* Batch Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Batch Details</CardTitle>
                            <CardDescription>
                                Upload batch information and statistics
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Batch Name</div>
                                    <div className="font-medium text-lg">{upload.batch_name || `Batch #${upload.id}`}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Upload Method</div>
                                    <div className="font-medium">{upload.upload_method || 'bulk_upload'}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Status</div>
                                    <div>{getUploadStatusBadge(upload.upload_status)}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Upload Date</div>
                                    <div className="font-medium">{formatDateTime(upload.created_at)}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Uploaded By</div>
                                    <div className="font-medium">{uploader?.username || uploader?.name || 'System'}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-muted-foreground mb-1">Completed At</div>
                                    <div className="font-medium">{upload.completed_at ? formatDateTime(upload.completed_at) : '-'}</div>
                                </div>
                            </div>

                            {/* Statistics */}
                            <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
                                <div className="rounded-lg border bg-blue-50 p-4">
                                    <div className="text-sm font-medium text-blue-700">Total Files</div>
                                    <div className="mt-1 text-2xl font-bold text-blue-900">{upload.total_files || 0}</div>
                                </div>
                                <div className="rounded-lg border bg-green-50 p-4">
                                    <div className="text-sm font-medium text-green-700">Matched</div>
                                    <div className="mt-1 text-2xl font-bold text-green-900">{upload.matched_files || 0}</div>
                                </div>
                                <div className="rounded-lg border bg-orange-50 p-4">
                                    <div className="text-sm font-medium text-orange-700">Unmatched</div>
                                    <div className="mt-1 text-2xl font-bold text-orange-900">{upload.unmatched_files || 0}</div>
                                </div>
                                <div className="rounded-lg border bg-red-50 p-4">
                                    <div className="text-sm font-medium text-red-700">Failed</div>
                                    <div className="mt-1 text-2xl font-bold text-red-900">{upload.failed_files || 0}</div>
                                </div>
                                <div className="rounded-lg border bg-gray-50 p-4">
                                    <div className="text-sm font-medium text-gray-700">Processed</div>
                                    <div className="mt-1 text-2xl font-bold text-gray-900">{upload.processed_files || 0}</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Payment Proofs Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Proof Files</CardTitle>
                            <CardDescription>
                                {filteredProofs.length} of {paymentProofs.length} files
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Search and Filter */}
                            <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                                    <Input
                                                        placeholder="Search by filename, SI number, or customer code..."
                                                        value={searchQuery}
                                                        onChange={(e) => setSearchQuery(e.target.value)}
                                                        className="pl-9"
                                                    />
                                    {searchQuery && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
                                            onClick={() => setSearchQuery('')}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="matched">Matched</SelectItem>
                                        <SelectItem value="unmatched">Unmatched</SelectItem>
                                        <SelectItem value="error">Error</SelectItem>
                                        <SelectItem value="duplicate">Duplicate</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>#</TableHead>
                                            <TableHead>Customer Code</TableHead>
                                            <TableHead>Filename</TableHead>
                                            <TableHead>SI Number</TableHead>
                                            <TableHead>Extracted SI</TableHead>
                                            <TableHead>Payment Amount</TableHead>
                                            <TableHead>Payment Date</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>File Size</TableHead>
                                            <TableHead className="w-[120px]">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredProofs.length > 0 ? (
                                            filteredProofs.map((proof, index) => (
                                                <TableRow key={proof.id}>
                                                    <TableCell>{index + 1}</TableCell>
                                                    <TableCell>
                                                        {proof.billing_info?.customer_code ? (
                                                            <span className="font-mono text-xs font-medium text-blue-600">{proof.billing_info.customer_code}</span>
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium max-w-xs truncate" title={proof.original_filename}>
                                                            {proof.original_filename}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        {proof.sales_invoice_number ? (
                                                            <span className="font-medium text-green-600">{proof.sales_invoice_number}</span>
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {proof.extracted_si_number ? (
                                                            <span className="text-sm">{proof.extracted_si_number}</span>
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {proof.payment_amount ? (
                                                            <div className="flex items-center gap-1">
                                                                <span className="font-medium">{formatCurrency(proof.payment_amount)}</span>
                                                                {proof.payment_currency && proof.payment_currency !== 'PHP' && (
                                                                    <span className="text-xs text-muted-foreground">({proof.payment_currency})</span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-muted-foreground">-</span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell>
                                                        {proof.payment_date ? formatDate(proof.payment_date) : '-'}
                                                    </TableCell>
                                                    <TableCell>
                                                        {getMappingStatusBadge(proof.mapping_status)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <span className="text-sm text-muted-foreground">{formatFileSize(proof.file_size)}</span>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-1">
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0"
                                                                title="View File"
                                                                onClick={() => handleView(proof.id)}
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 w-8 p-0"
                                                                title="Download File"
                                                                onClick={() => handleDownload(proof.id)}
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
                                                        <p className="text-slate-600">No payment proof files found</p>
                                                        {(searchQuery || statusFilter !== 'all') && (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSearchQuery('');
                                                                    setStatusFilter('all');
                                                                }}
                                                                className="mt-2"
                                                            >
                                                                Clear Filters
                                                            </Button>
                                                        )}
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

            {/* File View Dialog */}
            <Dialog open={!!viewingFile} onOpenChange={() => setViewingFile(null)}>
                <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5" />
                            Payment Proof Viewer
                        </DialogTitle>
                        <DialogDescription>
                            View payment proof file
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex-1 min-h-0 overflow-hidden mt-4">
                        {viewingFile && (
                            <iframe
                                src={viewingFile.url}
                                className="w-full h-full min-h-[500px] border rounded"
                                title="Payment Proof"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </Layout>
    );
}
