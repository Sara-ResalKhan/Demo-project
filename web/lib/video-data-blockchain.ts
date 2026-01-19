// lib/video-data-blockchain.ts
// Enhanced video data management with blockchain integration

import { 
  createContent, 
  getContentDetails, 
  ContentType 
} from './contracts/creatorhub';
import type { Account } from 'thirdweb/wallets';

// ===== VIDEO INTERFACE =====
export interface Video {
  id: string;              // Can be contentId from blockchain
  title: string;
  description: string;
  ipfsCID: string;
  thumbnailCID?: string;
  price: number;          // Price in USDC (like 0.50)
  creator: string;
  creatorAddress: string;
  views: number;
  category: string;
  tags: string[];
  duration: number;
  uploadedAt: number;
  blockchainContentId?: number;  // NEW: Link to blockchain content
}

// Metadata that goes to IPFS
export interface VideoMetadata {
  title: string;
  description: string;
  ipfsCID: string;
  thumbnailCID?: string;
  creator: string;
  category: string;
  tags: string[];
  duration: number;
  uploadedAt: number;
}

const STORAGE_KEY = 'videos_db';

// ===== HELPER: Upload metadata to IPFS =====
// This would upload the video metadata JSON to IPFS
// For now, we'll create a simple JSON string
export function createMetadataJSON(video: Omit<Video, 'id' | 'views' | 'creatorAddress' | 'price'>): string {
  const metadata: VideoMetadata = {
    title: video.title,
    description: video.description,
    ipfsCID: video.ipfsCID,
    thumbnailCID: video.thumbnailCID,
    creator: video.creator,
    category: video.category,
    tags: video.tags,
    duration: video.duration,
    uploadedAt: video.uploadedAt || Date.now(),
  };
  
  return JSON.stringify(metadata);
}

// ===== UPLOAD TO IPFS (Placeholder) =====
// In production, you'd use Lighthouse or another IPFS service
export async function uploadMetadataToIPFS(metadata: string): Promise<string> {
  // TODO: Implement actual IPFS upload using Lighthouse
  // For now, return a mock CID
  console.log('📤 Uploading metadata to IPFS...');
  
  // In real implementation:
  // const response = await lighthouse.uploadText(metadata);
  // return response.Hash;
  
  // Mock CID for now
  const mockCID = 'Qm' + Math.random().toString(36).substring(7);
  console.log('✅ Metadata uploaded to IPFS:', mockCID);
  return mockCID;
}

// ===== CREATE VIDEO WITH BLOCKCHAIN =====
/**
 * Create a video and register it on the blockchain
 */
export async function createVideoWithBlockchain(
  account: Account,
  video: Omit<Video, 'id' | 'views' | 'uploadedAt' | 'blockchainContentId'>,
  priceInUSDC: number,
  paymentTokenAddress: string // USDC contract address
): Promise<{ success: boolean; video?: Video; error?: string }> {
  try {
    console.log('🎬 Creating video with blockchain integration...');
    
    // 1. Create metadata JSON
    const metadataJSON = createMetadataJSON({
      ...video,
      uploadedAt: Date.now(),
    });
    
    // 2. Upload metadata to IPFS
    const metadataURI = await uploadMetadataToIPFS(metadataJSON);
    
    // 3. Convert price to smallest unit (USDC has 6 decimals)
    const rentedPrice = BigInt(Math.floor(priceInUSDC * 1_000_000));
    const fullPrice = rentedPrice; // For now, same price for buy and rent
    
    // 4. Register content on blockchain
    const result = await createContent(
      account,
      ContentType.VIDEO,
      metadataURI,
      priceInUSDC === 0, // isFree
      fullPrice,
      rentedPrice,
      paymentTokenAddress
    );
    
    if (!result.success) {
      return { success: false, error: result.error };
    }
    
    // 5. Create local video object
    const newVideo: Video = {
      ...video,
      id: result.contentId!.toString(),
      views: 0,
      uploadedAt: Date.now(),
      price: priceInUSDC,
      blockchainContentId: result.contentId,
    };
    
    // 6. Save to localStorage as backup
    const videos = getAllVideos();
    videos.push(newVideo);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
    
    console.log('✅ Video created successfully!');
    console.log('   Blockchain Content ID:', result.contentId);
    console.log('   Metadata URI:', metadataURI);
    
    return { success: true, video: newVideo };
    
  } catch (error: any) {
    console.error('❌ Error creating video:', error);
    return { success: false, error: error.message };
  }
}

// ===== GET VIDEO BY BLOCKCHAIN ID =====
export async function getVideoByBlockchainId(contentId: number): Promise<Video | null> {
  try {
    console.log('🔍 Fetching video from blockchain:', contentId);
    
    const content = await getContentDetails(contentId);
    if (!content) return null;
    
    // Fetch metadata from IPFS
    // TODO: Implement actual IPFS fetch
    // For now, check localStorage first
    const localVideo = getAllVideos().find(v => v.blockchainContentId === contentId);
    if (localVideo) return localVideo;
    
    // If not in localStorage, we'd need to fetch from IPFS
    console.log('⚠️ Video not in local storage, would fetch from IPFS');
    return null;
    
  } catch (error) {
    console.error('❌ Error fetching video:', error);
    return null;
  }
}

// ===== EXISTING FUNCTIONS (Keep for backward compatibility) =====

export function getAllVideos(): Video[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('❌ Error reading videos:', error);
    return [];
  }
}

export function getVideoById(id: string): Video | undefined {
  const videos = getAllVideos();
  return videos.find(v => v.id === id);
}

export function addVideo(video: Omit<Video, 'id' | 'views' | 'uploadedAt'>): Video {
  const videos = getAllVideos();
  const newVideo: Video = {
    ...video,
    id: Date.now().toString(),
    views: 0,
    uploadedAt: Date.now(),
  };
  videos.push(newVideo);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  return newVideo;
}

export function updateVideo(id: string, updates: Partial<Video>): void {
  const videos = getAllVideos();
  const index = videos.findIndex(v => v.id === id);
  if (index !== -1) {
    videos[index] = { ...videos[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  }
}

export function incrementViews(id: string): void {
  const video = getVideoById(id);
  if (video) {
    updateVideo(id, { views: video.views + 1 });
  }
}

export function clearAllVideos(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// ===== EXAMPLE USAGE =====
/*
// Create a video with blockchain integration:

const result = await createVideoWithBlockchain(
  account,
  {
    title: "My Awesome Video",
    description: "Learn about Web3",
    ipfsCID: "QmXYZ...",
    thumbnailCID: "QmABC...",
    creator: "John Doe",
    creatorAddress: "0x123...",
    category: "Education",
    tags: ["web3", "blockchain"],
    duration: 300,
  },
  0.5, // Price in USDC
  "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC Sepolia address
);

if (result.success) {
  console.log("Video created:", result.video);
}
*/