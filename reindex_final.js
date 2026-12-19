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

// Update asset name
data.assets[vniIdx].name = "新興国REIT（新興国のみ）";

// Update provenance text
data.provenance.assetProvenance.reit_em = "J.P. Morgan 2026 LTCMA (USD, 2025-09-30) の Asia Pacific Core Real Estate 行を流用 (複合リターン 8.10 / ボラティリティ 15.98%)。 参考: JPM 仮定に EM REIT 業種の行は存在しない。VNQI は新興国REIT（新興国のみ）で、EM 単独の口径ではない。";

// Write back
fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log('Renamed VNQI to 新興国REIT（新興国のみ） at index', vniIdx);
console.log('Asset order:', data.assets.map(a => a.name).join(' | '));