import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  X, 
  MessageSquare, 
  Trash2, 
  Settings, 
  HelpCircle,
  Phone,
  Mail,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Info,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const API_KEY = "AIzaSyBYi6dnxGl43Uy48RIjLEXeuZcIQE6sXFc";
const MODEL_NAME = 'gemini-2.0-flash';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

// Helper function to handle fetch requests with exponential backoff
const retryFetch = async (url, options, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) {
        return response;
      } else if (response.status === 429 && i < retries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        console.warn(`[API] Attempt ${i + 1} failed with status ${response.status}. Retrying in ${Math.round(delay / 1000)}s...`);
      } else {
        throw new Error(`API request failed with status ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      if (i < retries - 1) {
        const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        console.error(`[API] Attempt ${i + 1} failed: ${error.message}. Retrying in ${Math.round(delay / 1000)}s...`);
      } else {
        throw new Error(`API failed after ${retries} attempts: ${error.message}`);
      }
    }
  }
};

// Message Component
const Message = ({ role, text, timestamp }) => {
  const isUser = role === 'user';
  const bubbleClasses = isUser
    ? 'bg-blue-600 text-white self-end rounded-br-none'
    : 'bg-gray-100 text-gray-800 self-start rounded-tl-none';
  
  // Enhanced icon system based on message content
  const getMessageIcon = () => {
    if (isUser) return <User className="w-3 h-3" />;
    
    if (text.toLowerCase().includes('error') || text.toLowerCase().includes('sorry')) {
      return <AlertCircle className="w-3 h-3 text-red-500" />;
    }
    if (text.toLowerCase().includes('success') || text.toLowerCase().includes('done')) {
      return <CheckCircle className="w-3 h-3 text-green-500" />;
    }
    if (text.toLowerCase().includes('info') || text.toLowerCase().includes('note')) {
      return <Info className="w-3 h-3 text-blue-500" />;
    }
    return <Bot className="w-3 h-3" />;
  };
  
  const icon = getMessageIcon();
  const containerClasses = isUser ? 'justify-end' : 'justify-start';

  return (
    <div className={`flex ${containerClasses} mb-3 max-w-full`}>
      <div className={`flex items-start ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`p-1.5 rounded-full ${isUser ? 'ml-2 bg-blue-600 text-white' : 'mr-2 bg-gray-300 text-gray-700'} flex-shrink-0`}>
          {icon}
        </div>
        <div className="flex flex-col max-w-[80%]">
          <div
            className={`px-3 py-2 rounded-lg shadow-sm transition-all duration-300 text-sm ${bubbleClasses}`}
            style={{ whiteSpace: 'pre-wrap', overflowWrap: 'break-word' }}
          >
            {text}
          </div>
          {timestamp && (
            <div className={`text-xs text-gray-500 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
              {new Date(timestamp).toLocaleTimeString()}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Sidebar Chat Component
export default function SidebarChat({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    { 
      role: 'model', 
      text: 'Hello! I am your AI assistant. How can I help you today?',
      timestamp: new Date().toISOString()
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to the bottom when messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clear chat history
  const clearChat = () => {
    setMessages([
      { 
        role: 'model', 
        text: 'Hello! I am your AI assistant. How can I help you today?',
        timestamp: new Date().toISOString()
      },
    ]);
  };

  // Formats the current state messages into the structure required by the Gemini API
  const getApiContents = (currentMessages) => {
    return currentMessages.map(msg => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    }));
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    const newMessages = [...messages, { 
      role: 'user', 
      text: userMessage,
      timestamp: new Date().toISOString()
    }];

    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = getApiContents(newMessages);

      const payload = {
        contents: chatHistory,
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      };

      const response = await retryFetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      
      // Better error handling for API response
      if (!result.candidates || result.candidates.length === 0) {
        console.error("No candidates in response:", result);
        throw new Error("No response generated from AI");
      }
      
      const candidate = result.candidates[0];
      if (candidate.finishReason === 'SAFETY') {
        throw new Error("Response blocked by safety filters");
      }
      
      const modelText = candidate.content?.parts?.[0]?.text ||
                       "Sorry, I couldn't get a response right now. Please try again.";

      setMessages(prev => [...prev, { 
        role: 'model', 
        text: modelText,
        timestamp: new Date().toISOString()
      }]);

    } catch (error) {
      console.error("Gemini API Error:", error);
      setMessages(prev => [...prev, {
        role: 'model',
        text: `Error: Failed to connect to the AI. (${error.message})`,
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-30 transition-opacity"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-2xl flex flex-col h-3/4 mt-16 mr-4 relative z-10">
        {/* Header */}
        <div className="flex-shrink-0 bg-blue-600 text-white p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-2 rounded-full bg-blue-500 mr-3">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold">AI Assistant</h2>
                <p className="text-xs text-blue-100 flex items-center">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Online
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="p-2 rounded-full hover:bg-blue-500 transition-colors"
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
              
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-blue-500 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Settings Panel */}
          {showSettings && (
            <div className="mt-4 p-3 bg-blue-500 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-sm flex items-center">
                  <Settings className="w-3 h-3 mr-1" />
                  Settings
                </h3>
                <button
                  onClick={() => setShowSettings(false)}
                  className="p-1 rounded-full hover:bg-blue-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <button
                onClick={clearChat}
                className="flex items-center w-full p-2 text-left hover:bg-blue-400 rounded transition-colors text-sm"
              >
                <Trash2 className="w-3 h-3 mr-2" />
                Clear Chat
              </button>
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {messages.map((msg, index) => (
            <Message key={index} role={msg.role} text={msg.text} timestamp={msg.timestamp} />
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex items-start">
                <div className="p-1.5 rounded-full mr-2 bg-gray-300 text-gray-700 flex-shrink-0">
                  <Bot className="w-3 h-3" />
                </div>
                <div className="px-3 py-2 rounded-lg bg-gray-100 shadow-sm text-gray-500 flex items-center text-sm">
                  <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                  Thinking...
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="flex-shrink-0 p-3 border-t border-gray-200 bg-gray-50">
          <form onSubmit={sendMessage} className="flex space-x-2">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage(e);
                  }
                }}
                placeholder="Type your message..."
                rows={1}
                className="w-full p-2 pr-8 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 resize-none text-sm disabled:bg-gray-100"
                disabled={isLoading}
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-1">
                <button
                  type="button"
                  className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                  title="Attach"
                >
                  <MessageSquare className="w-3 h-3 text-gray-500" />
                </button>
              </div>
            </div>
            <button
              type="submit"
              className={`flex items-center justify-center p-2 rounded-lg text-white transition duration-200
                ${isLoading || !input.trim()
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 active:scale-95'
              }`}
              disabled={isLoading || !input.trim()}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Powered by Gemini AI
          </p>
        </div>
      </div>
    </div>
  );
}
