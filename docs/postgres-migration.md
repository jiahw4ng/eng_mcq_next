# Move from MongoDB to Postgres, and add a "top 10 to redo" set

The database is Postgres on [Neon](https://neon.com), in Singapore.

## Status (20 Dec 2026)
- **Done:** steps 1 to 4 below. Neon has a full copy of the data, which matched MongoDB exactly.
- **Not live yet:** the app still uses MongoDB until `DATA_BACKEND=postgres` is set. Answers saved until then are only in MongoDB, so the import must be run again at the switch.
- **Next:** the switch (step 5), then the redo feature (step 6).

## What the current data limits
- MongoDB stores only a total attempt count per category and a list of questions ever answered wrongly. **Past per-question counts can't be recovered.**
- Each past wrong question starts at 1 attempt, 1 wrong. Real counting starts at the switch.
- The current Redo page never saves answers (it doesn't pass `email`). That must change, or redoing a question would never lower its ranking.
- All three `.env` files point to the same MongoDB cluster, so local development touches live data. After the switch, use a local Docker database or a Neon branch for development.

## Tables
The schema is in `src/lib/data/postgres/schema.ts`.
- `users`: login and profile documents merged, including score. `invites` stays separate.
- `question_categories`: the allowed categories, like an enum. To add one, add it to `QUESTION_COLLECTIONS` and insert it in a new migration.
- `mcq_questions`: every category in one table, keyed on `category` + `qn_num`. `type` in MongoDB is `type_of_word_tested` here.
- `user_mcq_stats`: one row per user and question, with `num_attempted`, `num_wrong`, `last_attempted_at` and `done_in_random_round`.
- `user_category_totals`: old attempts that can't be tied to a question, so profile totals stay the same.
- `mock_test_questions`: one row per question in a mock test. `position` keeps the order of the sections.
- `clozes`, `mock_tests`, `user_cloze_attempts`, `user_mock_test_attempts`: same data as before, with mock test answers kept as JSON.

## Rules that the database enforces
- **Checks:** `kind_of_qn` and `role` only allow known values. `type_of_word_tested` cannot be blank. Spelling questions have no options, and the rest have 4 different ones that include the answer.
- **Triggers** (in `drizzle/0004_triggers.sql`, because Drizzle can't define them in the schema): a mock test must have exactly 32 questions, and an invite can't be for a registered email.
- The 32 is also `MOCK_TEST_NUM_QUESTIONS` in `src/constants/quiz.ts`. To change it, add a migration too.

## Steps
1. ~~**Separate the database code**~~ behind one interface in `src/lib/data`. `DATA_BACKEND=mongo|postgres` picks the version, with MongoDB as the default.
2. ~~**Build the Postgres version**~~ with Drizzle. Each answer updates the counts and score in one transaction.
3. ~~**Write a repeatable import script**~~ (`yarn db:import`) that only reads MongoDB, and a check (`yarn db:compare`).
4. ~~**Update CI and the README.**~~
5. **Switch:**
   1. Set the Vercel function region to Singapore (`sin1`), or every query will be slow.
   2. Add `DATABASE_URL` in Vercel, and test a preview with `DATA_BACKEND=postgres`.
   3. At a quiet time, make sure nobody is answering questions. Anything saved to MongoDB after the next step is lost.
   4. Run `yarn db:import --replace`, then `yarn db:compare`. This also deletes anything saved while testing the preview.
   5. Set `DATA_BACKEND=postgres` for production and redeploy. Logins stay valid.
   6. **Never run `yarn db:import --replace` after this:** it would delete the new answers.
6. **Add the redo feature:** a "Redo top 10" button per category on the profile page, beside the existing Redo.
7. **Clean up later:** remove the MongoDB code once you're happy. Switching back before then loses any answers saved since the switch.

## How the top 10 is ranked
- Score = `(num_wrong + 1) / (num_attempted + 2)`, for questions answered wrongly at least once.
- Plain wrong ÷ attempted would put 1 wrong out of 1 (100%) above 9 out of 10 (90%). This gives 67% and 83%, so the repeated mistake comes first.
- Ties go to the question not seen for longest. If there are fewer than 10, it shows what there is.

## Decided
1. The database is on Neon (this replaced Google Cloud SQL).
2. Redo answers earn the usual 10 points and count towards profile totals, like any other set.
3. Mock test questions don't count towards the per-question numbers.
