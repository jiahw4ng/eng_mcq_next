import { relations, sql } from "drizzle-orm";
import {
   boolean,
   check,
   foreignKey,
   integer,
   jsonb,
   pgTable,
   primaryKey,
   text,
   timestamp,
   unique,
} from "drizzle-orm/pg-core";
import { USER_ROLE } from "@/constants/auth";
import { NUM_MCQ_OPTIONS, QUESTION_KIND } from "@/constants/quiz";
import type { Collections, MockTestUserDat, QuestionKind, UserRole } from "@/definitions";

// Rules that span several rows or tables are triggers. Drizzle does not support these,
// so they are only in drizzle/0004_triggers.sql:
// - a mock test must have exactly 32 questions
// - an invite cannot be for an email that is already registered

// for check constraints, which cannot have query parameters
const sqlList = (values: Record<string, string>) =>
   sql.raw(Object.values(values).map(value => `'${value}'`).join(", "));

// ===== questions, clozes and mock tests =====

// the allowed categories, filled by migrations. To add one, add it to QUESTION_COLLECTIONS
// and insert it here in a new migration. Tables that refer to a question are covered by mcq_questions
export const questionCategories = pgTable("question_categories", {
   name: text().$type<Collections>().primaryKey(),
   // shown to users, eg. "GEP Vocab MCQ"
   displayName: text("display_name").notNull(),
   // number of questions in each set
   setSize: integer("set_size").notNull(),
}, table => [
   check("question_categories_set_size_check", sql`${table.setSize} > 0`),
]);

export const mcqQuestions = pgTable("mcq_questions", {
   category: text().$type<Collections>().notNull().references(() => questionCategories.name),
   qnNum: integer("qn_num").notNull(),
   kindOfQn: text("kind_of_qn").$type<QuestionKind>().notNull(),
   sentence: text().notNull(),
   wordToTest: text("word_to_test"),
   options: text().array(),
   correctAns: text("correct_ans").notNull(),
   rootWord: text("root_word"),
   // a label shown with the explanation, eg. "phrasal verb"
   typeOfWordTested: text("type_of_word_tested").notNull(),
   def: text().notNull(),
}, table => [
   primaryKey({ columns: [table.category, table.qnNum] }),
   check("mcq_questions_type_of_word_tested_check", sql`${table.typeOfWordTested} ~ '[^[:space:]]'`),
   check("mcq_questions_kind_check", sql`${table.kindOfQn} in (${sqlList(QUESTION_KIND)})`),
   // spelling questions have no options. The rest have 4 different ones, including the answer
   check("mcq_questions_options_check", sql`
      case when ${table.kindOfQn} = ${sql.raw(`'${QUESTION_KIND.spelling}'`)} then ${table.options} is null
      else ${table.options} is not null
         and cardinality(${table.options}) = ${sql.raw(String(NUM_MCQ_OPTIONS))}
         and array_position(${table.options}, null) is null
         and ${table.correctAns} = any(${table.options})
         and ${table.options}[1] not in (${table.options}[2], ${table.options}[3], ${table.options}[4])
         and ${table.options}[2] not in (${table.options}[3], ${table.options}[4])
         and ${table.options}[3] <> ${table.options}[4]
      end
   `),
]);

export const clozes = pgTable("clozes", {
   qnNum: integer("qn_num").primaryKey(),
   title: text().notNull(),
   passage: text().notNull(),
});

export const mockTests = pgTable("mock_tests", {
   mockTestNumber: integer("mock_test_number").primaryKey(),
   clozeNum: integer("cloze_num").notNull().references(() => clozes.qnNum),
});

export const mockTestQuestions = pgTable("mock_test_questions", {
   mockTestNumber: integer("mock_test_number").notNull(),
   // starts from 1. Categories are shown in the order of their first positions
   position: integer().notNull(),
   category: text().$type<Collections>().notNull(),
   qnNum: integer("qn_num").notNull(),
}, table => [
   primaryKey({ columns: [table.mockTestNumber, table.position] }),
   unique("mock_test_questions_question_unique").on(table.mockTestNumber, table.category, table.qnNum),
   foreignKey({
      name: "mock_test_questions_mock_test_fk",
      columns: [table.mockTestNumber],
      foreignColumns: [mockTests.mockTestNumber],
   }).onDelete("cascade"),
   foreignKey({
      name: "mock_test_questions_question_fk",
      columns: [table.category, table.qnNum],
      foreignColumns: [mcqQuestions.category, mcqQuestions.qnNum],
   }),
]);

// ===== users =====

