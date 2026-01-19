'use client';

import { useState, useEffect } from 'react';
import { useActiveAccount } from 'thirdweb/react';
import { rentContent, buyContent, checkContentAccess, getRentalExpiry, checkOwnership } from '@/lib/contracts/access-managers-integration';
import type { Video } from '@/lib/video-data';

interface PaymentGateProps {
  video: Video;
  onSuccess: () => void;
}

type PaymentOption = 'rent' | 'buy';

export default function PaymentGate({ video, onSuccess }: PaymentGateProps) {
  const account = useActiveAccount();
  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<PaymentOption>('rent');
  const [hasAccess, setHasAccess] = useState(false);
  const [owns, setOwns] = useState(false);
  const [rentalExpiry, setRentalExpiry] = useState<number>(0);

  const contentId = video.blockchainContentId || parseInt(video.id);

  useEffect(() => {
    checkAccess();
  }, [account, contentId]);

  const checkAccess = async () => {
    if (!account) return;

    try {
      const [access, ownership, expiry] = await Promise.all([
        checkContentAccess(account.address, contentId),
        checkOwnership(account.address, contentId),
        getRentalExpiry(account.address, contentId),
      ]);

      setHasAccess(access);
      setOwns(ownership);
      setRentalExpiry(expiry);
    } catch (error) {
      console.error('Error checking access:', error);
    }
  };

  const handlePayment = async () => {
    if (!account) {
      setError('Please connect your wallet');
      return;
    }

    setIsPaying(true);
    setError(null);

    try {
      let result;
      
      if (selectedOption === 'rent') {
        result = await rentContent(account, contentId);
      } else {
        result = await buyContent(account, contentId);
      }

      if (result.success) {
        console.log('✅ Payment successful!');
        await new Promise(resolve => setTimeout(resolve, 2000));
        await checkAccess();
        onSuccess();
      } else {
        setError(result.error || 'Payment failed');
      }
    } catch (err: any) {
      setError(err.message || 'Payment failed');
    }

    setIsPaying(false);
  };

  // If user already has access
  if (hasAccess) {
    const isRented = rentalExpiry > Date.now() / 1000 && !owns;
    const expiryDate = new Date(rentalExpiry * 1000);

    return (
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border-2 border-green-200">
        <div className="text-center">
          <div className="text-6xl mb-6">✅</div>
          
          <h2 className="text-2xl font-bold mb-2 text-green-800">You Have Access!</h2>
          
          {owns ? (
            <p className="text-green-700 mb-6">
              🎉 You own this content permanently
            </p>
          ) : (
            <div className="text-green-700 mb-6">
              <p>📅 Rented until:</p>
              <p className="font-bold">{expiryDate.toLocaleString()}</p>
              <p className="text-sm mt-2">
                ({Math.ceil((rentalExpiry * 1000 - Date.now()) / (1000 * 60 * 60 * 24))} days remaining)
              </p>
            </div>
          )}

          <button
            onClick={onSuccess}
            className="bg-green-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-green-700 transition"
          >
            ▶️ Watch Now
          </button>
        </div>
      </div>
    );
  }

  // Payment options
  const rentPrice = video.price;
  const buyPrice = video.price * 5; // Buy is 5x rent price (you can adjust this)

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-8 rounded-2xl border-2 border-blue-200">
      <div className="text-center mb-6">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold mb-2">{video.title}</h2>
        <p className="text-gray-600">Choose your access option</p>
      </div>

      {/* Payment Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Rent Option */}
        <button
          onClick={() => setSelectedOption('rent')}
          className={`p-6 rounded-xl border-2 transition ${
            selectedOption === 'rent'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 bg-white hover:border-blue-300'
          }`}
        >
          <div className="text-3xl mb-2">⏱️</div>
          <h3 className="font-bold text-lg mb-1">Rent</h3>
          <div className="text-3xl font-bold text-blue-600 mb-2">
            ${rentPrice} <span className="text-sm">USDC</span>
          </div>
          <p className="text-sm text-gray-600">24 hours access</p>
        </button>

        {/* Buy Option */}
        <button
          onClick={() => setSelectedOption('buy')}
          className={`p-6 rounded-xl border-2 transition ${
            selectedOption === 'buy'
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-300 bg-white hover:border-purple-300'
          }`}
        >
          <div className="text-3xl mb-2">💎</div>
          <h3 className="font-bold text-lg mb-1">Buy</h3>
          <div className="text-3xl font-bold text-purple-600 mb-2">
            ${buyPrice.toFixed(2)} <span className="text-sm">USDC</span>
          </div>
          <p className="text-sm text-gray-600">Lifetime access</p>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Pay Button */}
      <button
        onClick={handlePayment}
        disabled={isPaying || !account}
        className={`w-full py-4 px-6 rounded-xl font-semibold transition ${
          isPaying || !account
            ? 'bg-gray-400 cursor-not-allowed'
            : selectedOption === 'rent'
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-purple-600 hover:bg-purple-700 text-white'
        }`}
      >
        {isPaying 
          ? 'Processing Payment...' 
          : selectedOption === 'rent'
          ? `Rent for $${rentPrice}`
          : `Buy for $${buyPrice.toFixed(2)}`
        }
      </button>

      {/* Info */}
      <div className="mt-6 text-xs text-gray-500 space-y-1 text-center">
        <p>✓ Secure payment via Base Sepolia</p>
        <p>✓ Payments go directly to creator</p>
        <p>✓ {selectedOption === 'rent' ? 'Rental extends if already rented' : 'Permanent ownership on blockchain'}</p>
      </div>
    </div>
  );
}