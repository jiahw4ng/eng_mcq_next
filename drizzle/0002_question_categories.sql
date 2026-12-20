CREATE TABLE "question_categories" (
	"name" text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
-- before the foreign keys, because existing questions already use these
INSERT INTO "question_categories" ("name") VALUES
	('gep'),
	('phrasalVerbs'),
	('psleWordsCloze'),
	('psleWordsMcq'),
	('pslePhrasesCloze'),
	('psleGrammar'),
	('spelling'),
	('definition'),
	('demo'),
	('test');
--> statement-breakpoint
ALTER TABLE "mcq_questions" ADD CONSTRAINT "mcq_questions_category_question_categories_name_fk" FOREIGN KEY ("category") REFERENCES "public"."question_categories"("name") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_category_totals" ADD CONSTRAINT "user_category_totals_category_question_categories_name_fk" FOREIGN KEY ("category") REFERENCES "public"."question_categories"("name") ON DELETE no action ON UPDATE no action;