// lib/contracts/creatorhub.ts
// This file provides functions to interact with the CreatorHub smart contract

import { createThirdwebClient, getContract, prepareContractCall, readContract } from 'thirdweb';
import { baseSepolia } from 'thirdweb/chains';
import type { Account } from 'thirdweb/wallets';
import { CreatorHubABI } from './CreatorHub-ABI';

// Initialize Thirdweb client
const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

// Content types that match your Solidity enum
export enum ContentType {
  VIDEO = 0,
  ARTICLE = 1,
  PODCAST = 2,
  AUDIO = 3,
  NEWSLETTER = 4,
  OTHER = 5,
}

// Get the CreatorHub contract instance
export function getCreatorHubContract() {
  return getContract({
    client,
    chain: baseSepolia,
    address: process.env.NEXT_PUBLIC_CREATOR_HUB_ADDRESS!,
    abi: CreatorHubABI as any, // Type assertion for Thirdweb compatibility
  });
}

// ===== CREATOR FUNCTIONS =====

/**
 * Register as a creator on the platform
 * @param account - User's wallet account
 * @param name - Creator's display name
 * @param bio - Short bio/description
 * @param metadataURI - IPFS link to profile picture/additional data
 */
export async function registerCreator(
  account: Account,
  name: string,
  bio: string,
  metadataURI: string
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('📝 Registering creator:', name);
    
    const contract = getCreatorHubContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function registerCreator(string _name, string _bio, string _metadataURI)',
      params: [name, bio, metadataURI],
    });
    
    const { sendTransaction } = await import('thirdweb');
    await sendTransaction({ transaction, account });
    
    console.log('✅ Creator registered successfully!');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to register creator:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Check if an address is a registered creator
 */
export async function isCreatorRegistered(address: string): Promise<boolean> {
  try {
    const contract = getCreatorHubContract();
    
    const creator = await readContract({
      contract,
      method: 'function creators(address) view returns (string name, string bio, string metadataURI, address walletAddress, bool active)',
      params: [address],
    });
    
    // If walletAddress is not zero address, creator is registered
    return creator[3] !== '0x0000000000000000000000000000000000000000';
  } catch (error) {
    console.error('Error checking creator status:', error);
    return false;
  }
}

/**
 * Get creator details
 */
export async function getCreatorDetails(address: string) {
  try {
    const contract = getCreatorHubContract();
    
    const creator = await readContract({
      contract,
      method: 'function creators(address) view returns (string name, string bio, string metadataURI, address walletAddress, bool active)',
      params: [address],
    });
    
    return {
      name: creator[0],
      bio: creator[1],
      metadataURI: creator[2],
      walletAddress: creator[3],
      active: creator[4],
    };
  } catch (error) {
    console.error('Error getting creator details:', error);
    return null;
  }
}

// ===== CONTENT FUNCTIONS =====

/**
 * Create content on the blockchain
 * @param account - Creator's wallet account
 * @param contentType - Type of content (VIDEO, ARTICLE, etc.)
 * @param metadataURI - IPFS link to content metadata (includes video CID, title, description, etc.)
 * @param isFree - Whether content is free
 * @param fullPrice - Price to buy content (in smallest unit, e.g., 1000000 = 1 USDC)
 * @param rentedPrice - Price to rent/view once (in smallest unit)
 * @param paymentToken - Address of payment token (USDC contract address)
 */
export async function createContent(
  account: Account,
  contentType: ContentType,
  metadataURI: string,
  isFree: boolean,
  fullPrice: bigint,
  rentedPrice: bigint,
  paymentToken: string
): Promise<{ success: boolean; contentId?: number; error?: string }> {
  try {
    console.log('📹 Creating content on blockchain...');
    
    const contract = getCreatorHubContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function createContent(uint8 cType, string metadataURI, bool isFree, uint256 fullPrice, uint256 rentedPrice, address paymentToken) returns (uint256)',
      params: [contentType, metadataURI, isFree, fullPrice, rentedPrice, paymentToken],
    });
    
    const { sendTransaction } = await import('thirdweb');
    const receipt = await sendTransaction({ transaction, account });
    
    // Get the contentId from the transaction logs
    // For simplicity, we'll read nextContentId - 1
    const nextId = await readContract({
      contract,
      method: 'function nextContentId() view returns (uint256)',
      params: [],
    });
    
    const contentId = Number(nextId) - 1;
    
    console.log('✅ Content created! ID:', contentId);
    return { success: true, contentId };
  } catch (error: any) {
    console.error('❌ Failed to create content:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get content details from blockchain
 */
export async function getContentDetails(contentId: number) {
  try {
    const contract = getCreatorHubContract();
    
    const content = await readContract({
      contract,
      method: 'function contents(uint256) view returns (address creatorAddress, uint8 cType, string metadataURI, bool isFree, uint256 fullPrice, uint256 rentedPrice, address paymentToken, bool active)',
      params: [BigInt(contentId)],
    });
    
    return {
      creatorAddress: content[0],
      contentType: content[1],
      metadataURI: content[2],
      isFree: content[3],
      fullPrice: content[4],
      rentedPrice: content[5],
      paymentToken: content[6],
      active: content[7],
    };
  } catch (error) {
    console.error('Error getting content details:', error);
    return null;
  }
}

/**
 * Update content details
 */
export async function updateContent(
  account: Account,
  contentId: number,
  contentType: ContentType,
  metadataURI: string,
  fullPrice: bigint,
  rentedPrice: bigint,
  paymentToken: string,
  isFree: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('📝 Updating content:', contentId);
    
    const contract = getCreatorHubContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function updateContent(uint256 contentId, uint8 cType, string metadataURI, uint256 fullPrice, uint256 rentedPrice, address paymentToken, bool isFree)',
      params: [BigInt(contentId), contentType, metadataURI, fullPrice, rentedPrice, paymentToken, isFree],
    });
    
    const { sendTransaction } = await import('thirdweb');
    await sendTransaction({ transaction, account });
    
    console.log('✅ Content updated successfully!');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to update content:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Set content active/inactive status
 */
export async function setContentActive(
  account: Account,
  contentId: number,
  active: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const contract = getCreatorHubContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function setContentActive(uint256 contentId, bool status)',
      params: [BigInt(contentId), active],
    });
    
    const { sendTransaction } = await import('thirdweb');
    await sendTransaction({ transaction, account });
    
    console.log(`✅ Content ${active ? 'activated' : 'deactivated'}`);
    return { success: true };
  } catch (error: any) {
    console.error('❌ Failed to update content status:', error);
    return { success: false, error: error.message };
  }
}