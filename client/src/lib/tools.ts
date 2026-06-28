// lib/tools.ts
export const EDITING_TOOLS = [
  {
    id: "capcut",
    label: "CapCut",
    logo: "/logos/Capcut.jpg",
  },
  {
    id: "filmora",
    label: "Filmora",
    logo: "/logos/Filmora.jpg",
  },
  {
    id: "premiere-pro",
    label: "Premiere Pro",
    logo: "/logos/premier.jpg",
  },
  {
    id: "after-effects",
    label: "After Effects",
    logo: "/logos/after_effects.jpg",
  },
  {
    id: "character-animator",
    label: "Character Animator",
    logo: "/logos/Character.jpg",
  },
  {
    id: "photoshop",
    label: "Photoshop",
    logo: "/logos/photoshop.jpg",
  },
  {
    id: "lightroom",
    label: "Lightroom",
    logo: "/logos/LightRoom.jpg",
  },
  {
    id: "figma",
    label: "Figma",
    logo: "/logos/Redirect Notice.jpg",
  },
  {
    id: "canva",
    label: "Canva",
    logo: "/logos/Canva Logo.jpg",
  },
];

export const toolById = Object.fromEntries(
  EDITING_TOOLS.map((t) => [t.id, t])
);