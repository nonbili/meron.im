# Writing a docs page

Create `content/docs/<slug>/en.mdx`. The directory name becomes `/docs/<slug>`.
Localized routes under `/<locale>/docs/<slug>` fall back to `en.mdx` until a
`<locale>.mdx` file is added alongside it.

Pages are discovered automatically, grouped by `section`, and sorted by `order`
within each section. Sections listed in `leadingSections` in `lib/docs.ts` come
first and those in `trailingSections` come last; the rest follow alphabetically by their English name in between. No registry, React component, or route file is needed for
a new page.

```mdx
---
title: "Mail rules"
summary: "Automatically tag, star, copy, move, or forward incoming and sent mail."
section: "Mail"
order: 1
---

<PostSection>

An introductory paragraph with **UI labels** in bold and [links](/docs).

## A section heading

Write normal Markdown here.

- A useful detail.
- Another useful detail.

<BlogImage
  src="/screenshots/blog/example.webp"
  darkSrc="/screenshots/blog/example-dark.webp"
  alt="Describe what the screenshot shows"
  caption="An optional caption."
  width={2560}
  height={1600}
/>

</PostSection>
```

Required frontmatter fields:

- `title`: page heading, sidebar label, and metadata title.
- `summary`: short description shown on `/docs`, under the page heading, and in page metadata.
- `section`: sidebar and index group name (for example, `Mail`).
- `order`: numeric sort order within the section (lower numbers appear first).

`slug` is optional; if supplied, it must match the directory name.

The table of contents is built from the page's `##` and `###` headings, and each
heading gets an anchor from its text. Anchors differ between languages, so to link
to a section, give its `PostSection` an `id` (for example,
`<PostSection id="permissions">`) and use the same one in every locale.

Shared MDX components are defined in `components/MdxComponents.tsx`:

- `PostSection`: groups a heading and its paragraphs with consistent spacing.
- `BlogImage`: screenshot with optional `darkSrc` and `caption`, with lightbox support.
- `PlatformNote`: an inset note for platform availability.
- `CardGrid`, `Card`, `CardTitle`, `CodeList`: optional feature or option cards.
- `KeyboardShortcuts`: shortcut cards with `title`, `items` (`label` and `keys`), `or`, and `note` props.
- `Key`: inline keyboard shortcut keycap (for example, `<Key>Enter</Key>`).
- `Badge`, `Icon`, `Strong`, `Em`: icons, labels, and emphasis helpers.

Only repository-authored MDX is loaded. It is compiled on the server during the
static build. Run `bun run build` to validate all content and export the static
site.

Search covers the docs pages in the reader's language. `scripts/search-index.ts` builds
its [Pagefind](https://pagefind.app) index at the end of `bun run build`, so search
doesn't work in `bun run dev`. To try it, run `bun run build && bun run preview`.
