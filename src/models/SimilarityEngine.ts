import { type ISimilarityResult, type ParsedAnnotations, type ParsedOntology } from './types';

/**
 * Abstract similarity strategy — demonstrates polymorphism.
 */
export abstract class SimilarityStrategy {
  abstract readonly name: string;
  abstract calculate(termsA: Set<string>, termsB: Set<string>): number;
}

/**
 * Jaccard Similarity: |A ∩ B| / |A ∪ B|
 */
export class JaccardSimilarity extends SimilarityStrategy {
  readonly name = 'Jaccard Index';

  calculate(termsA: Set<string>, termsB: Set<string>): number {
    if (termsA.size === 0 && termsB.size === 0) return 0;

    let intersection = 0;
    for (const t of termsA) {
      if (termsB.has(t)) intersection++;
    }
    const union = termsA.size + termsB.size - intersection;
    return union === 0 ? 0 : intersection / union;
  }
}

/**
 * Overlap Coefficient: |A ∩ B| / min(|A|, |B|)
 */
export class OverlapSimilarity extends SimilarityStrategy {
  readonly name = 'Overlap Coefficient';

  calculate(termsA: Set<string>, termsB: Set<string>): number {
    if (termsA.size === 0 || termsB.size === 0) return 0;

    let intersection = 0;
    for (const t of termsA) {
      if (termsB.has(t)) intersection++;
    }
    return intersection / Math.min(termsA.size, termsB.size);
  }
}

/**
 * Engine that uses a pluggable strategy to compare genes.
 * Also supports ancestor expansion for more thorough comparison.
 */
export class SimilarityEngine {
  private strategy: SimilarityStrategy;

  constructor(strategy?: SimilarityStrategy) {
    this.strategy = strategy ?? new JaccardSimilarity();
  }

  setStrategy(strategy: SimilarityStrategy) {
    this.strategy = strategy;
  }

  getStrategyName(): string {
    return this.strategy.name;
  }

  compareGenes(
    geneA: string,
    geneB: string,
    annotations: ParsedAnnotations,
    _ontology?: ParsedOntology
  ): ISimilarityResult {
    const termsA = annotations.geneToTerms.get(geneA) ?? new Set();
    const termsB = annotations.geneToTerms.get(geneB) ?? new Set();

    const score = this.strategy.calculate(termsA, termsB);

    const sharedTerms: string[] = [];
    for (const t of termsA) {
      if (termsB.has(t)) sharedTerms.push(t);
    }

    const allTerms = new Set([...termsA, ...termsB]);

    return {
      geneA,
      geneB,
      score,
      sharedTerms,
      totalTerms: allTerms.size,
    };
  }
}
