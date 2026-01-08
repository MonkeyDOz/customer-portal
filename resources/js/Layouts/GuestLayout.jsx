import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    // For login pages that have their own full-screen layout, just render children
    // This allows backward compatibility with other guest pages
    return (
        <div className="min-h-screen">
            {children}
        </div>
    );
}
