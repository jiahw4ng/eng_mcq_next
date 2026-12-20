import type { Collections } from "@/definitions";

export const ROUTES = {
   home: "/",
   questions: "/questions",
   cloze: "/cloze",
   mockTest: "/mock_test",
   demoMcq: "/demo/mcq",
   demoCloze: "/demo/cloze",
   profile: "/profile",
   wrongQuestions: "/profile/wrong_questions",
   redoQuestions: "/profile/redo_questions",
   smartRedo: "/profile/smart_redo",
   login: "/auth",
   register: "/auth/register",
   resetPassword: "/auth/reset-password",
   admin: "/admin",
   adminInvites: "/admin/unreg-users",
} as const;

export const API_ROUTES = {
   getUserForAuth: "/api/user/get-user-authenticate-only",
   createUser: "/api/user/create-new-user",
   requestPasswordReset: "/api/user/gen-reset-psd-token",
   resetPassword: "/api/user/reset-psd",
} as const;

export const questionSetPath = (collection: Collections, setParam: string | number) =>
   `${ROUTES.questions}/${collection}/${setParam}`;

export const wrongQuestionsPath = (collection: Collections) =>
   `${ROUTES.wrongQuestions}/${collection}`;

export const redoQuestionsPath = (collection: Collections) =>
   `${ROUTES.redoQuestions}/${collection}`;

export const smartRedoPath = (collection: Collections) => `${ROUTES.smartRedo}/${collection}`;

export const clozePath = (clozeNum: number) => `${ROUTES.cloze}/${clozeNum}`;

export const mockTestPath = (mockTestNum: number) => `${ROUTES.mockTest}/${mockTestNum}`;

export const registerPath = (token: string) => `${ROUTES.register}/${token}`;

export const resetPasswordPath = (token: string) => `${ROUTES.resetPassword}/${token}`;
