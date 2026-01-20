import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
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
    const [filterSearchTerms, setFilterSearchTerms] = useState({});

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
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                        placeholder={searchPlaceholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                        className="pl-10"
                    />
                </div>
                <Button onClick={handleSearch} variant="outline" className="shrink-0">
                    <Search className="mr-2 h-4 w-4" />
                    Search
                </Button>
            </div>
            
            {/* Additional Filters */}
            {additionalFilters.map((filter, index) => {
                // If filter is searchable, use Select component with search
                if (filter.searchable) {
                    const filterSearchKey = `filter_${filter.key}`;
                    const filterSearchTerm = filterSearchTerms[filterSearchKey] || '';
                    
                    return (
                        <Select
                            key={index}
                            value={filters[filter.key] || filter.defaultValue || 'all'}
                            onValueChange={(value) => {
                                setFilterSearchTerms(prev => ({ ...prev, [filterSearchKey]: '' }));
                                handleFilterChange(filter.key, value);
                            }}
                        >
                            <SelectTrigger className={selectClassName}>
                                <SelectValue placeholder={filter.defaultLabel || `All ${filter.label}`}>
                                    {filters[filter.key] && filters[filter.key] !== 'all' && filters[filter.key] !== filter.defaultValue ? (
                                        filter.options.find(opt => opt.value === filters[filter.key])?.label || filters[filter.key]
                                    ) : (
                                        filter.defaultLabel || `All ${filter.label}`
                                    )}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="max-h-[400px]">
                                <div 
                                    className="sticky top-0 p-3 border-b bg-background z-10 shadow-sm" 
                                    onClick={(e) => e.stopPropagation()}
                                    onMouseDown={(e) => e.stopPropagation()}
                                >
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            type="text"
                                            placeholder={`Search ${filter.label.toLowerCase()}...`}
                                            className="pl-9 h-9"
                                            value={filterSearchTerm}
                                            onChange={(e) => setFilterSearchTerms(prev => ({ ...prev, [filterSearchKey]: e.target.value }))}
                                            onClick={(e) => e.stopPropagation()}
                                            onMouseDown={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => {
                                                e.stopPropagation();
                                                if (e.key === 'Escape') {
                                                    setFilterSearchTerms(prev => ({ ...prev, [filterSearchKey]: '' }));
                                                }
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                </div>
                                <div className="p-1">
                                    <SelectItem value={filter.defaultValue || 'all'} className="cursor-pointer">
                                        <div className="flex items-center py-1.5">
                                            <span className="font-medium">{filter.defaultLabel || `All ${filter.label}`}</span>
                                        </div>
                                    </SelectItem>
                                    {(() => {
                                        const searchLower = filterSearchTerm.toLowerCase();
                                        const filtered = filter.options.filter(option => 
                                            !searchLower || 
                                            option.label?.toLowerCase().includes(searchLower) ||
                                            option.value?.toLowerCase().includes(searchLower) ||
                                            (option.customer_name && option.customer_name.toLowerCase().includes(searchLower))
                                        );
                                        
                                        if (filtered.length === 0 && filterSearchTerm) {
                                            return (
                                                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                                                    No results found
                                                </div>
                                            );
                                        }
                                        
                                        return filtered.map((option) => (
                                            <SelectItem 
                                                key={option.value} 
                                                value={option.value}
                                                className="cursor-pointer"
                                            >
                                                {option.customer_name ? (
                                                    <div className="flex flex-col py-1.5 min-w-0">
                                                        <span className="font-mono text-sm font-medium leading-tight">
                                                            {option.label}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground mt-1 leading-tight truncate">
                                                            {option.customer_name}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center py-1.5">
                                                        <span>{option.label}</span>
                                                    </div>
                                                )}
                                            </SelectItem>
                                        ));
                                    })()}
                                </div>
                            </SelectContent>
                        </Select>
                    );
                }
                
                // Regular select for non-searchable filters
                return (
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
                );
            })}
            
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
        </div>
    );
}
