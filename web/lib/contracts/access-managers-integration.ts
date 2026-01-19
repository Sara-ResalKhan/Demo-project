// lib/contracts/access-managers-integration.ts
// Updated with improved USDC approval handling

import { createThirdwebClient, getContract, prepareContractCall, readContract, sendTransaction } from 'thirdweb';
import { baseSepolia } from 'thirdweb/chains';
import type { Account } from 'thirdweb/wallets';
import { ContentAccessManagerABI } from './ContentAccessManager-ABI';
import { X402AccessManagerABI } from './X402AccessManager-ABI';
import { getContentDetails } from './creatorhub';

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

const USDC_ADDRESS = process.env.NEXT_PUBLIC_USDC_SEPOLIA!;

// Get USDC contract
function getUSDCContract() {
  return getContract({
    client,
    chain: baseSepolia,
    address: USDC_ADDRESS,
    abi: [
      {
        inputs: [
          { name: "spender", type: "address" },
          { name: "amount", type: "uint256" }
        ],
        name: "approve",
        outputs: [{ name: "", type: "bool" }],
        stateMutability: "nonpayable",
        type: "function"
      },
      {
        inputs: [
          { name: "owner", type: "address" },
          { name: "spender", type: "address" }
        ],
        name: "allowance",
        outputs: [{ name: "", type: "uint256" }],
        stateMutability: "view",
        type: "function"
      }
    ] as any,
  });
}

export function getContentAccessManagerContract() {
  return getContract({
    client,
    chain: baseSepolia,
    address: process.env.NEXT_PUBLIC_CONTENT_ACCESS_MANAGER!,
    abi: ContentAccessManagerABI as any,
  });
}

/**
 * Check if user has access to content
 */
export async function checkContentAccess(
  userAddress: string,
  contentId: number
): Promise<boolean> {
  try {
    const contract = getContentAccessManagerContract();
    
    const hasAccess = await readContract({
      contract,
      method: 'function hasAccess(address user, uint256 contentId) view returns (bool)',
      params: [userAddress, BigInt(contentId)],
    });
    
    return hasAccess;
  } catch (error) {
    console.error('Error checking access:', error);
    return false;
  }
}

/**
 * Approve USDC spending - IMPROVED VERSION
 */
async function approveUSDC(
  account: Account,
  spender: string,
  amount: bigint
): Promise<void> {
  console.log('💰 Approving USDC spend...');
  console.log('Amount to approve:', amount.toString());
  console.log('Spender:', spender);
  
  const usdcContract = getUSDCContract();
  
  // Check current allowance
  const currentAllowance = await readContract({
    contract: usdcContract,
    method: 'function allowance(address owner, address spender) view returns (uint256)',
    params: [account.address, spender],
  });
  
  console.log('Current allowance:', currentAllowance.toString());
  
  if (currentAllowance >= amount) {
    console.log('✅ Already approved');
    return;
  }
  
  // If there's an existing allowance, reset to 0 first (some tokens require this)
  if (currentAllowance > BigInt(0)) {
    console.log('🔄 Resetting allowance to 0 first...');
    const resetTx = prepareContractCall({
      contract: usdcContract,
      method: 'function approve(address spender, uint256 amount) returns (bool)',
      params: [spender, BigInt(0)],
    });
    
    await sendTransaction({ transaction: resetTx, account });
    
    // Wait for reset to complete
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  // Approve slightly more than needed to account for any rounding
  const approvalAmount = (amount * BigInt(110)) / BigInt(100); // 10% buffer
  
  console.log('📝 Approving amount:', approvalAmount.toString());
  
  const approveTx = prepareContractCall({
    contract: usdcContract,
    method: 'function approve(address spender, uint256 amount) returns (bool)',
    params: [spender, approvalAmount],
  });
  
  const receipt = await sendTransaction({ transaction: approveTx, account });
  console.log('✅ USDC approval transaction sent:', receipt.transactionHash);
  
  // Wait for approval to be confirmed
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Verify approval
  const newAllowance = await readContract({
    contract: usdcContract,
    method: 'function allowance(address owner, address spender) view returns (uint256)',
    params: [account.address, spender],
  });
  
  console.log('✅ New allowance:', newAllowance.toString());
  
  if (newAllowance < amount) {
    throw new Error('Approval failed - allowance not set correctly');
  }
}

/**
 * Rent content for 1 day
 */
export async function rentContent(
  account: Account,
  contentId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🎬 Renting content for 1 day...');
    
    // Get content details to know the price
    const content = await getContentDetails(contentId);
    if (!content) {
      return { success: false, error: 'Content not found' };
    }
    
    const rentPrice = content.rentedPrice;
    const contractAddress = process.env.NEXT_PUBLIC_CONTENT_ACCESS_MANAGER!;
    
    // Step 1: Approve USDC
    await approveUSDC(account, contractAddress, rentPrice);
    
    // Step 2: Rent content
    const contract = getContentAccessManagerContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function rentContent(uint256 contentId)',
      params: [BigInt(contentId)],
    });
    
    await sendTransaction({ transaction, account });
    
    console.log('✅ Content rented successfully!');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Rent failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Buy content permanently
 */
