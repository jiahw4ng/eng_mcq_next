// [1, 2, 3 ... count]
export function oneTo(count: number): number[] {
   return Array.from({ length: count }, (_, i) => i + 1);
}

export function toPercent(part: number, total: number): number {
   if (total === 0) return 0;
   return Math.round(part * 100 / total);
}
