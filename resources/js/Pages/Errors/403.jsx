import React from 'react';
import { Head, Link } from '@inertiajs/react';
import Layout from '@/Layouts/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowLeft, Home } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function Forbidden() {
    const { theme } = useTheme();

    return (
        <Layout>
            <Head title="Access Denied" />
            
            <div className={`min-h-screen transition-colors duration-200 ${
                theme === 'dark' ? 'bg-slate-900' : 'bg-gray-50/50'
            }`}>
                <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <Card className="text-center">
                        <CardHeader>
                            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900">
                                <Shield className="h-10 w-10 text-red-600 dark:text-red-400" />
                            </div>
                            <CardTitle className="text-3xl font-bold">Access Denied</CardTitle>
                            <CardDescription className="text-lg">
                                You don't have permission to access this resource.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <p className={`text-sm transition-colors ${
                                theme === 'dark' ? 'text-slate-400' : 'text-gray-600'
                            }`}>
                                If you believe this is an error, please contact your administrator or check your role permissions.
                            </p>
                            
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/dashboard">
                                    <Button variant="outline" className="w-full sm:w-auto">
                                        <Home className="mr-2 h-4 w-4" />
                                        Go to Dashboard
                                    </Button>
                                </Link>
                                <Button 
                                    variant="outline" 
                                    onClick={() => window.history.back()}
                                    className="w-full sm:w-auto"
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Go Back
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </Layout>
    );
}
