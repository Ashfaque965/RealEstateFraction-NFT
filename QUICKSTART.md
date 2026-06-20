# Quick Start Guide

Get your RealEstateFraction NFT platform running in under 10 minutes!

## Prerequisites

- Node.js 16 or higher
- Git
- Text editor (VS Code recommended)
- MetaMask browser extension

## Installation

### 1. Clone & Install (2 minutes)

```bash
cd "d:\NFTs projects\RealEstateFraction NFT"
npm install
```

Wait for dependencies to install...

### 2. Set Up Environment (1 minute)

```bash
# Copy the example environment file
copy .env.example .env
```

The defaults in `.env` will work for local development.

### 3. Compile Contracts (1 minute)

```bash
npm run compile
```

You should see:
```
Compiled 15 Solidity files successfully
```

### 4. Run Tests (2 minutes)

```bash
npm test
```

All tests should pass ✅

### 5. Start Local Blockchain (1 minute)

**Terminal 1:**
```bash
npm run node
```

Keep this running! You'll see:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
```

### 6. Deploy Contracts (1 minute)

**Terminal 2:**
```bash
npm run deploy:localhost
```

Save the contract addresses that are printed!

### 7. Start Frontend (2 minutes)

**Terminal 3:**
```bash
cd frontend
npm install
npm start
```

Browser will open to http://localhost:3000

### 8. Connect Wallet

1. Click "Connect Wallet" button
2. Select MetaMask
3. Choose an account from Hardhat (Account #0 recommended)
4. Approve connection

### 9. View Property Info

You should now see:
- Property details
- Your ownership (0 fractions initially)
- Revenue dashboard

### 10. Test Purchase (optional)

The deployer address is already KYC verified, so you can:

1. Click "Purchase Fraction"
2. Approve transaction in MetaMask
3. Wait for confirmation
4. See your fraction balance update!

## 🎉 Success!

You now have a fully functional local instance running!

## What's Running?

- **Terminal 1:** Local Ethereum node (Hardhat)
- **Terminal 2:** Completed deployment
- **Terminal 3:** React frontend dev server

## Contract Addresses

After deployment, you'll have 3 addresses in Terminal 2:
```
RealEstateFractionNFT: 0x5FbDB2315678afecb367f032d93F642f64180aa3
RevenueDistributor: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
RentalPayoutAutomation: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
```

(Your addresses will be different)

## Next Steps

### Test More Features

**Add More Investors:**
```bash
# In Terminal 2
npx hardhat run scripts/interact.js --network localhost
```

This script will:
- Add KYC verified investors
- Mint fractions to them
- Simulate rental income
- Execute payouts
- Claim revenue

### Try the Admin Panel

From Hardhat console:
```bash
npx hardhat console --network localhost
```

```javascript
const nft = await ethers.getContractAt("RealEstateFractionNFT", "YOUR_NFT_ADDRESS");

// Check property info
const info = await nft.getPropertyInfo();
console.log(info);

// Add KYC for an address
const [owner, addr1] = await ethers.getSigners();
await nft.setKYCStatus(addr1.address, true);

// Mint fraction
await nft.mintFraction(addr1.address, "ipfs://test");
```

### Deploy to Testnet

When ready to test on a real network:

1. Get Sepolia ETH from faucet: https://sepoliafaucet.com
2. Update `.env` with your private key and Infura key
3. Deploy:
```bash
npm run deploy:testnet
```

## Troubleshooting

### "Cannot connect to Hardhat node"
- Make sure Terminal 1 is still running
- Check http://127.0.0.1:8545 is accessible

### "Nonce too high" error
- Restart Hardhat node (Terminal 1)
- Redeploy contracts (Terminal 2)
- Refresh MetaMask

### "Address not KYC verified"
- Use the deployer address (Account #0 from Hardhat)
- Or verify address: `await nft.setKYCStatus(address, true)`

### Frontend not updating
- Check MetaMask is connected
- Try refreshing the page
- Check browser console for errors

### Gas errors
- Make sure you selected an account with ETH
- Hardhat provides 10,000 ETH to each test account

## Sample Accounts

Hardhat provides 20 test accounts, each with 10,000 ETH:

**Account #0** (Deployer/Admin):
```
Address: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Use these for testing! (Never use these keys in production)

## Stopping

To shut down:
1. Ctrl+C in Terminal 3 (frontend)
2. Ctrl+C in Terminal 1 (blockchain)

Your test data will be lost when you stop the Hardhat node.

## Going Further

### Read the Docs
- [README.md](README.md) - Full documentation
- [API.md](API.md) - Contract API reference
- [DEPLOYMENT.md](DEPLOYMENT.md) - Production deployment

### Customize
- Edit deployment parameters in `scripts/deploy.js`
- Customize frontend in `frontend/src/App.js`
- Add new features to contracts

### Prepare for Production
1. Read [LEGAL_COMPLIANCE.md](LEGAL_COMPLIANCE.md)
2. Consult legal counsel
3. Get security audit
4. Deploy to mainnet

## Need Help?

- Check the [FAQ](#faq)
- Read the documentation
- Open a GitHub issue
- Join our Discord (TBD)

## FAQ

**Q: Can I use this in production?**
A: Only after legal consultation, security audit, and proper compliance measures.

**Q: What does it cost to deploy?**
A: On mainnet, ~8M gas (~$50-200). Use L2s for lower costs.

**Q: Is this legal?**
A: Depends on your jurisdiction. See LEGAL_COMPLIANCE.md and consult counsel.

**Q: Can I modify the code?**
A: Yes! MIT licensed. See CONTRIBUTING.md for guidelines.

**Q: Do I need a real property?**
A: For production yes, for testing no.

**Q: How do I add more properties?**
A: Deploy new NFT contract instances for each property.

---

**You're all set! Happy building! 🚀**

Need more help? Check the full documentation or open an issue.
