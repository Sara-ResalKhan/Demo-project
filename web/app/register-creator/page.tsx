import CreatorRegistration from '@/components/CreatorRegistration';
import { ConnectButton } from 'thirdweb/react';
import { createThirdwebClient } from 'thirdweb';

const client = createThirdwebClient({
  clientId: process.env.NEXT_PUBLIC_THIRDWEB_CLIENT_ID!,
});

export default function RegisterCreatorPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4">Become a Creator</h1>
          <p className="text-gray-600 mb-6">
            Register on-chain and start monetizing your content
          </p>
          <ConnectButton client={client} />
        </div>
        
        <CreatorRegistration />
      </div>
    </div>
  );
}