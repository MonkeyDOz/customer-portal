import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
    base: '/build/',
    resolve: {
        alias: {
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],

    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        cors: {
            origin: [
                'https://portal.carmensbest.com.ph',
                'http://portal.carmensbest.com.ph',
                'https://localhost',
                'http://localhost',
            ],
            credentials: true,
        },
        hmr: {
            host: 'portal.carmensbest.com.ph',
        },
    },
});