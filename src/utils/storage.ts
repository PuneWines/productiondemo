import { IndentItem, User } from '../types';

const STORAGE_KEYS = {
  USER: 'purchase_app_user',
  INDENTS: 'purchase_app_indents',
};

export const storageUtils = {
  // User management
  getCurrentUser: (): User | null => {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  },

  setCurrentUser: (user: User): void => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },

  clearCurrentUser: (): void => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },

  // Indent management
  getIndents: (): IndentItem[] => {
    const indents = localStorage.getItem(STORAGE_KEYS.INDENTS);
    return indents ? JSON.parse(indents) : [];
  },

  saveIndents: (indents: IndentItem[]): void => {
    localStorage.setItem(STORAGE_KEYS.INDENTS, JSON.stringify(indents));
  },

  addIndent: (indent: IndentItem): void => {
    const indents = storageUtils.getIndents();
    indents.push(indent);
    storageUtils.saveIndents(indents);
  },

  updateIndent: (indentId: string, updates: Partial<IndentItem>): void => {
    const indents = storageUtils.getIndents();
    const index = indents.findIndex(indent => indent.id === indentId);
    if (index !== -1) {
      indents[index] = { ...indents[index], ...updates };
      storageUtils.saveIndents(indents);
    }
  },

  generateIndentNumber: (): string => {
    const indents = storageUtils.getIndents();
    const year = new Date().getFullYear();
    const count = indents.length + 1;
    return `IND${year}${count.toString().padStart(4, '0')}`;
  },

  getNextSerialNumber: (): number => {
    const indents = storageUtils.getIndents();
    return indents.length + 1;
  },
};