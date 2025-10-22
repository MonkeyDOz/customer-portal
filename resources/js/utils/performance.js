/**
 * Performance monitoring utilities for Single Page Bootstrapping
 */

// Performance metrics tracking
const metrics = {
    bootstrapTime: 0,
    navigationCount: 0,
    averageNavigationTime: 0,
    memoryUsage: 0
};

// Track bootstrap performance
export const trackBootstrap = () => {
    const startTime = performance.now();
    
    return {
        end: () => {
            metrics.bootstrapTime = performance.now() - startTime;
            console.log(`🚀 Single Page Bootstrap completed in ${metrics.bootstrapTime.toFixed(2)}ms`);
        }
    };
};

// Track navigation performance
export const trackNavigation = () => {
    const startTime = performance.now();
    
    return {
        end: () => {
            const navigationTime = performance.now() - startTime;
            metrics.navigationCount++;
            metrics.averageNavigationTime = 
                (metrics.averageNavigationTime * (metrics.navigationCount - 1) + navigationTime) / metrics.navigationCount;
            
            console.log(`⚡ Navigation completed in ${navigationTime.toFixed(2)}ms (avg: ${metrics.averageNavigationTime.toFixed(2)}ms)`);
        }
    };
};

// Monitor memory usage
export const trackMemory = () => {
    if (performance.memory) {
        metrics.memoryUsage = performance.memory.usedJSHeapSize / 1024 / 1024; // MB
        console.log(`💾 Memory usage: ${metrics.memoryUsage.toFixed(2)}MB`);
    }
};

// Get performance metrics
export const getMetrics = () => ({
    ...metrics,
    isOptimized: metrics.bootstrapTime < 100 && metrics.averageNavigationTime < 50
});

// Performance optimization recommendations
export const getOptimizationTips = () => {
    const tips = [];
    
    if (metrics.bootstrapTime > 200) {
        tips.push('Consider code splitting for faster initial load');
    }
    
    if (metrics.averageNavigationTime > 100) {
        tips.push('Optimize component rendering and reduce re-renders');
    }
    
    if (metrics.memoryUsage > 50) {
        tips.push('Consider implementing memory cleanup for large datasets');
    }
    
    return tips;
};

// Export metrics for debugging
if (import.meta.env.DEV) {
    window.performanceMetrics = {
        getMetrics,
        getOptimizationTips,
        trackBootstrap,
        trackNavigation,
        trackMemory
    };
}
