import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/Components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/Components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/Components/ui/dialog';
import { Label } from '@/Components/ui/label';
import { Upload, Printer, Download, Eye, Plus, FileText } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function BillingInfoIndex({ auth, billingInfoUploads = [] }) {
    const { theme } = useTheme();
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    
    const { data, setData, post, processing, errors, reset } = useForm({
        file: null,
        company_id: null,
    });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setData('file', file);
        }
    };

    const handleUpload = (e) => {
        e.preventDefault();
        
        post(route('billing-info.upload'), {
            onSuccess: () => {
                setIsUploadModalOpen(false);
                reset();
                setSelectedFile(null);
            },
            onError: (errors) => {
                console.error('Upload failed:', errors);
            },
        });
    };

    const handlePrint = (id) => {
        window.open(route('billing-info.print', id), '_blank');
    };

    const handleDownload = (id) => {
        window.location.href = route('billing-info.download', id);
    };

    const handleView = (id) => {
        window.open(route('billing-info.show', id), '_blank');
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
        };

        const config = statusConfig[status] || statusConfig.pending;

        return (
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${config.className}`}>
                {config.label}
            </span>
        );
    };

    // Support paginator or plain array
    const list = Array.isArray(billingInfoUploads?.data) ? billingInfoUploads.data : (Array.isArray(billingInfoUploads) ? billingInfoUploads : []);

    return (
        <Layout user={auth.user}>
            <Head title="Uploaded Billing Information" />

            <div className="space-y-6">
                {/* Header Section */}
                <div className={`rounded-2xl p-6 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Uploaded Billing Information</h1>
                            <p className="text-slate-300 text-sm sm:text-base mt-2">
                                Upload and manage uploaded billing information
                            </p>
                        </div>
                        
                        <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
                            <DialogTrigger asChild>
                                <Button className="gap-2 bg-white text-slate-700 hover:bg-slate-100">
                                    <Plus className="h-5 w-5" />
                                    Upload FBL5H
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>Upload FBL5H File</DialogTitle>
                                    <DialogDescription>
                                        Upload a CSV or Excel file containing sales invoice data
                                    </DialogDescription>
                                </DialogHeader>
                                <form onSubmit={handleUpload} className="space-y-4">
                                    <div>
                                        <Label htmlFor="file">Upload File</Label>
                                        <div className="mt-2">
                                            <Input
                                                id="file"
                                                type="file"
                                                accept=".csv,.xlsx,.xls"
                                                onChange={handleFileChange}
                                                className={errors.file ? 'border-red-500' : ''}
                                            />
                                        </div>
                                        {selectedFile && (
                                            <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                                                <FileText className="h-4 w-4" />
                                                <span>{selectedFile.name}</span>
                                                <span className="text-slate-400">
                                                    ({(selectedFile.size / 1024).toFixed(2)} KB)
                                                </span>
                                            </div>
                                        )}
                                        {errors.file && (
                                            <p className="text-sm text-red-500 mt-1">{errors.file}</p>
                                        )}
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setIsUploadModalOpen(false);
                                                reset();
                                                setSelectedFile(null);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button type="submit" disabled={processing}>
                                            <Upload className="h-4 w-4 mr-2" />
                                            {processing ? 'Uploading...' : 'Upload'}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Billing Info List */}
                <Card>
                    <CardHeader>
                        <CardTitle>Uploaded Billing Information</CardTitle>
                        <CardDescription>View and manage uploaded billing information</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>File Name</TableHead>
                                        <TableHead>Upload Date</TableHead>
                                        <TableHead>Records</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-[120px]">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {list.length > 0 ? (
                                        list.map((row, index) => (
                                            <TableRow key={row.id}>
                                                <TableCell>{index + 1}</TableCell>
                                                <TableCell>{row.file_name}</TableCell>
                                                <TableCell>
                                                    {new Date(row.created_at).toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>{row.records_count}</TableCell>
                                                <TableCell>
                                                    {getStatusBadge(row.upload_status)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                            title="View"
                                                            onClick={() => handleView(row.id)}
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                            title="Print"
                                                            onClick={() => handlePrint(row.id)}
                                                        >
                                                            <Printer className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0"
                                                            title="Download PDF"
                                                            onClick={() => handleDownload(row.id)}
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-8">
                                                <div className="flex flex-col items-center gap-2">
                                                    <FileText className="h-12 w-12 text-slate-400" />
                                                    <p className="text-slate-600">No billing information uploaded yet</p>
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
