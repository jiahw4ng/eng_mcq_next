import { NextRequest, NextResponse } from "next/server";
import type { z } from "zod";

export const HTTP_STATUS = {
   ok: 200,
   badRequest: 400,
   unauthorised: 401,
   notFound: 404,
   serverError: 500,
} as const;

export const GENERIC_API_ERROR = "Something went wrong. Please try again";

const INVALID_PARAMS_ERROR = "Invalid params";

type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS];

// throw this in a route handler to send an error response
export class ApiError extends Error {
   constructor(message: string, readonly status: HttpStatus) {
      super(message);
   }
}

export const successResponse = () => NextResponse.json({ success: true }, { status: HTTP_STATUS.ok });

const errorResponse = (error: string, status: HttpStatus) => NextResponse.json({ error }, { status });

// runs the happy path of a route handler, and turns anything it throws into an error response
export function createRouteHandler(
   unexpectedErrorMessage: string,
   handler: (req: NextRequest) => Promise<NextResponse>
) {
   return async (req: NextRequest) => {
      try {
         return await handler(req);
      } catch (error) {
         if (error instanceof ApiError) return errorResponse(error.message, error.status);

         console.error(`${unexpectedErrorMessage}:`, error);
         return errorResponse(unexpectedErrorMessage, HTTP_STATUS.serverError);
      }
   };
}

export function parseParams<T>(schema: z.ZodType<T>, params: unknown): T {
   const result = schema.safeParse(params);
   if (!result.success) throw new ApiError(INVALID_PARAMS_ERROR, HTTP_STATUS.badRequest);

   return result.data;
}
