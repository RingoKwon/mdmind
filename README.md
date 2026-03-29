# mdmind

Markdown mindmap editor. Parses markdown headers into a tree structure for mindmap visualization.

## Install

```bash
npm install
```

## Usage

```typescript
import { parse } from './src/parser';

const items = parse('# Root\n## Child\n### Grandchild');
// Returns flat array of Items with parent/children links
```

## Test

```bash
npx vitest run
```

## License

ISC
