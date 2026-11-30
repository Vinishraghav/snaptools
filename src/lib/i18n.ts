import { SITE_URL, SITE_BRAND_FULL } from '@/lib/siteConfig';
import { TOTAL_TOOLS_LABEL } from '@/data/catalogMeta';

export const SUPPORTED_LOCALES = ['en', 'es', 'de', 'fr', 'pt', 'ar'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export function isSupportedLocale(value: string): value is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export interface LocaleDictionary {
  code: SupportedLocale;
  name: string;
  dir: 'ltr' | 'rtl';
  heroPill: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  howToHeading: string;
  faqHeading: string;
  relatedHeading: string;
  privacyBadge: string;
  metaSuffix: string;
  descriptionTemplate: (toolTitle: string, baseDesc: string) => string;
}

const DICTIONARIES: Record<SupportedLocale, LocaleDictionary> = {
  en: {
    code: 'en',
    name: 'English',
    dir: 'ltr',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} Free Offline Browser Micro-Tools`,
    heroTitleStart: 'Global Browser Tools.',
    heroTitleAccent: 'Zero Uploads. Instant Offline PWA.',
    heroSubtitle:
      'Compress PDFs in RAM, resize global passport & visa photos, convert units, and pipe files tool-to-tool in memory without uploading a single byte.',
    howToHeading: 'How to Use Online (Zero-Upload Steps)',
    faqHeading: 'Frequently Asked Questions',
    relatedHeading: 'Related Browser Utilities',
    privacyBadge: '0 KB Uploaded • Local WebAssembly/Worker Verified',
    metaSuffix: 'Free Offline Browser Tool | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} — ${d} Processed 100% locally in browser memory on ${SITE_BRAND_FULL} with zero uploads.`,
  },
  es: {
    code: 'es',
    name: 'Español',
    dir: 'ltr',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} Herramientas Privadas Sin Subidas`,
    heroTitleStart: 'Herramientas Web Globales.',
    heroTitleAccent: 'Sin Subidas. Modo Sin Conexión.',
    heroSubtitle:
      'Comprime PDF en memoria RAM, ajusta fotos de pasaporte y visa, calcula finanzas y encadena archivos localmente sin subir datos a servidores.',
    howToHeading: 'Cómo usar paso a paso (100% privado en tu navegador)',
    faqHeading: 'Preguntas Frecuentes',
    relatedHeading: 'Herramientas Relacionadas',
    privacyBadge: '0 KB Subidos • Verificado en Memoria Local',
    metaSuffix: 'Herramienta Gratuita Sin Subidas | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} en español gratis sin subir archivos a servidores: ${d} Ejecución offline segura en ${SITE_BRAND_FULL}.`,
  },
  de: {
    code: 'de',
    name: 'Deutsch',
    dir: 'ltr',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} Private Browser-Tools Offline`,
    heroTitleStart: 'Globale Browser-Tools.',
    heroTitleAccent: 'Kein Upload. 100% Offline PWA.',
    heroSubtitle:
      'PDFs im Arbeitsspeicher komprimieren, biometrische Passbilder zuschneiden, Finanzen & Einheiten berechnen und Workflows ohne Server-Upload verketten.',
    howToHeading: 'Schritt-für-Schritt-Anleitung (Ohne Upload)',
    faqHeading: 'Häufig gestellte Fragen (FAQ)',
    relatedHeading: 'Verwandte Online-Tools',
    privacyBadge: '0 KB Hochgeladen • Lokal per WebAssembly Geprüft',
    metaSuffix: 'Kostenloses Offline-Tool | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} kostenlos & DSGVO-freundlich ohne Server-Upload nutzen: ${d} Direkt im Browser auf ${SITE_BRAND_FULL}.`,
  },
  fr: {
    code: 'fr',
    name: 'Français',
    dir: 'ltr',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} Outils Web Privés Hors Ligne`,
    heroTitleStart: 'Outils Web Mondiaux.',
    heroTitleAccent: 'Zéro Envoi Serveur. PWA Hors Ligne.',
    heroSubtitle:
      'Compressez vos PDF en RAM, préparez vos photos passeport/visa, convertissez des unités et enchaînez vos fichiers sans jamais les téléverser.',
    howToHeading: 'Mode d’emploi étape par étape (Zéro envoi)',
    faqHeading: 'Questions Fréquentes',
    relatedHeading: 'Outils Similaires',
    privacyBadge: '0 Ko Envoyés • Exécution Locale Vérifiée',
    metaSuffix: 'Outil Gratuit Hors Ligne | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} gratuit en ligne sans envoi de fichier : ${d} Traitement 100% local sur ${SITE_BRAND_FULL}.`,
  },
  pt: {
    code: 'pt',
    name: 'Português',
    dir: 'ltr',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} Utilitários Privados Offline`,
    heroTitleStart: 'Ferramentas Web Globais.',
    heroTitleAccent: 'Zero Uploads. PWA Offline Rápido.',
    heroSubtitle:
      'Comprima PDFs na memória RAM, redimensione fotos para passaporte/visto, converta medidas e encadeie arquivos sem enviar dados para servidores.',
    howToHeading: 'Como usar passo a passo (Sem envio ao servidor)',
    faqHeading: 'Perguntas Frequentes',
    relatedHeading: 'Ferramentas Relacionadas',
    privacyBadge: '0 KB Enviados • Execução Local Verificada',
    metaSuffix: 'Ferramenta Online Gratuita | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} grátis online sem enviar arquivos: ${d} Processamento local privado em ${SITE_BRAND_FULL}.`,
  },
  ar: {
    code: 'ar',
    name: 'العربية',
    dir: 'rtl',
    heroPill: `SnapTools (snaptool.me) • ${TOTAL_TOOLS_LABEL} أداة متصفح خاصة تعمل بدون إنترنت`,
    heroTitleStart: 'أدوات متصفح عالمية.',
    heroTitleAccent: 'بدون رفع ملفات. تطبيق ويب فوري.',
    heroSubtitle:
      'اضغط ملفات PDF في ذاكرة المتصفح، قص صور جواز السفر والتأشيرة، حوّل الوحدات والعملات واربط الأدوات مباشرة دون إرسال أي ملف لأي خادم.',
    howToHeading: 'طريقة الاستخدام خطوة بخطوة (خصوصية كاملة بدون رفع)',
    faqHeading: 'الأسئلة الشائعة',
    relatedHeading: 'أدوات ذات صلة',
    privacyBadge: '0 كيلوبايت مرفوع • تنفيذ محلي موثق',
    metaSuffix: 'أداة مجانية بدون رفع ملفات | SnapTools (snaptool.me)',
    descriptionTemplate: (t, d) =>
      `${t} مجاناً داخل المتصفح بدون رفع ملفات: ${d} يعمل محلياً بالكامل على ${SITE_BRAND_FULL}.`,
  },
};

export function getLocaleDictionary(locale: SupportedLocale): LocaleDictionary {
  return DICTIONARIES[locale] || DICTIONARIES.en;
}

/**
 * Generates clean Next.js `alternates.languages` hreflang map across all 6 i18n subpaths
 * plus `x-default` pointing to the canonical root URL.
 */
export function getHreflangAlternates(cleanSubpath: string): Record<string, string> {
  const normalized = cleanSubpath === '/' || cleanSubpath === '' ? '' : cleanSubpath.startsWith('/') ? cleanSubpath : `/${cleanSubpath}`;
  const out: Record<string, string> = {};
  for (const loc of SUPPORTED_LOCALES) {
    out[loc] = normalized ? `${SITE_URL}/${loc}${normalized}` : `${SITE_URL}/${loc}`;
  }
  out['x-default'] = normalized ? `${SITE_URL}${normalized}` : SITE_URL;
  return out;
}
