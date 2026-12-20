export type ActionError = { error: string };

export type ActionSuccess = { success: true };

// server actions return errors instead of throwing them,
// because Next.js hides the messages of thrown errors from the client in production
export type ActionResult<T = ActionSuccess> = T | ActionError;
