'use client';

import { useState } from 'react';
import { useActiveAccount } from 'thirdweb/react';
import { ConnectButton } from 'thirdweb/react';
import { createThirdwebClient } from 'thirdweb';
import { createVideoWithBlockchain } from '@/lib/video-data-blockchain';
import { isCreatorRegistered } from '@/lib/contracts/creatorhub';
import lighthouse from '@lighthouse-web3/sdk';

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

export default function UploadVideoPage() {
  const account = useActiveAccount();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [uploadedVideo, setUploadedVideo] = useState<any>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0.50');
  const [category, setCategory] = useState('Education');
  const [tags, setTags] = useState('');
  const [duration, setDuration] = useState('300');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [creatorName, setCreatorName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!account) {
      setError('Please connect your wallet');
      return;
    }

    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    setIsUploading(true);
    setError(null);
    setUploadStatus('Checking creator registration...');

    try {
      // 1. Check if user is registered as creator
      const isRegistered = await isCreatorRegistered(account.address);
      if (!isRegistered) {
        setError('You must register as a creator first! Visit /register-creator');
        setIsUploading(false);
        return;
      }

      // 2. Upload video to Lighthouse/IPFS
      setUploadStatus('Uploading video to IPFS...');
      console.log('📤 Uploading to Lighthouse...');
      
      const uploadResponse = await lighthouse.upload(
        [videoFile],
        process.env.NEXT_PUBLIC_LIGHTHOUSE_API_KEY!
      );
      
      const ipfsCID = uploadResponse.data.Hash;
      console.log('✅ Video uploaded! CID:', ipfsCID);
      
      setUploadStatus('Video uploaded! Registering on blockchain...');

      // 3. Register video on blockchain
      console.log('📝 Creating content on blockchain...');
      
      const result = await createVideoWithBlockchain(
        account,
        {
          title,
          description,
          ipfsCID,
          thumbnailCID: '', // Optional: add thumbnail upload
          creator: creatorName || 'Anonymous',
          creatorAddress: account.address,
          category,
          tags: tags.split(',').map(t => t.trim()),
          duration: parseInt(duration),
          price: parseFloat(price), // Add price here
        },
        parseFloat(price),
        process.env.NEXT_PUBLIC_USDC_SEPOLIA! // USDC contract address
      );

      if (result.success) {
        setUploadStatus('✅ Video uploaded and registered on blockchain!');
        setUploadedVideo(result.video);
        console.log('✅ Success! Video ID:', result.video?.id);
        console.log('   Blockchain Content ID:', result.video?.blockchainContentId);
        
        // Reset form
        setTimeout(() => {
          window.location.href = `/watch/${result.video?.id}`;
        }, 2000);
      } else {
        setError(result.error || 'Failed to register on blockchain');
      }

    } catch (err: any) {
      console.error('❌ Upload failed:', err);
      setError(err.message || 'Upload failed');
    }

    setIsUploading(false);
  };

  if (!account) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Upload Video</h1>
          <p className="text-gray-600 mb-6">Connect your wallet to upload videos</p>
          <ConnectButton client={client} />
          <a href="/upload-video" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            📹 Upload Video
          </a>
          <a href="/register-creator" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            👤 Become Creator
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Upload Video</h1>
            <ConnectButton client={client} />
          </div>

          <form onSubmit={handleUpload} className="space-y-6">
            {/* Video File */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Video File *
              </label>
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              {videoFile && (
                <p className="text-sm text-gray-500 mt-1">
                  Selected: {videoFile.name}
                </p>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Awesome Video"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell viewers what your video is about..."
                required
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Creator Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Creator Name *
              </label>
              <input
                type="text"
                value={creatorName}
                onChange={(e) => setCreatorName(e.target.value)}
                placeholder="Your Name"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Price (USDC) *
              </label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.50"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">
                Set to 0 for free videos
              </p>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value="Education">Education</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Technology">Technology</option>
                <option value="Music">Music</option>
                <option value="Gaming">Gaming</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="blockchain, web3, tutorial"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Duration (seconds) *
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="300"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            {/* Upload Status */}
            {uploadStatus && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-700">{uploadStatus}</p>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600">{error}</p>
              </div>
            )}

            {/* Success */}
            {uploadedVideo && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 font-semibold">
                  ✅ Video uploaded successfully!
                </p>
                <p className="text-sm text-green-600 mt-1">
                  Blockchain Content ID: {uploadedVideo.blockchainContentId}
                </p>
                <p className="text-sm text-green-600">
                  Redirecting to video...
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isUploading}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition ${
                isUploading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isUploading ? 'Uploading...' : 'Upload & Register on Blockchain'}
            </button>

            <div className="text-center text-xs text-gray-500 space-y-1 pt-2">
              <p>✓ Video stored on IPFS via Lighthouse</p>
              <p>✓ Content registered on Base Sepolia blockchain</p>
              <p>✓ You must be a registered creator to upload</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}