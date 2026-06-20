# API Documentation

## Smart Contract API Reference

### RealEstateFractionNFT Contract

#### Read Functions

##### `getPropertyInfo()`
Returns property information.

**Returns:**
```solidity
struct PropertyInfo {
    string propertyAddress;
    string spvName;
    string spvAddress;
    uint256 totalValue;
    uint256 totalFractions;
    uint256 mintedFractions;
    bool isActive;
    uint256 createdAt;
}
```

##### `balanceOf(address owner)`
Returns number of fractions owned by an address.

**Parameters:**
- `owner`: Address to query

**Returns:** `uint256` - Number of tokens owned

##### `ownershipPercentage(address owner)`
Returns ownership percentage (scaled by 1e18).

**Parameters:**
- `owner`: Address to query

**Returns:** `uint256` - Percentage * 1e18

##### `tokensOfOwner(address owner)`
Returns array of token IDs owned by address.

**Parameters:**
- `owner`: Address to query

**Returns:** `uint256[]` - Array of token IDs

##### `kycVerified(address user)`
Check if address is KYC verified.

**Parameters:**
- `user`: Address to check

**Returns:** `bool` - Verification status

##### `fractionPrice()`
Returns current price per fraction in wei.

**Returns:** `uint256` - Price in wei

##### `isFullyMinted()`
Check if all fractions are minted.

**Returns:** `bool` - True if sold out

#### Write Functions

##### `mintFraction(address to, string uri)` [MINTER_ROLE]
Mint a new fraction NFT.

**Parameters:**
- `to`: Recipient address (must be KYC verified)
- `uri`: Token metadata URI

**Returns:** `uint256` - Token ID

**Emits:** `FractionMinted`

##### `purchaseFraction(string uri)` [payable]
Purchase a fraction with ETH.

**Parameters:**
- `uri`: Token metadata URI

**Value:** Must send >= fractionPrice

**Returns:** `uint256` - Token ID

##### `setKYCStatus(address user, bool status)` [ADMIN_ROLE]
Update KYC status for an address.

**Parameters:**
- `user`: Address to update
- `status`: Verification status

**Emits:** `KYCStatusUpdated`

##### `batchSetKYCStatus(address[] users, bool status)` [ADMIN_ROLE]
Batch update KYC status.

**Parameters:**
- `users`: Array of addresses
- `status`: Verification status

##### `setRevenueDistributor(address distributor)` [ADMIN_ROLE]
Set revenue distributor contract address.

**Parameters:**
- `distributor`: Distributor contract address

**Emits:** `RevenueDistributorSet`

##### `updateFractionPrice(uint256 newPrice)` [ADMIN_ROLE]
Update fraction price.

**Parameters:**
- `newPrice`: New price in wei

**Emits:** `FractionPriceUpdated`

##### `pause()` [ADMIN_ROLE]
Pause all contract functions.

##### `unpause()` [ADMIN_ROLE]
Unpause contract.

##### `withdraw()` [ADMIN_ROLE]
Withdraw contract balance.

---

### RevenueDistributor Contract

#### Read Functions

##### `getUnclaimedRevenue(address holder)`
Get total unclaimed revenue for an address.

**Parameters:**
- `holder`: Address to query

**Returns:** `uint256` - Unclaimed amount in wei

##### `getSnapshotCount()`
Get total number of revenue snapshots.

**Returns:** `uint256` - Number of snapshots

##### `getSnapshot(uint256 snapshotId)`
Get snapshot details.

**Parameters:**
- `snapshotId`: Snapshot ID

**Returns:**
```solidity
struct RevenueSnapshot {
    uint256 amount;
    uint256 timestamp;
    uint256 totalFractions;
    string description;
}
```

##### `getUnclaimedSnapshots(address holder)`
Get unclaimed snapshot IDs for an address.

**Parameters:**
- `holder`: Address to query

**Returns:** `uint256[]` - Array of unclaimed snapshot IDs

##### `hasClaimed(uint256 snapshotId, address holder)`
Check if address has claimed a snapshot.

**Parameters:**
- `snapshotId`: Snapshot ID
- `holder`: Address to check

**Returns:** `bool` - Claim status

##### `totalClaimedByUser(address user)`
Get total claimed by user across all snapshots.

**Parameters:**
- `user`: User address

**Returns:** `uint256` - Total claimed in wei

#### Write Functions

##### `depositRevenue(string description)` [payable, onlyOwner]
Deposit revenue for distribution.

**Parameters:**
- `description`: Description of revenue

**Value:** Amount to distribute

**Emits:** `RevenueDeposited`

##### `claimRevenue(uint256 snapshotId)`
Claim revenue for specific snapshot.

**Parameters:**
- `snapshotId`: Snapshot to claim

**Emits:** `RevenueClaimed`

##### `claimMultipleSnapshots(uint256[] snapshotIds)`
Claim multiple snapshots at once.

**Parameters:**
- `snapshotIds`: Array of snapshot IDs

**Emits:** `RevenueClaimed` for each

##### `claimAllUnclaimed()`
Claim all unclaimed snapshots.

**Emits:** `RevenueClaimed` for each

##### `withdrawAdminFees()` [onlyOwner]
Withdraw accumulated admin fees.

**Emits:** `AdminFeeWithdrawn`

##### `updateMinimumClaimAmount(uint256 newAmount)` [onlyOwner]
Update minimum claimable amount.

**Parameters:**
- `newAmount`: New minimum in wei

##### `updateAdminFeePercentage(uint256 newPercentage)` [onlyOwner]
Update admin fee percentage.

**Parameters:**
- `newPercentage`: New percentage (scaled by 100, max 1000 = 10%)

---

### RentalPayoutAutomation Contract

