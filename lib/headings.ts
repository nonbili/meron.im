export type Heading = { id: string; text: string; depth: 2 | 3 };

type Node = {
  type: string;
  tagName?: string;
  value?: unknown;
  properties?: Record<string, unknown>;
  attributes?: { name?: string; value?: unknown }[];
  children?: Node[];
};

function textOf(node: Node): string {
  if (node.type === "text") return String(node.value);
  return (node.children ?? []).map(textOf).join("");
}

function jsxId(node: Node): string | undefined {
  const value = node.attributes?.find((attribute) => attribute.name === "id")?.value;
  return typeof value === "string" ? value : undefined;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Rehype plugin that adds every h2 and h3 to `headings` and gives each one an anchor.
 * The first heading of a section with its own id shares that id, so links to it stay the same
 * in every language.
 */
export function rehypeHeadings(headings: Heading[]) {
  return (tree: Node) => {
    const used = new Set<string>();
    const collectIds = (node: Node) => {
      const id = jsxId(node);
      if (id) used.add(id);
      node.children?.forEach(collectIds);
    };
    collectIds(tree);

    let sectionId: string | undefined;
    const visit = (node: Node) => {
      sectionId = jsxId(node) ?? sectionId;
      if (node.tagName === "h2" || node.tagName === "h3") {
        const text = textOf(node).trim();
        let id = sectionId;
        if (!id) {
          const base = slugify(text) || "section";
          id = base;
          for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
          used.add(id);
          node.properties = { ...node.properties, id };
        }
        sectionId = undefined;
        headings.push({ id, text, depth: node.tagName === "h2" ? 2 : 3 });
        return;
      }
      node.children?.forEach(visit);
      // An id never carries over to the next section.
      if (jsxId(node)) sectionId = undefined;
    };
    visit(tree);
  };
}
