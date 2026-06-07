# Biblical AI Assistant

A conversational AI assistant built with the **Pi Coding Agent toolkit** that provides intelligent theological discussion grounded in biblical scripture, theology, and historical studies.

## Features

- 📖 **Retrieval-Augmented Generation (RAG)**: Searches a knowledge base of biblical verses, theological statements, and scholarly studies
- 🧠 **Intelligent Reasoning**: Uses Claude/Anthropic models for deep theological analysis
- 🔍 **Semantic Search**: Finds relevant biblical content across centuries of theology
- 💬 **Conversational**: Natural dialogue with proper citations and sources
- ⚙️ **Extensible**: Easily add more biblical data, commentary, or domain-specific tools
- 🎯 **Citation Tracking**: Every response includes sources and references

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- API key for Claude (Anthropic) or compatible LLM provider

### Installation

```bash
git clone https://github.com/kentntwari/biblical-ai-assistant
cd biblical-ai-assistant
npm install
```

### Configuration

Create a `.env` file with your API credentials:

```bash
ANTHROPIC_API_KEY=your_key_here
```

Or set the environment variable directly:

```bash
export ANTHROPIC_API_KEY=your_key_here
```

### Run the Assistant

```bash
npm start
```

This launches an interactive TUI where you can converse with the biblical assistant.

## Usage Examples

### Query 1: Direct Scripture
```
You: What does John 3:16 teach?

Assistant: [searches biblical knowledge base]
John 3:16 states: "For God so loved the world that he gave his one 
and only Son, that whoever believes in him shall not perish but have eternal life."

This verse is the cornerstone of Christian soteriology (salvation theology)...
```

### Query 2: Theological Concept
```
You: Explain the theological concept of grace across different eras.

Assistant: [retrieves verses and theological sources]
Grace has been understood differently throughout Christian history:

1. Early Church (Augustine, 4th-5th C): Grace as irresistible divine work
2. Medieval Period: Grace as infused virtue
3. Reformation (Calvin, Luther, 16th C): Grace alone (sola gratia)
4. Modern Theology: Grace as God's unmerited favor

Key passages: Romans 3:24, Ephesians 2:8-9...
```

### Query 3: Cross-Reference Study
```
You: How do different parts of the Bible address resurrection?

Assistant: [searches across Old/New Testament]
The concept of resurrection appears throughout scripture...
```

## Architecture

### Knowledge Base System

```
Biblical Documents
├── Verses (direct scripture)
├── Theology (theological statements from various eras)
├── Commentary (scholarly interpretations)
└── Studies (comprehensive theological analyses)
       ↓
    Search Engine
    ├── Keyword matching
    ├── Reference matching (e.g., "John 3:16")
    └── Vector similarity (optional, with embeddings)
       ↓
    Retrieved Context
       ↓
    LLM (Claude)
    ├── System Prompt (theological guidelines)
    ├── Retrieved Documents
    └── User Query
       ↓
    Response with Citations
```

### Component Breakdown

1. **Knowledge Base** (`src/knowledge-base.ts`)
   - Loads biblical documents from JSON
   - Implements keyword and semantic search
   - Manages document metadata (era, source, author)

2. **Retrieval Tool** (`src/biblical-retrieval-extension.ts`)
   - Extends Pi Coding Agent with `search_biblical_knowledge` tool
   - Formats results for LLM consumption
   - Provides custom TUI rendering

3. **System Prompt** (`data/system-prompt.md`)
   - Instructs LLM on theological best practices
   - Defines citation requirements
   - Sets tone and expertise level

4. **Main Script** (`src/index.ts`)
   - Initializes Pi agent session
   - Loads knowledge base
   - Manages conversation flow

## Data Structure

The knowledge base uses this document format:

```typescript
interface BiblicalDocument {
  id: string;                    // Unique identifier
  type: "verse" | "theology" | "study" | "commentary";
  text: string;                  // Content
  reference?: string;            // e.g., "John 3:16"
  era?: string;                  // e.g., "1st Century", "Reformation"
  source?: string;               // Source material
  author?: string;               // Author/theologian
  embedding?: number[];          // For vector search (optional)
}
```

## Adding Your Own Data

### Option 1: Extend the JSON File

Edit `data/biblical-data.json`:

