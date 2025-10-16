import React from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ 
    pagination, 
    routeName, 
    filters = {}, 
    className = "" 
}) {
    if (!pagination || pagination.last_page <= 1) {
        return null;
    }

    const handlePageChange = (page) => {
        router.get(route(routeName), {
            ...filters,
            page: page,
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const generatePageNumbers = () => {
        const pages = [];
        const current = pagination.current_page;
        const last = pagination.last_page;
        
        if (last <= 7) {
            // Show all pages if 7 or fewer
            for (let i = 1; i <= last; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);
            
            if (current > 4) {
                pages.push('...');
            }
            
            // Show pages around current page
            const start = Math.max(2, current - 1);
            const end = Math.min(last - 1, current + 1);
            
            for (let i = start; i <= end; i++) {
                if (!pages.includes(i)) {
                    pages.push(i);
                }
            }
            
            if (current < last - 3) {
                pages.push('...');
            }
            
            // Always show last page
            if (last > 1) {
                pages.push(last);
            }
        }
        
        return pages;
    };

    return (
        <div className={`flex items-center justify-between ${className}`}>
            <div className="text-sm text-muted-foreground">
                Showing {pagination.from} to {pagination.to} of {pagination.total} results
            </div>
            
            <div className="flex items-center space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                    disabled={pagination.current_page === 1}
                >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                </Button>
                
                {/* Page Numbers */}
                <div className="flex items-center space-x-1">
                    {generatePageNumbers().map((pageNum, index) => (
                        <React.Fragment key={index}>
                            {pageNum === '...' ? (
                                <span className="px-2 py-1 text-muted-foreground">...</span>
                            ) : (
                                <Button
                                    variant={pageNum === pagination.current_page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => handlePageChange(pageNum)}
                                    className="w-8 h-8 p-0"
                                >
                                    {pageNum}
                                </Button>
                            )}
                        </React.Fragment>
                    ))}
                </div>
                
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.current_page + 1)}
                    disabled={pagination.current_page === pagination.last_page}
                >
                    Next
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
