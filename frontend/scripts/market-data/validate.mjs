export function validateMarketData(data) {
  const errors = [];
  if (!data.assets || data.assets.length < 8) {
    errors.push("Too few assets");
  }
  if (data.correlation && data.correlation.length !== data.assets.length) {
    errors.push("Correlation matrix size mismatch");
  }
  if (data.assets) {
    data.assets.forEach((a) => {
      if (a.expenseRatio !== undefined && (a.expenseRatio < 0 || a.expenseRatio > 1)) {
        errors.push(`Invalid expenseRatio for ${a.ticker}`);
      }
      if (a.yield !== undefined && a.yield < 0) {
        errors.push(`Invalid yield for ${a.ticker}`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}
