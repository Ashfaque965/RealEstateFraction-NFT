// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title RealEstateFractionNFT
 * @dev Represents fractional ownership of real estate property through NFTs
 * Each NFT represents a specific fraction of the total property value
 */
contract RealEstateFractionNFT is 
    ERC721, 
    ERC721Enumerable, 
    ERC721URIStorage, 
    Pausable, 
    AccessControl,
    ReentrancyGuard 
{
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    uint256 private _tokenIdCounter;

    // Property information
    struct PropertyInfo {
        string propertyAddress;
        string spvName;
        string spvAddress;
        uint256 totalValue; // in USD (scaled by 1e18)
        uint256 totalFractions;
        uint256 mintedFractions;
        bool isActive;
        uint256 createdAt;
    }

    PropertyInfo public propertyInfo;
    
    // Price per fraction in wei
    uint256 public fractionPrice;
    
    // Revenue distributor contract
    address public revenueDistributor;
    
    // KYC whitelist (for legal compliance)
    mapping(address => bool) public kycVerified;
    
    // Maximum fractions per wallet (to ensure diversification)
    uint256 public maxFractionsPerWallet;
    
    // Events
    event PropertyInitialized(
        string propertyAddress,
        uint256 totalValue,
        uint256 totalFractions
    );
    event FractionMinted(
        address indexed to,
        uint256 indexed tokenId,
        uint256 fractionNumber
    );
    event KYCStatusUpdated(address indexed user, bool status);
    event RevenueDistributorSet(address indexed distributor);
    event FractionPriceUpdated(uint256 newPrice);

    /**
     * @dev Constructor initializes the NFT contract
     */
    constructor(
        string memory _name,
        string memory _symbol,
        string memory _propertyAddress,
        string memory _spvName,
        string memory _spvAddress,
        uint256 _totalValue,
        uint256 _totalFractions,
        uint256 _fractionPrice,
        uint256 _maxFractionsPerWallet
    ) ERC721(_name, _symbol) {
        require(_totalFractions > 0, "Total fractions must be greater than 0");
        require(_totalValue > 0, "Total value must be greater than 0");
        require(_fractionPrice > 0, "Fraction price must be greater than 0");

        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(MINTER_ROLE, msg.sender);

        propertyInfo = PropertyInfo({
            propertyAddress: _propertyAddress,
            spvName: _spvName,
            spvAddress: _spvAddress,
            totalValue: _totalValue,
            totalFractions: _totalFractions,
            mintedFractions: 0,
            isActive: true,
            createdAt: block.timestamp
        });

        fractionPrice = _fractionPrice;
        maxFractionsPerWallet = _maxFractionsPerWallet;

        emit PropertyInitialized(_propertyAddress, _totalValue, _totalFractions);
    }

    /**
     * @dev Mint a fraction NFT to an address
     * Only KYC verified addresses can receive fractions
     */
    function mintFraction(address to, string memory uri) 
        public 
        onlyRole(MINTER_ROLE)
        whenNotPaused
        nonReentrant
        returns (uint256)
    {
        require(kycVerified[to], "Address not KYC verified");
        require(propertyInfo.isActive, "Property is not active");
        require(
            propertyInfo.mintedFractions < propertyInfo.totalFractions,
            "All fractions have been minted"
        );
        require(
            balanceOf(to) < maxFractionsPerWallet,
            "Receiver exceeds maximum fractions per wallet"
        );

        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;
        propertyInfo.mintedFractions++;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);

        emit FractionMinted(to, tokenId, propertyInfo.mintedFractions);

        return tokenId;
    }

    /**
     * @dev Purchase fraction with ETH
     */
    function purchaseFraction(string memory uri) 
        external 
        payable 
        whenNotPaused
        nonReentrant
        returns (uint256)
    {
        require(msg.value >= fractionPrice, "Insufficient payment");
        require(kycVerified[msg.sender], "Buyer not KYC verified");
        require(
            balanceOf(msg.sender) < maxFractionsPerWallet,
            "Exceeds maximum fractions per wallet"
        );

        // Mint the fraction
        uint256 tokenId = mintFraction(msg.sender, uri);

        // Refund excess payment
        if (msg.value > fractionPrice) {
            payable(msg.sender).transfer(msg.value - fractionPrice);
        }

        return tokenId;
    }

    /**
     * @dev Set KYC status for an address (compliance requirement)
     */
    function setKYCStatus(address user, bool status) 
        external 
        onlyRole(ADMIN_ROLE) 
    {
        kycVerified[user] = status;
        emit KYCStatusUpdated(user, status);
    }

    /**
     * @dev Batch KYC verification
     */
    function batchSetKYCStatus(address[] calldata users, bool status)
        external
        onlyRole(ADMIN_ROLE)
    {
        for (uint256 i = 0; i < users.length; i++) {
            kycVerified[users[i]] = status;
            emit KYCStatusUpdated(users[i], status);
        }
    }

    /**
     * @dev Set revenue distributor contract address
     */
    function setRevenueDistributor(address _revenueDistributor)
        external
        onlyRole(ADMIN_ROLE)
    {
        require(_revenueDistributor != address(0), "Invalid address");
        revenueDistributor = _revenueDistributor;
        emit RevenueDistributorSet(_revenueDistributor);
    }

    /**
     * @dev Update fraction price
     */
    function updateFractionPrice(uint256 newPrice)
        external
        onlyRole(ADMIN_ROLE)
    {
        require(newPrice > 0, "Price must be greater than 0");
        fractionPrice = newPrice;
        emit FractionPriceUpdated(newPrice);
    }

    /**
     * @dev Update max fractions per wallet
     */
    function updateMaxFractionsPerWallet(uint256 newMax)
        external
        onlyRole(ADMIN_ROLE)
    {
        require(newMax > 0, "Max must be greater than 0");
        maxFractionsPerWallet = newMax;
    }

    /**
     * @dev Pause contract (emergency)
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Deactivate property (no more minting)
     */
    function deactivateProperty() external onlyRole(ADMIN_ROLE) {
        propertyInfo.isActive = false;
    }

    /**
     * @dev Withdraw contract funds
     */
    function withdraw() external onlyRole(ADMIN_ROLE) nonReentrant {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        payable(msg.sender).transfer(balance);
    }

    /**
     * @dev Get all token IDs owned by an address
     */
    function tokensOfOwner(address owner) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);
        
        for (uint256 i = 0; i < tokenCount; i++) {
            tokenIds[i] = tokenOfOwnerByIndex(owner, i);
        }
        
        return tokenIds;
    }

    /**
     * @dev Get property information
     */
    function getPropertyInfo() external view returns (PropertyInfo memory) {
        return propertyInfo;
    }

    /**
     * @dev Check if all fractions are minted
     */
    function isFullyMinted() external view returns (bool) {
        return propertyInfo.mintedFractions >= propertyInfo.totalFractions;
    }

    /**
     * @dev Calculate ownership percentage (scaled by 1e18)
     */
    function ownershipPercentage(address owner) 
        external 
        view 
        returns (uint256) 
    {
        if (propertyInfo.totalFractions == 0) return 0;
        return (balanceOf(owner) * 1e18) / propertyInfo.totalFractions;
    }

    // Override required functions
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override(ERC721, ERC721Enumerable) whenNotPaused returns (address) {
        // KYC check for transfers (not for minting)
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            require(kycVerified[to], "Recipient not KYC verified");
        }
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage, AccessControl)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    receive() external payable {}
}
