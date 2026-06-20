# Deployment Guide

Complete step-by-step guide for deploying RealEstateFraction NFT.

## Prerequisites

- [ ] Node.js 16+ installed
- [ ] Hardhat environment configured
- [ ] Wallet with sufficient ETH for deployment
- [ ] Legal structure established (SPV, operating agreement)
- [ ] Legal counsel approval
- [ ] Security audit completed (for mainnet)
- [ ] Property acquired or under contract
- [ ] KYC/AML provider selected

## Phase 1: Local Development

### 1. Clone and Install

```bash
git clone <repository>
cd RealEstateFraction\ NFT
npm install
cd frontend && npm install && cd ..
```

### 2. Configure Environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Compile Contracts

```bash
npm run compile
```

### 4. Run Tests

```bash
npm test
```

Expected output: All tests passing ✅

### 5. Local Deployment

Terminal 1:
```bash
npm run node
```

Terminal 2:
```bash
npm run deploy:localhost
```

### 6. Test Frontend Locally

```bash
cd frontend
npm start
```

Visit http://localhost:3000

## Phase 2: Testnet Deployment

### 1. Get Testnet ETH

- Sepolia Faucet: https://sepoliafaucet.com
- Need ~0.5 ETH for deployment and testing

### 2. Update Configuration

Edit `hardhat.config.js`:
```javascript
sepolia: {
  url: process.env.SEPOLIA_RPC_URL,
  accounts: [process.env.PRIVATE_KEY]
}
```

### 3. Deploy to Testnet

```bash
npm run deploy:testnet
```

Save the output addresses!

### 4. Verify Contracts

```bash
npx hardhat run scripts/verify.js --network sepolia
```

### 5. Test All Functions

```bash
npx hardhat run scripts/interact.js --network sepolia
```

Verify:
- [ ] NFT minting works
- [ ] KYC verification works
- [ ] Revenue distribution works
- [ ] Claiming works
- [ ] Automation works

### 6. Frontend Testing

Update `frontend/src/App.js` with testnet addresses:

```javascript
const CONTRACTS = {
  nft: '0xYourNFTAddress',
  distributor: '0xYourDistributorAddress',
  automation: '0xYourAutomationAddress'
};
```

Deploy frontend to test environment (Vercel, Netlify, etc.)

## Phase 3: Legal & Compliance

### 1. Legal Structure

- [ ] SPV entity formed
- [ ] Operating agreement finalized
- [ ] Property deed transferred to SPV
- [ ] Bank account opened
- [ ] Property insurance obtained

### 2. Securities Compliance

- [ ] Reg D filing (if applicable)
- [ ] State blue sky filings
- [ ] PPM (Private Placement Memorandum) prepared
- [ ] Subscription agreements ready

### 3. KYC/AML Setup

- [ ] KYC provider integrated
- [ ] AML procedures documented
- [ ] Compliance officer appointed
- [ ] Record-keeping system in place

### 4. Tax Preparation

- [ ] Tax structure determined
- [ ] CPA engaged
- [ ] K-1 preparation system ready
- [ ] Tax reporting procedures

## Phase 4: Mainnet Deployment

### ⚠️ CRITICAL CHECKLIST

Before mainnet deployment:

- [ ] Security audit completed (MANDATORY)
- [ ] All audit issues resolved
- [ ] Legal approval received
- [ ] Securities compliance verified
- [ ] Insurance obtained
- [ ] Multi-sig wallet configured
- [ ] Emergency response plan ready
- [ ] Incident response team identified

### 1. Final Configuration

Update all values in `.env`:
```bash
MAINNET_RPC_URL=https://mainnet.infura.io/v3/YOUR_KEY
PRIVATE_KEY=0xYourHardwareWalletKey
```

### 2. Deploy Contracts

```bash
npm run deploy:mainnet
```

**DOUBLE CHECK** all parameters before confirming!

### 3. Verify on Etherscan

```bash
npx hardhat run scripts/verify.js --network mainnet
```

