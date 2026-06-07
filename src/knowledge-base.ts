/**
 * Biblical Knowledge Base
 *
 * Manages storage and retrieval of biblical documents including verses,
 * theological statements, and scholarly studies.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface BiblicalDocument {
  id: string;
  type: "verse" | "theology" | "study" | "commentary";
  text: string;
  reference?: string; // e.g., "John 3:16"
  era?: string; // e.g., "1st Century", "Reformation"
  source?: string; // Source material
  author?: string; // Author/theologian
  embedding?: number[]; // For vector search (optional)
}

export class BiblicalKnowledgeBase {
  private documents: BiblicalDocument[] = [];
  private indexedByReference: Map<string, BiblicalDocument[]> = new Map();
  private indexedByEra: Map<string, BiblicalDocument[]> = new Map();

  /**
   * Load knowledge base from JSON file
   */
  async load(dbPath?: string) {
    const path = dbPath || process.env.BIBLICAL_DB_PATH || "./data/biblical-data.json";
    const absolutePath = resolve(path);

    try {
      const content = readFileSync(absolutePath, "utf-8");
      this.documents = JSON.parse(content);
      this.buildIndices();
      console.log(`✓ Loaded ${this.documents.length} biblical documents`);
    } catch (error) {
      console.error(`Failed to load knowledge base from ${absolutePath}:`, error);
      throw error;
    }
  }

  /**
   * Build search indices for faster retrieval
   */
  private buildIndices() {
    this.indexedByReference.clear();
    this.indexedByEra.clear();

    for (const doc of this.documents) {
      if (doc.reference) {
        const refs = doc.reference.split(",").map((r) => r.trim());
        for (const ref of refs) {
          if (!this.indexedByReference.has(ref)) {
            this.indexedByReference.set(ref, []);
          }
          this.indexedByReference.get(ref)!.push(doc);
        }
      }

      if (doc.era) {
        if (!this.indexedByEra.has(doc.era)) {
          this.indexedByEra.set(doc.era, []);
        }
        this.indexedByEra.get(doc.era)!.push(doc);
      }
    }
  }

  /**
   * Search documents by query
   * Implements keyword matching and reference lookups
   */
  async search(query: string, limit: number = 5): Promise<BiblicalDocument[]> {
    const lowerQuery = query.toLowerCase();

    // Check for exact reference match (e.g., "John 3:16")
    const referenceMatches = this.searchByReference(query);
    if (referenceMatches.length > 0) {
      return referenceMatches.slice(0, limit);
    }

    // Fall back to keyword matching
    return this.searchByKeywords(lowerQuery, limit);
  }

  /**
   * Search by biblical reference
   */
  private searchByReference(query: string): BiblicalDocument[] {
    const results: BiblicalDocument[] = [];
    const lowerQuery = query.toLowerCase();

    for (const [ref, docs] of this.indexedByReference.entries()) {
      if (ref.toLowerCase().includes(lowerQuery) || lowerQuery.includes(ref.toLowerCase())) {
        results.push(...docs);
      }
    }

    return results;
  }

  /**
   * Search by keywords in text, source, author
   */
  private searchByKeywords(lowerQuery: string, limit: number): BiblicalDocument[] {
    const scored = this.documents.map((doc) => {
      let score = 0;

      // Text content match
      const textMatches = (doc.text.match(new RegExp(lowerQuery, "gi")) || []).length;
      score += textMatches * 10;

      // Reference match
      if (doc.reference?.toLowerCase().includes(lowerQuery)) score += 50;

      // Source match
      if (doc.source?.toLowerCase().includes(lowerQuery)) score += 20;

      // Author match
      if (doc.author?.toLowerCase().includes(lowerQuery)) score += 25;

      // Era match
      if (doc.era?.toLowerCase().includes(lowerQuery)) score += 15;

      // Type boost
      if (doc.type === "verse" && score > 0) score += 5;
      if (doc.type === "theology" && score > 0) score += 3;

      return { doc, score };
    });

    return scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.doc);
  }

  /**
   * Get document by ID
   */
  getById(id: string): BiblicalDocument | undefined {
    return this.documents.find((d) => d.id === id);
  }

  /**
   * Get all documents
   */
  getAll(): BiblicalDocument[] {
    return [...this.documents];
  }

  /**
   * Get documents by era
   */
  getByEra(era: string): BiblicalDocument[] {
    return this.indexedByEra.get(era) || [];
  }

  /**
   * Get documents by type
   */
  getByType(type: BiblicalDocument["type"]): BiblicalDocument[] {
    return this.documents.filter((d) => d.type === type);
  }

  /**
   * Get all unique eras in knowledge base
   */
  getAllEras(): string[] {
    return Array.from(this.indexedByEra.keys()).sort();
  }

  /**
   * Get document count
   */
  getCount(): number {
    return this.documents.length;
  }

  /**
   * Format document for LLM consumption
   */
  formatForLLM(doc: BiblicalDocument): string {
    const lines: string[] = [];

    if (doc.reference) lines.push(`Reference: ${doc.reference}`);
    if (doc.source) lines.push(`Source: ${doc.source}`);
    if (doc.author) lines.push(`Author: ${doc.author}`);
    if (doc.era) lines.push(`Era: ${doc.era}`);
    lines.push("");
    lines.push(doc.text);

    return lines.join("\n");
  }
}
