const hre = require("hardhat");
const { ethers } = require("hardhat");

/**
 * Verify deployed contracts on Etherscan
 * Run after deployment to verify source code
 */

async function main() {
  console.log("🔍 Verifying contracts on Etherscan...\n");

  // Load deployment info
  const fs = require("fs");
  const deploymentFile = `deployment-${hre.network.name}.json`;
  
  if (!fs.existsSync(deploymentFile)) {
    console.error("❌ Deployment file not found. Please deploy contracts first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));

  // Configuration from deployment
  const config = deployment.configuration;
  
  // Verify RealEstateFractionNFT
  console.log("Verifying RealEstateFractionNFT...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.RealEstateFractionNFT,
      constructorArguments: [
        config.nftName,
        config.nftSymbol,
        config.propertyAddress,
        // Add other constructor arguments from your deployment
      ]
    });
    console.log("✅ RealEstateFractionNFT verified\n");
  } catch (error) {
    console.error("❌ Error verifying RealEstateFractionNFT:", error.message);
  }

  // Verify RevenueDistributor
  console.log("Verifying RevenueDistributor...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.RevenueDistributor,
      constructorArguments: [
        deployment.contracts.RealEstateFractionNFT,
        250 // Admin fee percentage
      ]
    });
    console.log("✅ RevenueDistributor verified\n");
  } catch (error) {
    console.error("❌ Error verifying RevenueDistributor:", error.message);
  }

  // Verify RentalPayoutAutomation
  console.log("Verifying RentalPayoutAutomation...");
  try {
    await hre.run("verify:verify", {
      address: deployment.contracts.RentalPayoutAutomation,
      constructorArguments: [
        deployment.contracts.RevenueDistributor
      ]
    });
    console.log("✅ RentalPayoutAutomation verified\n");
  } catch (error) {
    console.error("❌ Error verifying RentalPayoutAutomation:", error.message);
  }

  console.log("🎉 Verification complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
