import React from 'react';
import { ethers } from 'ethers';

const RevenueHistory = ({ snapshots, onClaim }) => {
  return (
    <div className="revenue-history">
      <h3>Revenue History</h3>
      {snapshots.length === 0 ? (
        <p className="empty-state">No revenue distributions yet</p>
      ) : (
        <div className="revenue-list">
          {snapshots.map((snapshot, index) => (
            <div key={index} className={`revenue-item ${snapshot.claimed ? 'claimed' : 'unclaimed'}`}>
              <div className="revenue-info">
                <div className="revenue-description">{snapshot.description}</div>
                <div className="revenue-date">
                  {new Date(snapshot.timestamp * 1000).toLocaleDateString()}
                </div>
              </div>
              <div className="revenue-actions">
                <span className="revenue-amount">
                  {parseFloat(ethers.formatEther(snapshot.amount)).toFixed(4)} ETH
                </span>
                {!snapshot.claimed && (
                  <button 
                    className="btn-claim"
                    onClick={() => onClaim(snapshot.id)}
                  >
                    Claim
                  </button>
                )}
                {snapshot.claimed && (
                  <span className="claimed-badge">✓ Claimed</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RevenueHistory;
