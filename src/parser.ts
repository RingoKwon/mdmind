export interface Item {
  id: string;
  content: string;
  body: string;
  level: number;
  parent: string;
  children: string[];
}

function parseLevel(line: string): number {
  let level = 0;
  for (const char of line) {
    if (char === '#') level++;
    else break;
  }
  return level;
}

function createItem(id: number, content: string, level: number): Item {
  return { id: String(id), content, body: '', level, parent: '', children: [] };
}

function flushItem(currentItem: Item | null, bodyLines: string[], items: Item[]): void {
  const body = bodyLines.join('\n');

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
