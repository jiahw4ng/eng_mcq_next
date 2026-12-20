CREATE TABLE "clozes" (
	"qn_num" integer PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"passage" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invites" (
	"email" text PRIMARY KEY NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mcq_questions" (
	"category" text NOT NULL,
	"qn_num" integer NOT NULL,
	"kind_of_qn" text NOT NULL,
	"sentence" text NOT NULL,
	"word_to_test" text,
	"options" text[],
	"correct_ans" text NOT NULL,
	"root_word" text,
	"type" text NOT NULL,
	"def" text NOT NULL,
	CONSTRAINT "mcq_questions_category_qn_num_pk" PRIMARY KEY("category","qn_num")
);
--> statement-breakpoint
CREATE TABLE "mock_tests" (
	"mock_test_number" integer PRIMARY KEY NOT NULL,
	"qn_nums" jsonb NOT NULL,
	"cloze_num" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_category_totals" (
	"user_id" integer NOT NULL,
	"category" text NOT NULL,
	"untracked_attempts" integer NOT NULL,
	CONSTRAINT "user_category_totals_user_id_category_pk" PRIMARY KEY("user_id","category"),
	CONSTRAINT "user_category_totals_attempts_check" CHECK ("user_category_totals"."untracked_attempts" >= 0)
);
--> statement-breakpoint
CREATE TABLE "user_cloze_attempts" (
	"user_id" integer NOT NULL,
	"cloze_num" integer NOT NULL,
	"correct_blank_idxs" integer[] NOT NULL,
	CONSTRAINT "user_cloze_attempts_user_id_cloze_num_pk" PRIMARY KEY("user_id","cloze_num")
);
--> statement-breakpoint
CREATE TABLE "user_mcq_stats" (
	"user_id" integer NOT NULL,
	"category" text NOT NULL,
	"qn_num" integer NOT NULL,
	"num_attempted" integer NOT NULL,
	"num_wrong" integer NOT NULL,
	"last_attempted_at" timestamp with time zone,
	"done_in_random_round" boolean DEFAULT false NOT NULL,
	CONSTRAINT "user_mcq_stats_user_id_category_qn_num_pk" PRIMARY KEY("user_id","category","qn_num"),
	CONSTRAINT "user_mcq_stats_counts_check" CHECK ("user_mcq_stats"."num_wrong" between 0 and "user_mcq_stats"."num_attempted")
);
--> statement-breakpoint
CREATE TABLE "user_mock_test_attempts" (
	"user_id" integer NOT NULL,
	"mock_test_number" integer NOT NULL,
	"score" integer NOT NULL,
	"attempted_at" timestamp with time zone,
	"wrong_questions" jsonb NOT NULL,
	"cloze_answers" jsonb NOT NULL,
	CONSTRAINT "user_mock_test_attempts_user_id_mock_test_number_pk" PRIMARY KEY("user_id","mock_test_number")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text NOT NULL,
	"is_suspended" boolean DEFAULT false NOT NULL,
	"psd_reset_token" text,
	"psd_reset_token_expiry" timestamp with time zone,
	"score" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_psd_reset_token_unique" UNIQUE("psd_reset_token")
);
--> statement-breakpoint
ALTER TABLE "mock_tests" ADD CONSTRAINT "mock_tests_cloze_num_clozes_qn_num_fk" FOREIGN KEY ("cloze_num") REFERENCES "public"."clozes"("qn_num") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_category_totals" ADD CONSTRAINT "user_category_totals_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cloze_attempts" ADD CONSTRAINT "user_cloze_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_cloze_attempts" ADD CONSTRAINT "user_cloze_attempts_cloze_num_clozes_qn_num_fk" FOREIGN KEY ("cloze_num") REFERENCES "public"."clozes"("qn_num") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_mcq_stats" ADD CONSTRAINT "user_mcq_stats_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_mcq_stats" ADD CONSTRAINT "user_mcq_stats_question_fk" FOREIGN KEY ("category","qn_num") REFERENCES "public"."mcq_questions"("category","qn_num") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_mock_test_attempts" ADD CONSTRAINT "user_mock_test_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_mock_test_attempts" ADD CONSTRAINT "user_mock_test_attempts_mock_test_fk" FOREIGN KEY ("mock_test_number") REFERENCES "public"."mock_tests"("mock_test_number") ON DELETE no action ON UPDATE no action;