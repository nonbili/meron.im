import { Locale, defaultLocale } from './i18n';
export type BlogIndexStrings = { title: string; description: string; readPost: string; allPosts: string };
export const BLOG_INDEX_STRINGS: Record<Locale, BlogIndexStrings> = {
  en: {
    title: "Blog",
    description: "News and release notes for Meron.",
    readPost: "Read post",
    allPosts: "All posts",
  },
  zh_Hans: {
    title: "博客",
    description: "Meron 的新闻与版本说明。",
    readPost: "阅读全文",
    allPosts: "全部文章",
  },
  zh_Hant: {
    title: "部落格",
    description: "Meron 的消息與版本說明。",
    readPost: "閱讀全文",
    allPosts: "全部文章",
  },
  ja: {
    title: "ブログ",
    description: "Meron のニュースとリリースノート。",
    readPost: "記事を読む",
    allPosts: "すべての記事",
  },
  ko: {
    title: "블로그",
    description: "Meron 소식과 릴리스 노트.",
    readPost: "글 읽기",
    allPosts: "모든 글",
  },
  de: {
    title: "Blog",
    description: "Neuigkeiten und Versionshinweise zu Meron.",
    readPost: "Beitrag lesen",
    allPosts: "Alle Beiträge",
  },
  fr: {
    title: "Blog",
    description: "Actualités et notes de version de Meron.",
    readPost: "Lire l'article",
    allPosts: "Tous les articles",
  },
  es: {
    title: "Blog",
    description: "Noticias y notas de versión de Meron.",
    readPost: "Leer artículo",
    allPosts: "Todos los artículos",
  },
  it: {
    title: "Blog",
    description: "Novità e note di rilascio di Meron.",
    readPost: "Leggi l'articolo",
    allPosts: "Tutti gli articoli",
  },
  pt: {
    title: "Blog",
    description: "Novidades e notas de lançamento do Meron.",
    readPost: "Ler artigo",
    allPosts: "Todos os artigos",
  },
  pt_BR: {
    title: "Blog",
    description: "Novidades e notas de lançamento do Meron.",
    readPost: "Ler artigo",
    allPosts: "Todos os artigos",
  },
  ar: {
    title: "المدونة",
    description: "أخبار Meron وملاحظات الإصدارات.",
    readPost: "قراءة المقال",
    allPosts: "كل المقالات",
  },
  pl: {
    title: "Blog",
    description: "Aktualności i informacje o wydaniach aplikacji Meron.",
    readPost: "Przeczytaj wpis",
    allPosts: "Wszystkie wpisy",
  },
  ru: {
    title: "Блог",
    description: "Новости и примечания к выпускам Meron.",
    readPost: "Читать запись",
    allPosts: "Все записи",
  },
  sv: {
    title: "Blogg",
    description: "Nyheter och versionsinformation om Meron.",
    readPost: "Läs inlägget",
    allPosts: "Alla inlägg",
  },
  tr: {
    title: "Blog",
    description: "Meron haberleri ve sürüm notları.",
    readPost: "Yazıyı oku",
    allPosts: "Tüm yazılar",
  },
  vi: {
    title: "Blog",
    description: "Tin tức và ghi chú phát hành của Meron.",
    readPost: "Đọc bài viết",
    allPosts: "Tất cả bài viết",
  },
  el: {
    title: "Ιστολόγιο",
    description: "Νέα και σημειώσεις έκδοσης του Meron.",
    readPost: "Ανάγνωση άρθρου",
    allPosts: "Όλα τα άρθρα",
  },
  et: {
    title: "Blogi",
    description: "Meroni uudised ja versioonimärkmed.",
    readPost: "Loe postitust",
    allPosts: "Kõik postitused",
  },
  lv: {
    title: "Emuārs",
    description: "Meron jaunumi un laidienu piezīmes.",
    readPost: "Lasīt rakstu",
    allPosts: "Visi raksti",
  },
  id: {
    title: "Blog",
    description: "Berita dan catatan rilis Meron.",
    readPost: "Baca artikel",
    allPosts: "Semua artikel",
  },
  nl: {
    title: "Blog",
    description: "Nieuws en releasenotes van Meron.",
    readPost: "Lees bericht",
    allPosts: "Alle berichten",
  },
  uk: {
    title: "Блог",
    description: "Новини та примітки до випусків Meron.",
    readPost: "Читати допис",
    allPosts: "Усі дописи",
  },
  hu: {
    title: "Blog",
    description: "Hírek és kiadási megjegyzések a Meronról.",
    readPost: "Bejegyzés olvasása",
    allPosts: "Összes bejegyzés",
  },
  th: {
    title: "บล็อก",
    description: "ข่าวสารและบันทึกการออกรุ่นของ Meron",
    readPost: "อ่านโพสต์",
    allPosts: "โพสต์ทั้งหมด",
  },
};


export function formatBlogDate(
  date: string,
  locale: Locale = defaultLocale,
  month: "long" | "short" = "long",
): string {
  const intlLocale =
    locale === "zh_Hans"
      ? "zh-CN"
      : locale === "zh_Hant"
      ? "zh-TW"
      : locale === "pt_BR"
      ? "pt-BR"
      : locale;

  try {
    return new Intl.DateTimeFormat(intlLocale, {
      year: "numeric",
      month,
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  } catch {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month,
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(`${date}T00:00:00Z`));
  }
}


export function getBlogIndexStrings(locale: Locale = defaultLocale) { return BLOG_INDEX_STRINGS[locale] || BLOG_INDEX_STRINGS[defaultLocale]; }
