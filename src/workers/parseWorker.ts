import { OboParser } from '../models/OboParser';
import { GafParser } from '../models/GafParser';
import type { IGoTerm, IAnnotation } from '../models/types';

// Web Worker for parsing OBO and GAF files off the main thread.

interface ParseMessage {
  type: 'obo' | 'gaf';
  content: string;
}

interface OboResult {
  type: 'obo';
  terms: [string, IGoTerm][];
  roots: string[];
}

interface GafResult {
  type: 'gaf';
  annotations: IAnnotation[];
  geneToTerms: [string, string[]][];
  termToGenes: [string, string[]][];
}

self.onmessage = (e: MessageEvent<ParseMessage>) => {
  const { type, content } = e.data;

  try {
    if (type === 'obo') {
      const parser = new OboParser();
      const result = parser.parse(content);
      const response: OboResult = {
        type: 'obo',
        terms: Array.from(result.terms.entries()),
        roots: result.roots,
      };
      self.postMessage(response);
    } else if (type === 'gaf') {
      const parser = new GafParser();
      const result = parser.parse(content);
      const response: GafResult = {
        type: 'gaf',
        annotations: result.annotations,
        geneToTerms: Array.from(result.geneToTerms.entries()).map(([k, v]) => [k, Array.from(v)]),
        termToGenes: Array.from(result.termToGenes.entries()).map(([k, v]) => [k, Array.from(v)]),
      };
      self.postMessage(response);
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: (err as Error).message });
  }
};
