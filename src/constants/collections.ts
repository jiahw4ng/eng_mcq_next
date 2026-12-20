// must match the question_categories table, which also has their display names and set sizes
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
