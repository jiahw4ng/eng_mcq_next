ALTER TABLE "mcq_questions" ADD CONSTRAINT "mcq_questions_kind_check" CHECK ("mcq_questions"."kind_of_qn" in ('meaning', 'spelling', 'definition', 'blank'));--> statement-breakpoint
ALTER TABLE "mcq_questions" ADD CONSTRAINT "mcq_questions_options_check" CHECK (
      case when "mcq_questions"."kind_of_qn" = 'spelling' then "mcq_questions"."options" is null
      else "mcq_questions"."options" is not null
         and cardinality("mcq_questions"."options") = 4
         and array_position("mcq_questions"."options", null) is null
         and "mcq_questions"."correct_ans" = any("mcq_questions"."options")
         and "mcq_questions"."options"[1] not in ("mcq_questions"."options"[2], "mcq_questions"."options"[3], "mcq_questions"."options"[4])
         and "mcq_questions"."options"[2] not in ("mcq_questions"."options"[3], "mcq_questions"."options"[4])
         and "mcq_questions"."options"[3] <> "mcq_questions"."options"[4]
      end
   );--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_role_check" CHECK ("users"."role" in ('user', 'admin'));