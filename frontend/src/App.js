import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';

// Import contract ABIs (you'll need to generate these after compilation)
import RealEstateFractionNFT from './contracts/RealEstateFractionNFT.json';
import RevenueDistributor from './contracts/RevenueDistributor.json';
import RentalPayoutAutomation from './contracts/RentalPayoutAutomation.json';

// Contract addresses (update after deployment)
const CONTRACTS = {
  nft: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
  distributor: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
  automation: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'
};

function App() {
  const [account, setAccount] = useState('');
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contracts, setContracts] = useState({});
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });

  // Property State
  const [propertyInfo, setPropertyInfo] = useState(null);
  const [ownershipData, setOwnershipData] = useState({
    balance: 0,
    percentage: '0',
    tokenIds: []
  });

  // Revenue State
  const [revenueData, setRevenueData] = useState({
    unclaimed: '0',
    totalClaimed: '0',
    snapshots: []
  });

  // Connect Wallet
  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        
        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        
        setAccount(accounts[0]);
        setProvider(provider);
        setSigner(signer);

        // Initialize contracts
        const nftContract = new ethers.Contract(
          CONTRACTS.nft,
          RealEstateFractionNFT.abi,
          signer
        );
        const distributorContract = new ethers.Contract(
          CONTRACTS.distributor,
          RevenueDistributor.abi,
          signer
        );
        const automationContract = new ethers.Contract(
          CONTRACTS.automation,
          RentalPayoutAutomation.abi,
          signer
        );

        setContracts({
          nft: nftContract,
          distributor: distributorContract,
          automation: automationContract
        });

        showAlert('success', 'Wallet connected successfully!');
        
        // Load data
        await loadPropertyInfo(nftContract);
        await loadOwnershipData(nftContract, accounts[0]);
        await loadRevenueData(distributorContract, accounts[0]);
      } else {
        showAlert('error', 'Please install MetaMask!');
      }
    } catch (error) {
      console.error(error);
      showAlert('error', 'Failed to connect wallet');
    }
  };

  // Load Property Information
  const loadPropertyInfo = async (nftContract) => {
    try {
      const info = await nftContract.getPropertyInfo();
      setPropertyInfo({
        address: info.propertyAddress,
        spvName: info.spvName,
        totalValue: ethers.formatEther(info.totalValue),
        totalFractions: info.totalFractions.toString(),
        mintedFractions: info.mintedFractions.toString(),
        isActive: info.isActive
      });
    } catch (error) {
      console.error('Error loading property info:', error);
    }
  };

  // Load Ownership Data
  const loadOwnershipData = async (nftContract, address) => {
    try {
      const balance = await nftContract.balanceOf(address);
      const percentage = await nftContract.ownershipPercentage(address);
      const tokenIds = await nftContract.tokensOfOwner(address);

      setOwnershipData({
        balance: balance.toString(),
        percentage: (parseFloat(ethers.formatEther(percentage)) * 100).toFixed(2),
        tokenIds: tokenIds.map(id => id.toString())
      });
    } catch (error) {
      console.error('Error loading ownership data:', error);
    }
  };

  // Load Revenue Data
  const loadRevenueData = async (distributorContract, address) => {
    try {
      const unclaimed = await distributorContract.getUnclaimedRevenue(address);
      const totalClaimed = await distributorContract.totalClaimedByUser(address);
      const unclaimedSnapshots = await distributorContract.getUnclaimedSnapshots(address);

      // Get snapshot details
      const snapshotDetails = [];
      for (let i = 0; i < unclaimedSnapshots.length; i++) {
        const snapshot = await distributorContract.getSnapshot(unclaimedSnapshots[i]);
        snapshotDetails.push({
          id: unclaimedSnapshots[i].toString(),
          amount: ethers.formatEther(snapshot.amount),
          timestamp: new Date(Number(snapshot.timestamp) * 1000).toLocaleDateString(),
          description: snapshot.description
        });
      }

      setRevenueData({
        unclaimed: ethers.formatEther(unclaimed),
        totalClaimed: ethers.formatEther(totalClaimed),
        snapshots: snapshotDetails
      });
    } catch (error) {
      console.error('Error loading revenue data:', error);
    }
  };

  // Purchase Fraction
  const purchaseFraction = async () => {
    try {
      setLoading(true);
      const fractionPrice = await contracts.nft.fractionPrice();
      const tx = await contracts.nft.purchaseFraction('ipfs://default', {
        value: fractionPrice
      });
      await tx.wait();
      
      showAlert('success', 'Fraction purchased successfully!');
      await loadOwnershipData(contracts.nft, account);
      await loadPropertyInfo(contracts.nft);
    } catch (error) {
      console.error(error);
      showAlert('error', 'Failed to purchase fraction: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Claim Revenue
  const claimRevenue = async () => {
    try {
      setLoading(true);
      const tx = await contracts.distributor.claimAllUnclaimed();
      await tx.wait();
      
      showAlert('success', 'Revenue claimed successfully!');
      await loadRevenueData(contracts.distributor, account);
    } catch (error) {
      console.error(error);
      showAlert('error', 'Failed to claim revenue: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Show Alert
  const showAlert = (type, message) => {
    setAlert({ show: true, type, message });
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000);
  };

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <div className="logo">🏢 RealEstateFraction</div>
          <button 
            className={`connect-button ${account ? 'connected' : ''}`}
            onClick={connectWallet}
          >
            {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Connect Wallet'}
          </button>
        </div>
      </header>

      <main className="container">
        {alert.show && (
          <div className={`alert alert-${alert.type}`}>
            {alert.message}
          </div>
        )}

        {!account ? (
          <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
            <h2>Welcome to RealEstateFraction</h2>
            <p>Connect your wallet to view and manage your property fractions</p>
            <button className="btn" onClick={connectWallet}>
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            {/* Property Information */}
            {propertyInfo && (
              <div className="card property-info">
                <h2>Property Information</h2>
                <div className="property-details">
                  <div className="property-stat">
                    <label>Property Address</label>
                    <div className="value">{propertyInfo.address}</div>
                  </div>
                  <div className="property-stat">
                    <label>SPV Entity</label>
                    <div className="value">{propertyInfo.spvName}</div>
                  </div>
                  <div className="property-stat">
                    <label>Total Value</label>
                    <div className="value">{propertyInfo.totalValue} ETH</div>
                  </div>
                  <div className="property-stat">
                    <label>Fractions Minted</label>
                    <div className="value">
                      {propertyInfo.mintedFractions} / {propertyInfo.totalFractions}
                    </div>
                  </div>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${(propertyInfo.mintedFractions / propertyInfo.totalFractions) * 100}%` 
                    }}
                  />
                </div>
              </div>
            )}

            <div className="dashboard">
              {/* Your Ownership */}
              <div className="card">
                <h2>Your Ownership</h2>
                <div className="stat-grid">
                  <div className="stat-item">
                    <span className="stat-label">Fractions Owned</span>
                    <span className="stat-value">{ownershipData.balance}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Ownership %</span>
                    <span className="stat-value">{ownershipData.percentage}%</span>
                  </div>
                </div>
                
                {ownershipData.tokenIds.length > 0 && (
                  <>
                    <h3 style={{ marginTop: '1.5rem' }}>Your NFTs</h3>
                    <div className="nft-grid">
                      {ownershipData.tokenIds.map(tokenId => (
                        <div key={tokenId} className="nft-item">
                          <div className="token-id">#{tokenId}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <button 
                  className="btn" 
                  onClick={purchaseFraction}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Purchase Fraction'}
                </button>
              </div>

              {/* Revenue Dashboard */}
              <div className="card">
                <h2>Revenue Dashboard</h2>
                <div className="stat-grid">
                  <div className="stat-item">
                    <span className="stat-label">Unclaimed Revenue</span>
                    <span className="stat-value">{parseFloat(revenueData.unclaimed).toFixed(4)} ETH</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Total Claimed</span>
                    <span className="stat-value">{parseFloat(revenueData.totalClaimed).toFixed(4)} ETH</span>
                  </div>
                </div>

                {revenueData.snapshots.length > 0 && (
                  <>
                    <h3 style={{ marginTop: '1.5rem' }}>Unclaimed Distributions</h3>
                    <div className="revenue-list">
                      {revenueData.snapshots.map(snapshot => (
                        <div key={snapshot.id} className="revenue-item unclaimed">
                          <div>
                            <div>{snapshot.description}</div>
                            <div className="revenue-date">{snapshot.timestamp}</div>
                          </div>
                          <div className="revenue-amount">
                            {parseFloat(snapshot.amount).toFixed(4)} ETH
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <button 
                  className="btn btn-secondary" 
                  onClick={claimRevenue}
                  disabled={loading || parseFloat(revenueData.unclaimed) === 0}
                >
                  {loading ? 'Processing...' : 'Claim All Revenue'}
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