export const users = pgTable("users", {
   id: integer().primaryKey().generatedAlwaysAsIdentity(),
   email: text().notNull().unique(),
   passwordHash: text("password_hash").notNull(),
   role: text().$type<UserRole>().notNull(),
   isSuspended: boolean("is_suspended").notNull().default(false),
   psdResetToken: text("psd_reset_token").unique(),
   psdResetTokenExpiry: timestamp("psd_reset_token_expiry", { withTimezone: true }),
   score: integer().notNull().default(0),
   createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
}, table => [
   check("users_role_check", sql`${table.role} in (${sqlList(USER_ROLE)})`),
]);

export const invites = pgTable("invites", {
   email: text().primaryKey(),
   token: text().notNull(),
   createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
});

// ===== progress of users =====

const userId = () =>
   integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" });

// a row is added when a user first answers a question
export const userMcqStats = pgTable("user_mcq_stats", {
   userId: userId(),
   category: text().$type<Collections>().notNull(),
   qnNum: integer("qn_num").notNull(),
   numAttempted: integer("num_attempted").notNull(),
   numWrong: integer("num_wrong").notNull(),
   // null if the question was last answered before the move from MongoDB, which did not store this
   lastAttemptedAt: timestamp("last_attempted_at", { withTimezone: true }),
   // answered in a random set, reset once every question in the category has been
   doneInRandomRound: boolean("done_in_random_round").notNull().default(false),
}, table => [
   primaryKey({ columns: [table.userId, table.category, table.qnNum] }),
   foreignKey({
      name: "user_mcq_stats_question_fk",
      columns: [table.category, table.qnNum],
      foreignColumns: [mcqQuestions.category, mcqQuestions.qnNum],
   }),
   check("user_mcq_stats_counts_check", sql`${table.numWrong} between 0 and ${table.numAttempted}`),
]);

// attempts from MongoDB that cannot be tied to a question
export const userCategoryTotals = pgTable("user_category_totals", {
   userId: userId(),
   category: text().$type<Collections>().notNull().references(() => questionCategories.name),
   untrackedAttempts: integer("untracked_attempts").notNull(),
}, table => [
   primaryKey({ columns: [table.userId, table.category] }),
   check("user_category_totals_attempts_check", sql`${table.untrackedAttempts} >= 0`),
]);

export const userClozeAttempts = pgTable("user_cloze_attempts", {
   userId: userId(),
   clozeNum: integer("cloze_num").notNull().references(() => clozes.qnNum),
   correctBlankIdxs: integer("correct_blank_idxs").array().notNull(),
}, table => [
   primaryKey({ columns: [table.userId, table.clozeNum] }),
]);

export const userMockTestAttempts = pgTable("user_mock_test_attempts", {
   userId: userId(),
   mockTestNumber: integer("mock_test_number").notNull(),
   score: integer().notNull(),
   // null for old attempts, which did not store this
   attemptedAt: timestamp("attempted_at", { withTimezone: true }),
   wrongQuestions: jsonb("wrong_questions").$type<MockTestUserDat["wrongQuestions"]>().notNull(),
   clozeAnswers: jsonb("cloze_answers").$type<MockTestUserDat["clozeData"]>().notNull(),
}, table => [
   primaryKey({ columns: [table.userId, table.mockTestNumber] }),
   // named, because the default name is longer than Postgres allows
   foreignKey({
      name: "user_mock_test_attempts_mock_test_fk",
      columns: [table.mockTestNumber],
      foreignColumns: [mockTests.mockTestNumber],
   }),
]);

// ===== relations, for loading a mock test with its questions, and a user with their progress =====

export const mockTestsRelations = relations(mockTests, ({ many }) => ({
   questions: many(mockTestQuestions),
}));

export const mockTestQuestionsRelations = relations(mockTestQuestions, ({ one }) => ({
   mockTest: one(mockTests, {
      fields: [mockTestQuestions.mockTestNumber],
      references: [mockTests.mockTestNumber],
   }),
}));

export const usersRelations = relations(users, ({ many }) => ({
   mcqStats: many(userMcqStats),
   categoryTotals: many(userCategoryTotals),
   clozeAttempts: many(userClozeAttempts),
   mockTestAttempts: many(userMockTestAttempts),
}));

export const userMcqStatsRelations = relations(userMcqStats, ({ one }) => ({
   user: one(users, { fields: [userMcqStats.userId], references: [users.id] }),
}));

export const userCategoryTotalsRelations = relations(userCategoryTotals, ({ one }) => ({
   user: one(users, { fields: [userCategoryTotals.userId], references: [users.id] }),
}));

export const userClozeAttemptsRelations = relations(userClozeAttempts, ({ one }) => ({
   user: one(users, { fields: [userClozeAttempts.userId], references: [users.id] }),
}));

export const userMockTestAttemptsRelations = relations(userMockTestAttempts, ({ one }) => ({
   user: one(users, { fields: [userMockTestAttempts.userId], references: [users.id] }),
}));
