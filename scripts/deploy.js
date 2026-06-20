const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("🏗️  Starting RealEstateFraction NFT deployment...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

  // Configuration - CUSTOMIZE THESE VALUES
  const NFT_NAME = "FractionHome Luxury Apartment";
  const NFT_SYMBOL = "FHLA";
  const PROPERTY_ADDRESS = "123 Main Street, New York, NY 10001";
  const SPV_NAME = "FractionHome SPV LLC";
  const SPV_ADDRESS = "456 Corporate Blvd, Delaware, DE 19801";
  const TOTAL_VALUE = ethers.parseEther("1000000"); // $1M property (represented in ETH scale)
  const TOTAL_FRACTIONS = 1000; // 1000 fractions
  const FRACTION_PRICE = ethers.parseEther("0.1"); // 0.1 ETH per fraction
  const MAX_FRACTIONS_PER_WALLET = 100; // Max 10% ownership per wallet
  const ADMIN_FEE_PERCENTAGE = 250; // 2.5% admin fee

  console.log("🏢 Property Configuration:");
  console.log("   Name:", NFT_NAME);
  console.log("   Symbol:", NFT_SYMBOL);
  console.log("   Address:", PROPERTY_ADDRESS);
  console.log("   Total Value:", ethers.formatEther(TOTAL_VALUE), "ETH equivalent");
  console.log("   Total Fractions:", TOTAL_FRACTIONS);
  console.log("   Price per Fraction:", ethers.formatEther(FRACTION_PRICE), "ETH");
  console.log("   Max per Wallet:", MAX_FRACTIONS_PER_WALLET, "\n");

  // 1. Deploy RealEstateFractionNFT
  console.log("📦 Deploying RealEstateFractionNFT...");
  const RealEstateFractionNFT = await ethers.getContractFactory("RealEstateFractionNFT");
  const nftContract = await RealEstateFractionNFT.deploy(
    NFT_NAME,
    NFT_SYMBOL,
    PROPERTY_ADDRESS,
    SPV_NAME,
    SPV_ADDRESS,
    TOTAL_VALUE,
    TOTAL_FRACTIONS,
    FRACTION_PRICE,
    MAX_FRACTIONS_PER_WALLET
  );
  await nftContract.waitForDeployment();
  const nftAddress = await nftContract.getAddress();
  console.log("✅ RealEstateFractionNFT deployed to:", nftAddress, "\n");

  // 2. Deploy RevenueDistributor
  console.log("📦 Deploying RevenueDistributor...");
  const RevenueDistributor = await ethers.getContractFactory("RevenueDistributor");
  const distributorContract = await RevenueDistributor.deploy(
    nftAddress,
    ADMIN_FEE_PERCENTAGE
  );
  await distributorContract.waitForDeployment();
  const distributorAddress = await distributorContract.getAddress();
  console.log("✅ RevenueDistributor deployed to:", distributorAddress, "\n");

  // 3. Deploy RentalPayoutAutomation
  console.log("📦 Deploying RentalPayoutAutomation...");
  const RentalPayoutAutomation = await ethers.getContractFactory("RentalPayoutAutomation");
  const automationContract = await RentalPayoutAutomation.deploy(distributorAddress);
  await automationContract.waitForDeployment();
  const automationAddress = await automationContract.getAddress();
  console.log("✅ RentalPayoutAutomation deployed to:", automationAddress, "\n");

  // 4. Link contracts
  console.log("🔗 Linking contracts...");
  const tx1 = await nftContract.setRevenueDistributor(distributorAddress);
  await tx1.wait();
  console.log("✅ NFT contract linked to Revenue Distributor\n");

  // 5. Setup initial configuration
  console.log("⚙️  Setting up initial configuration...");
  
  // KYC verify deployer for testing
  const tx2 = await nftContract.setKYCStatus(deployer.address, true);
  await tx2.wait();
  console.log("✅ Deployer KYC verified\n");

  // Enable automation
  const tx3 = await automationContract.setAutomationEnabled(true);
  await tx3.wait();
  console.log("✅ Automation enabled\n");

  // Summary
  console.log("🎉 Deployment Complete!\n");
  console.log("📋 Contract Addresses:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("RealEstateFractionNFT:", nftAddress);
  console.log("RevenueDistributor:", distributorAddress);
  console.log("RentalPayoutAutomation:", automationAddress);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  console.log("📝 Next Steps:");
  console.log("1. Verify contracts on Etherscan (if on public network)");
  console.log("2. Add KYC verified addresses using setKYCStatus()");
  console.log("3. Mint NFT fractions to investors");
  console.log("4. Fund RentalPayoutAutomation with rental income");
  console.log("5. Execute payouts monthly\n");

  // Save deployment addresses
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
    deployer: deployer.address,
    contracts: {
      RealEstateFractionNFT: nftAddress,
      RevenueDistributor: distributorAddress,
      RentalPayoutAutomation: automationAddress
    },
    configuration: {
      nftName: NFT_NAME,
      nftSymbol: NFT_SYMBOL,
      propertyAddress: PROPERTY_ADDRESS,
      totalFractions: TOTAL_FRACTIONS,
      fractionPrice: ethers.formatEther(FRACTION_PRICE),
      adminFeePercentage: ADMIN_FEE_PERCENTAGE / 100 + "%"
    }
  };

  fs.writeFileSync(
    `deployment-${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log(`💾 Deployment info saved to deployment-${hre.network.name}.json\n`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
