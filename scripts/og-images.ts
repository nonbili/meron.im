// Draws the link preview image of every blog post and docs page, in every language.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { getBlogPosts } from "@/lib/blog";
import { getDocPages } from "@/lib/docs";
import { type Locale, getTranslations, locales, textDirection } from "@/lib/i18n";
import { languageTag } from "@/lib/metadata";
import { OG_IMAGE_SIZE, ogImagePath } from "@/lib/ogImage";

const { width: WIDTH, height: HEIGHT } = OG_IMAGE_SIZE;
const MARGIN = 64;
const LOGO_SIZE = 76;
const TITLE_TOP = 190;

// Bold fonts from Google Fonts. The URLs are versioned, so a cached file never goes stale.
const FONTS = {
  "Inter": "inter/v21/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf",
  "Noto Sans Arabic": "notosansarabic/v33/nwpxtLGrOAZMl5nJ_wfgRg3DrWFZWsnVBJ_sS6tlqHHFlhQ5l3sQWIHPqzCfL2uvuw.ttf",
  "Noto Sans Thai": "notosansthai/v29/iJWnBXeUZi_OHPqn4wq6hQ2_hbJ1xyN9wd43SofNWcd1MKVQt_So_9CdU3NqpzE.ttf",
  "Noto Sans JP": "notosansjp/v57/-F6jfjtqLzI2JPCgQBnw7HFyzSD-AsregP8VFPYk75s.ttf",
  "Noto Sans KR": "notosanskr/v40/PbyxFmXiEBPT4ITbgNA5Cgms3VYcOA-vvnIzzg01eLQ.ttf",
  "Noto Sans SC": "notosanssc/v41/k3kCo84MPvpLmixcA63oeAL7Iqp5IZJF9bmaGzjCnYw.ttf",
  "Noto Sans TC": "notosanstc/v40/-nFuOG829Oofr2wohFbTp9ifNAn722rq0MXz70e1_Co.ttf",
};
type Font = keyof typeof FONTS;

/** Fonts for the scripts Inter does not cover. */
const LOCALE_FONTS: Partial<Record<Locale, Font>> = {
  ar: "Noto Sans Arabic",
  th: "Noto Sans Thai",
  ja: "Noto Sans JP",
  ko: "Noto Sans KR",
  zh_Hans: "Noto Sans SC",
  zh_Hant: "Noto Sans TC",
};

const fontCache = path.resolve("node_modules/.cache/og-fonts");

async function loadFont(font: Font) {
  const file = path.join(fontCache, path.basename(FONTS[font]));
  if (!fs.existsSync(file)) {
    const response = await fetch(`https://fonts.gstatic.com/s/${FONTS[font]}`);
    if (!response.ok) throw new Error(`Could not download ${font}: HTTP ${response.status}`);
    fs.mkdirSync(fontCache, { recursive: true });
    // Rename into place, so an interrupted build never leaves half a font behind.
    const partial = `${file}.${process.pid}`;
    fs.writeFileSync(partial, Buffer.from(await response.arrayBuffer()));
    fs.renameSync(partial, file);
  }
  // Rendering with a font file once makes it available by name from then on.
  await sharp({ text: { text: "Meron", font, fontfile: file } }).toBuffer();
}

const escapeMarkup = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function drawText(text: string, locale: Locale, size: number, color: string, width?: number) {
  // Thai has no spaces between words, so mark where its lines may break.
  const breakable = locale === "th"
    ? Array.from(new Intl.Segmenter("th", { granularity: "word" }).segment(text), (s) => s.segment).join("\u200b")
    : text;
  // Lay out an Arabic title right to left even when it starts with a Latin name.
  const direction = textDirection(locale) === "rtl" ? "\u200f" : "";
  const families = ["Inter", LOCALE_FONTS[locale]].filter(Boolean).join(", ");
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}" lang="${languageTag(locale)}">${direction}${escapeMarkup(breakable)}</span>`,
      font: `${families} Bold ${size}`,
      // At 72 DPI, a point is a pixel.
      dpi: 72,
      rgba: true,
      spacing: Math.round(size * 0.12),
      ...(width && { width }),
      // Pango mirrors alignment for right-to-left text, so this is the right edge in Arabic.
      align: "left",
    },
  }).png().toBuffer({ resolveWithObject: true });
  return { input: data, width: info.width, height: info.height };
}

