import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Style Guide",
  // internal design reference, kept out of search results
  robots: { index: false, follow: false },
};

const brandColors = [
  { name: "Deep Forest Green", token: "forest", hex: "#475145", role: "Brand green", swatch: "bg-forest" },
  { name: "Muted Gold", token: "gold", hex: "#B4A37E", role: "Typography & icons", swatch: "bg-gold" },
];

const supportingColors = [
  { name: "Cream", token: "cream", hex: "#F4D7A9", role: "Headings & body text", swatch: "bg-cream" },
  { name: "Sand", token: "sand", hex: "#DCD1BB", role: "Body copy on dark green", swatch: "bg-sand" },
  { name: "Forest Dark", token: "forest-dark", hex: "#394634", role: "Raised surfaces, patterns", swatch: "bg-forest-dark" },
  { name: "Forest Deep", token: "forest-deep", hex: "#303D2C", role: "Page background", swatch: "bg-forest-deep" },
  { name: "Forest Night", token: "forest-night", hex: "#171D15", role: "Dark feature sections", swatch: "bg-forest-night" },
  { name: "Gold Deep", token: "gold-deep", hex: "#A99169", role: "Pattern line work, hover", swatch: "bg-gold-deep" },
  { name: "Parchment", token: "parchment", hex: "#C6B495", role: "Light sections", swatch: "bg-parchment" },
];

const semanticColors = [
  { name: "Background", token: "background", hex: "→ forest-deep", role: "bg-background", swatch: "bg-background" },
  { name: "Surface", token: "surface", hex: "→ forest-dark", role: "bg-surface", swatch: "bg-surface" },
  { name: "Foreground", token: "foreground", hex: "→ cream", role: "text-foreground", swatch: "bg-foreground" },
  { name: "Muted / Accent", token: "muted · accent", hex: "→ gold", role: "text-muted, text-accent", swatch: "bg-accent" },
  { name: "Border", token: "border", hex: "→ gold 35%", role: "border-border", swatch: "bg-border" },
];

const families = [
  { name: "Bogota", label: "Primary typeface", token: "font-heading", usage: "Headings, display, menu titles", font: "font-heading" },
  { name: "Neue Haas Grotesk", label: "Secondary typeface", token: "font-sans", usage: "Body copy, UI, labels (default)", font: "font-sans" },
];

const headings = [
  { use: "Display", classes: "text-48 sm:text-64 lg:text-72", px: "48 / 64 / 72px" },
  { use: "H1", classes: "text-40 sm:text-48 lg:text-56", px: "40 / 48 / 56px" },
  { use: "H2", classes: "text-32 sm:text-36 lg:text-40", px: "32 / 36 / 40px" },
  { use: "H3", classes: "text-24 sm:text-28 lg:text-32", px: "24 / 28 / 32px" },
  { use: "H4", classes: "text-20 sm:text-22 lg:text-24", px: "20 / 22 / 24px" },
];

const bodySizes = [
  { use: "Lead", classes: "text-18 sm:text-20", px: "18 / 20 / 20px" },
  { use: "Body", classes: "text-16", px: "16px" },
  { use: "Label", classes: "text-14", px: "14px" },
  { use: "Caption", classes: "text-12", px: "12px" },
  { use: "Eyebrow", classes: "text-11 tracking-widest uppercase", px: "11px" },
];

const weights = [
  { name: "Light", classes: "font-light", value: 300 },
  { name: "Regular", classes: "font-normal", value: 400 },
  { name: "Medium", classes: "font-medium", value: 500 },
  { name: "Semibold", classes: "font-semibold", value: 600 },
  { name: "Bold", classes: "font-bold", value: 700 },
];

const spacing = [
  { classes: "w-1", px: 4 },
  { classes: "w-2", px: 8 },
  { classes: "w-3", px: 12 },
  { classes: "w-4", px: 16 },
  { classes: "w-6", px: 24 },
  { classes: "w-8", px: 32 },
  { classes: "w-12", px: 48 },
  { classes: "w-16", px: 64 },
  { classes: "w-24", px: 96 },
  { classes: "w-32", px: 128 },
];

const radii = [
  { classes: "rounded-sm", px: "4px" },
  { classes: "rounded-lg", px: "8px" },
  { classes: "rounded-2xl", px: "16px" },
  { classes: "rounded-full", px: "full" },
];

const code = "font-mono text-12 text-gold";
const eyebrow = "text-11 font-medium tracking-widest text-gold uppercase";
const section = "grid gap-6 border-t border-border pt-12";
const row = "grid items-center gap-2 border-b border-border py-4 sm:grid-cols-[14rem_1fr] sm:gap-6";

type Swatch = (typeof brandColors)[number];

