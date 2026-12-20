import { z } from "zod";
import { CLOZE_NUM_BLANKS, NUM_MCQ_OPTIONS, QUESTION_KIND } from "@/constants/quiz";
import type { Question } from "@/definitions";
import { extractBlankAnswers } from "../cloze/clozePassage";

// there are 4 types of questions: meaning, spelling, definition, blank

// nullable: wordToTest, options, rootWord

// meaning: 
// no properties are null
// wordToTest must be in sentence
// correctAns must be in options
// options must be unique
// {
//    "kindOfQn": "meaning",
//    "qnNum": 1,
//    "sentence": "The Taj Mahal has been threatened by pollution, unabashed construction, and a crematorium.",
//    "wordToTest": "unabashed",
//    "options": ["continuous", "illegal", "unplanned", "brazen"],
//    "correctAns": "brazen",
//    "rootWord": "unabashed",
//    "typeOfWordTested": "adj",
//    "def": "without any worry about possible criticism or embarrassment"
// },

// spelling:
// only options and rootWord are null
// wordToTest must be in sentence
// {
//    "kindOfQn": "spelling",
//    "qnNum": 2,
//    "sentence": "The silence of the countryside was almost tanjibel.",
//    "wordToTest": "tanjibel",
//    "options": null,
//    "correctAns": "tangible",
//    "rootWord": null,
//    "typeOfWordTested": "spelling error",
//    "def": "tangible - real and not imaginary; able to be shown, touched, or experienced"
// },

// definition:
// only wordToTest and rootWord are null
// correctAns must be in options
// options must be unique
// {
//    "kindOfQn": "definition",
//    "qnNum": 1,
//    "sentence": "I stepped into my skis and shuffled to the edge of the steep slope.",
//    "wordToTest": null,
//    "options": ["swagger", "shuffle", "stagger", "sway"],
//    "correctAns": "shuffle",
//    "rootWord": null,
//    "typeOfWordTested": "verb",
//    "def": "to walk slowly without lifting one's feet completely off the ground"
// },

// blank:
// only wordToTest is null
// correctAns must be in options
// options must be unique
// there can be more than 1 group of underscores 
// but each group must have exactly 10
// NOT IMPLEMENTED YET (TODO)
// {
//    "kindOfQn": "blank",
//    "qnNum": 1,
//    "sentence": "Local authorities have been forced to __________ expenditure.",
//    "wordToTest": null,
//    "options": ["cut off", "cut out for", "cut in", "cut back on"],
//    "correctAns": "cut back on",
//    "rootWord": "cut back on",
//    "typeOfWordTested": "phrasal verb",
//    "def": "to reduce the amount or quantity of sth, esp. expenditure"
// },

const nullableStringSchema = z.string().nonempty().nullable();

const hasUniqueOptions = ({ options }: Question) =>
   options !== null && new Set(options).size === NUM_MCQ_OPTIONS;

const hasTestedWordInSentence = ({ wordToTest, sentence }: Question) =>
   wordToTest !== null && sentence.includes(wordToTest);

// the rules described above for each kind of question
const IS_WELL_FORMED: Record<Question["kindOfQn"], (question: Question) => boolean> = {
   meaning: question =>
      hasTestedWordInSentence(question) && hasUniqueOptions(question) && question.rootWord !== null,

   spelling: question =>
      hasTestedWordInSentence(question) && question.options === null && question.rootWord === null,

   definition: question =>
      hasUniqueOptions(question) && question.wordToTest === null && question.rootWord === null,

   blank: question =>
      hasUniqueOptions(question) && question.wordToTest === null && question.rootWord !== null,
};

export const QuestionSchema = z
   .object({
      kindOfQn: z.enum(QUESTION_KIND),
      qnNum: z.number(),
      sentence: z.string().nonempty(),
      wordToTest: nullableStringSchema,
      options: z.array(z.string().nonempty()).length(NUM_MCQ_OPTIONS).nullable(),
      correctAns: z.string().nonempty(),
      rootWord: nullableStringSchema,
      typeOfWordTested: z.string().nonempty(),
      def: z.string().nonempty(),
   })
   .strict()
   .refine(question => IS_WELL_FORMED[question.kindOfQn](question), {
      error: issue => `${(issue.input as Question).kindOfQn} question is wrongly typed`,
   });

export const ClozeSchema = z
   .object({
      qnNum: z.number(),
      title: z.string().nonempty(),
      passage: z.string().nonempty(),
   })
   .strict()
   .refine(({ passage }) => hasValidBlanks(passage), {
      message: "cloze question is wrongly typed",
   });

function hasValidBlanks(passage: string): boolean {
   const blankAnswers = extractBlankAnswers(passage);
   const hasNoEmptyAnswers = blankAnswers.flat().every(Boolean);

   return blankAnswers.length === CLOZE_NUM_BLANKS && hasNoEmptyAnswers;
}
