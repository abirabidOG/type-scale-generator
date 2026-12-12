export interface PreviewFontOption {
  id: string;
  name: string;
  category: string;
  cssFamily: string;
}

export const PREVIEW_FONTS: PreviewFontOption[] = [
  {
    id: "inter",
    name: "Inter",
    category: "Sans",
    cssFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
  {
    id: "fraunces",
    name: "Fraunces",
    category: "Soft Serif",
    cssFamily: "'Fraunces', Georgia, serif",
  },
  {
    id: "libre-baskerville",
    name: "Libre Baskerville",
    category: "Book Serif",
    cssFamily: "'Libre Baskerville', Georgia, serif",
  },
  {
    id: "space-grotesk",
    name: "Space Grotesk",
    category: "Geometric",
    cssFamily: "'Space Grotesk', Inter, sans-serif",
  },
  {
    id: "playfair-display",
    name: "Playfair Display",
    category: "Editorial",
    cssFamily: "'Playfair Display', Georgia, serif",
  },
];

export const GOOGLE_PREVIEW_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Libre+Baskerville:wght@400;700&family=Playfair+Display:wght@500;700&family=Space+Grotesk:wght@400;500;700&display=swap";
