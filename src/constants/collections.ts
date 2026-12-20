// each entry is a category in Postgres, and the name of a collection in the MongoDB questions database
export const QUESTION_COLLECTIONS = [
   "gep",
   "phrasalVerbs",
   "psleWordsCloze",
   "psleWordsMcq",
   "pslePhrasesCloze",
   "psleGrammar",
   "spelling",
   "definition",
   "demo",
   "test",
] as const;

type Collection = (typeof QUESTION_COLLECTIONS)[number];

// free questions, open to users who are not logged in
export const DEMO_COLLECTION = "demo" satisfies Collection;

// hidden from the list of question sets
export const TEST_COLLECTION = "test" satisfies Collection;

export const PRACTICE_COLLECTIONS = QUESTION_COLLECTIONS.filter(
   collection => collection !== DEMO_COLLECTION && collection !== TEST_COLLECTION
);

const UNLIMITED_SET_SIZE = 9999;

export const QN_COL_DATA: Record<Collection, { categoryName: string; setSize: number }> = {
   gep: { categoryName: "GEP Vocab MCQ", setSize: 100 },
   phrasalVerbs: { categoryName: "Phrasal Verbs Cloze", setSize: 60 },
   psleWordsCloze: { categoryName: "PSLE Words Cloze", setSize: 50 },
   psleWordsMcq: { categoryName: "PSLE Words MCQ", setSize: 50 },
   pslePhrasesCloze: { categoryName: "PSLE Phrases Cloze", setSize: 50 },
   psleGrammar: { categoryName: "PSLE Grammar MCQ", setSize: 50 },
   spelling: { categoryName: "Spelling Questions", setSize: 50 },
   definition: { categoryName: "Definition MCQ", setSize: 30 },
   demo: { categoryName: "Demo Questions", setSize: UNLIMITED_SET_SIZE },
   test: { categoryName: "Test", setSize: UNLIMITED_SET_SIZE },
};
