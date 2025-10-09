import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <Link href="/" className="flex items-center space-x-3">
                        <div className="h-16 w-16 bg-gray-800 rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="h-9 w-9 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 6.5V7.5C15 8.3 14.3 9 13.5 9H10.5C9.7 9 9 8.3 9 7.5V6.5L3 7V9L9 8.5V9.5C9 10.3 9.7 11 10.5 11H13.5C14.3 11 15 10.3 15 9.5V8.5L21 9ZM12 8C13.1 8 14 8.9 14 10C14 11.1 13.1 12 12 12C10.9 12 10 11.1 10 10C10 8.9 10.9 8 12 8ZM21 15V13L15 12.5V13.5C15 14.3 14.3 15 13.5 15H10.5C9.7 15 9 14.3 9 13.5V12.5L3 13V15L9 14.5V15.5C9 16.3 9.7 17 10.5 17H13.5C14.3 17 15 16.3 15 15.5V14.5L21 15ZM12 14C13.1 14 14 14.9 14 16C14 17.1 13.1 18 12 18C10.9 18 10 17.1 10 16C10 14.9 10.9 14 12 14Z"/>
                            </svg>
                        </div>
                        <div className="text-left">
                            <h1 className="text-2xl font-bold text-gray-900">Carmen's Best</h1>
                            <p className="text-sm text-gray-600">Premium Ice Cream Portal</p>
                        </div>
                    </Link>
                </div>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl sm:rounded-lg sm:px-10 border border-gray-200">
                    {children}
                </div>
            </div>
        </div>
    );
}
