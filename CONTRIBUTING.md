# Contributing to RealEstateFraction NFT

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Maintain professional communication

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Use the bug report template
3. Include:
   - Clear description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details
   - Screenshots if applicable

### Suggesting Enhancements

1. Check existing feature requests
2. Provide clear use case
3. Explain expected benefits
4. Consider implementation challenges

### Pull Requests

1. Fork the repository
2. Create a feature branch (`feature/your-feature-name`)
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Update documentation
7. Submit PR with clear description

## Development Guidelines

### Smart Contracts

**Standards:**
- Follow Solidity style guide
- Use latest stable Solidity version
- Inherit from OpenZeppelin when possible
- Include comprehensive NatSpec comments

**Security:**
- Add reentrancy guards for external calls
- Use checks-effects-interactions pattern
- Validate all inputs
- Emit events for state changes
- Consider gas optimization

**Testing:**
- Write unit tests for all functions
- Include edge cases
- Test access controls
- Test failure scenarios
- Aim for >90% coverage

**Example:**
```solidity
/**
 * @notice Mints a new fraction NFT
 * @dev Requires KYC verification and active property
 * @param to Recipient address
 * @param uri Token metadata URI
 * @return tokenId The minted token ID
 */
function mintFraction(address to, string memory uri) 
    public 
    onlyRole(MINTER_ROLE)
    whenNotPaused
    nonReentrant
    returns (uint256)
{
    // Implementation
}
```

### Frontend

**Standards:**
- Use functional components with hooks
- Follow React best practices
- Implement error handling
- Show loading states
- Validate user input

**Code Style:**
- Use ES6+ features
- Consistent naming (camelCase for variables)
- Component files start with capital letter
- Keep components focused and modular

**Example:**
```javascript
const PurchaseFraction = ({ price, onPurchase }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePurchase = async () => {
    try {
      setLoading(true);
      setError(null);
      await onPurchase();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // JSX
  );
};
```

### Testing

**Required Tests:**
```bash
npm test                 # Run all tests
npm run test:coverage    # Generate coverage report
```

**Test Structure:**
```javascript
describe("Contract Name", function () {
  beforeEach(async function () {
    // Setup
  });

  describe("Function Name", function () {
    it("Should perform expected behavior", async function () {
      // Arrange
      // Act
      // Assert
    });

    it("Should revert when invalid input", async function () {
      await expect(
        contract.method(invalidInput)
      ).to.be.revertedWith("Error message");
    });
  });
});
```

### Git Workflow

**Branch Naming:**
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation
- `refactor/description` - Code refactoring
- `test/description` - Test improvements

**Commit Messages:**
```
type(scope): subject

body (optional)

footer (optional)
```

Types: feat, fix, docs, style, refactor, test, chore

Examples:
```
feat(nft): add batch minting functionality

Implements batch minting to reduce gas costs for large deployments.
Includes validation and error handling.

Closes #123
```

```
fix(distributor): resolve claim calculation error

Fixes rounding error in revenue calculation that could cause
reverts for small amounts.
```

### Code Review

**Before Requesting Review:**
- [ ] All tests pass
- [ ] No linting errors
- [ ] Documentation updated
- [ ] Self-reviewed code
- [ ] Checked for security issues

**Review Checklist:**
- Correctness
- Security
- Gas efficiency
- Code readability
- Test coverage
- Documentation

## Project Structure

```
contracts/          # Solidity smart contracts
├── interfaces/     # Contract interfaces
├── libraries/      # Reusable libraries
└── mocks/          # Test mocks

scripts/            # Deployment & utility scripts
├── deploy.js
├── interact.js
└── verify.js

test/               # Test files
├── unit/           # Unit tests
├── integration/    # Integration tests
└── helpers/        # Test utilities

frontend/           # React frontend
├── src/
│   ├── components/ # React components
│   ├── hooks/      # Custom hooks
│   ├── utils/      # Utility functions
│   └── contracts/  # Contract ABIs
└── public/

docs/               # Documentation
```

## Documentation

**Update when:**
- Adding new features
- Changing APIs
- Fixing bugs
- Updating dependencies

**Documentation Files:**
- README.md - Overview and quick start
- API.md - Contract API reference
- DEPLOYMENT.md - Deployment guide
- LEGAL_COMPLIANCE.md - Legal guidance

## Security

**Before Submitting:**
- No hardcoded private keys
- No sensitive data in commits
- Dependencies are up to date
- No known vulnerabilities

**Security Review:**
- Check for reentrancy
- Validate access controls
- Review arithmetic operations
- Consider edge cases
- Test with malicious inputs

## Legal Considerations

**Important:**
- Do not include legal advice
- Defer to legal professionals
- Emphasize compliance requirements
- Update LEGAL_COMPLIANCE.md carefully

## Questions?

- Open a GitHub discussion
- Join our Discord (TBD)
- Email: dev@realestatefraction.io

## Recognition

Contributors will be:
- Listed in README
- Mentioned in release notes
- Given credit in documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing! 🙏
