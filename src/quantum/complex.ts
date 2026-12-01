export interface Complex {
  readonly re: number;
  readonly im: number;
}

export const C0: Complex = { re: 0, im: 0 };
export const C1: Complex = { re: 1, im: 0 };
export const CI: Complex = { re: 0, im: 1 };

export const c = (re: number, im = 0): Complex => ({ re, im });
export const add = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const sub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });
export const mul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const conj = (a: Complex): Complex => ({ re: a.re, im: -a.im });
export const abs2 = (a: Complex): number => a.re * a.re + a.im * a.im;
export const expI = (theta: number): Complex => ({ re: Math.cos(theta), im: Math.sin(theta) });

export function formatComplex(z: Complex, digits = 3): string {
  const re = Math.abs(z.re) < 1e-6 ? 0 : z.re;
  const im = Math.abs(z.im) < 1e-6 ? 0 : z.im;
  if (im === 0) return re.toFixed(digits);
  if (re === 0) return `${im.toFixed(digits)}i`;
  const sign = im >= 0 ? "+" : "-";
  return `(${re.toFixed(digits)}${sign}${Math.abs(im).toFixed(digits)}i)`;
}
