#!/usr/bin/env node

/**
 * Load Custom Data Example
 *
 * Shows how to extend the knowledge base with your own biblical data.
 */

import { BiblicalKnowledgeBase, type BiblicalDocument } from "../src/knowledge-base.js";

// Example: Adding custom theological documents
const customDocuments: BiblicalDocument[] = [
  {
    id: "custom-001",
    type: "theology",
    text: "God's love is demonstrated through the incarnation of Jesus Christ, showing divine compassion for humanity and willingness to enter human experience fully.",
    reference: "John 1:14, Philippians 2:5-8",
    era: "Contemporary",
    source: "Custom Theological Reflection",
    author: "Your Name",
  },
  {
    id: "custom-002",
    type: "study",
    text: "The biblical concept of covenant reveals a God who makes commitments to his people and keeps them faithfully. Covenants form the backbone of biblical narrative from Abraham through Christ.",
    reference: "Genesis 12, Jeremiah 31:31-34, Hebrews 8:6-13",
    era: "Contemporary",
    source: "Personal Study Notes",
  },
];

async function main() {
  // Load default knowledge base
  const kb = new BiblicalKnowledgeBase();
  await kb.load();

  console.log(`\nLoaded ${kb.getCount()} default documents`);
  console.log("Adding custom documents...\n");

  // In a real implementation, you would:
  // 1. Load from a database
  // 2. Merge with existing documents
  // 3. Re-index for search

  // For this example, we demonstrate how you would extend the KB:
  console.log("Custom documents to add:");
  for (const doc of customDocuments) {
    console.log(`  - ${doc.id}: ${doc.source}`);
    console.log(`    Text: ${doc.text.substring(0, 60)}...`);
    console.log(`    References: ${doc.reference}`);
    console.log();
  }

  console.log(
    "\nTo integrate custom data, modify BiblicalKnowledgeBase.load() to:"
  );
  console.log("1. Load default data from biblical-data.json");
  console.log("2. Load custom data from your source (DB, API, file)");
  console.log("3. Merge both arrays");
  console.log("4. Call buildIndices() to enable search\n");

  console.log("Example code:");
  console.log(`
  async load(dbPath?: string) {
    // Load default data
    const content = readFileSync(dbPath || './data/biblical-data.json', 'utf-8');
    this.documents = JSON.parse(content);

    // Load custom data
    const customData = await loadFromYourDatabase();
    this.documents.push(...customData);

    // Re-index
    this.buildIndices();
  }
  `);
}

main().catch(console.error);
