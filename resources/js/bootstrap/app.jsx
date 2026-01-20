/**
 * Single Page Bootstrapping for Laravel + Inertia + React
 * 
 * This file implements Single Page Bootstrapping to optimize performance
 * by creating a persistent React root and avoiding re-initialization
 * on every page navigation.
 */

import { createInertiaApp } from '@inertiajs/react';
import { router } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../contexts/ThemeContext';
import { SidebarProvider } from '../contexts/SidebarContext';
import { trackBootstrap, trackNavigation } from '../utils/performance';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

// Single Page Bootstrapping State
let root = null;
let isInitialized = false;
let currentProps = null;

// Performance optimization: Pre-load common components (non-blocking)
const preloadComponents = async () => {
    // Only pre-load components that are guaranteed to exist
    const safeComponents = [
        './Layouts/Layout.jsx',
        './Components/Sidebar.jsx'
    ];
    
    // Pre-load components asynchronously without blocking
    safeComponents.forEach(async (component) => {
        try {
            await import(component);
            if (import.meta.env.DEV) {
                console.log(`✅ Pre-loaded: ${component}`);
            }
        } catch (error) {
            // Log error in development for debugging
            if (import.meta.env.DEV) {
                console.warn(`❌ Failed to pre-load component: ${component}`, error);
            }
        }
    });
};

// Initialize Single Page Bootstrapping
const initializeApp = () => {
    if (isInitialized) return;

    // Track bootstrap performance
    const bootstrapTracker = trackBootstrap();

    createInertiaApp({
        title: (title) => `${title} - ${appName}`,
        resolve: (name) => {
            try {
                return resolvePageComponent(
                    `./Pages/${name}.jsx`,
                    import.meta.glob('./Pages/**/*.jsx', { eager: false }),
                );
            } catch (error) {
                console.error(`Failed to resolve page: ${name}`, error);
                // Fallback to a default page or throw a more descriptive error
                throw new Error(`Page not found: ${name}. Please check if the file exists at ./Pages/${name}.jsx`);
            }
        },
        setup({ el, App, props }) {
            // Track navigation performance
            const navigationTracker = trackNavigation();
            
            // Create persistent root only once
            if (!root) {
                root = createRoot(el);
                isInitialized = true;
                
                // Pre-load components for better performance (non-blocking)
                preloadComponents().catch(error => {
                    console.warn('Component pre-loading failed:', error);
                });
                
                // End bootstrap tracking
                bootstrapTracker.end();
            }

            // Store current props for debugging
            currentProps = props;

            // Render with persistent root - no re-creation
            root.render(
                <ThemeProvider>
                    <SidebarProvider>
                        <App {...props} />
                    </SidebarProvider>
                </ThemeProvider>
            );
            
            // End navigation tracking
            navigationTracker.end();
        },
        progress: {
            color: '#3B82F6',
            showSpinner: true,
            delay: 0,
            includeCSS: true,
            showDelay: 0,
        },
    });
};

// Export for debugging and monitoring
export const getBootstrapState = () => ({
    isInitialized,
    hasRoot: !!root,
    currentProps
});

// Initialize the app
initializeApp();
