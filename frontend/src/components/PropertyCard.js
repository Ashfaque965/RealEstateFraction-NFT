import React from 'react';

const PropertyCard = ({ property }) => {
  return (
    <div className="property-card">
      <div className="property-image">
        <img src={property.image || '/placeholder-property.jpg'} alt={property.name} />
      </div>
      <div className="property-details">
        <h3>{property.name}</h3>
        <p className="property-address">{property.address}</p>
        <div className="property-stats">
          <div className="stat">
            <span className="label">Total Value</span>
            <span className="value">${property.totalValue.toLocaleString()}</span>
          </div>
          <div className="stat">
            <span className="label">Fractions</span>
            <span className="value">{property.mintedFractions}/{property.totalFractions}</span>
          </div>
          <div className="stat">
            <span className="label">Avg. Yield</span>
            <span className="value">{property.expectedYield}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
