'use client';

import { useEffect, useState } from 'react';
import { createThirdwebClient } from 'thirdweb';
import { ConnectButton } from 'thirdweb/react';
import { getAllVideos, type Video } from '@/lib/video-data';
import Link from 'next/link';

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const loadedVideos = getAllVideos();
    setVideos(loadedVideos);
  }, []);

  const categories = ['all', ...new Set(videos.map(v => v.category))];
  
  const filteredVideos = filter === 'all' 
    ? videos 
    : videos.filter(v => v.category === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-4xl">🎬</span>
            <div>
              <h1 className="text-2xl font-bold text-white">VideoHub</h1>
              <p className="text-xs text-blue-300">All Videos</p>
            </div>
          </Link>
          
          <div className="flex gap-3 items-center">
            <Link 
              href="/"
              className="text-white hover:text-blue-300 transition px-4 py-2"
            >
              🏠 Home
            </Link>
            
            <Link 
              href="/register-creator"
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition font-semibold"
            >
              👤 Become Creator
            </Link>
            
            <Link 
              href="/upload-video"
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition font-semibold"
            >
              📹 Upload Video
            </Link>
            
            <ConnectButton client={client} />
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Title and Stats */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">
            🎥 Browse Videos
          </h2>
          <p className="text-xl text-blue-200 mb-6">
            Discover amazing content from creators worldwide
          </p>
          
          <div className="flex justify-center gap-6 text-white">
            <div>
              <span className="text-3xl font-bold text-blue-300">{videos.length}</span>
              <p className="text-sm">Total Videos</p>
            </div>
            <div>
              <span className="text-3xl font-bold text-green-300">
                {videos.reduce((sum, v) => sum + v.views, 0)}
              </span>
              <p className="text-sm">Total Views</p>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-6 py-2 rounded-full font-semibold transition whitespace-nowrap ${
                filter === cat
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>

        {/* Videos Grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <Link
                key={video.id}
                href={`/watch/${video.id}`}
                className="bg-white/10 backdrop-blur rounded-xl overflow-hidden border border-white/20 hover:bg-white/20 transition hover:scale-105 transform shadow-xl group"
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center relative overflow-hidden">
                  <span className="text-6xl group-hover:scale-110 transition-transform">
                    🎬
                  </span>
                  {/* Duration badge */}
                  <div className="absolute bottom-2 right-2 bg-black/70 px-2 py-1 rounded text-xs text-white">
                    {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                  </div>
                </div>
                
                {/* Info */}
                <div className="p-4">
                  <h4 className="font-bold text-lg mb-2 text-white line-clamp-2 group-hover:text-blue-200 transition-colors">
                    {video.title}
                  </h4>
                  <p className="text-sm text-blue-200 mb-3 line-clamp-2">
                    {video.description}
                  </p>
                  
                  <div className="flex justify-between items-center text-sm mb-3">
                    <span className="text-gray-300 text-xs">👤 {video.creator}</span>
                    <span className="font-bold text-lg text-green-300">
                      ${video.price}
                    </span>
                  </div>
                  
                  <div className="flex gap-2 text-xs">
                    <span className="bg-white/10 px-2 py-1 rounded text-gray-300">
                      👁 {video.views}
                    </span>
                    <span className="bg-white/10 px-2 py-1 rounded text-gray-300">
                      📁 {video.category}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white/10 backdrop-blur rounded-2xl p-16 text-center border border-white/20">
            <div className="text-8xl mb-6">😕</div>
            <h3 className="text-3xl font-bold mb-4 text-white">No Videos Found</h3>
            <p className="text-xl text-blue-200 mb-8">
              {filter === 'all' 
                ? 'No videos uploaded yet. Be the first!'
                : `No videos in "${filter}" category`
              }
            </p>
            {filter !== 'all' && (
              <button
                onClick={() => setFilter('all')}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
              >
                Show All Videos
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur mt-20 py-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 text-center text-blue-200">
          <p className="text-lg font-semibold mb-2">VideoHub - Decentralized Video Platform</p>
          <p className="text-sm">
            Built with ❤️ using Thirdweb, IPFS & Base Sepolia
          </p>
        </div>
      </footer>
    </div>
  );
}