// lib/tools.ts
export const EDITING_TOOLS = [
  {
    id: "capcut",
    label: "CapCut",
    logo: "/logos/Capcut logo.png",
  },
  {
    id: "filmora",
    label: "Filmora",
    logo: "/logos/Filmora Logo.png",
  },
  {
    id: "premiere-pro",
    label: "Premiere Pro",
    logo: "/logos/premier.jpg",
  },
  {
    id: "after-effects",
    label: "After Effects",
    logo: "/logos/after_effects.png",
  },
  {
    id: "character-animator",
    label: "Character Animator",
    logo: "/logos/Adobe Character Animator.jpg",
  },
  {
    id: "photoshop",
    label: "Photoshop",
    logo: "/logos/photoshop.jpg",
  },
  {
    id: "lightroom",
    label: "Lightroom",
    logo: "/logos/lightroom.png",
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