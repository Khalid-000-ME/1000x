'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { HomeIcon, ChatBubbleLeftRightIcon, UserCircleIcon } from '@heroicons/react/24/outline';

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnectWallet = () => {
    setIsConnecting(true);
    // Simulate wallet connection
    setTimeout(() => {
      setIsConnecting(false);
      alert('Wallet connection would happen here');
    }, 1000);
  };

  const navItems = [
    { name: 'Home', path: '/', icon: HomeIcon },
    { name: 'Chat', path: '/chat', icon: ChatBubbleLeftRightIcon },
  ];

  return (
    <nav className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white/80 backdrop-blur-md rounded-full shadow-lg p-2 flex items-center space-x-4 z-50">
      {navItems.map((item) => (
        <button
          key={item.name}
          onClick={() => router.push(item.path)}
          className={`p-3 rounded-full flex items-center justify-center ${
            pathname === item.path ? 'bg-blue-100 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
          }`}
          aria-label={item.name}
        >
          <item.icon className="h-6 w-6" />
        </button>
      ))}
      
      <div className="h-8 w-px bg-gray-200 mx-1"></div>
      
      <button
        onClick={handleConnectWallet}
        disabled={isConnecting}
        className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
      >
        {isConnecting ? (
          <>
            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Connecting...
          </>
        ) : (
          <>
            <UserCircleIcon className="h-5 w-5" />
            <span>Connect Wallet</span>
          </>
        )}
      </button>
    </nav>
  );
}
