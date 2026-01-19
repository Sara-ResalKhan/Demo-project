import { createThirdwebClient, getContract } from 'thirdweb';
import { baseSepolia } from 'thirdweb/chains';
import { prepareContractCall, sendTransaction, readContract } from 'thirdweb';
import type { Account } from 'thirdweb/wallets';

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

// Check if user already paid for video
export function checkVideoAccess(userAddress: string, videoId: string): boolean {
  if (typeof window === 'undefined') return false;
  const key = `video_access_${videoId}_${userAddress}`;
  return localStorage.getItem(key) === 'true';
}

// Grant access after payment
export function grantVideoAccess(userAddress: string, videoId: string): void {
  const key = `video_access_${videoId}_${userAddress}`;
  localStorage.setItem(key, 'true');
  console.log(`✅ Access granted for video ${videoId}`);
}

// Pay for video with USDC
export async function payForVideo(
  account: Account,
  videoId: string,
  priceInUSDC: number,
  creatorAddress: string
): Promise<{ success: boolean; txHash?: string; error?: string }> {
  try {
    console.log('💰 Processing payment...');
    
    const usdcContract = getContract({
      client,
      chain: baseSepolia,
      address: process.env.NEXT_PUBLIC_USDC_SEPOLIA!,
    });

    const amount = BigInt(Math.floor(priceInUSDC * 1_000_000));

    // Approve
    const approveTx = prepareContractCall({
      contract: usdcContract,
      method: 'function approve(address spender, uint256 amount) returns (bool)',
      params: [creatorAddress, amount],
    });

    await sendTransaction({ transaction: approveTx, account });
    console.log('✅ USDC approved');

    // Transfer
    const transferTx = prepareContractCall({
      contract: usdcContract,
      method: 'function transfer(address to, uint256 amount) returns (bool)',
      params: [creatorAddress, amount],
    });

    const receipt = await sendTransaction({ transaction: transferTx, account });
    console.log('✅ Payment complete!');

    grantVideoAccess(account.address, videoId);

    return {
      success: true,
      txHash: receipt.transactionHash,
    };
  } catch (error: any) {
    console.error('❌ Payment failed:', error);
    return {
      success: false,
      error: error.message || 'Payment failed',
    };
  }
}