### 4. Configure Multi-Sig

Transfer ownership to multi-sig wallet:

```javascript
// In Hardhat console
await nftContract.grantRole(ADMIN_ROLE, MULTI_SIG_ADDRESS);
await nftContract.revokeRole(ADMIN_ROLE, DEPLOYER_ADDRESS);
```

### 5. Setup Monitoring

- Block explorer alerts
- Discord/Telegram notifications
- Error tracking (Sentry, etc.)
- Gas price monitoring

## Phase 5: Property Tokenization

### 1. Prepare Metadata

```bash
node scripts/generateMetadata.js
```

### 2. Upload to IPFS

Use Pinata, NFT.Storage, or similar:
- Upload property images
- Upload metadata files
- Record IPFS hashes

### 3. Configure Frontend

Update production frontend with:
- Contract addresses
- IPFS gateways
- Analytics
- Error tracking

### 4. Initial Minting

Carefully execute initial minting:

```javascript
// Add KYC verified investors
await nftContract.batchSetKYCStatus([...addresses], true);

// Mint fractions
for (let investor of investors) {
  await nftContract.mintFraction(
    investor.address,
    investor.metadataURI
  );
}
```

## Phase 6: Operations

### Monthly Operations

**Week 1-2: Collect Rent**
- Receive rental payments
- Verify amounts
- Deduct expenses

**Week 3: Process Distribution**
- Calculate net income
- Execute payout to automation contract
- Trigger distribution

**Week 4: Reporting**
- Send monthly report to holders
- Update financial statements
- Track metrics

### Quarterly Operations

- Financial statement preparation
- Compliance review
- Contract health check
- Security review

### Annual Operations

- Issue K-1 tax forms
- Annual audit
- Operating agreement review
- Insurance renewal
- Corporate filings

## Monitoring & Maintenance

### Key Metrics to Track

- Total fractions minted
- Total revenue distributed
- Average claim time
- Gas costs
- Active holders
- Secondary market activity

### Alerts to Configure

- Large transactions
- Failed transactions
- Unusual activity
- Contract pauses
- Low balances

### Regular Maintenance

**Weekly:**
- Monitor contract balances
- Check for pending claims
- Review transaction logs

**Monthly:**
- Execute payouts
- Verify distributions
- Update investors

**Quarterly:**
- Security review
- Compliance check
- Financial audit

## Troubleshooting

### Common Issues

**"Address not KYC verified"**
- Solution: Add address using `setKYCStatus()`

**"Insufficient funds"**
- Solution: Ensure wallet has enough ETH for gas

**"All fractions have been minted"**
- Solution: This is expected when fully sold out

**Claim fails**
- Check: Has revenue been deposited?
- Check: Is user's unclaimed amount > minimum?
- Check: Has user already claimed this snapshot?

### Emergency Procedures

**If vulnerability discovered:**
1. Pause contracts immediately
2. Notify all stakeholders
3. Assess impact
4. Prepare remediation plan
5. Execute fix
6. Resume operations

**If key compromised:**
1. Transfer admin role to new address ASAP
2. Notify users
3. Review all recent transactions
4. Update security procedures

## Post-Launch Checklist

- [ ] Contracts deployed and verified
- [ ] Frontend deployed
- [ ] Monitoring configured
- [ ] Documentation updated
- [ ] Team trained
- [ ] Legal docs distributed
- [ ] First investors onboarded
- [ ] First revenue distributed successfully
- [ ] Support channels operational

## Support & Resources

- Technical: dev@realestatefraction.io
- Legal: legal@realestatefraction.io
- Investor support: support@realestatefraction.io

## Success Metrics

Track these to measure success:
- ✅ 100% of fractions sold
- ✅ Monthly revenue distributed on time
- ✅ 90%+ of revenue claimed within 30 days
- ✅ Zero security incidents
- ✅ Full legal compliance
- ✅ Positive investor feedback

---

**Congratulations on your deployment! 🎉**

Remember: Operate transparently, maintain compliance, and prioritize investor protection.
