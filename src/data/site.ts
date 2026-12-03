// ===========================================================================
// Data situs — satu sumber kebenaran untuk seluruh konten profil usaha.
// GANTI nilai placeholder (ditandai "GANTI") dengan data asli Husain Group.
// ===========================================================================

export const site = {
  name: "Husain Group",
  legalName: "Husain Group Printing",
  tagline: "Solusi Percetakan Digital & Offset Terpercaya",
  description:
    "Husain Group melayani kebutuhan percetakan Anda — mulai dari spanduk, brosur, kartu nama, hingga undangan — dengan hasil berkualitas, harga bersaing, dan pengerjaan tepat waktu.",

  // Kontak — GANTI dengan data asli
  phone: "+62 812-0000-0000",
  // Nomor WhatsApp format internasional tanpa tanda "+" atau spasi (untuk link wa.me)
  whatsapp: "6281200000000",
  email: "info@husaingroup.co.id",
  address: "Jl. Contoh Alamat No. 123, Kota Anda, Indonesia",
  // Link Google Maps lokasi usaha (ambil dari tombol "Share" di Google Maps)
  mapsUrl: "https://maps.google.com/?q=Husain+Group",
  // Embed peta (opsional): Google Maps > Share > Embed a map > salin isi src
  mapsEmbedUrl: "",
  hours: "Senin–Sabtu: 08.00–20.00 WIB",

  // Media sosial — kosongkan ("") untuk menyembunyikan
  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    tiktok: "https://tiktok.com/",
  },
} as const;

export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: "Beranda", href: "#beranda" },
  { label: "Layanan", href: "#layanan" },
  { label: "Tentang", href: "#tentang" },
  { label: "Galeri", href: "#galeri" },
  { label: "Kontak", href: "#kontak" },
];

export const SERVICE_ICONS = [
  "banner",
  "brochure",
  "card",
  "invitation",
  "sticker",
  "photo",
] as const;

export type ServiceIcon = (typeof SERVICE_ICONS)[number];

export const SERVICE_ICON_LABELS: Record<ServiceIcon, string> = {
  banner: "Spanduk / Banner",
  brochure: "Brosur / Buku",
  card: "Kartu",
  invitation: "Undangan / Amplop",
  sticker: "Stiker",
  photo: "Foto / Poster",
};

export type Service = {
  title: string;
  description: string;
  icon: ServiceIcon;
};

export const services: Service[] = [
  {
    title: "Spanduk & Banner",
    description:
      "Cetak spanduk, banner, dan backdrop berbagai ukuran dengan bahan flexi, albatros, hingga vinyl berkualitas tinggi.",
    icon: "banner",
  },
  {
    title: "Brosur & Flyer",
    description:
      "Brosur, flyer, dan pamflet promosi dengan warna tajam dan pilihan kertas art paper maupun HVS.",
    icon: "brochure",
  },
  {
    title: "Kartu Nama",
    description:
      "Kartu nama elegan dengan finishing laminasi doff, glossy, atau spot UV untuk kesan profesional.",
    icon: "card",
  },
  {
    title: "Undangan",
    description:
      "Undangan pernikahan dan acara dengan desain custom, embossing, dan hot print emas/perak.",
    icon: "invitation",
  },
  {
    title: "Stiker & Label",
    description:
      "Stiker kemasan, label produk, dan stiker vinyl tahan air — cocok untuk UMKM dan branding.",
    icon: "sticker",
  },
  {
    title: "Cetak Foto & Poster",
    description:
      "Cetak foto, poster, dan dokumen berkualitas studio dengan warna akurat dan tahan lama.",
    icon: "photo",
  },
];

export type Advantage = { title: string; description: string };

export const advantages: Advantage[] = [
  {
    title: "Hasil Berkualitas",
    description:
      "Mesin digital & offset modern dengan hasil cetak tajam, warna konsisten, dan presisi tinggi.",
  },
  {
    title: "Pengerjaan Cepat",
    description:
      "Layanan express tersedia untuk kebutuhan mendesak, tanpa mengorbankan kualitas.",
  },
  {
    title: "Harga Bersaing",
    description:
      "Harga transparan dan kompetitif, dengan penawaran khusus untuk pesanan dalam jumlah besar.",
  },
  {
    title: "Desain Dibantu",
    description:
      "Tim desain siap membantu mewujudkan ide Anda — dari revisi file hingga desain dari nol.",
  },
];

export type Stat = { value: string; label: string };

export const stats: Stat[] = [
  { value: "10+", label: "Tahun Pengalaman" },
  { value: "5.000+", label: "Pesanan Selesai" },
  { value: "1.200+", label: "Pelanggan Puas" },
  { value: "24 Jam", label: "Layanan Express" },
];

export type Step = { title: string; description: string };

export const steps: Step[] = [
  {
    title: "Konsultasi",
    description: "Hubungi kami via WhatsApp dan ceritakan kebutuhan cetak Anda.",
  },
  {
    title: "Desain & Penawaran",
    description: "Kami bantu finalisasi desain dan berikan penawaran harga.",
  },
  {
    title: "Produksi",
    description: "Pesanan diproses dengan mesin dan bahan berkualitas.",
  },
  {
    title: "Kirim / Ambil",
    description: "Pesanan selesai tepat waktu, siap diambil atau diantar.",
  },
];
