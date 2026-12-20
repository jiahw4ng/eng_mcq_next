import type { ToastOptions } from "react-hot-toast";

export const DEFAULT_TOAST_DURATION_MS = 4000;

export const LONG_TOAST: ToastOptions = { duration: 6000 };

export const WIDE_TOAST: ToastOptions = { ...LONG_TOAST, style: { width: "1000px" } };

export const RESULT_TOAST: ToastOptions = { duration: 8000 };
