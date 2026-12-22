function isValidCorrelationMatrix(matrix) {
  const n = matrix.length;
  if (n === 0) return true;
  
  // Check if it's square
  for (let i = 0; i < n; i++) {
    if (matrix[i].length !== n) return false;
  }
  
  // Check symmetry and range
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (matrix[i][j] !== matrix[j][i]) return false;
      if (matrix[i][j] < -1 || matrix[i][j] > 1) return false;
    }
  }
  
  return true;
}

export function validateMarketData(data) {
  const errors = [];
  if (!data.assets || data.assets.length < 8) {
    errors.push("Too few assets");
  }
  if (!data.assets || data.assets.length > 30) {
    errors.push("Too many assets (max 30)");
  }
  if (data.correlation && data.correlation.length !== data.assets.length) {
    errors.push("Correlation matrix size mismatch");
  }
  if (data.correlation && data.correlation.length > 0) {
    if (!isValidCorrelationMatrix(data.correlation)) {
      errors.push("Correlation matrix is invalid");
    }
  }
  if (data.assets) {
    data.assets.forEach((a) => {
      if (a.expenseRatio !== undefined && (a.expenseRatio < 0 || a.expenseRatio > 1)) {
        errors.push(`Invalid expenseRatio for ${a.ticker}`);
      }
      if (a.yield !== undefined && a.yield < 0) {
        errors.push(`Invalid yield for ${a.ticker}`);
      }
      if (a.totalAssets !== undefined && a.totalAssets <= 0) {
        errors.push(`Invalid totalAssets for ${a.ticker}: must be positive`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}
