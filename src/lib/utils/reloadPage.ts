import { delay } from "./delay";

const TIME_TO_READ_TOAST_MS = 1000;

export const reloadPage = () => window.location.reload();

export async function reloadPageAfterToast() {
   await delay(TIME_TO_READ_TOAST_MS);
   reloadPage();
}
