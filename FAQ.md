# Frequently Asked Questions (FAQ)

## General Questions

### What is RealEstateFraction NFT?

A blockchain platform that enables fractional ownership of real estate through NFTs. Each NFT represents a specific fraction of property ownership and automatically receives proportional rental income.

### How is this different from REITs?

**Traditional REITs:**
- Managed by fund managers
- Indirect property ownership
- Limited transparency
- High minimum investments
- Quarterly distributions

**RealEstateFraction NFT:**
- Direct property ownership via blockchain
- Full transparency on-chain
- Lower minimums possible
- Monthly automated distributions
- Tradeable 24/7 on secondary markets
- No fund management fees

### Is this legal?

It depends on your jurisdiction. Fractional real estate ownership likely constitutes a security in most jurisdictions and requires:
- Securities registration or exemption
- KYC/AML compliance
- Proper legal structure (SPV)
- Investor accreditation (in some cases)

**You must consult qualified legal counsel.** See [LEGAL_COMPLIANCE.md](LEGAL_COMPLIANCE.md).

### How much does it cost to deploy?

**Upfront Costs:**
- Smart contract deployment: ~$50-200 (gas fees)
- Legal counsel: $50,000-160,000+
- Security audit: $15,000-50,000
- KYC provider: Varies
- Insurance: Varies

**Ongoing:**
- Property management: Typically 8-12% of rental income
- Admin fees: 2.5% of distributions (configurable)
- Blockchain gas fees: Paid by users
- Legal/compliance: $20,000-65,000/year

### What properties can be tokenized?

**Suitable:**
- Residential rental properties
- Commercial real estate
- Vacation rentals
- Industrial properties
- Parking facilities
- Storage units

**Requirements:**
- Generates regular income
- Clear title
- Proper insurance
- Professional management
- Complies with local laws

---

## Technical Questions

### Which blockchain should I use?

**Ethereum Mainnet:**
- Pros: Most secure, most liquidity
- Cons: High gas fees

**Layer 2s (Recommended):**
- **Polygon:** Low fees, fast transactions
- **Arbitrum:** Lower fees than mainnet
- **Optimism:** Good ecosystem
- **Base:** Growing adoption

**Considerations:**
- Security
- Liquidity
- Gas costs
- User accessibility
- NFT marketplace support

### How do I handle private keys securely?

**Development:**
- Use .env files (never commit)
- Test accounts only

**Production:**
- Hardware wallets (Ledger, Trezor)
- Multi-signature wallets
- Key management service (AWS KMS, etc.)
- Never store in plain text
- Backup securely

### What happens if the smart contract has a bug?

**Preventive Measures:**
- Professional security audit (mandatory)
- Extensive testing
- Gradual rollout
- Insurance coverage

**If Bug Discovered:**
1. Pause contract immediately
2. Assess impact
3. Prepare fix
4. Communicate with users
5. Deploy corrected version

**Note:** Contracts are immutable, so fixes require migration or have been designed with upgradeability (not included in this version for security).

### How much gas do transactions cost?

**On Ethereum Mainnet (estimates at 30 gwei):**
- Deploy contracts: ~$50-200
- Mint NFT: ~$5-15
- Purchase NFT: ~$7-20
- Deposit revenue: ~$3-10
- Claim revenue: ~$3-8

**On Polygon:**
- All transactions: $0.01-0.50

**Optimization:**
- Batch operations
- Use L2 solutions
- Claim multiple snapshots at once
- Choose off-peak times

### Can the contracts be upgraded?

No, this implementation uses non-upgradeable contracts for security. After audit and deployment, the code cannot be changed.

**Pros:**
- Maximum security
- Immutable guarantees
- No upgrade risks

**Cons:**
- Cannot fix bugs without migration
- Cannot add features

**Alternative:** Use OpenZeppelin's upgradeable contracts (not included, adds complexity).

---

## Investment Questions

### What returns can investors expect?

Returns depend on:
- Property rental income
- Occupancy rates
- Operating expenses
- Property appreciation
- Admin fees

**Typical Rental Yields:**
- Residential: 4-8% annually
- Commercial: 6-12% annually
- Vacation: 8-15% annually

**Example:**
- Property value: $1,000,000
- Your investment: $1,000 (0.1%)
- Annual rent: $80,000
- Annual expenses: $20,000
- Net income: $60,000
- Your share: $600 (60% return on investment)

**Plus:** Potential property appreciation

### How are taxes handled?

**For SPV:**
- Pass-through entity (LLC)
- Files Form 1065
- Issues K-1s to investors

**For Investors:**
- Rental income taxed as ordinary income
- Depreciation deductions possible
- State tax obligations
- FIRPTA for international (US properties)

