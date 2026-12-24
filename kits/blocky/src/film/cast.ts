// THE CAST. One line per character: change colours, hair, hat and clothes here. Keep a character the same in every video.
// outfit: plaid hoodie tee stripes print suit sash apron overalls dress. style: messy long bun short curly none. legs: jeans trousers skirt.
import { Look } from "./people";
export const CAST: Record<string, Look> = {
  kid: { skin: "#f0bf98", top: "#8a2424", second: "#1b1b22", pants: "#3a5680", shoes: "#b3352c", hair: "#6b3a1e", style: "messy", outfit: "plaid", size: 0.88 },
  mayor: { skin: "#eab590", top: "#2f2b4a", second: "#b3262c", pants: "#242138", hair: "#d8d3c8", style: "short", outfit: "sash", hat: "tophat", face: "tache", size: 1.05 },
  baker: { skin: "#c98a5e", top: "#8fa9bd", second: "#f6f2e8", pants: "#4a4f5c", hair: "#2b1d17", style: "short", outfit: "apron", legs: "trousers", hat: "chef", face: "tache" },
  nora: { skin: "#8a5a3c", top: "#efe9dc", pants: "#26324a", hair: "#3a2219", style: "bun", outfit: "print" },
  tom: { skin: "#f0c19c", top: "#20242e", second: "#b3352c", pants: "#5a6a7c", shoes: "#2c2f38", hair: "#c9772f", style: "short", outfit: "stripes" },
  mia: { skin: "#f6cfb0", top: "#e8b23a", pants: "#2f4468", shoes: "#ffffff", hair: "#a83220", style: "long", outfit: "hoodie" },
  gus: { skin: "#d99e74", top: "#b5622c", second: "#3f5f8c", pants: "#3f5f8c", shoes: "#5a3a22", hair: "#9a948c", style: "short", outfit: "overalls", face: "beard" },
  lee: { skin: "#eebd8e", top: "#4a5a4c", second: "#d9a53c", pants: "#39443b", hair: "#1f1a1c", style: "curly", outfit: "suit", face: "glasses" },
  ada: { skin: "#a86f48", top: "#c94f6d", second: "#f6ead8", pants: "#c94f6d", shoes: "#3a2430", hair: "#2a1714", style: "curly", outfit: "dress" },
};
