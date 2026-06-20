# Frontend Setup

This directory contains the React frontend for the RealEstateFraction NFT platform.

## Setup Instructions

1. Install dependencies:
```bash
cd frontend
npm install
```

2. Copy contract ABIs:
After compiling the smart contracts, copy the ABI files:
```bash
mkdir -p src/contracts
cp ../artifacts/contracts/RealEstateFractionNFT.sol/RealEstateFractionNFT.json src/contracts/
cp ../artifacts/contracts/RevenueDistributor.sol/RevenueDistributor.json src/contracts/
cp ../artifacts/contracts/RentalPayoutAutomation.sol/RentalPayoutAutomation.json src/contracts/
```

3. Update contract addresses in `src/App.js`:
Replace the placeholder addresses with your deployed contract addresses from `deployment-[network].json`

4. Start the development server:
```bash
npm start
```

## Features

- **Wallet Connection**: Connect MetaMask wallet
- **Property Overview**: View property details and tokenization status
- **Ownership Dashboard**: See your fraction holdings
- **Revenue Management**: Check and claim rental income
- **Purchase Fractions**: Buy property fractions directly
- **Real-time Updates**: Automatic data refresh

## Environment Variables

Create a `.env` file in the frontend directory (optional):
```
REACT_APP_NETWORK=localhost
REACT_APP_NFT_CONTRACT=0x...
REACT_APP_DISTRIBUTOR_CONTRACT=0x...
REACT_APP_AUTOMATION_CONTRACT=0x...
```

## Building for Production

```bash
npm run build
```

The build files will be in the `build/` directory.
