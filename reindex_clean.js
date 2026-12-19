const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'frontend', 'src', 'lib', 'market-data.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

// Find index of VNQI
let vniIdx = -1;
for (let i = 0; i < data.assets.length; i++) {
  if (data.assets[i].ticker === 'VNQI') {
    vniIdx = i;
    break;
  }
}
if (vniIdx === -1) {
  console.error('VNQI not found');
  process.exit(1);
}

// Capture old row and column values before any mutation
const oldRow = data.correlation[vniIdx].slice();
const oldCol = data.correlation.map(row => row[vniIdx]);

// Remove VNQI row from correlation matrix
data.correlation.splice(vniIdx, 1);
// Remove VNQI column from each row (indices shift after row removal, but vniIdx stable for rows > vniIdx? Actually after row removal, row count decreases by 1; indices of rows > vniIdx shift down by 1. But we need to remove column from each row in the original indexing, so we should remove column before removing row, or capture indices accordingly. 
// Let's remove column first, then row. The order matters. Let's remove column first:
for (let i = 0; i < data.correlation.length; i++) {
  data.correlation[i].splice(vniIdx, 1);
}
// Now remove row
data.correlation.splice(vniIdx, 1);

// Remove VNQI asset
data.assets.splice(vniIdx, 1);

// New asset
const newAsset = {
  "name": "新興国REIT（新興国のみ）",
  "ticker": "VNQI",
  "expectedReturn": 0.081,
  "volatility": 0.1598,
  "expenseRatio": 0.12,
  "yield": 5.1385,
  "totalAssets": 3800000000,
  "beta": 0.95,
  "r_1y": -11.9228,
  "r_3y": 3.371,
  "r_5y": -5.6843,
  "r_10y": -2.7,
  "maxDrawdown": 0
};

// Insert new asset at same position
data.assets.splice(vniIdx, 0, newAsset);

// Insert new row at vniIdx using oldRow values (which correspond to original column ordering after column removal)
data.correlation.splice(vniIdx, 0, oldRow);
// Insert new column at vniIdx using oldCol values
for (let i = 0; i < data.correlation.length; i++) {
  data.correlation[i].splice(vniIdx, 0, oldCol[i]);
}

// Update provenance text for reit_em
data.provenance.assetProvenance.reit_em = "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の Asia Pacific Core Real Estate 行を流用 (複合リターン 8.10 / ボラティリティ 15.98%)。 参考: JPM 仮定に EM REIT 業種の行は存在しない。VNQI は新興国REIT（新興国のみ）で、EM 単独の口径ではない。";

// Write back
fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log('Replaced VNQI with 新興国REIT（新興国のみ） at index', vniIdx);
console.log('New asset order:', data.assets.map(a => a.name).join(' | '));
console.log('Correlation matrix size:', data.correlation.length, 'x', data.correlation[0].length);