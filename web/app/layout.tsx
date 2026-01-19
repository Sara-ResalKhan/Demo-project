import type { Metadata } from "next";
import { ThirdwebProvider } from "thirdweb/react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "x402 Video Platform",
  description: "Decentralized video streaming with IPFS and USDC payments",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <ThirdwebProvider>
          
          {/* Navigation Bar */}
          <nav className="bg-white shadow-md border-b">
            <div className="max-w-7xl mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                
                {/* Logo/Brand */}
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🎬</span>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Video Platform
                  </span>
                </div>

                {/* Navigation Links */}
                <div className="flex items-center gap-6">
                  <Link 
                    href="/" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition"
                  >
                    Home
                  </Link>
                  
                  <Link 
                    href="/videos" 
                    className="text-gray-700 hover:text-blue-600 font-medium transition flex items-center gap-2"
                  >
                    <span>🎬</span>
                    <span>Videos</span>
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          {/* Page Content */}
          {children}
        </ThirdwebProvider>
      </body>
    </html>
  );
}
