-- the columns are filled before they are made required, because the table already has rows
ALTER TABLE "question_categories" ADD COLUMN "display_name" text;--> statement-breakpoint
ALTER TABLE "question_categories" ADD COLUMN "set_size" integer;--> statement-breakpoint
-- 9999 puts every question in one set
UPDATE "question_categories" SET "display_name" = v.display_name, "set_size" = v.set_size
FROM (VALUES
	('gep', 'GEP Vocab MCQ', 100),
	('phrasalVerbs', 'Phrasal Verbs Cloze', 60),
	('psleWordsCloze', 'PSLE Words Cloze', 50),
	('psleWordsMcq', 'PSLE Words MCQ', 50),
	('pslePhrasesCloze', 'PSLE Phrases Cloze', 50),
	('psleGrammar', 'PSLE Grammar MCQ', 50),
	('spelling', 'Spelling Questions', 50),
	('definition', 'Definition MCQ', 30),
	('demo', 'Demo Questions', 9999),
	('test', 'Test', 9999)
) AS v (name, display_name, set_size)
WHERE "question_categories"."name" = v.name;
--> statement-breakpoint
ALTER TABLE "question_categories" ALTER COLUMN "display_name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "question_categories" ALTER COLUMN "set_size" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "question_categories" ADD CONSTRAINT "question_categories_set_size_check" CHECK ("question_categories"."set_size" > 0);
