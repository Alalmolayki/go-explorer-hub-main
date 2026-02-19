import { type IAnnotation, type ParsedAnnotations } from './types';

/**
 * Parser for GAF (Gene Association Format) files.
 * Standard GAF 2.x has 15-17 tab-separated columns.
 */
export class GafParser {
  parse(content: string): ParsedAnnotations {
    const annotations: IAnnotation[] = [];
    const geneToTerms = new Map<string, Set<string>>();
    const termToGenes = new Map<string, Set<string>>();

    const lines = content.split('\n');

    for (const line of lines) {
      if (line.startsWith('!') || line.trim() === '') continue;

      const cols = line.split('\t');
      if (cols.length < 15) continue;

      const annotation: IAnnotation = {
        db: cols[0],
        dbObjectId: cols[1],
        dbObjectSymbol: cols[2],
        qualifier: cols[3],
        goId: cols[4],
        reference: cols[5],
        evidenceCode: cols[6],
        aspect: cols[8],
        dbObjectName: cols[9],
        taxon: cols[12],
      };

      annotations.push(annotation);

      const gene = annotation.dbObjectSymbol;
      const goId = annotation.goId;

      if (!geneToTerms.has(gene)) geneToTerms.set(gene, new Set());
      geneToTerms.get(gene)!.add(goId);

      if (!termToGenes.has(goId)) termToGenes.set(goId, new Set());
      termToGenes.get(goId)!.add(gene);
    }

    return { annotations, geneToTerms, termToGenes };
  }
}
