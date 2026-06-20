// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IRevenueDistributor {
    function depositRevenue(string memory description) external payable;
}

/**
 * @title RentalPayoutAutomation
 * @dev Automates monthly rental payments to the revenue distributor
 * Can be triggered manually or integrated with Chainlink Keepers/Automation
 * 
 * This contract receives rental payments from property management and
 * forwards them to the RevenueDistributor for distribution to NFT holders
 */
contract RentalPayoutAutomation is Ownable, Pausable, ReentrancyGuard {
    
    // Revenue distributor contract
    IRevenueDistributor public revenueDistributor;
    
    // Payout schedule
    struct PayoutSchedule {
        uint256 amount;
        uint256 scheduledTime;
        uint256 executedTime;
        bool executed;
        string description;
    }
    
    PayoutSchedule[] public payoutSchedules;
    
    // Monthly payout tracking
    uint256 public lastPayoutTimestamp;
    uint256 public payoutInterval = 30 days;
    uint256 public totalPayoutsExecuted;
    uint256 public totalAmountDistributed;
    
    // Authorized payers (property management, etc.)
    mapping(address => bool) public authorizedPayers;
    
    // Automation settings
    bool public automationEnabled;
    uint256 public nextScheduledPayout;
    
    // Events
    event PayoutScheduled(
        uint256 indexed scheduleId,
        uint256 amount,
        uint256 scheduledTime,
        string description
    );
    event PayoutExecuted(
        uint256 indexed scheduleId,
        uint256 amount,
        uint256 timestamp
    );
    event PayoutCancelled(uint256 indexed scheduleId);
    event RentalIncomeReceived(
        address indexed from,
        uint256 amount,
        string description
    );
    event AuthorizedPayerUpdated(address indexed payer, bool status);
    event AutomationStatusChanged(bool enabled);
    event PayoutIntervalUpdated(uint256 newInterval);

    modifier onlyAuthorizedPayer() {
        require(
            authorizedPayers[msg.sender] || msg.sender == owner(),
            "Not authorized payer"
        );
        _;
    }

    /**
     * @dev Constructor
     * @param _revenueDistributor Address of the RevenueDistributor contract
     */
    constructor(address _revenueDistributor) Ownable(msg.sender) {
        require(_revenueDistributor != address(0), "Invalid distributor address");
        revenueDistributor = IRevenueDistributor(_revenueDistributor);
        authorizedPayers[msg.sender] = true;
        lastPayoutTimestamp = block.timestamp;
        nextScheduledPayout = block.timestamp + payoutInterval;
    }

    /**
     * @dev Receive rental income
     * This function is called when rental payments are made
     */
    function receiveRentalIncome(string memory description) 
        external 
        payable 
        onlyAuthorizedPayer 
        whenNotPaused 
    {
        require(msg.value > 0, "Must send positive amount");
        
        emit RentalIncomeReceived(msg.sender, msg.value, description);
    }

    /**
     * @dev Schedule a payout
     * @param amount Amount to payout
     * @param scheduledTime Unix timestamp when payout should occur
     * @param description Description of the payout
     */
    function schedulePayout(
        uint256 amount,
        uint256 scheduledTime,
        string memory description
    ) external onlyOwner returns (uint256) {
        require(amount > 0, "Amount must be positive");
        require(scheduledTime > block.timestamp, "Time must be in future");
        require(amount <= address(this).balance, "Insufficient balance");
        
        payoutSchedules.push(PayoutSchedule({
            amount: amount,
            scheduledTime: scheduledTime,
            executedTime: 0,
            executed: false,
            description: description
        }));
        
        uint256 scheduleId = payoutSchedules.length - 1;
        
        emit PayoutScheduled(scheduleId, amount, scheduledTime, description);
        
        return scheduleId;
    }

    /**
     * @dev Execute a scheduled payout
     * @param scheduleId ID of the payout schedule
     */
    function executePayout(uint256 scheduleId) 
        external 
        nonReentrant 
        whenNotPaused 
        onlyAuthorizedPayer
    {
        require(scheduleId < payoutSchedules.length, "Invalid schedule ID");
        
        PayoutSchedule storage schedule = payoutSchedules[scheduleId];
        
        require(!schedule.executed, "Already executed");
        require(
            block.timestamp >= schedule.scheduledTime,
            "Not yet time to execute"
        );
        require(
            address(this).balance >= schedule.amount,
            "Insufficient balance"
        );
        
        // Mark as executed
        schedule.executed = true;
        schedule.executedTime = block.timestamp;
        
        // Update stats
        totalPayoutsExecuted++;
        totalAmountDistributed += schedule.amount;
        lastPayoutTimestamp = block.timestamp;
        
        // Distribute to revenue distributor
        revenueDistributor.depositRevenue{value: schedule.amount}(
            schedule.description
        );
        
        emit PayoutExecuted(scheduleId, schedule.amount, block.timestamp);
    }

    /**
     * @dev Execute immediate payout (for current month's rent)
     * @param description Description of the payout
     */
    function executeImmediatePayout(string memory description) 
        external 
        nonReentrant 
        whenNotPaused 
        onlyOwner 
    {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to distribute");
        
        // Update stats
        totalPayoutsExecuted++;
        totalAmountDistributed += balance;
        lastPayoutTimestamp = block.timestamp;
        nextScheduledPayout = block.timestamp + payoutInterval;
        
        // Distribute to revenue distributor
        revenueDistributor.depositRevenue{value: balance}(description);
        
        emit PayoutExecuted(
            type(uint256).max, // Special ID for immediate payouts
            balance,
            block.timestamp
        );
    }

    /**
     * @dev Automated monthly payout execution
     * Can be called by Chainlink Keepers or manually
     */
    function executeMonthlyPayout() 
        external 
        nonReentrant 
        whenNotPaused 
        onlyAuthorizedPayer
    {
        require(
            block.timestamp >= nextScheduledPayout,
            "Not time for monthly payout yet"
        );
        
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to distribute");
        
        // Update stats
        totalPayoutsExecuted++;
        totalAmountDistributed += balance;
        lastPayoutTimestamp = block.timestamp;
        nextScheduledPayout = block.timestamp + payoutInterval;
        
        // Generate description
        string memory description = string(
            abi.encodePacked(
                "Monthly Rental Payout - ",
                _monthYearString(block.timestamp)
            )
        );
        
        // Distribute to revenue distributor
        revenueDistributor.depositRevenue{value: balance}(description);
        
        emit PayoutExecuted(
            type(uint256).max,
            balance,
            block.timestamp
        );
    }

    /**
     * @dev Check if monthly payout is due (for Chainlink Keepers)
     */
    function checkUpkeep(bytes calldata /* checkData */)
        external
        view
        returns (bool upkeepNeeded, bytes memory /* performData */)
    {
        upkeepNeeded = (
            automationEnabled &&
            !paused() &&
            block.timestamp >= nextScheduledPayout &&
            address(this).balance > 0
        );
    }

    /**
     * @dev Perform upkeep (for Chainlink Keepers)
     */
    function performUpkeep(bytes calldata /* performData */) 
        external 
        nonReentrant 
        whenNotPaused 
    {
        require(automationEnabled, "Automation not enabled");
        require(
            block.timestamp >= nextScheduledPayout,
            "Not time for payout yet"
        );
        require(address(this).balance > 0, "No funds");
        
        uint256 balance = address(this).balance;
        
        // Update stats
        totalPayoutsExecuted++;
        totalAmountDistributed += balance;
        lastPayoutTimestamp = block.timestamp;
        nextScheduledPayout = block.timestamp + payoutInterval;
        
        // Generate description
        string memory description = string(
            abi.encodePacked(
                "Automated Monthly Payout - ",
                _monthYearString(block.timestamp)
            )
        );
        
        // Distribute
        revenueDistributor.depositRevenue{value: balance}(description);
        
        emit PayoutExecuted(type(uint256).max, balance, block.timestamp);
    }

    /**
     * @dev Cancel a scheduled payout
     */
    function cancelPayout(uint256 scheduleId) external onlyOwner {
        require(scheduleId < payoutSchedules.length, "Invalid schedule ID");
        require(!payoutSchedules[scheduleId].executed, "Already executed");
        
        payoutSchedules[scheduleId].executed = true;
        emit PayoutCancelled(scheduleId);
    }

    /**
     * @dev Set authorized payer status
     */
    function setAuthorizedPayer(address payer, bool status) 
        external 
        onlyOwner 
    {
        require(payer != address(0), "Invalid address");
        authorizedPayers[payer] = status;
        emit AuthorizedPayerUpdated(payer, status);
    }

    /**
     * @dev Enable/disable automation
     */
    function setAutomationEnabled(bool enabled) external onlyOwner {
        automationEnabled = enabled;
        emit AutomationStatusChanged(enabled);
    }

    /**
     * @dev Update payout interval
     */
    function setPayoutInterval(uint256 newInterval) external onlyOwner {
        require(newInterval >= 1 days, "Interval too short");
        require(newInterval <= 90 days, "Interval too long");
        payoutInterval = newInterval;
        emit PayoutIntervalUpdated(newInterval);
    }

    /**
     * @dev Update revenue distributor address
     */
    function setRevenueDistributor(address newDistributor) 
        external 
        onlyOwner 
    {
        require(newDistributor != address(0), "Invalid address");
        revenueDistributor = IRevenueDistributor(newDistributor);
    }

    /**
     * @dev Get pending payouts count
     */
    function getPendingPayoutsCount() external view returns (uint256) {
        uint256 count = 0;
        for (uint256 i = 0; i < payoutSchedules.length; i++) {
            if (!payoutSchedules[i].executed && 
                block.timestamp >= payoutSchedules[i].scheduledTime) {
                count++;
            }
        }
        return count;
    }

    /**
     * @dev Get all scheduled payouts
     */
    function getAllSchedules() 
        external 
        view 
        returns (PayoutSchedule[] memory) 
    {
        return payoutSchedules;
    }

    /**
     * @dev Get time until next scheduled payout
     */
    function getTimeUntilNextPayout() external view returns (uint256) {
        if (block.timestamp >= nextScheduledPayout) {
            return 0;
        }
        return nextScheduledPayout - block.timestamp;
    }

    /**
     * @dev Get contract balance
     */
    function getBalance() external view returns (uint256) {
        return address(this).balance;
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
     * @dev Emergency withdraw
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds");
        
        (bool success, ) = payable(owner()).call{value: balance}("");
        require(success, "Transfer failed");
    }

    /**
     * @dev Helper function to generate month/year string
     */
    function _monthYearString(uint256 timestamp) 
        internal 
        pure 
        returns (string memory) 
    {
        // Simple implementation - can be enhanced with date library
        return _uint2str(timestamp);
    }

    /**
     * @dev Convert uint to string
     */
    function _uint2str(uint256 _i) internal pure returns (string memory) {
        if (_i == 0) {
            return "0";
        }
        uint256 j = _i;
        uint256 len;
        while (j != 0) {
            len++;
            j /= 10;
        }
        bytes memory bstr = new bytes(len);
        uint256 k = len;
        while (_i != 0) {
            k = k - 1;
            uint8 temp = (48 + uint8(_i - (_i / 10) * 10));
            bytes1 b1 = bytes1(temp);
            bstr[k] = b1;
            _i /= 10;
        }
        return string(bstr);
    }

    receive() external payable {
        emit RentalIncomeReceived(
            msg.sender,
            msg.value,
            "Direct deposit"
        );
    }
}
