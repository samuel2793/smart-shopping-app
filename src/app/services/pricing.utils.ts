export interface ProductDiscount {
  percentage: number;
  label?: string;
  startsAt?: string;
  endsAt?: string;
}

export interface PriceBreakdown {
  basePrice: number;
  finalPrice: number;
  unitDiscount: number;
  hasDiscount: boolean;
  discount: ProductDiscount | null;
}

const DISCOUNT_MIN = 1;
const DISCOUNT_MAX = 95;

function toSafeNumber(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return 0;
}

export function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function normalizeIso(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.trim().length === 0) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return parsed.toISOString();
}

export function normalizeDiscount(input: unknown): ProductDiscount | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;

  const raw = input as Record<string, unknown>;
  const percentage = roundCurrency(toSafeNumber(raw['percentage']));
  if (percentage < DISCOUNT_MIN || percentage > DISCOUNT_MAX) return null;

  const startsAt = normalizeIso(raw['startsAt']);
  const endsAt = normalizeIso(raw['endsAt']);

  if (startsAt && endsAt && new Date(startsAt).getTime() > new Date(endsAt).getTime()) {
    return null;
  }

  const label = typeof raw['label'] === 'string' ? raw['label'].trim() : '';
  const discount: ProductDiscount = { percentage };

  if (label.length > 0) {
    discount.label = label.slice(0, 64);
  }
  if (startsAt) {
    discount.startsAt = startsAt;
  }
  if (endsAt) {
    discount.endsAt = endsAt;
  }

  return discount;
}

export function isDiscountActive(discount: ProductDiscount | null | undefined, now: Date = new Date()): boolean {
  if (!discount) return false;

  const nowMs = now.getTime();
  if (discount.startsAt) {
    const start = new Date(discount.startsAt).getTime();
    if (!Number.isNaN(start) && nowMs < start) return false;
  }

  if (discount.endsAt) {
    const end = new Date(discount.endsAt).getTime();
    if (!Number.isNaN(end) && nowMs > end) return false;
  }

  return true;
}

export function resolveProductPrice(basePriceInput: number, discountInput: unknown, now: Date = new Date()): PriceBreakdown {
  const basePrice = roundCurrency(Math.max(0, toSafeNumber(basePriceInput)));
  const discount = normalizeDiscount(discountInput);

  if (!discount || !isDiscountActive(discount, now)) {
    return {
      basePrice,
      finalPrice: basePrice,
      unitDiscount: 0,
      hasDiscount: false,
      discount: null,
    };
  }

  const unitDiscount = roundCurrency(basePrice * (discount.percentage / 100));
  const finalPrice = roundCurrency(Math.max(0, basePrice - unitDiscount));

  if (unitDiscount <= 0) {
    return {
      basePrice,
      finalPrice: basePrice,
      unitDiscount: 0,
      hasDiscount: false,
      discount: null,
    };
  }

  return {
    basePrice,
    finalPrice,
    unitDiscount,
    hasDiscount: true,
    discount,
  };
}
