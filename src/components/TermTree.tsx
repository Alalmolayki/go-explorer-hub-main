import React, { useState } from 'react';
import { ChevronRight, ChevronDown, GitBranch } from 'lucide-react';
import type { IGoTerm, ParsedOntology, ParsedAnnotations } from '../models/types';

interface TermTreeProps {
  ontology: ParsedOntology;
  annotations?: ParsedAnnotations | null;
  selectedTermId?: string;
  onSelectTerm: (term: IGoTerm) => void;
}

const NAMESPACE_COLORS: Record<string, string> = {
  biological_process: 'namespace-bp',
  molecular_function: 'namespace-mf',
  cellular_component: 'namespace-cc',
};

const TreeNode: React.FC<{
  termId: string;
  ontology: ParsedOntology;
  annotations?: ParsedAnnotations | null;
  depth: number;
  selectedId?: string;
  onSelect: (term: IGoTerm) => void;
}> = ({ termId, ontology, annotations, depth, selectedId, onSelect }) => {
  const [expanded, setExpanded] = useState(depth < 1);
  const term = ontology.terms.get(termId);
  if (!term) return null;

  const hasChildren = term.children.length > 0;
  const geneCount = annotations?.termToGenes.get(termId)?.size ?? 0;
  const isSelected = selectedId === termId;
  const colorClass = NAMESPACE_COLORS[term.namespace] || '';

  return (
    <div className="animate-fade-in" style={{ animationDelay: `${depth * 20}ms` }}>
      <button
        onClick={() => { onSelect(term); if (hasChildren) setExpanded(!expanded); }}
        className={`w-full text-left flex items-center gap-1.5 py-1 px-2 rounded-sm text-sm hover:bg-muted/60 transition-colors ${isSelected ? 'bg-primary/10 font-medium' : ''}`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
      >
        {hasChildren ? (
          expanded ? <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <span className={`font-mono text-[11px] ${colorClass}`}>{term.id}</span>
        <span className="truncate">{term.name}</span>
        {geneCount > 0 && (
          <span className="ml-auto shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-secondary text-muted-foreground font-mono">{geneCount}</span>
        )}
      </button>
      {expanded && hasChildren && (
        <div>
          {term.children.slice(0, 50).map(childId => (
            <TreeNode key={childId} termId={childId} ontology={ontology} annotations={annotations} depth={depth + 1} selectedId={selectedId} onSelect={onSelect} />
          ))}
          {term.children.length > 50 && (
            <p className="text-xs text-muted-foreground pl-8 py-1">...and {term.children.length - 50} more</p>
          )}
        </div>
      )}
    </div>
  );
};

export const TermTree: React.FC<TermTreeProps> = ({ ontology, annotations, selectedTermId, onSelectTerm }) => {
  return (
    <div className="text-sm">
      <div className="flex items-center gap-2 mb-3 px-2">
        <GitBranch className="h-4 w-4 text-primary" />
        <h3 className="font-semibold text-sm">Ontology Hierarchy</h3>
        <span className="text-xs text-muted-foreground ml-auto">{ontology.terms.size.toLocaleString()} terms</span>
      </div>
      <div className="max-h-[500px] overflow-y-auto">
        {ontology.roots.map(rootId => (
          <TreeNode key={rootId} termId={rootId} ontology={ontology} annotations={annotations} depth={0} selectedId={selectedTermId} onSelect={onSelectTerm} />
        ))}
      </div>
    </div>
  );
};
