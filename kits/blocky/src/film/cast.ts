// THE CAST. One line per character: change colours, hair, hat and clothes here. Keep a character the same in every video.
import { Look } from "./people";
export const CAST: Record<string, Look> = {
  kid: { skin: "#f2bd92", top: "#2fb5a6", pants: "#3d4a78", shoes: "#f3efe4", hair: "#5a3420", style: "spiky", wear: "hoodie", second: "#f3efe4", size: 0.86 },
  mayor: { skin: "#eab08a", top: "#4a3f78", pants: "#373052", hair: "#d9d4cc", style: "none", wear: "sash", second: "#e2483d", hat: "tophat", face: "tache", size: 1.05 },
  baker: { skin: "#c98a5e", top: "#f0ece2", pants: "#5a6072", hair: "#2f211a", style: "none", wear: "apron", second: "#ffffff", hat: "chef", face: "tache" },
  nora: { skin: "#8a5a3c", top: "#f2a63a", pants: "#4d5688", hair: "#2a1a16", style: "bun", wear: "plain" },
  tom: { skin: "#f0c19c", top: "#e2683d", pants: "#4a5a48", hair: "#c9772f", style: "short", wear: "stripes", second: "#fff2dc" },
  mia: { skin: "#f5cba8", top: "#d9527e", pants: "#5b4a8c", shoes: "#ffffff", hair: "#e6b94d", style: "long", wear: "dress" },
  gus: { skin: "#d99e74", top: "#5b8f4a", pants: "#4a5f96", hair: "#8d8791", style: "short", wear: "overalls", second: "#4a5f96", face: "glasses" },
  lee: { skin: "#eebd8e", top: "#e9e4d8", pants: "#2f3448", hair: "#1f1c24", style: "curly", wear: "suit", second: "#3f7fd0" },
};
