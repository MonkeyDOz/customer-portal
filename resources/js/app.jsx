import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from './contexts/ThemeContext';
import { SidebarProvider } from './contexts/SidebarContext';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Single Page Bootstrapping - Create persistent root
let root = null;
let isInitialized = false;

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.jsx`,
            import.meta.glob('./Pages/**/*.jsx'),
        ),
    setup({ el, App, props }) {
        // Create root only once for Single Page Bootstrapping
        if (!root) {
            root = createRoot(el);
            isInitialized = true;
        }

        // Render with persistent root
        root.render(
            <ThemeProvider>
                <SidebarProvider>
                    <App {...props} />
                </SidebarProvider>
            </ThemeProvider>
        );
    },
    progress: {
        color: '#3B82F6',
        showSpinner: true,
        delay: 0,
        includeCSS: true,
        showDelay: 0,
    },
});

// Global error handler for 419 CSRF token errors
if (typeof window !== 'undefined') {
    // Listen for unhandled Inertia errors
    window.addEventListener('unhandledrejection', (event) => {
        if (event.reason && typeof event.reason === 'object') {
            // Check if it's a 419 error
            if (event.reason.status === 419 || 
                (event.reason.response && event.reason.response.status === 419)) {
                console.warn('CSRF token expired, reloading page...');
                window.location.reload();
            }
        }
    });
}
