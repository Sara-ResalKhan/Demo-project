// src/lib/video-data.ts
// This file manages video data storage
// For now, we use localStorage (browser storage)
// Later you can replace this with smart contracts!

// ===== WHAT A VIDEO LOOKS LIKE =====
// This defines the structure of a video object
export interface Video {
  id: string;              // Unique ID (like "1234567890")
  title: string;           // Video title (like "Introduction to Blockchain")
  description: string;     // What the video is about
  ipfsCID: string;        // IPFS address where video is stored (like "QmXYZ...")
  thumbnailCID?: string;  // IPFS address for thumbnail (optional)
  price: number;          // Price in USDC (like 0.50 = 50 cents)
  creator: string;        // Creator's name (like "John Doe")
  creatorAddress: string; // Creator's wallet address (like "0xABC...")
  views: number;          // How many times video was watched
  category: string;       // Category (like "Education", "Entertainment")
  tags: string[];         // Tags (like ["blockchain", "crypto"])
  duration: number;       // Video length in seconds (like 300 = 5 minutes)
  uploadedAt: number;     // When video was uploaded (timestamp)
  blockchainContentId?: number;  // Blockchain content ID from CreatorHub
}

// ===== WHERE WE STORE VIDEOS =====
// This is the key we use to save/load videos from localStorage
const STORAGE_KEY = 'videos_db';

// ===== GET ALL VIDEOS =====
// This function gets all videos from storage
export function getAllVideos(): Video[] {
  // Check if we're in the browser (not server)
  if (typeof window === 'undefined') {
    console.log('⚠️ Not in browser, returning empty array');
    return [];
  }
  
  try {
    console.log('📖 Reading videos from localStorage...');
    
    // Get the videos from localStorage
    const stored = localStorage.getItem(STORAGE_KEY);
    
    // If nothing stored yet, return empty array
    if (!stored) {
      console.log('No videos found in storage');
      return [];
    }
    
    // Convert the JSON string back to array of videos
    const videos = JSON.parse(stored);
    console.log(`✅ Found ${videos.length} videos`);
    
    return videos;
  } catch (error) {
    console.error('❌ Error reading videos:', error);
    return [];
  }
}

// ===== GET ONE VIDEO BY ID =====
// This finds a specific video by its ID
export function getVideoById(id: string): Video | undefined {
  console.log('🔍 Looking for video with ID:', id);
  
  // Get all videos
  const videos = getAllVideos();
  
  // Find the video with matching ID
  const video = videos.find(v => v.id === id);
  
  if (video) {
    console.log('✅ Found video:', video.title);
  } else {
    console.log('❌ Video not found');
  }
  
  return video;
}

// ===== ADD NEW VIDEO =====
// This adds a new video to storage
export function addVideo(video: Omit<Video, 'id' | 'views' | 'uploadedAt'>): Video {
  console.log('➕ Adding new video:', video.title);
  
  // Get existing videos
  const videos = getAllVideos();
  
  // Create the new video with auto-generated fields
  const newVideo: Video = {
    ...video,                        // Copy all the provided fields
    id: Date.now().toString(),       // Generate unique ID from current time
    views: 0,                        // Start with 0 views
    uploadedAt: Date.now(),          // Record when it was uploaded
  };
  
  // Add to the list
  videos.push(newVideo);
  
  // Save back to localStorage
  localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
  
  console.log('✅ Video added with ID:', newVideo.id);
  
  return newVideo;
}

// ===== UPDATE EXISTING VIDEO =====
// This updates some fields of an existing video
export function updateVideo(id: string, updates: Partial<Video>): void {
  console.log('📝 Updating video:', id);
  
  // Get all videos
  const videos = getAllVideos();
  
  // Find the video we want to update
  const index = videos.findIndex(v => v.id === id);
  
  if (index !== -1) {
    // Update the video by merging old data with new data
    videos[index] = { ...videos[index], ...updates };
    
    // Save back to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(videos));
    
    console.log('✅ Video updated');
  } else {
    console.log('❌ Video not found, cannot update');
  }
}

// ===== INCREMENT VIEW COUNT =====
// This adds 1 to the view count when someone watches a video
export function incrementViews(id: string): void {
  console.log('👁 Incrementing views for video:', id);
  
  // Get the video
  const video = getVideoById(id);
  
  if (video) {
    // Add 1 to view count
    updateVideo(id, { views: video.views + 1 });
    console.log(`✅ Views updated: ${video.views} → ${video.views + 1}`);
  }
}

// ===== DELETE ALL VIDEOS (FOR TESTING) =====
// This removes all videos from storage
export function clearAllVideos(): void {
  console.log('🗑 Clearing all videos...');
  localStorage.removeItem(STORAGE_KEY);
  console.log('✅ All videos cleared');
}

// ===== EXAMPLE USAGE =====
// Here's how you can use these functions:
//
// 1. Add a video:
//    addVideo({
//      title: "My Video",
//      description: "Cool video",
//      ipfsCID: "QmXYZ...",
//      price: 0.50,
//      creator: "John",
//      creatorAddress: "0xABC...",
//      category: "Education",
//      tags: ["web3"],
//      duration: 300,
//      thumbnailCID: ""
//    });
//
// 2. Get all videos:
//    const videos = getAllVideos();
//
// 3. Get one video:
//    const video = getVideoById("1234567890");
//
// 4. Add a view:
//    incrementViews("1234567890");