**Recommendation:** Consult tax professional.

### Can I sell my NFT fractions?

**Yes, if:**
- Buyer is KYC verified
- Complies with securities laws
- Operating agreement allows

**Where:**
- OpenSea (if approved)
- Direct peer-to-peer
- Platform-specific marketplace

**Restrictions:**
- May require lock-up period
- May need transfer approval
- Securities law restrictions apply

### What if the property is sold?

**Process:**
1. Vote on sale (if DAO governance)
2. Property sold
3. Proceeds distributed to NFT holders
4. NFTs burned or redeemed

**Your Share:**
- Proportional to ownership percentage
- After expenses and fees
- Distributed as ETH or stablecoin

---

## Legal & Compliance Questions

### Do I need to be an accredited investor?

**Depends on offering structure:**

**Reg D 506(b):**
- Yes, unless sophisticated investor

**Reg D 506(c):**
- Yes, must be accredited

**Reg A+:**
- No, but investment limits apply

**Reg CF:**
- No, but strict limits

**Check with legal counsel for your jurisdiction.**

### What is KYC/AML and why is it required?

**KYC (Know Your Customer):**
- Identity verification
- Proof of address
- Background check

**AML (Anti-Money Laundering):**
- Source of funds verification
- Sanctions screening
- Transaction monitoring

**Why Required:**
- Legal obligation in most jurisdictions
- Prevents fraud and money laundering
- Required for securities compliance
- Protects legitimate investors

### What if I'm not in the US?

**Considerations:**
- Local securities laws apply
- May need local registration
- Tax treaty implications
- FIRPTA withholding (for US properties)
- Currency regulations

**Popular Jurisdictions:**
- EU: MiFID II compliance
- UK: FCA registration
- Singapore: MAS licensing
- Switzerland: FINMA oversight

**Always consult local legal counsel.**

### Can I remain anonymous?

**No, because:**
- KYC/AML requirements
- Securities law compliance
- Tax reporting obligations
- Legal necessity

**However:**
- Only verified parties see KYC data
- Blockchain address can be pseudonymous
- Personal data protected per GDPR/laws

---

## Operational Questions

### How often are distributions made?

**Default:** Monthly

**Configurable:**
- Weekly
- Bi-weekly
- Monthly (recommended)
- Quarterly

**Process:**
1. Rental income collected
2. Expenses deducted
3. Net income deposited to contract
4. Automated distribution executed
5. NFT holders claim their share

### What if a tenant doesn't pay rent?

**Property manager responsibility:**
- Pursue collections
- Initiate eviction if needed
- Use security deposit

**Impact on investors:**
- Reduced or zero distribution that month
- Covered by reserves (if any)
- Risk of property ownership

**Mitigation:**
- Professional property management
- Adequate reserves
- Tenant screening
- Rent guarantee insurance

### Who manages the property?

**Options:**

1. **Professional Property Manager:**
   - Licensed company
   - Full-service management
   - 8-12% of rental income
   - Recommended

2. **Self-Management:**
   - SPV handles directly
   - Lower cost
   - More work
   - Less scalable

**Responsibilities:**
- Tenant relations
- Maintenance
- Rent collection
- Legal compliance
- Financial reporting

### What expenses are deducted?

**Typical Operating Expenses:**
- Property management fees
- Maintenance and repairs
- Property taxes
- Insurance
- HOA fees (if applicable)
- Utilities (if owner-paid)
- Vacancy losses
- Capital reserves

**Not Deducted:**
- Mortgage principal
- Capital improvements (depreciated)
- Owner distributions

### How do I track performance?

**Blockchain Data:**
- All transactions are public
- Etherscan for contract activity
- The Graph for indexing

**Platform Reports:**
- Monthly financial statements
- Annual audited financials
- K-1 tax forms
- Property performance metrics

**Tools:**
- Dune Analytics dashboards
- Custom reporting tools
- Property management software

---

## Platform-Specific Questions

### Why use NFTs instead of fungible tokens?

**NFTs (ERC-721):**
- Unique identifiers
- Individual metadata
- Easier legal mapping
- Simple to understand
- Better for specific properties

**Fungible Tokens (ERC-20):**
- Interchangeable
- Better for diversified pools
- More complex legal structure

**This platform uses NFTs for clarity and legal simplicity.**

### Can I stake my NFTs?

**Not in current version.**

**Potential Future:**
- Governance staking
- Liquidity mining
- Reward programs

**Current Benefits:**
- Rental income distributions
- Property appreciation
- Voting rights (if implemented)

### What if my wallet is hacked?

**Prevention:**
- Use hardware wallet
- Enable 2FA
- Never share private keys
- Verify all transactions
- Use trusted devices only

