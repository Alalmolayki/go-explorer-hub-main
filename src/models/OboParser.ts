import { type IGoTerm, type Namespace, type ParsedOntology } from './types';

/**
 * Parser for OBO format ontology files.
 * Detects [Term] blocks and extracts id, name, namespace, is_a, def, synonym.
 */
export class OboParser {
  parse(content: string): ParsedOntology {
    const terms = new Map<string, IGoTerm>();
    const blocks = content.split(/\n\[Term\]\n/);

    // Skip header (first block before any [Term])
    for (let i = 1; i < blocks.length; i++) {
      const term = this.parseBlock(blocks[i]);
      if (term && !term.isObsolete) {
        terms.set(term.id, term);
      }
    }

    // Build children from parent references
    for (const term of terms.values()) {
      for (const parentId of term.parents) {
        const parent = terms.get(parentId);
        if (parent && !parent.children.includes(term.id)) {
          parent.children.push(term.id);
        }
      }
    }

    // Find roots (terms with no parents)
    const roots = Array.from(terms.values())
      .filter(t => t.parents.length === 0)
      .map(t => t.id);

    return { terms, roots };
  }

  private parseBlock(block: string): IGoTerm | null {
    const lines = block.split('\n');
    let id = '';
    let name = '';
    let namespace: Namespace = 'biological_process';
    let definition = '';
    const parents: string[] = [];
    const synonyms: string[] = [];
    let isObsolete = false;

    for (const line of lines) {
      if (line.startsWith('[')) break; // next block type

      if (line.startsWith('id: ')) {
        id = line.substring(4).trim();
      } else if (line.startsWith('name: ')) {
        name = line.substring(6).trim();
      } else if (line.startsWith('namespace: ')) {
        const ns = line.substring(11).trim();
        if (ns === 'biological_process' || ns === 'molecular_function' || ns === 'cellular_component') {
          namespace = ns;
        }
      } else if (line.startsWith('def: ')) {
        const match = line.match(/^def: "(.+?)"/);
        if (match) definition = match[1];
      } else if (line.startsWith('is_a: ')) {
        const parentId = line.substring(6).split('!')[0].trim();
        parents.push(parentId);
      } else if (line.startsWith('synonym: ')) {
        const match = line.match(/^synonym: "(.+?)"/);
        if (match) synonyms.push(match[1]);
      } else if (line.startsWith('is_obsolete: true')) {
        isObsolete = true;
      }
    }

    if (!id || !name) return null;

    return { id, name, namespace, definition, parents, children: [], synonyms, isObsolete };
  }
}
