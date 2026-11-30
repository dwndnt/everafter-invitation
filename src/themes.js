export const themes = {
  elegant: { label: "Elegant", swatches: ["#f5f0e9", "#466451", "#c79a6b"] },
  minimalist: { label: "Minimalist", swatches: ["#f7f7f4", "#404946", "#b9a98e"] },
  floral: { label: "Floral", swatches: ["#fbf2ef", "#a46d6e", "#d9a6a0"] },
  luxury: { label: "Luxury", swatches: ["#17191a", "#c7a668", "#eee1bf"] },
  modern: { label: "Modern", swatches: ["#f2f1ed", "#536b75", "#d29f83"] },
  traditional: { label: "Traditional", swatches: ["#f4eadd", "#7d372e", "#b39058"] },
  rustic: { label: "Rustic", swatches: ["#f1ede4", "#667354", "#ad865e"] },
  vintage: { label: "Vintage", swatches: ["#f2ece4", "#79665d", "#bf9b78"] },
  romantic: { label: "Romantic", swatches: ["#fbf1f0", "#9d6370", "#d7a9a7"] },
  islamic: { label: "Islamic", swatches: ["#edf1e8", "#48664d", "#c9ab69"] },
  classic: { label: "Classic", swatches: ["#f3efe8", "#384f43", "#b8a17d"] },
  contemporary: { label: "Contemporary", swatches: ["#f2f0eb", "#59625d", "#d99b82"] }
};

export function applyTheme(name) {
  const selected = themes[name] ? name : "elegant";
  document.documentElement.dataset.theme = selected;
  return selected;
}
