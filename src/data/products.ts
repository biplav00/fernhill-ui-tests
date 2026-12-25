import { randomUUID } from 'node:crypto';

export type NewProduct = { name: string; priceCents?: number; stock?: number };
export type TestProduct = { id: number; name: string };

/** In no other product, so a search for it finds only the products a test made. */
export const uniqueWord = () => randomUUID();

export const categories = ['Fixings', 'Garden', 'Hand tools', 'Paint', 'Storage'];
