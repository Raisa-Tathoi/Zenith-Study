export const CHAPTERS = [
  { id: 1,  name: "Cell Structure & Organization" },
  { id: 2,  name: "Diffusion & Osmosis" },
  { id: 3,  name: "Enzymes" },
  { id: 4,  name: "Plant Nutrition" },
  { id: 5,  name: "Animal Nutrition" },
  { id: 6,  name: "Transport in Flowering Plants" },
  { id: 7,  name: "Transport in Humans" },
  { id: 8,  name: "Respiration" },
  { id: 9,  name: "Excretion in Humans" },
  { id: 10, name: "Homeostasis" },
  { id: 11, name: "Coordination & Response" },
  { id: 12, name: "Reproduction in Plants" },
  { id: 13, name: "Reproduction in Humans" },
  { id: 14, name: "Growth & Development" },
  { id: 15, name: "Genetics & Inheritance" },
  { id: 16, name: "Molecular Genetics" },
  { id: 17, name: "Ecology" },
  { id: 18, name: "Biodiversity & Conservation" },
  { id: 19, name: "Biotechnology & Genetic Engineering" }
];

export const LEVEL_INFO = {
  1: { name: "Bronze · Multiple Choice",   type: "mcq",  tier: "bronze",   label: "Bronze"   },
  2: { name: "Silver · Fill in the Blanks", type: "fill", tier: "silver",   label: "Silver"   },
  3: { name: "Gold · Cambridge Q&A",       type: "cam",  tier: "gold",     label: "Gold"     },
  4: { name: "Platinum · Past Paper",       type: "past", tier: "platinum", label: "Platinum" }
};

export const PASS_THRESHOLD = 60;
export const XP_MULTIPLIER = 1.5;

const BUILDERS = {
  1: (name) => ({
    question: `[Sample MCQ · ${name}] Which organelle is responsible for protein synthesis?`,
    options: ["Mitochondria", "Ribosome", "Nucleus", "Golgi body"],
    correct: 1,
    explanation:
      "Ribosomes are the site of protein synthesis. They can be free in the cytoplasm " +
      "or attached to the rough endoplasmic reticulum."
  }),
  2: () => ({
    sentence: ["The", "___", "contains", "the", "cell's", "genetic", "material."],
    correct: "nucleus",
    wordBank: ["nucleus", "vacuole", "ribosome", "mitochondria"],
    explanation:
      "The nucleus contains the cell's genetic material (DNA) and controls cellular activities."
  }),
  3: (name) => ({
    question: `[Cambridge Q&A · ${name}] Explain the key concept in your own words.`,
    markscheme: ["structure", "function", "example"],
    modelAnswer: "A good answer describes structure, links it to function, and gives an example.",
    explanation:
      "Cambridge examiners look for precise scientific terminology. Include each " +
      "keyword and connect the ideas clearly."
  }),
  4: (name) => ({
    question: `[Past Paper · ${name}] Discuss with reference to a specific example.`,
    markscheme: ["definition", "example", "application"],
    modelAnswer: "Define the term, give a real example, then apply it to a scenario.",
    explanation:
      "Past paper questions reward application of knowledge to scenarios. Structure " +
      "your answer with clear points."
  })
};

export const getChapter = (id) => CHAPTERS.find((c) => c.id === id) ?? null;

export function getQuestions(chapterId, level) {
  const chapter = getChapter(chapterId);
  if (!chapter || !BUILDERS[level]) return [];
  return [BUILDERS[level](chapter.name)];
}
