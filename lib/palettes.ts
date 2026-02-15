export type BrandColors = {
  primary: string;
  secondary: string;
  background: string;
  text: string;
};

export type Palette = {
  id: string;
  name: string;
  colors: BrandColors;
};

export const palettes: Palette[] = [
  {
    id: "coral",
    name: "Coral",
    colors: {
      primary: "#FF6B6B",
      secondary: "#4ECDC4",
      background: "#FFFFFF",
      text: "#333333"
    }
  },
  {
    id: "fresh",
    name: "Fresh",
    colors: {
      primary: "#16A34A",
      secondary: "#EAB308",
      background: "#FFFFFF",
      text: "#1F2937"
    }
  },
  {
    id: "mono",
    name: "Mono",
    colors: {
      primary: "#111827",
      secondary: "#6B7280",
      background: "#FFFFFF",
      text: "#111827"
    }
  },
  {
    id: "soft",
    name: "Soft",
    colors: {
      primary: "#8B5CF6",
      secondary: "#F97316",
      background: "#FAFAFA",
      text: "#374151"
    }
  }
];
