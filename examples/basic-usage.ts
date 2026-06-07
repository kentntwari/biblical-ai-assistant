#!/usr/bin/env node

/**
 * Basic Usage Example
 *
 * Demonstrates how to use the Biblical AI Assistant programmatically.
 */

import { BiblicalKnowledgeBase } from "../src/knowledge-base.js";

async function main() {
  // Initialize knowledge base
  const kb = new BiblicalKnowledgeBase();
  await kb.load();

  console.log("\n📖 Biblical Knowledge Base Examples\n");

  // Example 1: Search for a concept
  console.log("Example 1: Search for 'grace'");
  const graceResults = await kb.search("grace", 3);
  for (const doc of graceResults) {
    console.log(`  - ${doc.reference || doc.source}: ${doc.text.substring(0, 60)}...`);
  }

  // Example 2: Search for a specific verse
  console.log("\nExample 2: Search for 'John 3:16'");
  const johnResults = await kb.search("John 3:16");
  if (johnResults.length > 0) {
    const doc = johnResults[0];
    console.log(`  ${doc.reference}`);
    console.log(`  ${doc.text}`);
  }

  // Example 3: Search for a theologian
  console.log("\nExample 3: Search for 'Calvin'");
  const calvinResults = await kb.search("Calvin", 2);
  for (const doc of calvinResults) {
    console.log(`  - ${doc.author}: ${doc.source}`);
  }

  // Example 4: Get all documents from an era
  console.log("\nExample 4: All Reformation documents");
  const reformation = kb.getByEra("Reformation (16th Century)");
  console.log(`  Found ${reformation.length} documents`);
  for (const doc of reformation) {
    console.log(`    - ${doc.source} by ${doc.author}`);
  }

  // Example 5: Get all verses
  console.log("\nExample 5: All biblical verses");
  const verses = kb.getByType("verse");
  console.log(`  Total verses: ${verses.length}`);
  for (const verse of verses.slice(0, 3)) {
    console.log(`    - ${verse.reference}: ${verse.text.substring(0, 50)}...`);
  }

  // Example 6: Knowledge base statistics
  console.log("\nExample 6: Knowledge Base Statistics");
  console.log(`  Total documents: ${kb.getCount()}`);
  console.log(`  Document types:`);
  for (const type of ["verse", "theology", "study", "commentary"] as const) {
    const count = kb.getByType(type).length;
    if (count > 0) console.log(`    - ${type}: ${count}`);
  }
  console.log(`  Historical eras:`);
  for (const era of kb.getAllEras()) {
    const count = kb.getByEra(era).length;
    console.log(`    - ${era}: ${count}`);
  }
}

main().catch(console.error);
