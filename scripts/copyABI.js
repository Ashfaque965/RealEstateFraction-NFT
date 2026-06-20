const RealEstateFractionNFT = require("../artifacts/contracts/RealEstateFractionNFT.sol/RealEstateFractionNFT.json");
const RevenueDistributor = require("../artifacts/contracts/RevenueDistributor.sol/RevenueDistributor.json");
const RentalPayoutAutomation = require("../artifacts/contracts/RentalPayoutAutomation.sol/RentalPayoutAutomation.json");

const contracts = {
  RealEstateFractionNFT,
  RevenueDistributor,
  RentalPayoutAutomation
};

// Copy ABIs to frontend
const fs = require('fs');
const path = require('path');

const outputDir = path.join(__dirname, '../frontend/src/contracts');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

Object.keys(contracts).forEach(name => {
  fs.writeFileSync(
    path.join(outputDir, `${name}.json`),
    JSON.stringify(contracts[name], null, 2)
  );
});

console.log('✅ Contract ABIs copied to frontend');
