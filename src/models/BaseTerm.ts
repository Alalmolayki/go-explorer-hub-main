import { type Namespace, type IGoTerm } from './types';

/**
 * Abstract base class for GO Terms with encapsulation.
 * Demonstrates OOP principles: encapsulation via private fields,
 * with controlled access through getters.
 */
export abstract class BaseTerm implements IGoTerm {
  private _id: string;
  private _name: string;
  private _namespace: Namespace;
  private _definition: string;
  private _parents: string[];
  private _children: string[];
  private _synonyms: string[];
  private _isObsolete: boolean;

  constructor(data: Partial<IGoTerm> & { id: string; name: string; namespace: Namespace }) {
    this._id = data.id;
    this._name = data.name;
    this._namespace = data.namespace;
    this._definition = data.definition ?? '';
    this._parents = data.parents ?? [];
    this._children = data.children ?? [];
    this._synonyms = data.synonyms ?? [];
    this._isObsolete = data.isObsolete ?? false;
  }

  get id() { return this._id; }
  get name() { return this._name; }
  get namespace() { return this._namespace; }
  get definition() { return this._definition; }
  get parents() { return [...this._parents]; }
  get children() { return [...this._children]; }
  get synonyms() { return [...this._synonyms]; }
  get isObsolete() { return this._isObsolete; }

  addChild(childId: string) {
    if (!this._children.includes(childId)) {
      this._children.push(childId);
    }
  }

  addParent(parentId: string) {
    if (!this._parents.includes(parentId)) {
      this._parents.push(parentId);
    }
  }

  /** Get display label for the namespace category */
  abstract getCategoryLabel(): string;
  
  /** Get short code (BP, MF, CC) */
  abstract getCategoryCode(): string;

  toPlain(): IGoTerm {
    return {
      id: this._id,
      name: this._name,
      namespace: this._namespace,
      definition: this._definition,
      parents: [...this._parents],
      children: [...this._children],
      synonyms: [...this._synonyms],
      isObsolete: this._isObsolete,
    };
  }
}

export class BiologicalProcess extends BaseTerm {
  constructor(data: Partial<IGoTerm> & { id: string; name: string }) {
    super({ ...data, namespace: 'biological_process' });
  }
  getCategoryLabel() { return 'Biological Process'; }
  getCategoryCode() { return 'BP'; }
}

export class MolecularFunction extends BaseTerm {
  constructor(data: Partial<IGoTerm> & { id: string; name: string }) {
    super({ ...data, namespace: 'molecular_function' });
  }
  getCategoryLabel() { return 'Molecular Function'; }
  getCategoryCode() { return 'MF'; }
}

export class CellularComponent extends BaseTerm {
  constructor(data: Partial<IGoTerm> & { id: string; name: string }) {
    super({ ...data, namespace: 'cellular_component' });
  }
  getCategoryLabel() { return 'Cellular Component'; }
  getCategoryCode() { return 'CC'; }
}

export function createTerm(data: Partial<IGoTerm> & { id: string; name: string; namespace: Namespace }): BaseTerm {
  switch (data.namespace) {
    case 'biological_process': return new BiologicalProcess(data);
    case 'molecular_function': return new MolecularFunction(data);
    case 'cellular_component': return new CellularComponent(data);
  }
}
