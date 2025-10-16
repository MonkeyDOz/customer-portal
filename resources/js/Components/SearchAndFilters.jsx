import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export default function SearchAndFilters({ 
    routeName, 
    filters = {}, 
    searchPlaceholder = "Search...",
    showPerPage = true,
    additionalFilters = []
}) {
    const { theme } = useTheme();
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [perPage, setPerPage] = useState(filters.per_page || 15);

    const handleSearch = () => {
        router.get(route(routeName), {
            ...filters,
            search: searchTerm,
            per_page: perPage,
            page: 1
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const handlePerPageChange = (newPerPage) => {
        setPerPage(newPerPage);
        router.get(route(routeName), {
            ...filters,
            search: searchTerm,
            per_page: newPerPage,
            page: 1
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const handleFilterChange = (filterKey, value) => {
        router.get(route(routeName), {
            ...filters,
            [filterKey]: value,
            search: searchTerm,
            per_page: perPage,
            page: 1
        }, {
            preserveState: true,
            preserveScroll: true
        });
    };

    const selectClassName = `px-3 py-2 border rounded-md focus:outline-none focus:ring-2 transition-colors ${
        theme === 'dark'
            ? 'border-slate-600 bg-slate-800 text-slate-200 focus:ring-blue-400'
            : 'border-gray-300 bg-white text-gray-900 focus:ring-blue-500'
    }`;

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder={searchPlaceholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="pl-10"
                    />
                </div>
            </div>
            
            {/* Additional Filters */}
            {additionalFilters.map((filter, index) => (
                <select
                    key={index}
                    value={filters[filter.key] || filter.defaultValue || 'all'}
                    onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                    className={selectClassName}
                >
                    <option value={filter.defaultValue || 'all'}>{filter.defaultLabel || `All ${filter.label}`}</option>
                    {filter.options.map(option => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            ))}
            
            {showPerPage && (
                <select
                    value={perPage}
                    onChange={(e) => handlePerPageChange(parseInt(e.target.value))}
                    className={selectClassName}
                >
                    <option value={10}>10 per page</option>
                    <option value={15}>15 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                </select>
            )}
            
            <Button onClick={handleSearch} variant="outline">
                <Search className="mr-2 h-4 w-4" />
                Search
            </Button>
        </div>
    );
}
