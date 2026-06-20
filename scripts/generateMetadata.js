const hre = require("hardhat");
const { ethers } = require("hardhat");

/**
 * Upload NFT metadata to IPFS
 * This script helps generate and upload metadata for NFT fractions
 */

async function generateMetadata(fractionNumber, totalFractions, propertyInfo) {
  const metadata = {
    name: `${propertyInfo.name} - Fraction #${fractionNumber}`,
    description: `Fractional ownership of ${propertyInfo.address}. This NFT represents ${(100 / totalFractions).toFixed(4)}% ownership and entitles holder to proportional rental income.`,
    image: propertyInfo.imageUrl || "ipfs://QmPropertyImage/image.png",
    external_url: "https://realestatefraction.io",
    attributes: [
      {
        trait_type: "Property Address",
        value: propertyInfo.address
      },
      {
        trait_type: "Property Type",
        value: propertyInfo.type || "Residential"
      },
      {
        trait_type: "Total Property Value",
        value: `$${propertyInfo.totalValue.toLocaleString()}`
      },
      {
        trait_type: "Total Fractions",
        value: totalFractions.toString()
      },
      {
        trait_type: "Fraction Number",
        value: fractionNumber.toString()
      },
      {
        trait_type: "Ownership Percentage",
        value: `${(100 / totalFractions).toFixed(4)}%`
      },
      {
        trait_type: "SPV Entity",
        value: propertyInfo.spvName
      },
      {
        trait_type: "Purchase Date",
        value: new Date().toISOString().split('T')[0]
      },
      {
        trait_type: "Expected Annual Yield",
        value: propertyInfo.expectedYield || "8%"
      },
      {
        trait_type: "Revenue Distribution",
        value: "Monthly"
      }
    ]
  };

  return metadata;
}

async function main() {
  console.log("🎨 NFT Metadata Generator\n");

  // Property configuration
  const propertyInfo = {
    name: "Luxury Downtown Apartment",
    address: "123 Main Street, New York, NY 10001",
    type: "Residential Apartment",
    totalValue: 1000000,
    spvName: "RealEstateDAO SPV LLC",
    expectedYield: "8%",
    imageUrl: "ipfs://QmExample/property.png" // Update with actual IPFS URL
  };

  const totalFractions = 1000;

  // Generate metadata for first 10 fractions as example
  console.log("Generating sample metadata...\n");

  for (let i = 1; i <= 10; i++) {
    const metadata = await generateMetadata(i, totalFractions, propertyInfo);
    console.log(`Fraction #${i}:`);
    console.log(JSON.stringify(metadata, null, 2));
    console.log("\n---\n");
  }

  console.log("\n📝 Next Steps:");
  console.log("1. Upload property images to IPFS (Pinata, NFT.Storage, etc.)");
  console.log("2. Update imageUrl with actual IPFS hash");
  console.log("3. Upload each metadata JSON to IPFS");
  console.log("4. Use IPFS URIs when minting NFTs");
  console.log("\nExample: ipfs://QmYourMetadataHash/1.json\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
