import React from 'react';
import { ArrowUpRight, ArrowDownRight, Tag, Users, BookOpen } from 'lucide-react';
import type { IGoTerm, ParsedOntology, ParsedAnnotations } from '../models/types';

interface TermDetailProps {
  term: IGoTerm;
  ontology: ParsedOntology;
  annotations?: ParsedAnnotations | null;
  onNavigate: (term: IGoTerm) => void;
}

const NS_BADGE: Record<string, { label: string; className: string }> = {
  biological_process: { label: 'Biological Process', className: 'bg-namespace-bp' },
  molecular_function: { label: 'Molecular Function', className: 'bg-namespace-mf' },
  cellular_component: { label: 'Cellular Component', className: 'bg-namespace-cc' },
};

export const TermDetail: React.FC<TermDetailProps> = ({ term, ontology, annotations, onNavigate }) => {
  const nsInfo = NS_BADGE[term.namespace];
  const genes = annotations?.termToGenes.get(term.id);
  const geneList = genes ? Array.from(genes).sort() : [];

  const parentTerms = term.parents.map(id => ontology.terms.get(id)).filter(Boolean) as IGoTerm[];
  const childTerms = term.children.map(id => ontology.terms.get(id)).filter(Boolean) as IGoTerm[];

  return (
    <div className="animate-fade-in space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <span className={`px-2 py-0.5 text-[11px] font-bold rounded text-white ${nsInfo.className}`}>{nsInfo.label}</span>
        </div>
        <h2 className="text-lg font-semibold leading-tight">{term.name}</h2>
        <p className="font-mono text-sm text-muted-foreground mt-1">{term.id}</p>
        {term.definition && (
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{term.definition}</p>
        )}
      </div>

      {/* Parents */}
      {parentTerms.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            <ArrowUpRight className="h-3.5 w-3.5" /> Parent Terms ({parentTerms.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {parentTerms.map(p => (
              <button key={p.id} onClick={() => onNavigate(p)} className="text-xs px-2.5 py-1 rounded-md bg-secondary hover:bg-secondary/80 transition-colors font-mono">
                {p.id} <span className="font-sans text-muted-foreground">— {p.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Children */}
      {childTerms.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            <ArrowDownRight className="h-3.5 w-3.5" /> Child Terms ({childTerms.length})
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
            {childTerms.slice(0, 30).map(c => (
              <button key={c.id} onClick={() => onNavigate(c)} className="text-xs px-2.5 py-1 rounded-md bg-secondary hover:bg-secondary/80 transition-colors font-mono">
                {c.id} <span className="font-sans text-muted-foreground">— {c.name}</span>
              </button>
            ))}
            {childTerms.length > 30 && <span className="text-xs text-muted-foreground self-center">+{childTerms.length - 30} more</span>}
          </div>
        </div>
      )}

      {/* Synonyms */}
      {term.synonyms.length > 0 && (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
            <Tag className="h-3.5 w-3.5" /> Synonyms
          </div>
          <div className="flex flex-wrap gap-1.5">
            {term.synonyms.map((s, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded-md bg-muted text-muted-foreground">{s}</span>
            ))}
          </div>
        </div>
      )}

      {/* Annotated Genes */}
      <div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-2">
          <Users className="h-3.5 w-3.5" /> Annotated Genes ({geneList.length})
        </div>
        {geneList.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No gene annotations loaded or none found for this term.</p>
        ) : (
          <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
            {geneList.slice(0, 100).map(g => (
              <span key={g} className="text-[11px] px-2 py-0.5 rounded bg-code font-mono">{g}</span>
            ))}
            {geneList.length > 100 && <span className="text-xs text-muted-foreground self-center">+{geneList.length - 100} more</span>}
          </div>
        )}
      </div>
    </div>
  );
};
