"use client";

import { useEffect, useState } from "react";
import { createThirdwebClient } from "thirdweb";
import { ConnectButton } from "thirdweb/react";
import { getAllVideos, type Video } from "@/lib/video-data";
import Link from "next/link";

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

export default function Home() {
  const [videos, setVideos] = useState<any[]>([]);

  useEffect(() => {
    const loadedVideos = getAllVideos();
    setVideos(loadedVideos);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      {/* Header */}
      <header className="backdrop-blur-md bg-slate-950/80 border-b border-purple-500/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center transform group-hover:scale-110 transition-transform">
              <span className="text-2xl">▶</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                D-YouTube
              </h1>
              <p className="text-xs text-slate-400">Decentralized Video Platform</p>
            </div>
          </Link>
          
          <div className="flex gap-3 items-center">
            <Link 
              href="/register-creator"
              className="bg-slate-800 hover:bg-slate-700 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-all border border-slate-700 hover:border-purple-500/50"
            >
              Become Creator
            </Link>
            
            <Link 
              href="/upload-video"
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-5 py-2.5 rounded-lg font-medium text-sm transition-all"
            >
              Upload Video
            </Link>
            
            <ConnectButton client={client} />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-6">
            <span className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></span>
            <span className="text-purple-300 text-sm font-medium">Web3 Video Platform</span>
          </div>
          
          <h2 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent">
            Watch. Create. Earn.
          </h2>
          
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
            Experience true ownership with decentralized video streaming powered by blockchain technology
          </p>
          
          <div className="flex gap-4 justify-center flex-wrap">
            <Link
              href="/videos"
              className="bg-white hover:bg-slate-100 text-slate-900 px-8 py-4 rounded-lg font-semibold transition-all shadow-lg shadow-purple-500/20"
            >
              Browse Videos
            </Link>
            <Link
              href="/register-creator"
              className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-lg font-semibold transition-all border border-slate-700 hover:border-purple-500/50"
            >
              Start Creating
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {[
            { 
              count: videos.length, 
              label: 'Total Videos',
              icon: '📹',
              gradient: 'from-purple-500/10 to-pink-500/10',
              border: 'border-purple-500/20'
            },
            { 
              count: videos.reduce((sum, v) => sum + v.views, 0).toLocaleString(), 
              label: 'Total Views',
              icon: '👁️',
              gradient: 'from-blue-500/10 to-cyan-500/10',
              border: 'border-blue-500/20'
            },
            { 
              count: `$${videos.reduce((sum, v) => sum + v.price, 0).toFixed(2)}`, 
              label: 'Platform Value',
              icon: '💎',
              gradient: 'from-pink-500/10 to-orange-500/10',
              border: 'border-pink-500/20'
            },
          ].map((stat, idx) => (
            <div key={idx} className={`backdrop-blur-md bg-gradient-to-br ${stat.gradient} rounded-2xl p-6 border ${stat.border} hover:border-purple-500/40 transition-all group cursor-default`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-3xl">{stat.icon}</span>
                <div className="text-right">
                  <div className="text-3xl font-bold text-white group-hover:text-purple-300 transition-colors">
                    {stat.count}
                  </div>
                </div>
              </div>
              <div className="text-slate-400 text-sm font-medium">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Videos Grid */}
        {videos.length > 0 ? (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-bold text-white">
                Featured Videos
              </h3>
              <Link
                href="/videos"
                className="text-purple-400 hover:text-purple-300 font-medium text-sm flex items-center gap-2 transition-colors"
              >
                View all
                <span>→</span>
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {videos.slice(0, 6).map((video) => (
                <Link
                  key={video.id}
                  href={`/watch/${video.id}`}
                  className="group"
                >
                  <div className="backdrop-blur-md bg-slate-900/50 rounded-xl overflow-hidden border border-slate-800 hover:border-purple-500/50 transition-all">
                    {/* Thumbnail */}
                    <div className="aspect-video bg-gradient-to-br from-purple-900/50 to-pink-900/50 flex items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-pink-600/20 group-hover:scale-110 transition-transform duration-500"></div>
                      <span className="text-6xl relative z-10 group-hover:scale-110 transition-transform duration-300">
                        ▶
                      </span>
                      <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur px-2 py-1 rounded text-xs text-white font-medium">
                        {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                      </div>
                    </div>
                    
                    {/* Info */}
                    <div className="p-4">
                      <h4 className="font-semibold text-lg mb-2 line-clamp-2 text-white group-hover:text-purple-300 transition-colors">
                        {video.title}
                      </h4>
                      <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                        {video.description}
                      </p>
                      
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-slate-400 text-sm">
                          {video.creator}
                        </span>
                        <span className="font-bold text-lg bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                          ${video.price}
                        </span>
                      </div>
                      
                      <div className="flex gap-2 text-xs">
                        <span className="bg-slate-800 px-3 py-1 rounded-full text-slate-300">
                          {video.views} views
                        </span>
                        <span className="bg-slate-800 px-3 py-1 rounded-full text-slate-300">
                          {video.category}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {videos.length > 6 && (
              <div className="text-center mt-12">
                <Link
                  href="/videos"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-8 py-3 rounded-lg font-semibold transition-all"
                >
                  View All Videos
                  <span>→</span>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="backdrop-blur-md bg-slate-900/50 rounded-2xl p-16 text-center border border-slate-800">
            <div className="text-6xl mb-6 opacity-50">📹</div>
            <h3 className="text-3xl font-bold mb-4 text-white">
              No Videos Yet
            </h3>
            <p className="text-lg text-slate-400 mb-8 max-w-md mx-auto">
              Be the first creator to upload content to the platform
            </p>
            <Link
              href="/upload-video"
              className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-8 py-3 rounded-lg font-semibold transition-all"
            >
              Upload Your First Video
            </Link>
          </div>
        )}

        {/* Features */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: '🔒', 
              title: 'Decentralized Storage', 
              desc: 'Videos stored on IPFS with blockchain ownership verification',
              gradient: 'from-blue-500/10 to-cyan-500/10',
              border: 'border-blue-500/20'
            },
            { 
              icon: '💰', 
              title: 'Direct Payments', 
              desc: 'Creators receive USDC payments directly without intermediaries',
              gradient: 'from-green-500/10 to-emerald-500/10',
              border: 'border-green-500/20'
            },
            { 
              icon: '⚡', 
              title: 'Web3 Native', 
              desc: 'Built with smart contracts on Base Sepolia network',
              gradient: 'from-purple-500/10 to-pink-500/10',
              border: 'border-purple-500/20'
            },
          ].map((feature, idx) => (
            <div key={idx} className={`backdrop-blur-md bg-gradient-to-br ${feature.gradient} rounded-2xl p-8 border ${feature.border} hover:border-purple-500/40 transition-all group`}>
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h4 className="font-bold text-xl mb-3 text-white">
                {feature.title}
              </h4>
              <p className="text-slate-400 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="backdrop-blur-md bg-slate-950/80 mt-24 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-lg font-semibold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                D-YouTube
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Decentralized video platform for Web3
              </p>
            </div>
            <div className="text-sm text-slate-400">
              Built with Thirdweb, IPFS & Base Sepolia
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}