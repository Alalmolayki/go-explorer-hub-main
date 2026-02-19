import React, { useState, useMemo } from 'react';
import { GitCompareArrows, ArrowRightLeft } from 'lucide-react';
import type { ParsedAnnotations, ParsedOntology, ISimilarityResult } from '../models/types';
import { SimilarityEngine, JaccardSimilarity, OverlapSimilarity } from '../models/SimilarityEngine';

interface ComparisonToolProps {
  annotations: ParsedAnnotations;
  ontology?: ParsedOntology | null;
  allGenes: string[];
}

export const ComparisonTool: React.FC<ComparisonToolProps> = ({ annotations, ontology, allGenes }) => {
  const [geneA, setGeneA] = useState('');
  const [geneB, setGeneB] = useState('');
  const [strategy, setStrategy] = useState<'jaccard' | 'overlap'>('jaccard');
  const [result, setResult] = useState<ISimilarityResult | null>(null);
  const [searchA, setSearchA] = useState('');
  const [searchB, setSearchB] = useState('');

  const filteredGenesA = useMemo(() => {
    if (!searchA) return [];
    const q = searchA.toLowerCase();
    return allGenes.filter(g => g.toLowerCase().includes(q)).slice(0, 20);
  }, [searchA, allGenes]);

  const filteredGenesB = useMemo(() => {
    if (!searchB) return [];
    const q = searchB.toLowerCase();
    return allGenes.filter(g => g.toLowerCase().includes(q)).slice(0, 20);
  }, [searchB, allGenes]);

  const compare = () => {
    if (!geneA || !geneB) return;
    const engine = new SimilarityEngine(strategy === 'jaccard' ? new JaccardSimilarity() : new OverlapSimilarity());
    const res = engine.compareGenes(geneA, geneB, annotations, ontology ?? undefined);
    setResult(res);
  };

  const scoreColor = (score: number) => {
    if (score >= 0.7) return 'text-accent';
    if (score >= 0.3) return 'text-highlight';
    return 'text-destructive';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-1">
        <GitCompareArrows className="h-4 w-4 text-primary" />
        <h3 className="font-semibold text-sm">Gene Similarity Comparison</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-start">
        {/* Gene A */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Gene A</label>
          <input
            type="text"
            value={geneA || searchA}
            onChange={e => { setSearchA(e.target.value); setGeneA(''); }}
            placeholder="Search gene..."
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {filteredGenesA.length > 0 && !geneA && (
            <div className="max-h-32 overflow-y-auto rounded border border-border divide-y divide-border">
              {filteredGenesA.map(g => (
                <button key={g} onClick={() => { setGeneA(g); setSearchA(''); }} className="w-full text-left px-3 py-1.5 text-xs font-mono hover:bg-muted/50 transition-colors">{g}</button>
              ))}
            </div>
          )}
          {geneA && <p className="text-xs text-accent font-mono">Selected: {geneA}</p>}
        </div>

        <div className="flex items-center justify-center pt-6">
          <ArrowRightLeft className="h-5 w-5 text-muted-foreground" />
        </div>

        {/* Gene B */}
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Gene B</label>
          <input
            type="text"
            value={geneB || searchB}
            onChange={e => { setSearchB(e.target.value); setGeneB(''); }}
            placeholder="Search gene..."
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm font-mono focus:outline-none focus:ring-2 focus:ring-ring"
          />
          {filteredGenesB.length > 0 && !geneB && (
            <div className="max-h-32 overflow-y-auto rounded border border-border divide-y divide-border">
              {filteredGenesB.map(g => (
                <button key={g} onClick={() => { setGeneB(g); setSearchB(''); }} className="w-full text-left px-3 py-1.5 text-xs font-mono hover:bg-muted/50 transition-colors">{g}</button>
              ))}
            </div>
          )}
          {geneB && <p className="text-xs text-accent font-mono">Selected: {geneB}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex gap-2">
          <button onClick={() => setStrategy('jaccard')} className={`text-xs px-3 py-1 rounded-full transition-colors ${strategy === 'jaccard' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>Jaccard</button>
          <button onClick={() => setStrategy('overlap')} className={`text-xs px-3 py-1 rounded-full transition-colors ${strategy === 'overlap' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>Overlap</button>
        </div>
        <button
          onClick={compare}
          disabled={!geneA || !geneB}
          className="ml-auto px-4 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
        >
          Compare
        </button>
      </div>

      {result && (
        <div className="animate-fade-in rounded-lg border border-border p-4 surface-elevated space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Similarity Score</span>
            <span className={`text-2xl font-bold font-mono ${scoreColor(result.score)}`}>{(result.score * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2">
            <div className="h-2 rounded-full bg-primary transition-all duration-500" style={{ width: `${result.score * 100}%` }} />
          </div>
          <div className="grid grid-cols-3 gap-3 text-center text-xs">
            <div className="p-2 rounded bg-code">
              <p className="text-muted-foreground">Shared Terms</p>
              <p className="font-mono font-bold text-lg">{result.sharedTerms.length}</p>
            </div>
            <div className="p-2 rounded bg-code">
              <p className="text-muted-foreground">Total Terms</p>
              <p className="font-mono font-bold text-lg">{result.totalTerms}</p>
            </div>
            <div className="p-2 rounded bg-code">
              <p className="text-muted-foreground">Strategy</p>
              <p className="font-mono font-bold text-sm mt-1">{strategy === 'jaccard' ? 'Jaccard' : 'Overlap'}</p>
            </div>
          </div>
          {result.sharedTerms.length > 0 && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">Shared GO Terms:</p>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto">
                {result.sharedTerms.map(t => (
                  <span key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 font-mono">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
