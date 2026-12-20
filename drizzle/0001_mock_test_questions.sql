CREATE TABLE "mock_test_questions" (
	"mock_test_number" integer NOT NULL,
	"position" integer NOT NULL,
	"category" text NOT NULL,
	"qn_num" integer NOT NULL,
	CONSTRAINT "mock_test_questions_mock_test_number_position_pk" PRIMARY KEY("mock_test_number","position"),
	CONSTRAINT "mock_test_questions_question_unique" UNIQUE("mock_test_number","category","qn_num")
);
--> statement-breakpoint
ALTER TABLE "mock_test_questions" ADD CONSTRAINT "mock_test_questions_mock_test_fk" FOREIGN KEY ("mock_test_number") REFERENCES "public"."mock_tests"("mock_test_number") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_test_questions" ADD CONSTRAINT "mock_test_questions_question_fk" FOREIGN KEY ("category","qn_num") REFERENCES "public"."mcq_questions"("category","qn_num") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_tests" DROP COLUMN "qn_nums";