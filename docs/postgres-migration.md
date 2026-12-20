# Move from MongoDB to Postgres, and add a "top 10 to redo" set

The database is Postgres on [Neon](https://neon.com), in Singapore.

## Status (20 Dec 2026)
- **Done:** all the data was copied to Neon and matched MongoDB exactly, and the MongoDB code has been removed.
- **Next:** deploy it (below), then the redo feature.
- Answers saved to MongoDB after the copy are not in Neon. The import script is in the git history, in `src/lib/data/migration` (last in commit `227d60a`).

## What the current data limits
- MongoDB stores only a total attempt count per category and a list of questions ever answered wrongly. **Past per-question counts can't be recovered.**
- Each past wrong question starts at 1 attempt, 1 wrong. Real counting starts once the app is deployed with Postgres.
- The current Redo page never saves answers (it doesn't pass `email`). That must change, or redoing a question would never lower its ranking.
- `.env.local` points to the live Neon database. Use a local Docker database or a Neon branch for development.

## Tables
The schema is in `src/lib/data/postgres/schema.ts`.
- `users`: login and profile documents merged, including score. `invites` stays separate.
- `question_categories`: the allowed categories, like an enum, with the `display_name` and `set_size` of each. To add one, add it to `QUESTION_COLLECTIONS` and insert it in a new migration.
- `mcq_questions`: every category in one table, keyed on `category` + `qn_num`. `type` in MongoDB is now `type_of_word_tested`.
- `user_mcq_stats`: one row per user and question, with `num_attempted`, `num_wrong`, `last_attempted_at` and `done_in_random_round`.
- `user_category_totals`: old attempts that can't be tied to a question, so profile totals stay the same.
- `mock_test_questions`: one row per question in a mock test. `position` keeps the order of the sections.
- `clozes`, `mock_tests`, `user_cloze_attempts`, `user_mock_test_attempts`: same data as before, with mock test answers kept as JSON.

## Rules that the database enforces
- **Checks:** `kind_of_qn` and `role` only allow known values. `type_of_word_tested` cannot be blank. Spelling questions have no options, and the rest have 4 different ones that include the answer.
- **Triggers** (in `drizzle/0004_triggers.sql`, because Drizzle can't define them in the schema): a mock test must have exactly 32 questions, and an invite can't be for a registered email.
- The 32 is also `MOCK_TEST_NUM_QUESTIONS` in `src/constants/quiz.ts`. To change it, add a migration too.

## Steps
1. **Deploy:**
   1. Set the Vercel function region to Singapore (`sin1`), or every query will be slow.
   2. Add `DATABASE_URL` in Vercel for Production and Preview. Without it, the build fails.
   3. Merge. Logins stay valid.
   4. Remove `MONGODB_URI` from Vercel and the `.env` files.
2. **Add the redo feature:** a "Redo top 10" button per category on the profile page, beside the existing Redo.
3. **Tidy the 71 labels in `type_of_word_tested`**, then limit them to a fixed list.

## How the top 10 is ranked
- Score = `(num_wrong + 1) / (num_attempted + 2)`, for questions answered wrongly at least once.
- Plain wrong ÷ attempted would put 1 wrong out of 1 (100%) above 9 out of 10 (90%). This gives 67% and 83%, so the repeated mistake comes first.
- Ties go to the question not seen for longest. If there are fewer than 10, it shows what there is.

## Decided
1. The database is on Neon (this replaced Google Cloud SQL).
2. Redo answers earn the usual 10 points and count towards profile totals, like any other set.
3. Mock test questions don't count towards the per-question numbers.