```json
[
  {
    "id": "custom-001",
    "type": "theology",
    "text": "Your theological statement here",
    "reference": "Related passages",
    "era": "Time period",
    "source": "Source material",
    "author": "Author name"
  }
]
```

### Option 2: Load from Database

Modify `src/knowledge-base.ts` to load from your database:

```typescript
async load() {
  // Replace with your database query
  const docs = await fetchFromYourDatabase();
  this.documents = docs;
}
```

### Option 3: Add Embeddings for Better Search

```typescript
for (const doc of this.documents) {
  doc.embedding = await embedText(doc.text);
}
```

## Advanced Usage

### Custom Commands

The extension provides these commands:

```bash
/bible-search <query>    # Search knowledge base directly
/bible-browse            # Show all documents
/theological-discussion  # Start focused discussion
```

### Session Persistence

Conversations are saved in `.pi/sessions/` and can be resumed:

```bash
npm start  # Resumes last session
```

### Customizing the System Prompt

Edit `data/system-prompt.md` to change:
- Theological tone and depth
- Emphasis areas (biblical, historical, practical)
- Citation format
- Answer structure

## Project Structure

```
biblical-ai-assistant/
├── src/
│   ├── index.ts                          # Main entry point
│   ├── knowledge-base.ts                 # KB implementation
│   └── biblical-retrieval-extension.ts   # Tool definition
├── data/
│   ├── biblical-data.json                # Knowledge base
│   ├── system-prompt.md                  # LLM instructions
│   └── embeddings.json                   # Optional vector data
├── examples/
│   ├── basic-usage.ts                    # Simple example
│   └── load-custom-data.ts               # Custom data loading
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

## Configuration Options

### Environment Variables

```bash
# API Configuration
ANTHROPIC_API_KEY=           # Required: Claude API key

# Model Configuration
MODEL_ID=claude-opus-4-5     # LLM to use (default: claude-opus-4-5)
THINKING_LEVEL=high          # Reasoning depth: off|low|medium|high (default: high)

# Knowledge Base
BIBLICAL_DB_PATH=./data/biblical-data.json
USE_EMBEDDINGS=true          # Enable vector search

# Session Management
SESSION_DIR=./.pi/sessions
AUTO_SAVE=true

# UI Settings
HIDE_THINKING=false          # Show/hide reasoning blocks
THEME=default                # UI theme
```

## Performance Tips

1. **Optimize Search**: For large knowledge bases (1000+ docs), enable vector embeddings
2. **Cache Results**: Results are cached per session automatically
3. **Batch Loading**: Load data once at startup, not per query
4. **Model Selection**: Use `claude-opus-4-5` for theological depth, `claude-sonnet` for speed

## Extending with More Tools

Add parallel tools to enhance the assistant:

```typescript
// In biblical-retrieval-extension.ts
pi.registerTool({
  name: "compare_interpretations",
  description: "Compare how different theologians interpret a passage",
  // ... tool definition
});

pi.registerTool({
  name: "cross_reference_check",
  description: "Find all biblical cross-references for a verse",
  // ... tool definition
});
```

## Troubleshooting

### Issue: "No results found"

**Solution**: Check that `biblical-data.json` is loaded and contains data matching your query.

### Issue: "API key not found"

**Solution**: Ensure `ANTHROPIC_API_KEY` is set in `.env` or environment.

### Issue: Slow searches

**Solution**: Enable embeddings for vector similarity search, or reduce result limit.

### Issue: Out of context token limit

**Solution**: Reduce `limit` parameter in searches, or enable result truncation.

## Contributing

To extend this project:

1. Add more biblical documents to `data/biblical-data.json`
2. Create new retrieval tools in `src/biblical-retrieval-extension.ts`
3. Improve search algorithms in `src/knowledge-base.ts`
4. Add domain-specific commands

## License

MIT

## References

- [Pi Coding Agent Documentation](https://github.com/earendil-works/pi/tree/main/packages/coding-agent/docs)
- [Claude API Reference](https://docs.anthropic.com)
- [TypeBox Schema Documentation](https://github.com/sinclairzx81/typebox)

## Support

For issues or questions:
1. Check the examples in `examples/`
2. Review the [Pi documentation](https://github.com/earendil-works/pi)
3. Open an issue on GitHub
