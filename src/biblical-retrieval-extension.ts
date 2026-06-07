/**
 * Biblical Knowledge Base Retrieval Tool
 *
 * Extends the Pi Coding Agent with a custom tool that retrieves
 * relevant biblical content from the knowledge base.
 */

import { Type } from "typebox";
import {
  defineTool,
  type ExtensionAPI,
} from "@earendil-works/pi-coding-agent";
import { Text } from "@earendil-works/pi-tui";
import { BiblicalKnowledgeBase, type BiblicalDocument } from "./knowledge-base.js";

const biblicalSearchParams = Type.Object({
  query: Type.String({
    description:
      "Search query (e.g., 'grace', 'resurrection', 'John 3:16', 'Calvin', 'atonement')",
  }),
  limit: Type.Optional(
    Type.Number({
      description: "Maximum number of results to return (default: 5, max: 10)",
      minimum: 1,
      maximum: 10,
    })
  ),
  documentType: Type.Optional(
    Type.Union([
      Type.Literal("verse"),
      Type.Literal("theology"),
      Type.Literal("study"),
      Type.Literal("commentary"),
    ]),
    { description: "Filter by document type (optional)" }
  ),
});

export async function createBiblicalRetrievalTool(
  kb: BiblicalKnowledgeBase
) {
  return defineTool({
    name: "search_biblical_knowledge",
    label: "Search Biblical Knowledge",
    description:
      "Search for biblical verses, theological statements, and historical studies. Results include references, historical era, and source material.",
    promptSnippet: "search_biblical_knowledge(query): find biblical content and theology",
    promptGuidelines: [
      "Use this tool to find relevant biblical passages and theological insights.",
      "Include biblical references (e.g., 'John 3:16') in your responses.",
      "When presenting multiple results, group them thematically.",
      "Acknowledge different theological eras and perspectives.",
      "For historical context, mention the era and source (e.g., 'Early Church', 'Calvin's Institutes').",
    ],
    parameters: biblicalSearchParams,

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      try {
        // Search knowledge base
        let results = await kb.search(params.query, params.limit ?? 5);

        // Filter by type if specified
        if (params.documentType) {
          results = results.filter((d) => d.type === params.documentType);
        }

        if (results.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: `No biblical documents found matching "${params.query}". Try different keywords or biblical references.`,
              },
            ],
            details: { found: 0, query: params.query },
          };
        }

        // Format results for the LLM
        const formatted = results
          .map((doc, idx) => {
            const lines: string[] = [];

            // Header with reference and metadata
            let header = `[${idx + 1}] `;
            if (doc.reference) header += `${doc.reference} | `;
            if (doc.source) header += `${doc.source}`;
            if (doc.era) header += ` (${doc.era})`;
            lines.push(header);

            // Type badge
            lines.push(`Type: ${doc.type}`);

            // Author if available
            if (doc.author) {
              lines.push(`Author: ${doc.author}`);
            }

            // Content
            lines.push("");
            lines.push(doc.text);

            return lines.join("\n");
          })
          .join("\n\n---\n\n");

        return {
          content: [{ type: "text" as const, text: formatted }],
          details: {
            found: results.length,
            query: params.query,
            sources: results.map((r) => ({
              id: r.id,
              reference: r.reference,
              type: r.type,
              era: r.era,
              source: r.source,
              author: r.author,
            })),
          },
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error searching knowledge base: ${
                error instanceof Error ? error.message : "Unknown error"
              }`,
            },
          ],
          isError: true,
          details: { error: String(error), query: params.query },
        };
      }
    },

    // Custom rendering for biblical results
    renderResult(result, { expanded }, theme, _context) {
      if (result.isError) {
        const errorText = result.content[0];
        const msg = errorText?.type === "text" ? errorText.text : "Error";
        return new Text(theme.fg("error", `❌ ${msg}`), 0, 0);
      }

      const details = result.details as any;
      const found = details?.found ?? 0;

      if (found === 0) {
        const content = result.content[0];
        const msg = content?.type === "text" ? content.text : "No results";
        return new Text(theme.fg("dim", msg), 0, 0);
      }

      const sources = (details?.sources ?? []) as any[];
      let text = theme.fg("success", `✓ ${found} result${found !== 1 ? "s" : ""} found`);

      if (expanded && sources.length > 0) {
        for (const src of sources.slice(0, 3)) {
          let line = `\n  • `;
          if (src.reference) line += theme.fg("accent", src.reference) + " ";
          if (src.source) line += theme.fg("muted", src.source);
          text += line;
        }
        if (sources.length > 3) {
          text += `\n  ${theme.fg("dim", `... and ${sources.length - 3} more`)}`;
        }
      }

      return new Text(text, 0, 0);
    },
  });
}

export async function registerBiblicalRetrievalExtension(
  pi: ExtensionAPI,
  kb: BiblicalKnowledgeBase
) {
  // Register the main search tool
  const tool = await createBiblicalRetrievalTool(kb);
  pi.registerTool(tool);

  // Register /bible-search command for direct searching
  pi.registerCommand("bible-search", {
    description: "Search biblical knowledge base directly",
    handler: async (args, ctx) => {
      if (!args) {
        ctx.ui.notify("Usage: /bible-search <query>", "info");
        return;
      }

      const results = await kb.search(args, 3);
      if (results.length === 0) {
        ctx.ui.notify(`No results for "${args}"`, "warning");
        return;
      }

      const message = results
        .map((doc) => {
          const lines: string[] = [];
          if (doc.reference) lines.push(`📖 ${doc.reference}`);
          if (doc.source) lines.push(`Source: ${doc.source}`);
          if (doc.author) lines.push(`Author: ${doc.author}`);
          if (doc.era) lines.push(`Era: ${doc.era}`);
          lines.push("");
          lines.push(doc.text);
          return lines.join("\n");
        })
        .join("\n\n" + "=".repeat(60) + "\n\n");

      ctx.ui.notify(message, "info");
    },
  });

  // Register /bible-browse command
  pi.registerCommand("bible-browse", {
    description: "Browse documents in biblical knowledge base",
    handler: async (_args, ctx) => {
      const docs = kb.getAll();
      const byType = new Map<string, number>();
      const byEra = new Map<string, number>();

      for (const doc of docs) {
        byType.set(doc.type, (byType.get(doc.type) ?? 0) + 1);
        if (doc.era) {
          byEra.set(doc.era, (byEra.get(doc.era) ?? 0) + 1);
        }
      }

      let message = `📚 Biblical Knowledge Base (${docs.length} documents)\n\n`;
      message += "**By Type:**\n";
      for (const [type, count] of byType.entries()) {
        message += `  ${type}: ${count}\n`;
      }
      if (byEra.size > 0) {
        message += "\n**By Era:**\n";
        for (const [era, count] of byEra.entries()) {
          message += `  ${era}: ${count}\n`;
        }
      }

      ctx.ui.notify(message, "info");
    },
  });
}