export async function buyContent(
  account: Account,
  contentId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('💰 Purchasing content...');
    
    // Get content details to know the price
    const content = await getContentDetails(contentId);
    if (!content) {
      return { success: false, error: 'Content not found' };
    }
    
    const buyPrice = content.fullPrice;
    const contractAddress = process.env.NEXT_PUBLIC_CONTENT_ACCESS_MANAGER!;
    
    // Step 1: Approve USDC
    await approveUSDC(account, contractAddress, buyPrice);
    
    // Step 2: Buy content
    const contract = getContentAccessManagerContract();
    
    const transaction = prepareContractCall({
      contract,
      method: 'function buyContent(uint256 contentId)',
      params: [BigInt(contentId)],
    });
    
    await sendTransaction({ transaction, account });
    
    console.log('✅ Content purchased successfully!');
    return { success: true };
  } catch (error: any) {
    console.error('❌ Purchase failed:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Check if user owns content (permanently)
 */
export async function checkOwnership(
  userAddress: string,
  contentId: number
): Promise<boolean> {
  try {
    const contract = getContentAccessManagerContract();
    
    const owns = await readContract({
      contract,
      method: 'function ownsContent(address, uint256) view returns (bool)',
      params: [userAddress, BigInt(contentId)],
    });
    
    return owns;
  } catch (error) {
    console.error('Error checking ownership:', error);
    return false;
  }
}

/**
 * Get rental expiry timestamp
 */
export async function getRentalExpiry(
  userAddress: string,
  contentId: number
): Promise<number> {
  try {
    const contract = getContentAccessManagerContract();
    
    const expiry = await readContract({
      contract,
      method: 'function rentedUntil(address, uint256) view returns (uint256)',
      params: [userAddress, BigInt(contentId)],
    });
    
    return Number(expiry);
  } catch (error) {
    console.error('Error getting rental expiry:', error);
    return 0;
  }
}

// ===== X402 ACCESS MANAGER =====

export function getX402AccessManagerContract() {
  return getContract({
    client,
    chain: baseSepolia,
    address: process.env.NEXT_PUBLIC_X402_ACCESS_MANAGER!,
    abi: X402AccessManagerABI as any,
  });
}

export async function checkX402Access(
  userAddress: string,
  contentId: number
): Promise<boolean> {
  try {
    const contract = getX402AccessManagerContract();
    
    const hasAccess = await readContract({
      contract,
      method: 'function hasAccess(address user, uint256 contentId) view returns (bool)',
      params: [userAddress, BigInt(contentId)],
    });
    
    return hasAccess;
  } catch (error) {
    console.error('Error checking X402 access:', error);
    return false;
  }
}