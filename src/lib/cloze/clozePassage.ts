import type { ClozeFragment, ParsedClozePassage } from "@/definitions";

const PARAGRAPH_SEPARATOR = "||";
const ANSWER_SEPARATOR = "/";

// a blank is its accepted answers in curly braces, eg. {big/large}
const BLANK_REGEX = /\{([^}]*)\}/g;

// the capturing group keeps the blanks in the result of split()
const SPLIT_BY_BLANK_REGEX = /(\{[^}]*\})/;

const isBlank = (fragment: string) => SPLIT_BY_BLANK_REGEX.test(fragment);

// may include empty strings if the passage is malformed
export function extractBlankAnswers(passage: string): string[][] {
   return [...passage.matchAll(BLANK_REGEX)].map(([, answers]) => answers.split(ANSWER_SEPARATOR));
}

export function parseClozePassage(passage: string): ParsedClozePassage {
   let nextBlankIdx = 0;

   const toFragment = (fragment: string): ClozeFragment =>
      isBlank(fragment)
         ? { type: "blank", blankIdx: nextBlankIdx++ }
         : { type: "text", text: fragment };

   const paragraphs = passage
      .split(PARAGRAPH_SEPARATOR)
      .map(paragraph => paragraph.split(SPLIT_BY_BLANK_REGEX).filter(Boolean).map(toFragment));

   const correctAnswers = extractBlankAnswers(passage).map(answers => answers.filter(Boolean));

   return { paragraphs, correctAnswers };
}
