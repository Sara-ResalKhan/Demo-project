// lib/contracts/CreatorHub-ABI.ts
// Properly typed ABI for CreatorHub contract

export const CreatorHubABI = [
  {
    inputs: [
      { internalType: "string", name: "_name", type: "string" },
      { internalType: "string", name: "_bio", type: "string" },
      { internalType: "string", name: "_metadataURI", type: "string" }
    ],
    name: "registerCreator",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { internalType: "enum CreatorHub.ContentType", name: "cType", type: "uint8" },
      { internalType: "string", name: "metadataURI", type: "string" },
      { internalType: "bool", name: "isFree", type: "bool" },
      { internalType: "uint256", name: "fullPrice", type: "uint256" },
      { internalType: "uint256", name: "rentedPrice", type: "uint256" },
      { internalType: "address", name: "paymentToken", type: "address" }
    ],
    name: "createContent",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { internalType: "uint256", name: "contentId", type: "uint256" },
      { internalType: "enum CreatorHub.ContentType", name: "cType", type: "uint8" },
      { internalType: "string", name: "metadataURI", type: "string" },
      { internalType: "uint256", name: "fullPrice", type: "uint256" },
      { internalType: "uint256", name: "rentedPrice", type: "uint256" },
      { internalType: "address", name: "paymentToken", type: "address" },
      { internalType: "bool", name: "isFree", type: "bool" }
    ],
    name: "updateContent",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      { internalType: "uint256", name: "contentId", type: "uint256" },
      { internalType: "bool", name: "status", type: "bool" }
    ],
    name: "setContentActive",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ internalType: "string", name: "newMetadataURI", type: "string" }],
    name: "updateMetadata",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ internalType: "bool", name: "status", type: "bool" }],
    name: "setActiveStatus",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ internalType: "address", name: "", type: "address" }],
    name: "creators",
    outputs: [
      { internalType: "string", name: "name", type: "string" },
      { internalType: "string", name: "bio", type: "string" },
      { internalType: "string", name: "metadataURI", type: "string" },
      { internalType: "address", name: "walletAddress", type: "address" },
      { internalType: "bool", name: "active", type: "bool" }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    name: "contents",
    outputs: [
      { internalType: "address", name: "creatorAddress", type: "address" },
      { internalType: "enum CreatorHub.ContentType", name: "cType", type: "uint8" },
      { internalType: "string", name: "metadataURI", type: "string" },
      { internalType: "bool", name: "isFree", type: "bool" },
      { internalType: "uint256", name: "fullPrice", type: "uint256" },
      { internalType: "uint256", name: "rentedPrice", type: "uint256" },
      { internalType: "address", name: "paymentToken", type: "address" },
      { internalType: "bool", name: "active", type: "bool" }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "nextContentId",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function"
  }
] as const;