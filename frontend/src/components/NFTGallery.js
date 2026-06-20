import React from 'react';

const NFTGallery = ({ tokenIds, contractAddress }) => {
  return (
    <div className="nft-gallery">
      <h3>Your Fractions</h3>
      <div className="nft-grid">
        {tokenIds.map((tokenId) => (
          <div key={tokenId} className="nft-card">
            <div className="nft-image">
              <div className="nft-placeholder">
                <span className="nft-icon">🏢</span>
              </div>
            </div>
            <div className="nft-info">
              <div className="token-id">Fraction #{tokenId}</div>
              <a 
                href={`https://opensea.io/assets/${contractAddress}/${tokenId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="view-on-opensea"
              >
                View on OpenSea →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NFTGallery;
