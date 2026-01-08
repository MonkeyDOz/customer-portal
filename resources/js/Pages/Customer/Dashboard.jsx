import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Building2, LogOut, User, Mail, Hash, CheckCircle, XCircle, Calendar, Briefcase, FileText, ArrowRight } from 'lucide-react';
import { router, usePage } from '@inertiajs/react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from "@/Components/ui/button";
import Layout from '@/Layouts/Layout';

export default function CustomerDashboard({ customer: customerProp }) {
    const page = usePage();
    const customer = customerProp || page.props.auth?.customer;
    const { theme } = useTheme();

    const handleLogout = () => {
        router.post(route('customer.logout'));
    };

    const getStatusDisplay = (statusId) => {
        return statusId === 1 ? 'Active' : 'Inactive';
    };

    const getStatusStyling = (statusId) => {
        const isActive = statusId === 1;
        return {
            bg: isActive ? 'bg-green-100' : 'bg-red-100',
            text: isActive ? 'text-green-800' : 'text-red-800',
            border: isActive ? 'border-green-200' : 'border-red-200',
            dot: isActive ? 'bg-green-500' : 'bg-red-500',
            icon: isActive ? CheckCircle : XCircle
        };
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '—';
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    return (
        <Layout auth={page.props.auth}>
            <div className="space-y-8">
                {/* Header Section */}
                <div className={`rounded-2xl p-4 sm:p-6 lg:p-8 text-white shadow-lg transition-colors duration-200 ${
                    theme === 'dark' ? 'bg-slate-800' : 'bg-slate-600'
                }`}>
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-0">
                        <div className="space-y-2">
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">{customer?.customer_name || 'Customer'}</h1>
                            <p className="text-slate-300 text-sm sm:text-base">
                                Manage your account information and preferences
                            </p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Button
                                onClick={handleLogout}
                                variant="outline"
                                className={`gap-2 transition-colors duration-200 ${
                                    theme === 'dark'
                                        ? 'bg-red-900/20 hover:bg-red-900/30 text-red-300 border-red-700 hover:border-red-600'
                                        : 'bg-red-500 hover:bg-red-600 text-white border-red-400'
                                }`}
                            >
                                <LogOut className="h-4 w-4" />
                                <span className="hidden sm:inline">Logout</span>
                                <span className="sm:hidden">Logout</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                    <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">Account Status</p>
                                <p className="text-2xl font-bold">{getStatusDisplay(customer?.status_id)}</p>
                            </div>
                            <div className={`p-2 rounded-lg ${getStatusStyling(customer?.status_id).bg}`}>
                                {React.createElement(getStatusStyling(customer?.status_id).icon, {
                                    className: "h-6 w-6 text-current"
                                })}
                            </div>
                        </div>
                    </div>

                    <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">Reference #</p>
                                <p className="text-2xl font-bold">{customer?.reference_number || '—'}</p>
                            </div>
                            <Hash className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>

                    <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">Member Since</p>
                                <p className="text-lg font-bold">{formatDate(customer?.created_at)}</p>
                            </div>
                            <Calendar className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>

                    <div className={`rounded-xl p-6 text-white shadow-lg transition-colors duration-200 ${
                        theme === 'dark' ? 'bg-slate-800' : 'bg-slate-700'
                    }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-slate-300 text-sm font-medium">Profile Type</p>
                                <p className="text-2xl font-bold">Customer</p>
                            </div>
                            <Building2 className="h-8 w-8 text-slate-400" />
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className={`rounded-2xl border shadow-lg overflow-hidden transition-colors duration-200 ${
                    theme === 'dark'
                        ? 'border-slate-700 bg-slate-800'
                        : 'border-slate-200 bg-white'
                }`}>
                    <div className={`px-4 sm:px-6 py-4 border-b transition-colors duration-200 ${
                        theme === 'dark'
                            ? 'bg-slate-700 border-slate-600'
                            : 'bg-slate-50 border-slate-200'
                    }`}>
                        <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                        }`}>
                            Quick Actions
                        </h3>
                        <p className={`text-sm mt-1 transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                            Access your account statements and documents
                        </p>
                    </div>
                    <div className="p-4 sm:p-6">
                        <Link href={route('customer.statements.index')}>
                            <div className={`group flex items-center justify-between p-4 rounded-lg border transition-all duration-200 cursor-pointer ${
                                theme === 'dark'
                                    ? 'bg-slate-700/50 border-slate-600 hover:bg-slate-700 hover:border-slate-500'
                                    : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-lg transition-colors duration-200 ${
                                        theme === 'dark' ? 'bg-slate-600' : 'bg-blue-100'
                                    }`}>
                                        <FileText className={`h-6 w-6 transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-200' : 'text-blue-600'
                                        }`} />
                                    </div>
                                    <div>
                                        <h4 className={`font-semibold transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            View Statement of Account
                                        </h4>
                                        <p className={`text-sm transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                        }`}>
                                            View and print your account statements
                                        </p>
                                    </div>
                                </div>
                                <ArrowRight className={`h-5 w-5 transition-all duration-200 ${
                                    theme === 'dark' ? 'text-slate-400 group-hover:text-slate-200 group-hover:translate-x-1' : 'text-slate-500 group-hover:text-slate-700 group-hover:translate-x-1'
                                }`} />
                            </div>
                        </Link>
                    </div>
                </div>

                {/* Profile Information */}
                <div className={`rounded-2xl border shadow-lg overflow-hidden transition-colors duration-200 ${
                    theme === 'dark'
                        ? 'border-slate-700 bg-slate-800'
                        : 'border-slate-200 bg-white'
                }`}>
                    <div className={`px-4 sm:px-6 py-4 border-b transition-colors duration-200 ${
                        theme === 'dark'
                            ? 'bg-slate-700 border-slate-600'
                            : 'bg-slate-50 border-slate-200'
                    }`}>
                        <h3 className={`text-lg font-semibold transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
                        }`}>
                            Account Information
                        </h3>
                        <p className={`text-sm mt-1 transition-colors duration-200 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                        }`}>
                            Your personal and account details
                        </p>
                    </div>

                    <div className="p-4 sm:p-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                            {/* Profile Avatar and Basic Info */}
                            <div className="flex flex-col sm:flex-row gap-6 lg:w-1/3">
                                <div className="flex flex-col items-center sm:items-start">
                                    <div className={`h-24 w-24 rounded-xl flex items-center justify-center mb-4 transition-colors duration-200 ${
                                        theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'
                                    }`}>
                                        <Building2 className={`h-12 w-12 transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-200' : 'text-slate-600'
                                        }`} />
                                    </div>
                                    <div className="text-center sm:text-left">
                                        <h4 className={`text-xl font-semibold mb-1 transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            {customer?.customer_name || 'Customer'}
                                        </h4>
                                        <p className={`text-sm transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                        }`}>
                                            Customer Account
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Detailed Information */}
                            <div className="flex-1">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                                        theme === 'dark'
                                            ? 'bg-slate-700/50 border-slate-600'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <User className={`h-5 w-5 transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                            }`} />
                                            <p className={`text-sm font-medium transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                            }`}>Customer Name</p>
                                        </div>
                                        <p className={`text-lg font-semibold transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            {customer?.customer_name || 'N/A'}
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                                        theme === 'dark'
                                            ? 'bg-slate-700/50 border-slate-600'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <Mail className={`h-5 w-5 transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                            }`} />
                                            <p className={`text-sm font-medium transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                            }`}>Email Address</p>
                                        </div>
                                        <p className={`text-lg font-semibold transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            {customer?.email || 'N/A'}
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                                        theme === 'dark'
                                            ? 'bg-slate-700/50 border-slate-600'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <Hash className={`h-5 w-5 transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                            }`} />
                                            <p className={`text-sm font-medium transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                            }`}>Reference Number</p>
                                        </div>
                                        <p className={`text-lg font-semibold transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            {customer?.reference_number || 'N/A'}
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                                        theme === 'dark'
                                            ? 'bg-slate-700/50 border-slate-600'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            <Briefcase className={`h-5 w-5 transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                            }`} />
                                            <p className={`text-sm font-medium transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                            }`}>BP Code</p>
                                        </div>
                                        <p className={`text-lg font-semibold transition-colors duration-200 ${
                                            theme === 'dark' ? 'text-slate-100' : 'text-slate-900'
                                        }`}>
                                            {customer?.bp_code || 'N/A'}
                                        </p>
                                    </div>

                                    <div className={`p-4 rounded-lg border transition-colors duration-200 ${
                                        theme === 'dark'
                                            ? 'bg-slate-700/50 border-slate-600'
                                            : 'bg-slate-50 border-slate-200'
                                    }`}>
                                        <div className="flex items-center gap-3 mb-2">
                                            {React.createElement(getStatusStyling(customer?.status_id).icon, {
                                                className: `h-5 w-5 transition-colors duration-200 ${
                                                    theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                                                }`
                                            })}
                                            <p className={`text-sm font-medium transition-colors duration-200 ${
                                                theme === 'dark' ? 'text-slate-300' : 'text-slate-700'
                                            }`}>Account Status</p>
                                        </div>
                                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${
                                            getStatusStyling(customer?.status_id).bg
                                        } ${getStatusStyling(customer?.status_id).text} border ${
                                            getStatusStyling(customer?.status_id).border
                                        }`}>
                                            <div className={`h-2 w-2 rounded-full mr-2 ${
                                                getStatusStyling(customer?.status_id).dot
                                            }`}></div>
                                            {getStatusDisplay(customer?.status_id)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}

