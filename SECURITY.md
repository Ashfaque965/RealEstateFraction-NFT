# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

**DO NOT** open a public issue for security vulnerabilities.

Instead, please report security issues to: security@realestatefraction.io

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

We will respond within 48 hours and work with you to resolve the issue.

## Security Measures

### Smart Contracts

- ✅ Based on OpenZeppelin audited libraries
- ✅ Reentrancy guards on all fund transfers
- ✅ Access control with role-based permissions
- ✅ Pausable functionality for emergencies
- ✅ No upgradeable proxies (immutable after audit)

### Recommended Before Mainnet

- [ ] Professional security audit by reputable firm
- [ ] Bug bounty program
- [ ] Multi-sig wallet for admin functions
- [ ] Gradual rollout with TVL limits
- [ ] Insurance coverage

### Known Considerations

1. **Admin Key Security**: Private keys with admin roles must be secured with hardware wallets or multi-sig
2. **Oracle Dependency**: If using Chainlink or other oracles, consider oracle manipulation risks
3. **Front-running**: Public blockchain transactions can be front-run
4. **Gas Costs**: High gas periods may make claiming expensive

### Best Practices for Deployment

1. Use multi-signature wallets for all admin functions
2. Implement timelocks for critical parameter changes
3. Deploy to testnet extensively before mainnet
4. Conduct thorough integration testing
5. Have incident response plan ready
6. Maintain insurance for smart contract risks

## Audit History

- [ ] Pending initial audit
- [ ] Recommend: CertiK, Trail of Bits, OpenZeppelin, or Consensys Diligence

## Bug Bounty

Consider implementing a bug bounty program through:
- Immunefi
- HackenProof
- Code4rena

## Emergency Response

In case of critical vulnerability:

1. **Pause contracts** using emergency pause function
2. **Notify users** through official channels
3. **Assess impact** and determine affected users
4. **Deploy fix** after thorough review
5. **Communicate remediation plan**

## Contact

Security Team: security@realestatefraction.io
