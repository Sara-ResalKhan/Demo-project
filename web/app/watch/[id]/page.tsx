'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useActiveAccount } from 'thirdweb/react';
import { getVideoById, incrementViews, type Video } from '@/lib/video-data';
import { checkVideoAccess } from '@/lib/video-payment';
import VideoPlayer from '@/components/VideoPlayer';
import PaymentGate from '@/components/PaymentGate';

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.id as string;
  const account = useActiveAccount();

  const [video, setVideo] = useState<Video | null>(null);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    const videoData = getVideoById(videoId);
    if (!videoData) {
      router.push('/videos');
      return;
    }

    setVideo(videoData);

    if (account) {
      const access = checkVideoAccess(account.address, videoId);
      setHasAccess(access);
    }
  }, [account, videoId, router]);

  const handlePaymentSuccess = () => {
    setHasAccess(true);
    if (video) incrementViews(videoId);
  };

  if (!video) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-5xl mx-auto">
        
        <button
          onClick={() => router.push('/videos')}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900"
        >
          ← Back to Videos
        </button>

        {hasAccess ? (
          <div>
            <VideoPlayer ipfsCID={video.ipfsCID} title={video.title} />
            
            <div className="mt-6 bg-white rounded-xl p-6 shadow-lg">
              <h1 className="text-3xl font-bold mb-2">{video.title}</h1>
              <p className="text-gray-600 mb-4">{video.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span>👤 {video.creator}</span>
                <span>👁 {video.views} views</span>
                <span>💰 ${video.price}</span>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-700 font-semibold">
                  ✅ You have access to this video
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <div className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-6xl mb-4">🔒</div>
                  <p className="text-xl">Video Locked</p>
                </div>
              </div>
              <div className="mt-4">
                <h1 className="text-2xl font-bold mb-2">{video.title}</h1>
                <p className="text-gray-600">{video.description}</p>
              </div>
            </div>

            <PaymentGate video={video} onSuccess={handlePaymentSuccess} />
          </div>
        )}
      </div>
    </div>
  );
}