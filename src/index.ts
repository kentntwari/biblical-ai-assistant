#!/usr/bin/env node

/**
 * Biblical AI Assistant
 *
 * Main entry point for the biblical AI assistant.
 * Initializes the Pi Coding Agent with custom biblical retrieval tool.
 */

import "dotenv/config";
import {
  createAgentSession,
  DefaultResourceLoader,
  getAgentDir,
  SessionManager,
} from "@earendil-works/pi-coding-agent";
import { getModel } from "@earendil-works/pi-ai";
import {
  BiblicalKnowledgeBase,
} from "./knowledge-base.js";
import {
  registerBiblicalRetrievalExtension,
} from "./biblical-retrieval-extension.js";

async function main() {
  console.log("\n🕊️  Biblical AI Assistant\n");
  console.log("Loading knowledge base...");

  // Initialize knowledge base
  const kb = new BiblicalKnowledgeBase();
  await kb.load();

  console.log(`✓ Knowledge base loaded with ${kb.getCount()} documents`);
  console.log("\nInitializing AI session...");

  // Get model
  const modelId = process.env.MODEL_ID || "claude-opus-4-5";
  const model = getModel("anthropic", modelId);
  if (!model) {
    throw new Error(`Model anthropic/${modelId} not found`);
  }

  // Create resource loader with biblical extension
  const loader = new DefaultResourceLoader({
    cwd: process.cwd(),
    agentDir: getAgentDir(),
    extensionFactories: [
      (pi) => {
        // Register biblical retrieval extension
        registerBiblicalRetrievalExtension(pi, kb).catch((error) => {
          console.error("Failed to register biblical retrieval extension:", error);
        });
      },
    ],
  });
  await loader.reload();

  // Create agent session
  const { session } = await createAgentSession({
    model,
    thinkingLevel: "high",
    tools: ["search_biblical_knowledge"],
    resourceLoader: loader,
    sessionManager: SessionManager.create(process.cwd()),
  });

  console.log(`✓ Session created with ${modelId}`);
  console.log("\n📖 Type your theological questions (Ctrl+C to exit)\n");

  // For SDK mode (non-interactive)
  // Send a test message to verify setup
  const testResponse = await session.sendMessage(
    "What is the main theological concept you can help me explore today?"
  );

  console.log("Assistant:", testResponse);
  session.dispose();
}

main().catch((error) => {
  console.error("Error:", error);
  process.exit(1);
});
