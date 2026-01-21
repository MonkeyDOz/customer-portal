import { Head, useForm, router } from '@inertiajs/react';
import { useState, useMemo, useEffect } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Label } from '@/Components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import { Upload, Eye, Plus, FileText, Search, X, Filter, RefreshCw, BarChart3 } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import axios from 'axios';

export default function PaymentProofIndex({ auth, uploads = [] }) {
    const { theme } = useTheme();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [uploadProgress, setUploadProgress] = useState(null);
    
    const { data, setData, post, processing, errors, reset } = useForm({
        files: [],
        batch_name: '',
        upload_method: 'bulk_upload',
    });

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setSelectedFiles(files);
        setData('files', files);
    };

    const handleUpload = (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        selectedFiles.forEach((file) => {
            formData.append('files[]', file);
        });
        formData.append('batch_name', data.batch_name);
        formData.append('upload_method', data.upload_method);

        axios.post(route('payment-proof.upload-batch'), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setUploadProgress(percentCompleted);
            },
        })
        .then((response) => {
            setIsUploadModalOpen(false);
            reset();
            setSelectedFiles([]);
            setUploadProgress(null);
            router.reload();
        })
        .catch((error) => {
            console.error('Upload failed:', error);
            setUploadProgress(null);
        });
    };

    const handleView = (id) => {
        router.visit(route('payment-proof.show', id));
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount || 0);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
            processing: { label: 'Processing', className: 'bg-blue-100 text-blue-800 border-blue-200' },
            completed: { label: 'Completed', className: 'bg-green-100 text-green-800 border-green-200' },
            failed: { label: 'Failed', className: 'bg-red-100 text-red-800 border-red-200' },
            cancelled: { label: 'Cancelled', className: 'bg-gray-100 text-gray-800 border-gray-200' },
        };

        const config = statusConfig[status] || statusConfig.pending;

        return (
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${config.className}`}>
                {config.label}
            </span>
        );
    };

    // Support paginator or plain array
    const list = Array.isArray(uploads?.data) ? uploads.data : (Array.isArray(uploads) ? uploads : []);

    // Filter and search functionality
    const filteredList = useMemo(() => {
        let filtered = [...list];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((item) => {
                return (
                    item.batch_name?.toLowerCase().includes(query) ||
                    String(item.total_files || '').includes(query) ||
                    String(item.matched_files || '').includes(query)
                );
            });
        }

        // Status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter((item) => item.upload_status === statusFilter);
        }

        return filtered;
    }, [list, searchQuery, statusFilter]);

    const handleClearFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
    };

    return (
        <Layout user={auth.user}>
            <Head title="Payment Proof Uploads" />

            <div className="space-y-6">
                {/* Header Section */}
                <div className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Payment Proof Uploads</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                Upload and manage payment proof files (FBL5H Payment Proof from SAP posting)
                            </p>
                        </div>
                        
                        <div className="flex gap-2">
                            <Button 
                                variant="outline" 
                                className="gap-2 bg-white text-slate-700 hover:bg-slate-100"
                                onClick={() => router.visit(route('payment-proof.reports'))}
                            >
                                <BarChart3 className="h-5 w-5" />
                                Reports
                            </Button>
                            <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
                                <DialogTrigger asChild>
                                    <Button className="gap-2 bg-white text-slate-700 hover:bg-slate-100">
                                        <Plus className="h-5 w-5" />
                                        Upload Batch
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                                    <DialogHeader>
                                        <DialogTitle>Upload Payment Proof Files</DialogTitle>
                                        <DialogDescription>
                                            Upload multiple payment proof files. Files should be named with SI number format (e.g., SI-204054.pdf)
                                        </DialogDescription>
                                    </DialogHeader>
                                    <form onSubmit={handleUpload} className="space-y-4">
                                        <div>
                                            <Label htmlFor="batch_name">Batch Name (Optional)</Label>
                                            <Input
                                                id="batch_name"
                                                type="text"
                                                value={data.batch_name}
                                                onChange={(e) => setData('batch_name', e.target.value)}
                                                placeholder="e.g., January 2024 Payment Proofs"
                                                className="mt-2"
                                            />
                                        </div>

                                        <div>
                                            <Label htmlFor="upload_method">Upload Method</Label>
                                            <Select 
                                                value={data.upload_method} 
                                                onValueChange={(value) => setData('upload_method', value)}
                                            >
                                                <SelectTrigger className="mt-2">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="bulk_upload">Bulk Upload</SelectItem>
                                                    <SelectItem value="file_server_dump">File Server Dump</SelectItem>
                                                    <SelectItem value="manual">Manual</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div>
                                            <Label htmlFor="files">Select Files (Multiple)</Label>
                                            <div className="mt-2">
                                                <Input
                                                    id="files"
                                                    type="file"
                                                    accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.csv"
                                                    multiple
                                                    onChange={handleFileChange}
                                                    className={errors.files ? 'border-red-500' : ''}
                                                />
                                            </div>
                                            {selectedFiles.length > 0 && (
                                                <div className="mt-3 space-y-2">
                                                    <p className="text-sm font-medium">Selected Files ({selectedFiles.length}):</p>
                                                    <div className="max-h-40 overflow-y-auto space-y-1">
                                                        {selectedFiles.map((file, index) => (
                                                            <div key={index} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                                                                <FileText className="h-4 w-4" />
                                                                <span className="flex-1 truncate">{file.name}</span>
                                                                <span className="text-slate-400">
                                                                    ({(file.size / 1024).toFixed(2)} KB)
                                                                </span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {errors.files && (
                                                <p className="text-sm text-red-500 mt-1">{errors.files}</p>
                                            )}
                                        </div>

                                        {uploadProgress !== null && (
                                            <div className="space-y-2">
                                                <div className="flex justify-between text-sm">
                                                    <span>Uploading...</span>
                                                    <span>{uploadProgress}%}</span></div>
                                                <div className="w-full bg-slate-200 rounded-full h-2">
                                                    <div 
                                                        className="bg-blue-600 h-2 rounded-full transition-all"
                                                        style={{ width: `${uploadProgress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex justify-end gap-3 pt-4">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => {
                                                    setIsUploadModalOpen(false);
                                                    reset();
                                                    setSelectedFiles([]);
                                                    setUploadProgress(null);
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button type="submit" disabled={processing || selectedFiles.length === 0}>
                                                <Upload className="h-4 w-4 mr-2" />
                                                {processing ? 'Uploading...' : `Upload ${selectedFiles.length} File${selectedFiles.length !== 1 ? 's' : ''}`}
                                            </Button>
                                        </div>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </div>
                </div>

                {/* Payment Proof Uploads List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Upload Batches</CardTitle>
                        <CardDescription>
                            View and manage payment proof upload batches
                            {filteredList.length !== list.length && (
                                <span className="ml-2 text-blue-600">
                                    (Showing {filteredList.length} of {list.length})
                                </span>
                            )}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Summary Stats */}
                        {list.length > 0 && (
                            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-5">
                                <div className="rounded-lg border bg-blue-50 p-4">
                                    <div className="text-sm font-medium text-blue-700">Total Batches</div>
                                    <div className="mt-1 text-2xl font-bold text-blue-900">{list.length}</div>
                                </div>
                                <div className="rounded-lg border bg-green-50 p-4">
                                    <div className="text-sm font-medium text-green-700">Completed</div>
                                    <div className="mt-1 text-2xl font-bold text-green-900">
                                        {list.filter(item => item.upload_status === 'completed').length}
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-purple-50 p-4">
                                    <div className="text-sm font-medium text-purple-700">Matched Files</div>
                                    <div className="mt-1 text-2xl font-bold text-purple-900">
                                        {list.reduce((sum, item) => sum + (item.matched_files || 0), 0)}
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-orange-50 p-4">
                                    <div className="text-sm font-medium text-orange-700">Unmatched Files</div>
                                    <div className="mt-1 text-2xl font-bold text-orange-900">
                                        {list.reduce((sum, item) => sum + (item.unmatched_files || 0), 0)}
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-gray-50 p-4">
                                    <div className="text-sm font-medium text-gray-700">Total Files</div>
                                    <div className="mt-1 text-2xl font-bold text-gray-900">
                                        {list.reduce((sum, item) => sum + (item.total_files || 0), 0)}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Search and Filter Section */}
                        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-1 gap-3">
                                <div className="relative flex-1 max-w-md">
                                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search by batch name..."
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
                                        <Filter className="mr-2 h-4 w-4" />
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="processing">Processing</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                                {(searchQuery || statusFilter !== 'all') && (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleClearFilters}
                                        className="gap-2"
                                    >
                                        <X className="h-4 w-4" />
                                        Clear
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>Batch Name</TableHead>
                                        <TableHead>Upload Date</TableHead>
                                        <TableHead>Files</TableHead>
                                        <TableHead>Matched</TableHead>
                                        <TableHead>Unmatched</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-[120px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredList.length > 0 ? (
                                        filteredList.map((row, index) => (
                                            <TableRow key={row.id}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{row.batch_name || `Batch #${row.id}`}</div>
                                                    <div className="text-xs text-muted-foreground">{row.upload_method}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <div className="font-medium">{new Date(row.created_at).toLocaleDateString()}</div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium">{row.total_files || 0}</div>
                                                    {row.processed_files !== row.total_files && (
                                                        <div className="text-xs text-muted-foreground">
                                                            {row.processed_files || 0} processed
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium text-green-600">{row.matched_files || 0}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium text-orange-600">{row.unmatched_files || 0}</div>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(row.upload_status || 'pending')}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                            title="View Details"
                                                            onClick={() => handleView(row.id)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : list.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8">
                                                <div className="flex flex-col items-center gap-2">
                                                    <FileText className="h-12 w-12 text-slate-400" />
                                                    <p className="text-slate-600">No payment proof uploads yet</p>
                                                    <p className="text-sm text-slate-500">Upload payment proof files to get started</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8">
                                                <div className="flex flex-col items-center gap-2">
                                                    <FileText className="h-12 w-12 text-slate-400" />
                                                    <p className="text-slate-600">No results found</p>
                                                    <p className="text-sm text-slate-500">Try adjusting your search or filter criteria</p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={handleClearFilters}
                                                        className="mt-2"
                                                    >
                                                        Clear Filters
                                                    </Button>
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
        </Layout>
    );
}
