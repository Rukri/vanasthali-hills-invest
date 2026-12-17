// Approximate plot-cost illustration only; never a quote or a valuation.
export const PROJECT_REFERENCE_RATE = 35000;

export function approximatePlotTotal(areaSqYards, rate = PROJECT_REFERENCE_RATE) {
  const area = Number(areaSqYards);
  if (!Number.isInteger(area) || area < 1 || area > 100000) {
    throw new Error('Choose a whole plot area between 1 and 100,000 sq.yd.');
  }
  if (!Number.isFinite(rate) || rate <= 0) throw new Error('Reference rate must be positive.');
  return area * rate;
}
