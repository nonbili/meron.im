# Writing a post

Create `content/blog/<slug>/en.mdx`. The directory name becomes `/blog/<slug>`.
Add `<locale>.mdx` alongside it for translations (for example, `ja.mdx` or
`zh_Hans.mdx`). Missing translations use the English post. Locale names are in
`lib/i18n.ts`. Each file contains complete prose rather than translation keys.

Posts are discovered automatically and sorted by publication date. No registry,
React component, or route file is needed for a new article.

```mdx
---
version: "0.5.0"
title: "Meron 0.5.0: A calmer inbox"
publishedAt: "2026-12-01"
readingTime: "3 min read"
summary: "A short description used in the blog index and page metadata."
highlights:
  - "The first improvement"
  - "The second improvement"
image: "/screenshots/blog/example.webp"
releaseBadge: "Release · v0.5.0"
---

An introductory paragraph with **emphasis** and [links](/changelog).

<PostSection>

<Badge icon="Sparkles">What's new</Badge>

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

For desktop screenshots, capture the same view in the light and Midnight
themes. Save both WebPs in `public/screenshots/blog` and pass the Midnight
image to `BlogImage` as `darkSrc`. Use the light image for the post preview.

`product` is optional frontmatter for a post about an app other than Meron itself, such as `Meron GNOME`. It labels the link preview image.
`platformsSubtitle` is optional frontmatter for a subtitle beneath the summary.
`slug` is optional; if supplied, it must match the directory name. Translations
include their own frontmatter so titles, summaries, and highlights are localized.

Available components are defined in `components/MdxComponents.tsx` (shared with docs) and `components/BlogPost.tsx` (`ReleaseCTA`):

- `Strong`, `Em`: emphasis for text where adjacent CJK punctuation prevents Markdown emphasis from parsing.
- `PostSection`: groups a heading and its paragraphs with consistent spacing.
- `Badge`: section label with an icon (for example, `Sparkles`, `Search`, or `Users`).
- `BlogImage`: screenshot with a caption and the existing image lightbox support.
- `PlatformNote`: a small inset paragraph for platform availability.
- `CardGrid`, `Card`, `CardTitle`, `CodeList`: optional feature cards.
- `KeyboardShortcuts`: shortcut cards with `title`, `items` (`label` and `keys`), `or`, and `note` props.
- `ReleaseCTA`: download links with localized `heading`, `text`, `download`, `changelog`, and `github` props. Set `releasesUrl` for an app with its own GitHub releases page.

Only repository-authored MDX is loaded. It is compiled on the server during the
static build, and can include JSX expressions. Run `bun run build` to validate
all content and export English and localized pages.