#### Read Functions

##### `getBalance()`
Get contract balance.

**Returns:** `uint256` - Balance in wei

##### `nextScheduledPayout()`
Get timestamp of next scheduled payout.

**Returns:** `uint256` - Unix timestamp

##### `getTimeUntilNextPayout()`
Get time remaining until next payout.

**Returns:** `uint256` - Seconds remaining

##### `payoutInterval()`
Get payout interval in seconds.

**Returns:** `uint256` - Interval (default 30 days)

##### `getAllSchedules()`
Get all payout schedules.

**Returns:**
```solidity
struct PayoutSchedule[] {
    uint256 amount;
    uint256 scheduledTime;
    uint256 executedTime;
    bool executed;
    string description;
}
```

##### `checkUpkeep(bytes)`
Check if payout is due (for Chainlink).

**Returns:** 
- `bool upkeepNeeded`
- `bytes performData`

#### Write Functions

##### `receiveRentalIncome(string description)` [payable, onlyAuthorizedPayer]
Receive rental payment.

**Parameters:**
- `description`: Payment description

**Value:** Rental amount

**Emits:** `RentalIncomeReceived`

##### `schedulePayout(uint256 amount, uint256 scheduledTime, string description)` [onlyOwner]
Schedule a future payout.

**Parameters:**
- `amount`: Amount to payout
- `scheduledTime`: Unix timestamp
- `description`: Payout description

**Returns:** `uint256` - Schedule ID

**Emits:** `PayoutScheduled`

##### `executePayout(uint256 scheduleId)` [onlyAuthorizedPayer]
Execute scheduled payout.

**Parameters:**
- `scheduleId`: Schedule to execute

**Emits:** `PayoutExecuted`

##### `executeImmediatePayout(string description)` [onlyOwner]
Execute immediate payout of current balance.

**Parameters:**
- `description`: Payout description

**Emits:** `PayoutExecuted`

##### `executeMonthlyPayout()` [onlyAuthorizedPayer]
Execute automated monthly payout.

**Emits:** `PayoutExecuted`

##### `performUpkeep(bytes)` [Chainlink only]
Chainlink automation callback.

**Emits:** `PayoutExecuted`

##### `setAuthorizedPayer(address payer, bool status)` [onlyOwner]
Set authorized payer status.

**Parameters:**
- `payer`: Payer address
- `status`: Authorization status

##### `setAutomationEnabled(bool enabled)` [onlyOwner]
Enable/disable automation.

**Parameters:**
- `enabled`: Automation status

##### `setPayoutInterval(uint256 newInterval)` [onlyOwner]
Update payout interval.

**Parameters:**
- `newInterval`: New interval in seconds (min 1 day, max 90 days)

---

## Events

### NFT Contract Events

```solidity
event PropertyInitialized(string propertyAddress, uint256 totalValue, uint256 totalFractions);
event FractionMinted(address indexed to, uint256 indexed tokenId, uint256 fractionNumber);
event KYCStatusUpdated(address indexed user, bool status);
event RevenueDistributorSet(address indexed distributor);
event FractionPriceUpdated(uint256 newPrice);
```

### Distributor Events

```solidity
event RevenueDeposited(uint256 indexed snapshotId, uint256 amount, uint256 timestamp, string description);
event RevenueClaimed(address indexed claimer, uint256 indexed snapshotId, uint256 amount);
event AdminFeeWithdrawn(address indexed admin, uint256 amount);
```

### Automation Events

```solidity
event PayoutScheduled(uint256 indexed scheduleId, uint256 amount, uint256 scheduledTime, string description);
event PayoutExecuted(uint256 indexed scheduleId, uint256 amount, uint256 timestamp);
event RentalIncomeReceived(address indexed from, uint256 amount, string description);
event AuthorizedPayerUpdated(address indexed payer, bool status);
```

---

## Error Codes

Common revert messages:

- `"Address not KYC verified"` - User must complete KYC
- `"All fractions have been minted"` - Property fully tokenized
- `"Receiver exceeds maximum fractions per wallet"` - Anti-whale limit
- `"Insufficient payment"` - Send more ETH
- `"Already claimed"` - Cannot claim twice
- `"Invalid snapshot ID"` - Snapshot doesn't exist
- `"No fractions owned"` - Must own NFTs to claim
- `"Not time for monthly payout yet"` - Wait until interval passes
- `"Insufficient balance"` - Contract needs more funds

---

## Usage Examples

### Web3.js

```javascript
const Web3 = require('web3');
const web3 = new Web3(window.ethereum);

// Get instances
const nft = new web3.eth.Contract(NFT_ABI, NFT_ADDRESS);
const distributor = new web3.eth.Contract(DIST_ABI, DIST_ADDRESS);

// Purchase fraction
await nft.methods.purchaseFraction("ipfs://...").send({
  from: account,
  value: web3.utils.toWei("0.1", "ether")
});

// Claim revenue
await distributor.methods.claimAllUnclaimed().send({
  from: account
});
```

### Ethers.js

```javascript
const { ethers } = require('ethers');

const provider = new ethers.providers.Web3Provider(window.ethereum);
const signer = provider.getSigner();

const nft = new ethers.Contract(NFT_ADDRESS, NFT_ABI, signer);
const distributor = new ethers.Contract(DIST_ADDRESS, DIST_ABI, signer);

// Purchase fraction
const tx = await nft.purchaseFraction("ipfs://...", {
  value: ethers.utils.parseEther("0.1")
});
await tx.wait();

// Get unclaimed amount
const unclaimed = await distributor.getUnclaimedRevenue(address);
console.log(ethers.utils.formatEther(unclaimed));
```

---

For more examples, see `/scripts` directory.
