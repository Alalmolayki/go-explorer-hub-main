// Core interfaces for Gene Ontology system

export type Namespace = 'biological_process' | 'molecular_function' | 'cellular_component';

export interface IGoTerm {
  id: string;
  name: string;
  namespace: Namespace;
  definition?: string;
  parents: string[];   // is_a relationships
  children: string[];  // inverse of is_a
  synonyms: string[];
  isObsolete: boolean;
}

export interface IAnnotation {
  db: string;
  dbObjectId: string;
  dbObjectSymbol: string;  // gene symbol
  qualifier: string;
  goId: string;
  reference: string;
  evidenceCode: string;
  aspect: string;  // P, F, C
  dbObjectName: string;
  taxon: string;
}

export interface ISimilarityResult {
  geneA: string;
  geneB: string;
  score: number;
  sharedTerms: string[];
  totalTerms: number;
}

export interface ParsedOntology {
  terms: Map<string, IGoTerm>;
  roots: string[];  // root term IDs
}

export interface ParsedAnnotations {
  annotations: IAnnotation[];
  geneToTerms: Map<string, Set<string>>;
  termToGenes: Map<string, Set<string>>;
}

export interface GOASData {
  ontology: ParsedOntology | null;
  annotations: ParsedAnnotations | null;
}