/** Draws text at the largest size that fits the box. */
async function fitText(text: string, locale: Locale, color: string, box: { width: number; height: number; size: number }) {
  for (let size = box.size; size >= 24; size -= 4) {
    const drawn = await drawText(text, locale, size, color, box.width);
    if (drawn.width <= box.width && drawn.height <= box.height) return drawn;
  }
  throw new Error(`Title does not fit its preview image (${locale}): ${text}`);
}

const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <defs>
    <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b2f26"/><stop offset="1" stop-color="#14694a"/>
    </linearGradient>
    <radialGradient id="glow" cx="1" cy="1" r="0.8">
      <stop offset="0" stop-color="#a3e635" stop-opacity="0.35"/><stop offset="1" stop-color="#a3e635" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#base)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
</svg>`);

/** Scales a screenshot, rounds its corners, and crops it to the part that shows on the card. */
async function drawScreenshot(file: string, rtl: boolean) {
  const { width, height } = await sharp(file).metadata();
  const portrait = height > width;
  const w = portrait ? 400 : 900;
  const h = Math.round((w * height) / width);
  const top = 72;
  const visibleWidth = portrait ? w : 616;
  const visibleHeight = Math.min(h, HEIGHT - top);
  const radius = portrait ? 36 : 14;
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${radius}"/></svg>`);
  const rounded = await sharp(file).resize(w, h).ensureAlpha()
    .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  // A landscape screenshot runs off the outer edge of the card.
  const input = await sharp(rounded)
    .extract({ left: rtl ? w - visibleWidth : 0, top: 0, width: visibleWidth, height: visibleHeight })
    .png().toBuffer();
  const inset = portrait ? 108 : 0;
  return { input, top, left: rtl ? inset : WIDTH - visibleWidth - inset };
}

type Card = { file: string; locale: Locale; label: string; title: string; screenshot?: OverlayOptions };

async function drawCard({ file, locale, label, title, screenshot }: Card, base: Buffer, logo: Buffer) {
  const rtl = textDirection(locale) === "rtl";
  const place = (item: { input: Buffer; width: number }, top: number, inset = MARGIN) =>
    ({ input: item.input, top, left: rtl ? WIDTH - inset - item.width : inset });
  const textWidth = screenshot ? 472 : WIDTH - 2 * MARGIN;
  const labelInset = MARGIN + LOGO_SIZE + 18;
  const [labelText, titleText] = await Promise.all([
    fitText(label, locale, "#bef264", { width: textWidth - LOGO_SIZE - 18, height: 80, size: 32 }),
    fitText(title, locale, "#ffffff", {
      width: textWidth, height: HEIGHT - TITLE_TOP - MARGIN, size: screenshot ? 56 : 88,
    }),
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await sharp(base).composite([
    ...(screenshot ? [screenshot] : []),
    place({ input: logo, width: LOGO_SIZE }, MARGIN),
    place(labelText, MARGIN + Math.round((LOGO_SIZE - labelText.height) / 2), labelInset),
    place(titleText, TITLE_TOP),
  ]).jpeg({ quality: 85, mozjpeg: true }).toFile(file);
}

export async function generateOgImages(outDir: string) {
  await Promise.all((Object.keys(FONTS) as Font[]).map(loadFont));
  const base = await sharp(background).png().toBuffer();
  // The logo file has a wide transparent border.
  const trimmed = await sharp("public/meron.png").trim().toBuffer();
  const logo = await sharp(trimmed)
    .resize(LOGO_SIZE, LOGO_SIZE, { fit: "contain", background: "#0000" }).png().toBuffer();

  const screenshots = new Map<string, Promise<OverlayOptions>>();
  const screenshotFor = (image: string, rtl: boolean) => {
    const key = `${image} ${rtl}`;
    const drawn = screenshots.get(key) ?? drawScreenshot(path.join("public", image), rtl);
    screenshots.set(key, drawn);
    return drawn;
  };

  const jobs = locales.flatMap((locale) => {
    const { t } = getTranslations(locale);
    const file = (kind: "blog" | "docs", slug: string) => path.join(outDir, ogImagePath(kind, slug, locale));
    return [
      ...getBlogPosts(locale).map((post) => async () => drawCard({
        file: file("blog", post.slug), locale, label: `${post.product ?? "Meron"} ${post.version}`, title: post.title,
        screenshot: await screenshotFor(post.image, textDirection(locale) === "rtl"),
      }, base, logo)),
      ...getDocPages(locale).map((doc) => () => drawCard({
        file: file("docs", doc.slug), locale, label: `Meron ${t("nav.docs")}`, title: doc.title,
      }, base, logo)),
    ];
  });
  const count = jobs.length;
  await Promise.all(Array.from({ length: os.availableParallelism() }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job();
  }));
  return count;
}
