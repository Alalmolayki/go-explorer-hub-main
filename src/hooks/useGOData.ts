import { useState, useCallback } from 'react';
import type { GOASData, ParsedOntology, ParsedAnnotations, IGoTerm } from '../models/types';
import { OboParser } from '../models/OboParser';
import { GafParser } from '../models/GafParser';

export function useGOData() {
  const [data, setData] = useState<GOASData>({ ontology: null, annotations: null });
  const [loading, setLoading] = useState<{ obo: boolean; gaf: boolean }>({ obo: false, gaf: false });
  const [error, setError] = useState<string | null>(null);

  const loadObo = useCallback(async (file: File) => {
    setLoading(prev => ({ ...prev, obo: true }));
    setError(null);
    try {
      const content = await file.text();
      const parser = new OboParser();
      const ontology = parser.parse(content);
      setData(prev => ({ ...prev, ontology }));
    } catch (e) {
      setError(`OBO parsing error: ${(e as Error).message}`);
    } finally {
      setLoading(prev => ({ ...prev, obo: false }));
    }
  }, []);

  const loadGaf = useCallback(async (file: File) => {
    setLoading(prev => ({ ...prev, gaf: true }));
    setError(null);
    try {
      const content = await file.text();
      const parser = new GafParser();
      const annotations = parser.parse(content);
      setData(prev => ({ ...prev, annotations }));
    } catch (e) {
      setError(`GAF parsing error: ${(e as Error).message}`);
    } finally {
      setLoading(prev => ({ ...prev, gaf: false }));
    }
  }, []);

  const getTermsByNamespace = useCallback((ns: string): IGoTerm[] => {
    if (!data.ontology) return [];
    return Array.from(data.ontology.terms.values()).filter(t => t.namespace === ns);
  }, [data.ontology]);

  const searchTerms = useCallback((query: string): IGoTerm[] => {
    if (!data.ontology || !query.trim()) return [];
    const q = query.toLowerCase();
    const results: IGoTerm[] = [];
    for (const term of data.ontology.terms.values()) {
      if (
        term.id.toLowerCase().includes(q) ||
        term.name.toLowerCase().includes(q)
      ) {
        results.push(term);
        if (results.length >= 50) break;
      }
    }
    return results;
  }, [data.ontology]);

  const getGenesForTerm = useCallback((termId: string): string[] => {
    if (!data.annotations) return [];
    const genes = data.annotations.termToGenes.get(termId);
    return genes ? Array.from(genes) : [];
  }, [data.annotations]);

  const getTermsForGene = useCallback((gene: string): string[] => {
    if (!data.annotations) return [];
    const terms = data.annotations.geneToTerms.get(gene);
    return terms ? Array.from(terms) : [];
  }, [data.annotations]);

  const getAllGenes = useCallback((): string[] => {
    if (!data.annotations) return [];
    return Array.from(data.annotations.geneToTerms.keys()).sort();
  }, [data.annotations]);

  return {
    data,
    loading,
    error,
    loadObo,
    loadGaf,
    getTermsByNamespace,
    searchTerms,
    getGenesForTerm,
    getTermsForGene,
    getAllGenes,
  };
}
