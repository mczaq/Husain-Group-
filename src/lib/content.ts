// ===========================================================================
// Lapisan konten situs.
// Konten yang bisa diubah admin (profil, logo, galeri) disimpan di
// data/content.json. Nilai default diambil dari src/data/site.ts sehingga
// situs tetap tampil normal sebelum admin melakukan perubahan apa pun.
// ===========================================================================
import { promises as fs } from "node:fs";
import path from "node:path";
import { site, services as defaultServices, SERVICE_ICONS, type ServiceIcon } from "../data/site";

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");

export const DEFAULT_BRAND = "#1f45e8";
export const DEFAULT_ACCENT = "#f59e0b";

export type ThemeColors = {
  brand: string;
  accent: string;
};

export type GalleryItem = {
  id: string;
  imagePath: string;
  label: string;
  category: string;
};

export type ServiceItem = {
  id: string;
  title: string;
  description: string;
  icon: ServiceIcon;
};

export type SiteContent = {
  siteName: string;
  logoPath: string | null;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  hours: string;
  social: {
    instagram: string;
    facebook: string;
    tiktok: string;
  };
  theme: ThemeColors;
  services: ServiceItem[];
  gallery: GalleryItem[];
};

export const DEFAULT_CONTENT: SiteContent = {
  siteName: site.name,
  logoPath: null,
  tagline: site.tagline,
  description: site.description,
  phone: site.phone,
  whatsapp: site.whatsapp,
  email: site.email,
  address: site.address,
  mapsUrl: site.mapsUrl,
  mapsEmbedUrl: site.mapsEmbedUrl,
  hours: site.hours,
  social: {
    instagram: site.social.instagram,
    facebook: site.social.facebook,
    tiktok: site.social.tiktok,
  },
  theme: { brand: DEFAULT_BRAND, accent: DEFAULT_ACCENT },
  services: defaultServices.map((s, i) => ({
    id: `svc-${i + 1}`,
    title: s.title,
    description: s.description,
    icon: s.icon,
  })),
  gallery: [],
};

function coerceIcon(value: unknown): ServiceIcon {
  return (SERVICE_ICONS as readonly string[]).includes(value as string)
    ? (value as ServiceIcon)
    : "banner";
}

function sanitizeServices(value: unknown): ServiceItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Record<string, unknown> =>
        !!item && typeof item === "object" && typeof (item as ServiceItem).title === "string",
    )
    .map((item, i) => ({
      id: typeof item.id === "string" && item.id ? item.id : `svc-${i + 1}`,
      title: String(item.title),
      description: typeof item.description === "string" ? item.description : "",
      icon: coerceIcon(item.icon),
    }));
}

function sanitizeGallery(value: unknown): GalleryItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is GalleryItem =>
        !!item &&
        typeof item === "object" &&
        typeof (item as GalleryItem).id === "string" &&
        typeof (item as GalleryItem).imagePath === "string",
    )
    .map((item) => ({
      id: item.id,
      imagePath: item.imagePath,
      label: typeof item.label === "string" ? item.label : "",
      category:
        typeof item.category === "string" && item.category ? item.category : "Lainnya",
    }));
}

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function sanitizeTheme(value: unknown): ThemeColors {
  const v = (value ?? {}) as Partial<ThemeColors>;
  return {
    brand: typeof v.brand === "string" && HEX_RE.test(v.brand) ? v.brand.toLowerCase() : DEFAULT_BRAND,
    accent: typeof v.accent === "string" && HEX_RE.test(v.accent) ? v.accent.toLowerCase() : DEFAULT_ACCENT,
  };
}

/** Baca konten saat ini (digabung dengan nilai default). Dipanggil per-request. */
export async function getContent(): Promise<SiteContent> {
  try {
    const raw = await fs.readFile(CONTENT_FILE, "utf-8");
    const stored = JSON.parse(raw) as Partial<SiteContent>;
    return {
      ...DEFAULT_CONTENT,
      ...stored,
      social: { ...DEFAULT_CONTENT.social, ...(stored.social ?? {}) },
      theme: sanitizeTheme(stored.theme),
      services: sanitizeServices(stored.services ?? DEFAULT_CONTENT.services),
      gallery: sanitizeGallery(stored.gallery),
    };
  } catch {
    // File belum ada / rusak → pakai default.
    return {
      ...DEFAULT_CONTENT,
      social: { ...DEFAULT_CONTENT.social },
      theme: { ...DEFAULT_CONTENT.theme },
      services: [...DEFAULT_CONTENT.services],
      gallery: [],
    };
  }
}

/** Simpan sebagian field konten (merge dengan yang sudah ada). */
export async function saveContent(patch: Partial<SiteContent>): Promise<SiteContent> {
  const current = await getContent();
  const next: SiteContent = {
    ...current,
    ...patch,
    social: { ...current.social, ...(patch.social ?? {}) },
    theme: patch.theme ? sanitizeTheme(patch.theme) : current.theme,
    services: patch.services ? sanitizeServices(patch.services) : current.services,
    gallery: patch.gallery ? sanitizeGallery(patch.gallery) : current.gallery,
  };
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CONTENT_FILE, JSON.stringify(next, null, 2), "utf-8");
  return next;
}
