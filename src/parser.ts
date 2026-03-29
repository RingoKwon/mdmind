/** Represents a single markdown header as a tree node. */
export interface Item {
  id: string;         // sequential number starting from 1 (as string)
  content: string;    // header text with leading '#' stripped
  body: string;       // body text between this header and the next
  level: number;      // header depth (# = 1, ## = 2, ...)
  parent: string;     // parent node id ('' if top-level)
  children: string[]; // child node ids
}

/** Counts leading '#' characters to determine header level. */
function parseLevel(line: string): number {
  let level = 0;
  for (const char of line) {
    if (char === '#') level++;
    else break;
  }
  return level;
}

/** Creates a blank Item. body and parent are populated later. */
function createItem(id: number, content: string, level: number): Item {
  return { id: String(id), content, body: '', level, parent: '', children: [] };
}

/**
 * Joins accumulated bodyLines into currentItem and pushes it to items.
 * Called when a new header is encountered or at end-of-file.
 */
function flushItem(
  currentItem: Item | null,
  bodyLines: string[],
  items: Item[]
): void {
  const body = bodyLines.join('\n');

  // Body before any header is wrapped in a virtual NO_HEADER node
  if (currentItem === null) {
    if (bodyLines.length > 0) {
      items.push(createItem(items.length + 1, 'NO_HEADER', 0));
      items[items.length - 1].body = body;
    }
    return;
  }

  currentItem.body = body;
  items.push(currentItem);
}

/**
 * Links newItem to its nearest ancestor using a monotonic stack.
 * Pops items with level >= newItem.level so the stack top is always
 * the direct parent of the next item to be inserted.
 */
function linkParent(stack: Item[], newItem: Item): void {
  while (stack.length > 0 && stack[stack.length - 1].level >= newItem.level) {
    stack.pop();
  }

  if (stack.length > 0) {
    const parent = stack[stack.length - 1];
    newItem.parent = parent.id;
    parent.children.push(newItem.id);
  }

  stack.push(newItem);
}

/**
 * Parses a markdown string into a flat array of Items with
 * parent/children links forming a tree structure.
 *
 * Single pass: iterates lines, flushes the previous item on each
 * new header, and maintains a stack for parent resolution.
 */
export function parse(markdown: string): Item[] {
  const lines = markdown.split('\n');
  const items: Item[] = [];
  const stack: Item[] = [];

  let currentItem: Item | null = null;
  let bodyLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith('#')) {
      flushItem(currentItem, bodyLines, items);
      const level = parseLevel(line);
      currentItem = createItem(items.length + 1, line.slice(level + 1), level);
      linkParent(stack, currentItem);
      bodyLines = [];
    } else {
      bodyLines.push(line);
    }
  }

  flushItem(currentItem, bodyLines, items);
  return items;
}
// test