**If Compromised:**
- Contact platform immediately
- Move funds from connected accounts
- Report to authorities
- Review KYC transfer restrictions

**Platform Protection:**
- KYC required for transfers
- Time locks possible
- Emergency pause available

### Can I use this for multiple properties?

**Yes, two approaches:**

1. **Separate Contracts:**
   - Deploy new NFT contract per property
   - Unique fractionalization
   - Property-specific terms
   - Simpler structure

2. **Portfolio Contract:**
   - Extension needed (not included)
   - Multiple properties in one contract
   - More complex legal structure
   - Economies of scale

**Recommendation:** Start with one property.

---

## Development Questions

### Can I modify the code?

**Yes!** MIT License allows:
- Commercial use
- Modification
- Distribution
- Private use

**Requirements:**
- Include original license
- Provide attribution

**Recommendations:**
- Security audit after changes
- Maintain test coverage
- Follow contribution guidelines

### How do I add new features?

1. Review [CONTRIBUTING.md](CONTRIBUTING.md)
2. Fork repository
3. Create feature branch
4. Write tests
5. Implement feature
6. Submit pull request

**Popular Feature Requests:**
- DAO governance
- Secondary marketplace
- Multi-property support
- Mobile app
- Advanced analytics

### Is support available?

**Community Support:**
- GitHub Issues (bug reports)
- GitHub Discussions (questions)
- Discord (TBD)

**Professional Support:**
- Not officially provided
- Consider hiring blockchain developers
- Audit firms provide support

**Documentation:**
- Extensive docs included
- API reference
- Code examples

### Can I white-label this?

**Yes!** Under MIT License:
- Remove/change branding
- Customize completely
- Commercial use allowed

**Must:**
- Maintain legal compliance
- Include original license notice
- Get own security audit

**Recommendations:**
- Hire experienced blockchain team
- Complete legal review
- Implement proper support

---

## Troubleshooting

### "Address not KYC verified"

**Solution:** Add address to KYC whitelist:
```javascript
await nftContract.setKYCStatus(address, true);
```

### Cannot claim revenue

**Check:**
1. Do you own NFT fractions?
2. Has revenue been deposited?
3. Is amount above minimum?
4. Have you already claimed this snapshot?

### Transaction fails

**Common causes:**
- Insufficient gas
- Contract paused
- Not authorized
- Invalid parameters

**Debug:**
1. Check error message
2. Review transaction on Etherscan
3. Verify contract state
4. Check account permissions

### Frontend not connecting

**Steps:**
1. Install MetaMask
2. Connect to correct network
3. Refresh page
4. Check browser console
5. Verify contract addresses

---

## Safety & Security

### Is my investment safe?

**Risks:**
- Smart contract bugs
- Property value decline
- Rental income loss
- Regulatory changes
- Platform failure

**Protections:**
- Professional audit
- Insurance coverage
- Legal structure
- Diversification
- Proper management

**No guarantees:** Real estate and blockchain both have risks.

### What if the platform shuts down?

**Your NFTs are safe because:**
- Stored on blockchain (永久)
- Not controlled by platform
- Can interact directly with contracts
- Property owned by SPV (not platform)

**You can:**
- Keep collecting rental income
- Transfer NFTs
- Vote on property decisions
- Hire new management

### How do I protect my investment?

1. **Due Diligence:**
   - Review property details
   - Understand legal structure
   - Check audits
   - Verify management
   
2. **Smart Security:**
   - Use hardware wallet
   - Verify all transactions
   - Keep private keys secure
   - Regular account review

3. **Diversification:**
   - Multiple properties
   - Different locations
   - Various property types
   - Other asset classes

4. **Professional Help:**
   - Legal counsel
   - Tax advisor
   - Financial planner

---

## Getting Started

### I'm ready! What's next?

1. **Learn:**
   - Read all documentation
   - Understand the risks
   - Review legal requirements

2. **Prepare:**
   - Consult legal counsel
   - Secure property or land investment
   - Form SPV entity
   - Set up operations

3. **Build:**
   - Deploy to testnet
   - Thoroughly test
   - Get security audit

4. **Launch:**
   - Deploy to mainnet
   - Onboard investors
   - Begin operations

5. **Operate:**
   - Monthly distributions
   - Regular reporting
   - Maintain compliance
   - Support investors

**Need help?** Check [QUICKSTART.md](QUICKSTART.md) for technical setup.

---

**Still have questions?**

- Check the [documentation](README.md)
- Open a [GitHub issue](https://github.com/yourorg/repo/issues)
- Join our Discord (TBD)
- Email: support@realestatefraction.io

---

*Last updated: February 13, 2026*
