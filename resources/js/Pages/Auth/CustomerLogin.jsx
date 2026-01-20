import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Building2, Lock, Mail, User, Shield, CheckCircle, Sparkles, FileText } from 'lucide-react';

export default function CustomerLogin({ status, logoDataUrl }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('customer.login.store'), {
            onFinish: () => reset('password'),
            onError: (errors) => {
                // Handle 419 CSRF token mismatch - reload page to get fresh token
                if (errors && typeof errors === 'object') {
                    // Check for 419 status in various possible error formats
                    const has419Error = errors.status === 419 || 
                                       errors.message?.includes('419') ||
                                       (errors.errors && Object.values(errors.errors).some(err => 
                                           typeof err === 'string' && err.includes('419')
                                       ));
                    
                    if (has419Error) {
                        console.warn('CSRF token expired, reloading page to get fresh token...');
                        setTimeout(() => {
                            window.location.reload();
                        }, 100);
                        return;
                    }
                }
            },
            preserveScroll: true,
        });
    };

    return (
        <GuestLayout>
            <Head title="Customer Portal - Sign In" />

            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-blue-100 to-orange-50 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                {/* Soft gradient background overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-100/50 via-transparent to-orange-100/50"></div>
                
                {/* Decorative circles */}
                <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl"></div>
                <div className="absolute bottom-20 right-20 w-96 h-96 bg-orange-200/30 rounded-full blur-3xl"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-100/20 rounded-full blur-3xl"></div>

                {/* Centered Floating Card */}
                <div className="w-full max-w-5xl relative z-10">
                    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[600px]">
                        {/* Left Side - Modern Design */}
                        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 p-12 flex-col items-center justify-center relative overflow-hidden">
                            {/* Animated Background Pattern */}
                            <div className="absolute inset-0 opacity-10">
                                <div className="absolute top-0 left-0 w-full h-full" style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                                    animation: 'pulse 20s ease-in-out infinite'
                                }}></div>
                            </div>
                            
                            {/* Floating Decorative Shapes */}
                            <div className="absolute top-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
                            <div className="absolute bottom-10 left-10 w-40 h-40 bg-orange-400/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
                            
                            {/* Main Content */}
                            <div className="relative z-10 text-center w-full max-w-sm">
                                {/* Logo/Icon Section */}
                                <div className="mb-10 relative">
                                    <div className="mx-auto w-36 h-36 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center shadow-2xl border border-white/30 relative overflow-hidden group p-4">
                                        {/* Shimmer effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                        {logoDataUrl ? (
                                            <img 
                                                src={logoDataUrl} 
                                                alt="The Laguna Creamery Inc. Logo" 
                                                className="w-full h-full object-contain relative z-10"
                                            />
                                        ) : (
                                            <Building2 className="w-20 h-20 text-white relative z-10" />
                                        )}
                                    </div>
                                    {/* Floating badges around logo */}
                                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s' }}>
                                        <CheckCircle className="w-5 h-5 text-white" />
                                    </div>
                                    <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-blue-300 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '1s' }}>
                                        <Sparkles className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                                
                                {/* Feature Cards */}
                                <div className="space-y-4 mb-10">
                                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-lg hover:bg-white/15 transition-all duration-300 transform hover:scale-105">
                                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <FileText className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-white font-semibold text-sm">View Statements</p>
                                            <p className="text-blue-100 text-xs">Access your billing info</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-lg hover:bg-white/15 transition-all duration-300 transform hover:scale-105" style={{ transitionDelay: '0.1s' }}>
                                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <Lock className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-white font-semibold text-sm">Secure Portal</p>
                                            <p className="text-blue-100 text-xs">Your data is protected</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-lg hover:bg-white/15 transition-all duration-300 transform hover:scale-105" style={{ transitionDelay: '0.2s' }}>
                                        <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <Mail className="w-6 h-6 text-white" />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-white font-semibold text-sm">Easy Access</p>
                                            <p className="text-blue-100 text-xs">Quick account login</p>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Branding */}
                                <div className="mt-8">
                                    <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Customer Portal</h2>
                                    <p className="text-blue-100 text-sm font-medium">THE LAGUNA CREAMERY, INC.</p>
                                    <div className="mt-4 flex justify-center gap-2">
                                        <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
                                        <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Login Form */}
                        <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center">
                            <div className="max-w-md mx-auto w-full">
                                {/* Header */}
                                <div className="text-center mb-8">
                                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
                                    <p className="text-gray-600 text-sm">Sign in to access your account</p>
                                </div>

                                {status && (
                                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-medium text-green-800">{status}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <form onSubmit={submit} className="space-y-5">
                                    <div>
                                        <InputLabel htmlFor="email" value="Email or Username" className="block text-sm font-medium text-gray-700 mb-2" />

                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                                            <TextInput
                                                id="email"
                                                type="text"
                                                name="email"
                                                value={data.email}
                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-gray-900 placeholder-gray-400 bg-white"
                                                autoComplete="username"
                                                isFocused={true}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="Enter your email or username"
                                            />
                                        </div>

                                        <InputError message={errors.email} className="mt-1.5 text-sm text-red-600" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="password" value="Password" className="block text-sm font-medium text-gray-700 mb-2" />

                                        <div className="relative">
                                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
                                            <TextInput
                                                id="password"
                                                type="password"
                                                name="password"
                                                value={data.password}
                                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 text-gray-900 placeholder-gray-400 bg-white"
                                                autoComplete="current-password"
                                                onChange={(e) => setData('password', e.target.value)}
                                                placeholder="Enter your password"
                                            />
                                        </div>

                                        <InputError message={errors.password} className="mt-1.5 text-sm text-red-600" />
                                    </div>


                                    <div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                                        >
                                            {processing ? (
                                                <div className="flex items-center">
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 0 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Signing in...
                                                </div>
                                            ) : (
                                                'Sign In'
                                            )}
                                        </button>
                                    </div>
                                </form>

                                {/* Register Button */}
                                <div className="mt-6">
                                    <Link
                                        href="/customers/public/new"
                                        className="w-full flex justify-center py-3 px-4 border-2 border-blue-600 rounded-xl text-sm font-semibold text-blue-600 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
                                    >
                                        Create New Customer Account
                                    </Link>
                                </div>

                                {/* Footer */}
                                <div className="mt-8 text-center">
                                    <p className="text-sm text-gray-500">
                                        Don't have an account?{' '}
                                        <a 
                                            href="https://force.carmensbest.com.ph/it-ticket/login.php" 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:text-blue-500 font-medium"
                                        >
                                            Contact support
                                        </a>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </GuestLayout>
    );
}

