import React, { useState, useMemo } from 'react';
import { Search, Filter } from 'lucide-react';
import type { IGoTerm, Namespace } from '../models/types';

interface TermSearchProps {
  searchTerms: (q: string) => IGoTerm[];
  onSelectTerm: (term: IGoTerm) => void;
  disabled?: boolean;
}

const NAMESPACE_LABELS: Record<Namespace, { label: string; code: string; className: string }> = {
  biological_process: { label: 'Biological Process', code: 'BP', className: 'bg-namespace-bp text-white' },
  molecular_function: { label: 'Molecular Function', code: 'MF', className: 'bg-namespace-mf text-white' },
  cellular_component: { label: 'Cellular Component', code: 'CC', className: 'bg-namespace-cc text-white' },
};

export const TermSearch: React.FC<TermSearchProps> = ({ searchTerms, onSelectTerm, disabled }) => {
  const [query, setQuery] = useState('');
  const [filterNs, setFilterNs] = useState<Namespace | ''>('');

  const results = useMemo(() => {
    const all = searchTerms(query);
    if (!filterNs) return all;
    return all.filter(t => t.namespace === filterNs);
  }, [query, filterNs, searchTerms]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={disabled ? 'Load an OBO file first...' : 'Search GO terms (e.g., GO:0008150 or "apoptosis")...'}
          value={query}
          onChange={e => setQuery(e.target.value)}
          disabled={disabled}
          className="w-full pl-10 pr-4 py-2.5 rounded-md border border-input bg-background text-sm font-mono placeholder:font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
        />
      </div>

      <div className="flex gap-2 items-center">
        <Filter className="h-3.5 w-3.5 text-muted-foreground" />
        <button onClick={() => setFilterNs('')} className={`px-2 py-0.5 text-xs rounded-full transition-colors ${!filterNs ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>All</button>
        {(Object.entries(NAMESPACE_LABELS) as [Namespace, typeof NAMESPACE_LABELS[Namespace]][]).map(([ns, info]) => (
          <button key={ns} onClick={() => setFilterNs(ns)} className={`px-2 py-0.5 text-xs rounded-full transition-colors ${filterNs === ns ? info.className : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>
            {info.code}
          </button>
        ))}
      </div>

      {query.trim() && (
        <div className="max-h-72 overflow-y-auto rounded-md border border-border divide-y divide-border">
          {results.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground text-center">No terms found.</p>
          ) : (
            results.map(term => {
              const nsInfo = NAMESPACE_LABELS[term.namespace];
              return (
                <button
                  key={term.id}
                  onClick={() => onSelectTerm(term)}
                  className="w-full text-left px-4 py-2.5 hover:bg-muted/50 transition-colors flex items-center gap-3"
                >
                  <span className={`shrink-0 px-1.5 py-0.5 text-[10px] font-bold rounded ${nsInfo.className}`}>{nsInfo.code}</span>
                  <div className="min-w-0">
                    <span className="font-mono text-xs text-muted-foreground">{term.id}</span>
                    <p className="text-sm truncate">{term.name}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
