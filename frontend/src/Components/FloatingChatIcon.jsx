import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import SidebarChat from './SidebarChat';

export default function FloatingChatIcon() {
  const [isChatOpen, setIsChatOpen] = useState(false);

  const toggleChat = () => {
    setIsChatOpen(!isChatOpen);
  };

  return (
    <>
      {/* Floating Chat Icon */}
      <div className="fixed right-4 bottom-20 z-30">
        <button
          onClick={toggleChat}
          className={`w-14 h-14 rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${
            isChatOpen 
              ? 'bg-red-500 hover:bg-red-600' 
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
          title={isChatOpen ? "Close Chat" : "Open Chat"}
        >
          {isChatOpen ? (
            <X className="w-6 h-6 text-white mx-auto" />
          ) : (
            <MessageSquare className="w-6 h-6 text-white mx-auto" />
          )}
        </button>
        
        {/* Notification Badge */}
        {!isChatOpen && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">1</span>
          </div>
        )}
      </div>

      {/* Sidebar Chat */}
      <SidebarChat 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
      />
    </>
  );
}
