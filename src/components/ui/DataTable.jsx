import { useState, useMemo } from 'react';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

export default function DataTable({ columns, data, actions, searchable = true, pageSize = 10 }) {
    const [search, setSearch] = useState('');
    const [sortKey, setSortKey] = useState(null);
    const [sortDir, setSortDir] = useState('asc');
    const [page, setPage] = useState(1);

    const filtered = useMemo(() => {
        if (!search) return data;
        const q = search.toLowerCase();
        return data.filter(row =>
            columns.some(col => String(row[col.accessor] || '').toLowerCase().includes(q))
        );
    }, [data, search, columns]);

    const sorted = useMemo(() => {
        if (!sortKey) return filtered;
        return [...filtered].sort((a, b) => {
            const av = a[sortKey], bv = b[sortKey];
            const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
            return sortDir === 'asc' ? cmp : -cmp;
        });
    }, [filtered, sortKey, sortDir]);

    const totalPages = Math.ceil(sorted.length / pageSize);
    const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

    const toggleSort = (accessor) => {
        if (sortKey === accessor) {
            setSortDir(d => d === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(accessor);
            setSortDir('asc');
        }
    };

    return (
        <div className="space-y-4">
            {/* Search */}
            {searchable && (
                <div className="relative max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input
                        value={search}
                        onChange={e => { setSearch(e.target.value); setPage(1); }}
                        placeholder="Search..."
                        className="lux-input w-full pl-9 pr-4 py-2.5 text-sm"
                    />
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto rounded-2xl border border-border"
                style={{ boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)' }}>
                <table className="w-full text-sm">
                    <thead>
                        <tr style={{ background: '#F8FAFC' }}>
                            {columns.map(col => (
                                <th key={col.accessor}
                                    onClick={() => toggleSort(col.accessor)}
                                    className="px-4 py-3 text-left text-[11px] font-bold text-text-muted uppercase tracking-wider cursor-pointer select-none hover:text-text-secondary transition-colors duration-150"
                                >
                                    <div className="flex items-center gap-1.5">
                                        {col.header}
                                        {sortKey === col.accessor ? (
                                            sortDir === 'asc' ? <ArrowUp className="w-3 h-3 text-primary" /> : <ArrowDown className="w-3 h-3 text-primary" />
                                        ) : (
                                            <ArrowUpDown className="w-3 h-3 opacity-30" />
                                        )}
                                    </div>
                                </th>
                            ))}
                            {actions && <th className="px-4 py-3 text-right text-[11px] font-bold text-text-muted uppercase tracking-wider">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light">
                        {paginated.map((row, i) => (
                            <tr key={row.id || i} className="lux-table-row">
                                {columns.map(col => (
                                    <td key={col.accessor} className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">
                                        {col.render ? col.render(row) : row[col.accessor]}
                                    </td>
                                ))}
                                {actions && <td className="px-4 py-3 text-right">{actions(row)}</td>}
                            </tr>
                        ))}
                        {paginated.length === 0 && (
                            <tr>
                                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-4 py-12 text-center text-text-muted text-sm">
                                    No records found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between pt-1">
                    <p className="text-xs text-text-muted">
                        Showing <span className="font-semibold text-text-secondary">{(page - 1) * pageSize + 1}</span>–<span className="font-semibold text-text-secondary">{Math.min(page * pageSize, sorted.length)}</span> of <span className="font-semibold text-text-secondary">{sorted.length}</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                            className="w-8 h-8 rounded-xl flex items-center justify-center border border-border text-text-muted hover:bg-canvas hover:text-text-secondary disabled:opacity-30 transition-all duration-200">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let p;
                            if (totalPages <= 5) p = i + 1;
                            else if (page <= 3) p = i + 1;
                            else if (page >= totalPages - 2) p = totalPages - 4 + i;
                            else p = page - 2 + i;
                            return (
                                <button key={p} onClick={() => setPage(p)}
                                    className={`w-8 h-8 rounded-xl text-xs font-bold transition-all duration-200
                    ${p === page
                                            ? 'bg-primary text-white shadow-sm'
                                            : 'text-text-muted hover:bg-canvas hover:text-text-secondary border border-transparent'
                                        }`}
                                    style={p === page ? { boxShadow: '0 2px 8px rgba(99,102,241,0.25)' } : {}}
                                >
                                    {p}
                                </button>
                            );
                        })}
                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                            className="w-8 h-8 rounded-xl flex items-center justify-center border border-border text-text-muted hover:bg-canvas hover:text-text-secondary disabled:opacity-30 transition-all duration-200">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
