const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

describe("RealEstateFraction NFT System", function () {
  let nftContract, distributorContract, automationContract;
  let owner, admin, investor1, investor2, investor3, propertyManager;
  let nftAddress, distributorAddress, automationAddress;

  const NFT_NAME = "Test Property NFT";
  const NFT_SYMBOL = "TPNFT";
  const PROPERTY_ADDRESS = "123 Test Street";
  const SPV_NAME = "Test SPV LLC";
  const SPV_ADDRESS = "456 SPV Street";
  const TOTAL_VALUE = ethers.parseEther("1000000");
  const TOTAL_FRACTIONS = 1000;
  const FRACTION_PRICE = ethers.parseEther("0.1");
  const MAX_FRACTIONS_PER_WALLET = 100;
  const ADMIN_FEE_PERCENTAGE = 250; // 2.5%

  beforeEach(async function () {
    [owner, admin, investor1, investor2, investor3, propertyManager] = await ethers.getSigners();

    // Deploy NFT Contract
    const RealEstateFractionNFT = await ethers.getContractFactory("RealEstateFractionNFT");
    nftContract = await RealEstateFractionNFT.deploy(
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
    nftAddress = await nftContract.getAddress();

    // Deploy Revenue Distributor
    const RevenueDistributor = await ethers.getContractFactory("RevenueDistributor");
    distributorContract = await RevenueDistributor.deploy(nftAddress, ADMIN_FEE_PERCENTAGE);
    await distributorContract.waitForDeployment();
    distributorAddress = await distributorContract.getAddress();

    // Deploy Automation
    const RentalPayoutAutomation = await ethers.getContractFactory("RentalPayoutAutomation");
    automationContract = await RentalPayoutAutomation.deploy(distributorAddress);
    await automationContract.waitForDeployment();
    automationAddress = await automationContract.getAddress();

    // Link contracts
    await nftContract.setRevenueDistributor(distributorAddress);

    // Setup KYC for test accounts
    await nftContract.batchSetKYCStatus(
      [owner.address, investor1.address, investor2.address, investor3.address],
      true
    );
  });

  describe("NFT Contract Tests", function () {
    it("Should deploy with correct parameters", async function () {
      const propertyInfo = await nftContract.getPropertyInfo();
      expect(propertyInfo.propertyAddress).to.equal(PROPERTY_ADDRESS);
      expect(propertyInfo.totalFractions).to.equal(TOTAL_FRACTIONS);
      expect(propertyInfo.totalValue).to.equal(TOTAL_VALUE);
    });

    it("Should mint fraction to KYC verified address", async function () {
      await nftContract.mintFraction(investor1.address, "ipfs://test");
      expect(await nftContract.balanceOf(investor1.address)).to.equal(1);
    });

    it("Should not mint to non-KYC address", async function () {
      await expect(
        nftContract.mintFraction(propertyManager.address, "ipfs://test")
      ).to.be.revertedWith("Address not KYC verified");
    });

    it("Should allow purchase of fraction", async function () {
      await nftContract.connect(investor1).purchaseFraction("ipfs://test", {
        value: FRACTION_PRICE
      });
      expect(await nftContract.balanceOf(investor1.address)).to.equal(1);
    });

    it("Should calculate ownership percentage correctly", async function () {
      await nftContract.mintFraction(investor1.address, "ipfs://test1");
      await nftContract.mintFraction(investor1.address, "ipfs://test2");
      const percentage = await nftContract.ownershipPercentage(investor1.address);
      // 2/1000 = 0.2% = 0.002 * 1e18
      expect(percentage).to.equal(ethers.parseEther("0.002"));
    });

    it("Should enforce max fractions per wallet", async function () {
      // Mint max fractions
      for (let i = 0; i < MAX_FRACTIONS_PER_WALLET; i++) {
        await nftContract.mintFraction(investor1.address, `ipfs://test${i}`);
      }
      
      // Try to mint one more
      await expect(
        nftContract.mintFraction(investor1.address, "ipfs://testover")
      ).to.be.revertedWith("Receiver exceeds maximum fractions per wallet");
    });

    it("Should not allow transfer to non-KYC address", async function () {
      await nftContract.mintFraction(investor1.address, "ipfs://test");
      
      await expect(
        nftContract.connect(investor1).transferFrom(
          investor1.address,
          propertyManager.address,
          0
        )
      ).to.be.revertedWith("Recipient not KYC verified");
    });
  });

  describe("Revenue Distributor Tests", function () {
    beforeEach(async function () {
      // Mint some fractions
      await nftContract.mintFraction(investor1.address, "ipfs://test1");
      await nftContract.mintFraction(investor1.address, "ipfs://test2");
      await nftContract.mintFraction(investor2.address, "ipfs://test3");
      await nftContract.mintFraction(investor2.address, "ipfs://test4");
      await nftContract.mintFraction(investor2.address, "ipfs://test5");
    });

    it("Should deposit revenue and create snapshot", async function () {
      const amount = ethers.parseEther("1.0");
      await distributorContract.depositRevenue("Test Revenue", { value: amount });
      
      expect(await distributorContract.getSnapshotCount()).to.equal(1);
    });

    it("Should calculate claimable amount correctly", async function () {
      const amount = ethers.parseEther("1.0");
      await distributorContract.depositRevenue("Test Revenue", { value: amount });
      
      // investor1 has 2/5 fractions = 40%
      // investor2 has 3/5 fractions = 60%
      // Admin fee 2.5% = 0.025 ETH
      // Distribution = 0.975 ETH
      
      const inv1Unclaimed = await distributorContract.getUnclaimedRevenue(investor1.address);
      const inv2Unclaimed = await distributorContract.getUnclaimedRevenue(investor2.address);
      
      // investor1 should get 40% of 0.975 = 0.39 ETH
      expect(inv1Unclaimed).to.be.closeTo(ethers.parseEther("0.39"), ethers.parseEther("0.001"));
      // investor2 should get 60% of 0.975 = 0.585 ETH
      expect(inv2Unclaimed).to.be.closeTo(ethers.parseEther("0.585"), ethers.parseEther("0.001"));
    });

    it("Should allow claiming revenue", async function () {
      const amount = ethers.parseEther("1.0");
      await distributorContract.depositRevenue("Test Revenue", { value: amount });
      
      const balanceBefore = await ethers.provider.getBalance(investor1.address);
      await distributorContract.connect(investor1).claimRevenue(0);
      const balanceAfter = await ethers.provider.getBalance(investor1.address);
      
      expect(balanceAfter).to.be.greaterThan(balanceBefore);
    });

    it("Should not allow double claiming", async function () {
      const amount = ethers.parseEther("1.0");
      await distributorContract.depositRevenue("Test Revenue", { value: amount });
      
      await distributorContract.connect(investor1).claimRevenue(0);
      
      await expect(
        distributorContract.connect(investor1).claimRevenue(0)
      ).to.be.revertedWith("Already claimed");
    });

    it("Should allow claiming multiple snapshots", async function () {
      await distributorContract.depositRevenue("January", { value: ethers.parseEther("1.0") });
      await distributorContract.depositRevenue("February", { value: ethers.parseEther("1.0") });
      await distributorContract.depositRevenue("March", { value: ethers.parseEther("1.0") });
      
      await distributorContract.connect(investor1).claimMultipleSnapshots([0, 1, 2]);
      
      const unclaimed = await distributorContract.getUnclaimedRevenue(investor1.address);
      expect(unclaimed).to.equal(0);
    });
  });

  describe("Rental Payout Automation Tests", function () {
    beforeEach(async function () {
      await nftContract.mintFraction(investor1.address, "ipfs://test1");
      await nftContract.mintFraction(investor2.address, "ipfs://test2");
      await automationContract.setAuthorizedPayer(propertyManager.address, true);
      await automationContract.setAutomationEnabled(true);
    });

    it("Should receive rental income", async function () {
      const amount = ethers.parseEther("1.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: amount
      });
      
      expect(await ethers.provider.getBalance(automationAddress)).to.equal(amount);
    });

    it("Should execute immediate payout", async function () {
      const amount = ethers.parseEther("1.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: amount
      });
      
      await automationContract.executeImmediatePayout("Test Payout");
      
      // Should have created a snapshot in distributor
      expect(await distributorContract.getSnapshotCount()).to.equal(1);
    });

    it("Should execute monthly payout when time has passed", async function () {
      const amount = ethers.parseEther("1.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: amount
      });
      
      // Advance time by 30 days
      await time.increase(30 * 24 * 60 * 60);
      
      await automationContract.connect(propertyManager).executeMonthlyPayout();
      
      expect(await distributorContract.getSnapshotCount()).to.equal(1);
    });

    it("Should not execute monthly payout before time", async function () {
      const amount = ethers.parseEther("1.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: amount
      });
      
      await expect(
        automationContract.connect(propertyManager).executeMonthlyPayout()
      ).to.be.revertedWith("Not time for monthly payout yet");
    });

    it("Should allow scheduling payouts", async function () {
      const amount = ethers.parseEther("1.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: amount
      });
      
      const futureTime = (await time.latest()) + 7 * 24 * 60 * 60; // 7 days
      await automationContract.schedulePayout(
        amount,
        futureTime,
        "Scheduled Payout"
      );
      
      const schedules = await automationContract.getAllSchedules();
      expect(schedules.length).to.equal(1);
    });
  });

  describe("Integration Tests", function () {
    it("Should complete full revenue distribution cycle", async function () {
      // 1. Mint fractions to investors
      await nftContract.mintFraction(investor1.address, "ipfs://test1");
      await nftContract.mintFraction(investor1.address, "ipfs://test2");
      await nftContract.mintFraction(investor2.address, "ipfs://test3");

      // 2. Setup automation
      await automationContract.setAuthorizedPayer(propertyManager.address, true);

      // 3. Receive rental income
      const rentalAmount = ethers.parseEther("3.0");
      await propertyManager.sendTransaction({
        to: automationAddress,
        value: rentalAmount
      });

      // 4. Execute payout
      await automationContract.connect(propertyManager).executeImmediatePayout("Monthly Rent");

      // 5. Check unclaimed revenue
      const inv1Unclaimed = await distributorContract.getUnclaimedRevenue(investor1.address);
      const inv2Unclaimed = await distributorContract.getUnclaimedRevenue(investor2.address);

      // investor1 has 2/3 fractions
      // investor2 has 1/3 fractions
      expect(inv1Unclaimed).to.be.greaterThan(inv2Unclaimed);

      // 6. Claim revenue
      const inv1BalanceBefore = await ethers.provider.getBalance(investor1.address);
      await distributorContract.connect(investor1).claimAllUnclaimed();
      const inv1BalanceAfter = await ethers.provider.getBalance(investor1.address);

      expect(inv1BalanceAfter).to.be.greaterThan(inv1BalanceBefore);

      // 7. Verify claimed
      const inv1UnclaimedAfter = await distributorContract.getUnclaimedRevenue(investor1.address);
      expect(inv1UnclaimedAfter).to.equal(0);
    });
  });
});
