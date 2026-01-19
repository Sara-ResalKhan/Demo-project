'use client';

import { useState, useEffect } from 'react';
import { useActiveAccount } from 'thirdweb/react';
import { registerCreator, isCreatorRegistered, getCreatorDetails } from '@/lib/contracts/creatorhub';

export default function CreatorRegistration() {
  const account = useActiveAccount();
  const [isRegistered, setIsRegistered] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [profileImageCID, setProfileImageCID] = useState('');
  
  // Creator details if already registered
  const [creatorInfo, setCreatorInfo] = useState<any>(null);

  useEffect(() => {
    checkRegistration();
  }, [account]);

  const checkRegistration = async () => {
    if (!account) {
      setIsChecking(false);
      return;
    }

    setIsChecking(true);
    try {
      const registered = await isCreatorRegistered(account.address);
      setIsRegistered(registered);
      
      if (registered) {
        const details = await getCreatorDetails(account.address);
        setCreatorInfo(details);
      }
    } catch (error) {
      console.error('Error checking registration:', error);
    }
    setIsChecking(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account) return;

    setIsRegistering(true);
    setError(null);

    try {
      // For now, use a placeholder IPFS CID if none provided
      const metadataURI = profileImageCID || 'QmDefault';
      
      const result = await registerCreator(account, name, bio, metadataURI);
      
      if (result.success) {
        console.log('✅ Registration successful!');
        
        // Wait a bit for blockchain to update
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Force refresh the registration status
        await checkRegistration();
        
        // If still not showing, reload the page
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        setError(result.error || 'Registration failed');
      }
    } catch (error: any) {
      setError(error.message);
    }
    
    setIsRegistering(false);
  };

  if (!account) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
        <p className="text-yellow-800">Please connect your wallet to register as a creator</p>
      </div>
    );
  }

  if (isChecking) {
    return (
      <div className="bg-white rounded-lg p-6 text-center">
        <p className="text-gray-600">Checking registration status...</p>
      </div>
    );
  }

  if (isRegistered && creatorInfo) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="text-4xl">✅</div>
          <div>
            <h3 className="text-xl font-bold text-green-800">You're a Registered Creator!</h3>
            <p className="text-green-600 text-sm">Start uploading content</p>
          </div>
        </div>
        
        <div className="bg-white rounded-lg p-4 space-y-2">
          <div>
            <span className="font-semibold">Name:</span> {creatorInfo.name}
          </div>
          <div>
            <span className="font-semibold">Bio:</span> {creatorInfo.bio}
          </div>
          <div>
            <span className="font-semibold">Status:</span>{' '}
            <span className={creatorInfo.active ? 'text-green-600' : 'text-red-600'}>
              {creatorInfo.active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-2">Register as a Creator</h2>
        <p className="text-gray-600">Join our platform and start earning from your content</p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Creator Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Bio *
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself and your content..."
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Profile Image CID (Optional) */}
        <div>
          <label className="block text-sm font-medium mb-2">
            Profile Image IPFS CID (Optional)
          </label>
          <input
            type="text"
            value={profileImageCID}
            onChange={(e) => setProfileImageCID(e.target.value)}
            placeholder="QmXYZ..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Upload your profile image to IPFS and paste the CID here
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isRegistering}
          className={`w-full py-3 px-6 rounded-lg font-semibold transition ${
            isRegistering
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isRegistering ? 'Registering...' : 'Register as Creator'}
        </button>

        <div className="text-center text-xs text-gray-500 space-y-1 pt-2">
          <p>✓ Registration is stored on-chain</p>
          <p>✓ One-time registration per wallet</p>
          <p>✓ You'll be able to upload content after registration</p>
        </div>
      </form>
    </div>
  );
}