function Swatches({ colors }: { colors: Swatch[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))] gap-6">
      {colors.map((c) => (
        <div key={c.token} className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className={`h-30 border-b border-border ${c.swatch}`} />
          <div className="grid gap-1 p-4">
            <strong>{c.name}</strong>
            <span>{c.hex}</span>
            <code className={code}>{c.token}</code>
            <span className="text-14 text-gold">{c.role}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Label({ title, classes, detail }: { title?: string; classes: string; detail: string | number }) {
  return (
    <div className="grid gap-1 text-14">
      {title && <strong>{title}</strong>}
      <code className={code}>{classes}</code>
      <span className="text-gold">{detail}</span>
    </div>
  );
}

export default function StyleGuide() {
  return (
    <main className="container-fill grid gap-24 py-24">
      <header className="grid gap-4">
        <p className={eyebrow}>Brand system</p>
        <h1>NALA Style Guide</h1>
        <p className="max-w-[60ch] text-18 sm:text-20">
          Tailwind tokens from the NALA brand book. All values live in the <code className={code}>@theme</code>{" "}
          blocks of <code className={code}>app/globals.css</code>.
        </p>
      </header>

      <section className={section}>
        <h2>Colors</h2>
        <h3 className="mt-4 font-sans text-20 font-medium tracking-tight sm:text-22 lg:text-24">Brand</h3>
        <Swatches colors={brandColors} />
        <h3 className="mt-4 font-sans text-20 font-medium tracking-tight sm:text-22 lg:text-24">Supporting</h3>
        <Swatches colors={supportingColors} />
        <h3 className="mt-4 font-sans text-20 font-medium tracking-tight sm:text-22 lg:text-24">Semantic</h3>
        <Swatches colors={semanticColors} />
        <p className="max-w-[70ch] text-14 text-gold">
          Cream and Muted Gold both pass AA for body text on the Forest Deep background. On Deep Forest Green,
          Muted Gold is 3.35:1, so use it there only for headings, icons and accents at 24px and above. On
          Parchment, use Forest Deep for text.
        </p>
      </section>

      <section className={section}>
        <h2>Font family</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(17.5rem,1fr))] gap-6">
          {families.map((f) => (
            <div key={f.token} className="grid gap-1 rounded-2xl border border-border bg-surface p-8">
              <span className={`mb-4 text-[5rem] leading-none font-bold text-cream sm:text-[7rem] ${f.font}`}>aA</span>
              <p className={eyebrow}>{f.label}</p>
              <h3 className={f.font}>{f.name}</h3>
              <code className={code}>{f.token}</code>
              <span className="text-14 text-gold">{f.usage}</span>
            </div>
          ))}
        </div>
        <p className="max-w-[70ch] text-14 text-gold">
          Bogota and Neue Haas Grotesk are licensed fonts. Fallback fonts render until the font files are added to
          the project.
        </p>
      </section>

      <section className={section}>
        <h2>Font size</h2>
        <p className="max-w-[70ch] text-14 text-gold">
          Sizes are named by px at the design widths: mobile 393 / tablet 744 / desktop 1440. Headings step up with{" "}
          <code className={code}>sm:</code> and <code className={code}>lg:</code>; bare h1–h4 tags get these
          sizes by default.
        </p>
        <div className="grid">
          {headings.map((s) => (
            <div key={s.use} className={row}>
              <Label title={s.use} classes={s.classes} detail={s.px} />
              <p className={`truncate font-heading font-bold ${s.classes}`}>A culinary temple of legacy and taste</p>
            </div>
          ))}
          {bodySizes.map((s) => (
            <div key={s.use} className={row}>
              <Label title={s.use} classes={s.classes} detail={s.px} />
              <p className={`truncate ${s.classes}`}>A culinary temple of legacy and taste</p>
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2>Font weight</h2>
        <div className="grid">
          {weights.map((w) => (
            <div key={w.classes} className={row}>
              <Label title={w.name} classes={w.classes} detail={w.value} />
              <p className={`truncate ${w.classes}`}>King Nala, master chef and symbol of divine hospitality</p>
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2>Spacing</h2>
        <p className="max-w-[70ch] text-14 text-gold">
          Tailwind&apos;s default scale: 1 unit = 4px at the design widths (p-4 = 16px, gap-6 = 24px).
        </p>
        <div className="grid">
          {spacing.map((s) => (
            <div key={s.classes} className={row}>
              <Label classes={s.classes} detail={`${s.px}px`} />
              <div className={`h-4 rounded-sm bg-gold ${s.classes}`} />
            </div>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2>Radius</h2>
        <div className="flex flex-wrap gap-8">
          {radii.map((r) => (
            <div key={r.classes} className="grid justify-items-center gap-2">
              <div className={`size-24 border border-gold bg-surface ${r.classes}`} />
              <code className={code}>{r.classes}</code>
              <span className="text-14 text-gold">{r.px}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
