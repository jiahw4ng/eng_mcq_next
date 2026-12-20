import escapeRegExp from "lodash/escapeRegExp";

// splits a sentence into the parts before and after the first occurrence of a word.
// prefers whole word matches, so that "art" is not matched inside "start".
export function splitAroundWord(sentence: string, word: string): [before: string, after: string] {
   const wholeWordMatch = new RegExp(`\\b${escapeRegExp(word)}\\b`).exec(sentence);
   const startIdx = wholeWordMatch?.index ?? sentence.indexOf(word);

   return [sentence.slice(0, startIdx), sentence.slice(startIdx + word.length)];
}
