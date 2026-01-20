import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Mail, Lock, User, Shield, CheckCircle, Sparkles, IceCream } from 'lucide-react';

export default function Login({ status, canResetPassword, logoDataUrl }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    // Subtle cow pattern SVG
    const cowPattern = `data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23f5f5f0' fill-opacity='0.03'%3E%3Cpath d='M20 20c0-5 5-10 10-10s10 5 10 10-5 10-10 10-10-5-10-10zm50 50c0-5 5-10 10-10s10 5 10 10-5 10-10 10-10-5-10-10z'/%3E%3Cpath d='M30 50c-3 0-5-2-5-5s2-5 5-5 5 2 5 5-2 5-5 5zm40-20c-3 0-5-2-5-5s2-5 5-5 5 2 5 5-2 5-5 5z'/%3E%3C/g%3E%3C/svg%3E`;

    return (
        <GuestLayout>
            <Head title="The Laguna Creamery Inc. - Sign In" />

            <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 relative overflow-hidden" style={{
                background: 'linear-gradient(135deg, #fefcf9 0%, #faf8f3 50%, #f5f2eb 100%)',
                backgroundImage: `url("${cowPattern}")`
            }}>
                {/* Soft creamy gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-amber-50/30 via-transparent to-rose-50/20"></div>
                
                {/* Pastel decorative circles - vanilla, chocolate, strawberry */}
                <div className="absolute top-20 left-20 w-96 h-96 bg-amber-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }}></div>
                <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-rose-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s', animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-amber-200/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '12s', animationDelay: '2s' }}></div>
                <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-rose-200/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '9s', animationDelay: '0.5s' }}></div>

                {/* Centered Floating Card - Ice Cream Scoop Design */}
                <div className="w-full max-w-5xl relative z-10">
                    <div className="bg-white/95 backdrop-blur-xl rounded-[3rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1),0_0_0_1px_rgba(255,255,255,0.5)] overflow-hidden flex flex-col lg:flex-row min-h-[650px] relative" style={{
                        borderRadius: '3rem 3rem 1.5rem 3rem',
                        boxShadow: '0 25px 70px -15px rgba(139, 69, 19, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
                    }}>
                        {/* Left Side - Creamy Pastel Design */}
                        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-amber-50 via-rose-50/50 to-amber-100/30 p-12 flex-col items-center justify-center relative overflow-hidden" style={{
                            background: 'linear-gradient(135deg, #fef9e7 0%, #fdf2e9 50%, #fef5e7 100%)'
                        }}>
                            {/* Subtle cow pattern overlay */}
                            <div className="absolute inset-0 opacity-[0.02]" style={{
                                backgroundImage: `url("${cowPattern}")`,
                                backgroundSize: '200px 200px'
                            }}></div>
                            
                            {/* Floating Decorative Shapes - Ice Cream Scoops */}
                            <div className="absolute top-10 right-10 w-40 h-40 bg-gradient-to-br from-amber-200/30 to-amber-300/20 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '6s' }}></div>
                            <div className="absolute bottom-10 left-10 w-48 h-48 bg-gradient-to-br from-rose-200/30 to-rose-300/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s', animationDelay: '1s' }}></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-br from-amber-100/20 to-rose-100/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s' }}></div>
                            
                            {/* Ice cream scoop decorative elements */}
                            <div className="absolute top-20 left-20 w-16 h-16 bg-amber-200/40 rounded-full blur-xl"></div>
                            <div className="absolute bottom-32 right-24 w-20 h-20 bg-rose-200/40 rounded-full blur-xl"></div>
                            
                            {/* Main Content */}
                            <div className="relative z-10 text-center w-full max-w-sm">
                                {/* Logo/Icon Section - Ice Cream Scoop Style */}
                                <div className="mb-10 relative">
                                    <div className="mx-auto w-40 h-40 bg-gradient-to-br from-white via-amber-50 to-rose-50 backdrop-blur-md rounded-[2rem] flex items-center justify-center shadow-[0_15px_40px_-10px_rgba(139,69,19,0.2)] border-2 border-white/60 relative overflow-hidden group p-6" style={{
                                        borderRadius: '2rem 2rem 0.75rem 2rem',
                                        boxShadow: '0 20px 50px -15px rgba(139, 69, 19, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
                                    }}>
                                        {/* Shimmer effect */}
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                                        {logoDataUrl ? (
                                            <img 
                                                src={logoDataUrl} 
                                                alt="The Laguna Creamery Inc. Logo" 
                                                className="w-full h-full object-contain relative z-10"
                                            />
                                        ) : (
                                            <IceCream className="w-24 h-24 text-amber-600 relative z-10" strokeWidth={1.5} />
                                        )}
                                    </div>
                                    {/* Floating badges - Pastel colors */}
                                    <div className="absolute -top-2 -right-2 w-10 h-10 bg-gradient-to-br from-rose-300 to-rose-400 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '0.5s', boxShadow: '0 4px 15px rgba(251, 113, 133, 0.4)' }}>
                                        <CheckCircle className="w-6 h-6 text-white" strokeWidth={2} />
                                    </div>
                                    <div className="absolute -bottom-2 -left-2 w-8 h-8 bg-gradient-to-br from-amber-300 to-amber-400 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ animationDelay: '1s', boxShadow: '0 4px 15px rgba(251, 191, 36, 0.4)' }}>
                                        <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
                                    </div>
                                </div>
                                
                                {/* Feature Cards - Creamy Pastel Style */}
                                <div className="space-y-4 mb-10">
                                    <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/40 shadow-lg hover:bg-white/80 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl" style={{
                                        boxShadow: '0 8px 25px -8px rgba(139, 69, 19, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                                    }}>
                                        <div className="w-12 h-12 bg-gradient-to-br from-amber-200 to-amber-300 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                                            <User className="w-6 h-6 text-amber-700" strokeWidth={2} />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-amber-900 font-semibold text-sm">Secure Access</p>
                                            <p className="text-amber-700/70 text-xs">Enterprise-grade security</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/40 shadow-lg hover:bg-white/80 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl" style={{
                                        transitionDelay: '0.1s',
                                        boxShadow: '0 8px 25px -8px rgba(139, 69, 19, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                                    }}>
                                        <div className="w-12 h-12 bg-gradient-to-br from-rose-200 to-rose-300 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                                            <Lock className="w-6 h-6 text-rose-700" strokeWidth={2} />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-rose-900 font-semibold text-sm">Protected Data</p>
                                            <p className="text-rose-700/70 text-xs">Your information is safe</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-4 bg-white/60 backdrop-blur-md rounded-2xl p-4 border border-white/40 shadow-lg hover:bg-white/80 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-xl" style={{
                                        transitionDelay: '0.2s',
                                        boxShadow: '0 8px 25px -8px rgba(139, 69, 19, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                                    }}>
                                        <div className="w-12 h-12 bg-gradient-to-br from-amber-300 to-rose-300 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                                            <Mail className="w-6 h-6 text-amber-800" strokeWidth={2} />
                                        </div>
                                        <div className="text-left flex-1">
                                            <p className="text-amber-900 font-semibold text-sm">Easy Login</p>
                                            <p className="text-amber-700/70 text-xs">Quick and simple access</p>
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Branding */}
                                <div className="mt-8">
                                    <h2 className="text-3xl font-bold text-amber-900 mb-2 tracking-tight" style={{ fontFamily: 'system-ui, -apple-system, sans-serif', letterSpacing: '-0.02em' }}>The Laguna Creamery Inc.</h2>
                                    <p className="text-amber-700/80 text-sm font-semibold tracking-wider">ADMIN PORTAL</p>
                                    <div className="mt-4 flex justify-center gap-2">
                                        <div className="w-2.5 h-2.5 bg-rose-300 rounded-full animate-pulse shadow-sm"></div>
                                        <div className="w-2.5 h-2.5 bg-amber-300 rounded-full animate-pulse shadow-sm" style={{ animationDelay: '0.2s' }}></div>
                                        <div className="w-2.5 h-2.5 bg-rose-300 rounded-full animate-pulse shadow-sm" style={{ animationDelay: '0.4s' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Login Form */}
                        <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center bg-gradient-to-b from-white to-amber-50/30">
                            <div className="max-w-md mx-auto w-full">
                                {/* Header */}
                                <div className="text-center mb-10">
                                    <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-amber-800 via-amber-700 to-rose-700 bg-clip-text text-transparent" style={{ fontFamily: 'system-ui, -apple-system, sans-serif', letterSpacing: '-0.02em' }}>Welcome Back</h1>
                                    <p className="text-amber-700/70 text-base font-medium">Sign in to your account</p>
                                </div>

                                {status && (
                                    <div className="mb-6 p-4 bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200/50 rounded-2xl shadow-sm" style={{
                                        boxShadow: '0 4px 15px -5px rgba(139, 69, 19, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
                                    }}>
                                        <div className="flex">
                                            <div className="flex-shrink-0">
                                                <svg className="h-5 w-5 text-amber-600" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-medium text-amber-800">{status}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <form onSubmit={submit} className="space-y-6">
                                    <div>
                                        <InputLabel htmlFor="email" value="Email or Username" className="block text-sm font-semibold text-amber-900 mb-3" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }} />

                                        <div className="relative">
                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-amber-500/60 pointer-events-none transition-colors" />
                                            <TextInput
                                                id="email"
                                                type="text"
                                                name="email"
                                                value={data.email}
                                                className="w-full pl-12 pr-4 py-4 border-2 border-amber-200/50 rounded-2xl focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all duration-300 text-amber-900 placeholder-amber-400/60 bg-white/80 backdrop-blur-sm shadow-sm hover:border-amber-300/70 focus:shadow-md"
                                                style={{
                                                    fontFamily: 'system-ui, -apple-system, sans-serif',
                                                    boxShadow: '0 2px 8px -4px rgba(139, 69, 19, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
                                                }}
                                                autoComplete="username"
                                                isFocused={true}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="Enter your email or username"
                                            />
                                        </div>

                                        <InputError message={errors.email} className="mt-2 text-sm text-rose-600 font-medium" />
                                    </div>

                                    <div>
                                        <InputLabel htmlFor="password" value="Password" className="block text-sm font-semibold text-amber-900 mb-3" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }} />

                                        <div className="relative">
                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-amber-500/60 pointer-events-none transition-colors" />
                                            <TextInput
                                                id="password"
                                                type="password"
                                                name="password"
                                                value={data.password}
                                                className="w-full pl-12 pr-4 py-4 border-2 border-amber-200/50 rounded-2xl focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all duration-300 text-amber-900 placeholder-amber-400/60 bg-white/80 backdrop-blur-sm shadow-sm hover:border-amber-300/70 focus:shadow-md"
                                                style={{
                                                    fontFamily: 'system-ui, -apple-system, sans-serif',
                                                    boxShadow: '0 2px 8px -4px rgba(139, 69, 19, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
                                                }}
                                                autoComplete="current-password"
                                                onChange={(e) => setData('password', e.target.value)}
                                                placeholder="Enter your password"
                                            />
                                        </div>

                                        <InputError message={errors.password} className="mt-2 text-sm text-rose-600 font-medium" />
                                    </div>

                                    <div>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full flex justify-center py-4 px-6 border border-transparent rounded-2xl text-base font-bold text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-400/50 disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                                            style={{
                                                fontFamily: 'system-ui, -apple-system, sans-serif',
                                                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)',
                                                boxShadow: '0 8px 25px -8px rgba(180, 83, 9, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset, 0 1px 0 rgba(255, 255, 255, 0.2) inset'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!processing) {
                                                    e.currentTarget.style.background = 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)';
                                                    e.currentTarget.style.boxShadow = '0 12px 35px -10px rgba(180, 83, 9, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15) inset, 0 1px 0 rgba(255, 255, 255, 0.3) inset';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!processing) {
                                                    e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b 0%, #d97706 50%, #b45309 100%)';
                                                    e.currentTarget.style.boxShadow = '0 8px 25px -8px rgba(180, 83, 9, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1) inset, 0 1px 0 rgba(255, 255, 255, 0.2) inset';
                                                }
                                            }}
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

                                {/* Footer */}
                                <div className="mt-10 space-y-5">
                                    <div className="text-center">
                                        <Link
                                            href={route('customer.login')}
                                            className="inline-flex items-center justify-center w-full py-3.5 px-6 border-2 border-amber-300/50 rounded-2xl text-sm font-semibold text-amber-800 bg-white/60 backdrop-blur-sm hover:bg-white/90 hover:border-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-400/50 transition-all duration-300 shadow-sm hover:shadow-md"
                                            style={{
                                                fontFamily: 'system-ui, -apple-system, sans-serif',
                                                boxShadow: '0 2px 8px -4px rgba(139, 69, 19, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.9)'
                                            }}
                                        >
                                            Customer Login
                                        </Link>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-sm text-amber-700/70 font-medium" style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}>
                                            Need help?{' '}
                                            <a 
                                                href="https://force.carmensbest.com.ph/it-ticket/login.php" 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="text-amber-700 hover:text-amber-800 font-semibold underline decoration-2 underline-offset-2 decoration-amber-300/50 hover:decoration-amber-400 transition-colors"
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
            </div>
        </GuestLayout>
    );
}

