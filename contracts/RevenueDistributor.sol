// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/IERC721Enumerable.sol";

/**
 * @title RevenueDistributor
 * @dev Distributes rental revenue proportionally to NFT fraction holders
 * Supports multiple revenue deposits and individual claiming mechanism
 */
contract RevenueDistributor is ReentrancyGuard, Ownable, Pausable {
    
    // Reference to the NFT contract
    IERC721Enumerable public nftContract;
    
    // Total revenue deposited
    uint256 public totalRevenueDeposited;
    
    // Total revenue claimed by holders
    uint256 public totalRevenueClaimed;
    
    // Revenue snapshots for each deposit
    struct RevenueSnapshot {
        uint256 amount;
        uint256 timestamp;
        uint256 totalFractions;
        string description;
    }
    
    RevenueSnapshot[] public revenueSnapshots;
    
    // Track claimed status per user per snapshot
    mapping(uint256 => mapping(address => bool)) public hasClaimed;
    
    // Track total claims per user
    mapping(address => uint256) public totalClaimedByUser;
    
    // Minimum claimable amount (to avoid dust transactions)
    uint256 public minimumClaimAmount;
    
    // Admin fee percentage (scaled by 100, e.g., 250 = 2.5%)
    uint256 public adminFeePercentage;
    
    // Accumulated admin fees
    uint256 public adminFeesCollected;
    
    // Events
    event RevenueDeposited(
        uint256 indexed snapshotId,
        uint256 amount,
        uint256 timestamp,
        string description
    );
    event RevenueClaimed(
        address indexed claimer,
        uint256 indexed snapshotId,
        uint256 amount
    );
    event AdminFeeWithdrawn(address indexed admin, uint256 amount);
    event MinimumClaimAmountUpdated(uint256 newAmount);
    event AdminFeePercentageUpdated(uint256 newPercentage);

    /**
     * @dev Constructor
     * @param _nftContract Address of the RealEstateFractionNFT contract
     * @param _adminFeePercentage Admin fee percentage (scaled by 100)
     */
    constructor(
        address _nftContract,
        uint256 _adminFeePercentage
    ) Ownable(msg.sender) {
        require(_nftContract != address(0), "Invalid NFT contract");
        require(_adminFeePercentage <= 1000, "Fee too high (max 10%)");
        
        nftContract = IERC721Enumerable(_nftContract);
        adminFeePercentage = _adminFeePercentage;
        minimumClaimAmount = 0.001 ether;
    }

    /**
     * @dev Deposit rental revenue into the contract
     * Creates a snapshot for distribution
     */
    function depositRevenue(string memory description) 
        external 
        payable 
        onlyOwner 
        whenNotPaused 
    {
        require(msg.value > 0, "Must deposit positive amount");
        
        uint256 totalFractions = nftContract.totalSupply();
        require(totalFractions > 0, "No NFTs minted yet");
        
        // Calculate admin fee
        uint256 adminFee = (msg.value * adminFeePercentage) / 10000;
        uint256 distributionAmount = msg.value - adminFee;
        
        adminFeesCollected += adminFee;
        
        // Create revenue snapshot
        revenueSnapshots.push(RevenueSnapshot({
            amount: distributionAmount,
            timestamp: block.timestamp,
            totalFractions: totalFractions,
            description: description
        }));
        
        totalRevenueDeposited += distributionAmount;
        
        emit RevenueDeposited(
            revenueSnapshots.length - 1,
            distributionAmount,
            block.timestamp,
            description
        );
    }

    /**
     * @dev Claim revenue for a specific snapshot
     * @param snapshotId The ID of the revenue snapshot
     */
    function claimRevenue(uint256 snapshotId) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        require(snapshotId < revenueSnapshots.length, "Invalid snapshot ID");
        require(!hasClaimed[snapshotId][msg.sender], "Already claimed");
        
        RevenueSnapshot memory snapshot = revenueSnapshots[snapshotId];
        uint256 holderFractions = nftContract.balanceOf(msg.sender);
        
        require(holderFractions > 0, "No fractions owned");
        
        // Calculate claimable amount
        uint256 claimableAmount = (snapshot.amount * holderFractions) / snapshot.totalFractions;
        require(claimableAmount >= minimumClaimAmount, "Amount below minimum");
        
        // Mark as claimed
        hasClaimed[snapshotId][msg.sender] = true;
        totalClaimedByUser[msg.sender] += claimableAmount;
        totalRevenueClaimed += claimableAmount;
        
        // Transfer funds
        (bool success, ) = payable(msg.sender).call{value: claimableAmount}("");
        require(success, "Transfer failed");
        
        emit RevenueClaimed(msg.sender, snapshotId, claimableAmount);
    }

    /**
     * @dev Claim revenue for multiple snapshots at once
     * @param snapshotIds Array of snapshot IDs to claim
     */
    function claimMultipleSnapshots(uint256[] calldata snapshotIds) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        uint256 totalClaimable = 0;
        
        for (uint256 i = 0; i < snapshotIds.length; i++) {
            uint256 snapshotId = snapshotIds[i];
            
            require(snapshotId < revenueSnapshots.length, "Invalid snapshot ID");
            
            if (hasClaimed[snapshotId][msg.sender]) {
                continue; // Skip already claimed
            }
            
            RevenueSnapshot memory snapshot = revenueSnapshots[snapshotId];
            uint256 holderFractions = nftContract.balanceOf(msg.sender);
            
            if (holderFractions == 0) {
                continue;
            }
            
            uint256 claimableAmount = (snapshot.amount * holderFractions) / snapshot.totalFractions;
            
            if (claimableAmount < minimumClaimAmount) {
                continue;
            }
            
            hasClaimed[snapshotId][msg.sender] = true;
            totalClaimable += claimableAmount;
            
            emit RevenueClaimed(msg.sender, snapshotId, claimableAmount);
        }
        
        require(totalClaimable > 0, "No claimable amount");
        
        totalClaimedByUser[msg.sender] += totalClaimable;
        totalRevenueClaimed += totalClaimable;
        
        (bool success, ) = payable(msg.sender).call{value: totalClaimable}("");
        require(success, "Transfer failed");
    }

    /**
     * @dev Claim all unclaimed revenue snapshots
     */
    function claimAllUnclaimed() external nonReentrant whenNotPaused {
        uint256 totalClaimable = 0;
        uint256 holderFractions = nftContract.balanceOf(msg.sender);
        require(holderFractions > 0, "No fractions owned");
        
        for (uint256 i = 0; i < revenueSnapshots.length; i++) {
            if (hasClaimed[i][msg.sender]) {
                continue;
            }
            
            RevenueSnapshot memory snapshot = revenueSnapshots[i];
            uint256 claimableAmount = (snapshot.amount * holderFractions) / snapshot.totalFractions;
            
            if (claimableAmount < minimumClaimAmount) {
                continue;
            }
            
            hasClaimed[i][msg.sender] = true;
            totalClaimable += claimableAmount;
            
            emit RevenueClaimed(msg.sender, i, claimableAmount);
        }
        
        require(totalClaimable > 0, "No claimable amount");
        
        totalClaimedByUser[msg.sender] += totalClaimable;
        totalRevenueClaimed += totalClaimable;
        
        (bool success, ) = payable(msg.sender).call{value: totalClaimable}("");
        require(success, "Transfer failed");
    }

    /**
     * @dev Get unclaimed revenue for an address
     */
    function getUnclaimedRevenue(address holder) 
        external 
        view 
        returns (uint256) 
    {
        uint256 totalUnclaimed = 0;
        uint256 holderFractions = nftContract.balanceOf(holder);
        
        if (holderFractions == 0) {
            return 0;
        }
        
        for (uint256 i = 0; i < revenueSnapshots.length; i++) {
            if (!hasClaimed[i][holder]) {
                RevenueSnapshot memory snapshot = revenueSnapshots[i];
                uint256 claimableAmount = (snapshot.amount * holderFractions) / snapshot.totalFractions;
                totalUnclaimed += claimableAmount;
            }
        }
        
        return totalUnclaimed;
    }

    /**
     * @dev Get unclaimed snapshots for an address
     */
    function getUnclaimedSnapshots(address holder) 
        external 
        view 
        returns (uint256[] memory) 
    {
        uint256 holderFractions = nftContract.balanceOf(holder);
        if (holderFractions == 0) {
            return new uint256[](0);
        }
        
        // Count unclaimed
        uint256 unclaimedCount = 0;
        for (uint256 i = 0; i < revenueSnapshots.length; i++) {
            if (!hasClaimed[i][holder]) {
                unclaimedCount++;
            }
        }
        
        // Build array
        uint256[] memory unclaimed = new uint256[](unclaimedCount);
        uint256 index = 0;
        for (uint256 i = 0; i < revenueSnapshots.length; i++) {
            if (!hasClaimed[i][holder]) {
                unclaimed[index] = i;
                index++;
            }
        }
        
        return unclaimed;
    }

    /**
     * @dev Get total number of revenue snapshots
     */
    function getSnapshotCount() external view returns (uint256) {
        return revenueSnapshots.length;
    }

    /**
     * @dev Get revenue snapshot details
     */
    function getSnapshot(uint256 snapshotId) 
        external 
        view 
        returns (RevenueSnapshot memory) 
    {
        require(snapshotId < revenueSnapshots.length, "Invalid snapshot ID");
        return revenueSnapshots[snapshotId];
    }

    /**
     * @dev Withdraw admin fees
     */
    function withdrawAdminFees() external onlyOwner nonReentrant {
        require(adminFeesCollected > 0, "No fees to withdraw");
        
        uint256 amount = adminFeesCollected;
        adminFeesCollected = 0;
        
        (bool success, ) = payable(owner()).call{value: amount}("");
        require(success, "Transfer failed");
        
        emit AdminFeeWithdrawn(owner(), amount);
    }

    /**
     * @dev Update minimum claim amount
     */
    function updateMinimumClaimAmount(uint256 newAmount) 
        external 
        onlyOwner 
    {
        minimumClaimAmount = newAmount;
        emit MinimumClaimAmountUpdated(newAmount);
    }

    /**
     * @dev Update admin fee percentage
     */
    function updateAdminFeePercentage(uint256 newPercentage) 
        external 
        onlyOwner 
    {
        require(newPercentage <= 1000, "Fee too high (max 10%)");
        adminFeePercentage = newPercentage;
        emit AdminFeePercentageUpdated(newPercentage);
    }

    /**
     * @dev Pause contract
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @dev Get contract balance
     */
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * @dev Emergency withdraw (only use if critical issue)
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Transfer failed");
    }

    receive() external payable {}
}
