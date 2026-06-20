const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  console.log("🔄 Interacting with deployed contracts...\n");

  // Load deployment info
  const fs = require("fs");
  const deploymentFile = `deployment-${hre.network.name}.json`;
  
  if (!fs.existsSync(deploymentFile)) {
    console.error("❌ Deployment file not found. Please deploy contracts first.");
    process.exit(1);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  const [owner, investor1, investor2, propertyManager] = await ethers.getSigners();

  console.log("📋 Loaded Contracts:");
  console.log("   NFT:", deployment.contracts.RealEstateFractionNFT);
  console.log("   Distributor:", deployment.contracts.RevenueDistributor);
  console.log("   Automation:", deployment.contracts.RentalPayoutAutomation, "\n");

  // Get contract instances
  const nftContract = await ethers.getContractAt(
    "RealEstateFractionNFT",
    deployment.contracts.RealEstateFractionNFT
  );
  const distributorContract = await ethers.getContractAt(
    "RevenueDistributor",
    deployment.contracts.RevenueDistributor
  );
  const automationContract = await ethers.getContractAt(
    "RentalPayoutAutomation",
    deployment.contracts.RentalPayoutAutomation
  );

  // Example 1: Verify investors for KYC
  console.log("👥 Setting up KYC for test investors...");
  const tx1 = await nftContract.batchSetKYCStatus(
    [investor1.address, investor2.address, propertyManager.address],
    true
  );
  await tx1.wait();
  console.log("✅ Investors KYC verified\n");

  // Example 2: Mint fractions to investors
  console.log("🎨 Minting NFT fractions...");
  
  // Mint 10 fractions to investor1
  for (let i = 0; i < 3; i++) {
    const tx = await nftContract.mintFraction(
      investor1.address,
      `ipfs://QmExample${i}/metadata.json`
    );
    await tx.wait();
    console.log(`   ✅ Minted fraction #${i + 1} to ${investor1.address.slice(0, 6)}...`);
  }

  // Mint 5 fractions to investor2
  for (let i = 0; i < 2; i++) {
    const tx = await nftContract.mintFraction(
      investor2.address,
      `ipfs://QmExample${i + 3}/metadata.json`
    );
    await tx.wait();
    console.log(`   ✅ Minted fraction #${i + 4} to ${investor2.address.slice(0, 6)}...`);
  }
  console.log();

  // Example 3: Check ownership
  console.log("📊 Checking ownership...");
  const inv1Balance = await nftContract.balanceOf(investor1.address);
  const inv2Balance = await nftContract.balanceOf(investor2.address);
  const inv1Percentage = await nftContract.ownershipPercentage(investor1.address);
  const inv2Percentage = await nftContract.ownershipPercentage(investor2.address);
  
  console.log(`   Investor 1: ${inv1Balance} fractions (${ethers.formatUnits(inv1Percentage, 18) * 100}%)`);
  console.log(`   Investor 2: ${inv2Balance} fractions (${ethers.formatUnits(inv2Percentage, 18) * 100}%)`);
  console.log();

  // Example 4: Simulate rental income
  console.log("💰 Simulating rental income distribution...");
  const rentalAmount = ethers.parseEther("1.0"); // 1 ETH monthly rent
  
  // Authorize property manager
  const tx2 = await automationContract.setAuthorizedPayer(propertyManager.address, true);
  await tx2.wait();
  
  // Property manager sends rental income
  const tx3 = await propertyManager.sendTransaction({
    to: await automationContract.getAddress(),
    value: rentalAmount
  });
  await tx3.wait();
  console.log(`   ✅ Rental income received: ${ethers.formatEther(rentalAmount)} ETH\n`);

  // Example 5: Execute payout
  console.log("📤 Executing payout to distributor...");
  const tx4 = await automationContract.connect(propertyManager).executeImmediatePayout(
    "January 2026 Rental Income"
  );
  await tx4.wait();
  console.log("✅ Payout executed\n");

  // Example 6: Check unclaimed revenue
  console.log("💵 Checking unclaimed revenue...");
  const inv1Unclaimed = await distributorContract.getUnclaimedRevenue(investor1.address);
  const inv2Unclaimed = await distributorContract.getUnclaimedRevenue(investor2.address);
  
  console.log(`   Investor 1: ${ethers.formatEther(inv1Unclaimed)} ETH`);
  console.log(`   Investor 2: ${ethers.formatEther(inv2Unclaimed)} ETH`);
  console.log();

  // Example 7: Investors claim their revenue
  console.log("🎁 Investors claiming revenue...");
  
  const inv1BalanceBefore = await ethers.provider.getBalance(investor1.address);
  const tx5 = await distributorContract.connect(investor1).claimAllUnclaimed();
  await tx5.wait();
  const inv1BalanceAfter = await ethers.provider.getBalance(investor1.address);
  
  const inv2BalanceBefore = await ethers.provider.getBalance(investor2.address);
  const tx6 = await distributorContract.connect(investor2).claimAllUnclaimed();
  await tx6.wait();
  const inv2BalanceAfter = await ethers.provider.getBalance(investor2.address);
  
  console.log(`   ✅ Investor 1 claimed successfully`);
  console.log(`   ✅ Investor 2 claimed successfully`);
  console.log();

  // Summary
  console.log("📈 Transaction Summary:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  const propertyInfo = await nftContract.getPropertyInfo();
  const totalRevenue = await distributorContract.totalRevenueDeposited();
  const totalClaimed = await distributorContract.totalRevenueClaimed();
  
  console.log(`Total Fractions Minted: ${propertyInfo.mintedFractions} / ${propertyInfo.totalFractions}`);
  console.log(`Total Revenue Deposited: ${ethers.formatEther(totalRevenue)} ETH`);
  console.log(`Total Revenue Claimed: ${ethers.formatEther(totalClaimed)} ETH`);
  console.log(`Automation Balance: ${ethers.formatEther(await ethers.provider.getBalance(await automationContract.getAddress()))} ETH`);
  console.log(`Distributor Balance: ${ethers.formatEther(await ethers.provider.getBalance(await distributorContract.getAddress()))} ETH`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  console.log("✅ Interaction complete!\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
