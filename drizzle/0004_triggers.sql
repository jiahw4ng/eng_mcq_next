-- A mock test must have exactly 32 questions (MOCK_TEST_NUM_QUESTIONS in src/constants/quiz.ts).
-- It is checked at the end of the transaction, so that the questions can be added one by one.
CREATE FUNCTION check_mock_test_num_questions() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
	test_num integer;
	num_questions integer;
BEGIN
	-- an update can move a question from one mock test to another, so both are checked
	FOREACH test_num IN ARRAY ARRAY[
		CASE WHEN TG_OP <> 'DELETE' THEN NEW.mock_test_number END,
		CASE WHEN TG_OP <> 'INSERT' THEN OLD.mock_test_number END
	] LOOP
		-- the questions of a deleted mock test are deleted too
		CONTINUE WHEN NOT EXISTS (SELECT FROM mock_tests WHERE mock_test_number = test_num);

		SELECT count(*) INTO num_questions FROM mock_test_questions WHERE mock_test_number = test_num;

		IF num_questions <> 32 THEN
			RAISE EXCEPTION 'Mock test % must have 32 questions, but has %', test_num, num_questions
				USING ERRCODE = 'check_violation';
		END IF;
	END LOOP;

	RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER mock_tests_num_questions
	AFTER INSERT ON mock_tests
	DEFERRABLE INITIALLY DEFERRED
	FOR EACH ROW EXECUTE FUNCTION check_mock_test_num_questions();
--> statement-breakpoint
CREATE CONSTRAINT TRIGGER mock_test_questions_num_questions
	AFTER INSERT OR UPDATE OR DELETE ON mock_test_questions
	DEFERRABLE INITIALLY DEFERRED
	FOR EACH ROW EXECUTE FUNCTION check_mock_test_num_questions();
--> statement-breakpoint
-- An invite cannot be for an email that is already registered.
CREATE FUNCTION check_invite_not_registered() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF EXISTS (SELECT FROM users WHERE email = NEW.email) THEN
		RAISE EXCEPTION 'User already registered' USING ERRCODE = 'check_violation';
	END IF;

	RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER invites_not_registered
	BEFORE INSERT OR UPDATE OF email ON invites
	FOR EACH ROW EXECUTE FUNCTION check_invite_not_registered();
