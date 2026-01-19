'use client';

import { useEffect, useRef, useState } from 'react';

interface VideoPlayerProps {
  ipfsCID: string;
  title: string;
  autoPlay?: boolean;
}

export default function VideoPlayer({ ipfsCID, title, autoPlay = true }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const videoUrl = `https://gateway.lighthouse.storage/ipfs/${ipfsCID}`;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      setIsLoading(false);
      setHasError(true);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', backgroundColor: 'black', borderRadius: '15px', overflow: 'hidden' }}>
      
      {isLoading && !hasError && (
        <div style={{
          position: 'absolute',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: 'rgba(0,0,0,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20
        }}>
          <p style={{ color: 'white', fontSize: '18px' }}>Loading...</p>
        </div>
      )}

      {hasError && (
        <div style={{
          position: 'absolute',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          backgroundColor: '#7f1d1d',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '30px',
          zIndex: 20
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h3 style={{ color: 'white', marginBottom: '10px' }}>Video Failed to Load</h3>
          <p style={{ color: '#fca5a5', textAlign: 'center', marginBottom: '20px' }}>
            Test CIDs like &quot;QmTest1&quot; won&apos;t load. Upload a real video to IPFS first!
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              backgroundColor: 'white',
              color: '#7f1d1d',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
          >
            Reload
          </button>
        </div>
      )}

      <video
        ref={videoRef}
        controls
        autoPlay={autoPlay}
        style={{ width: '100%', aspectRatio: '16/9' }}
      >
        <source src={videoUrl} type="video/mp4" />
      </video>
    </div>
  );
}