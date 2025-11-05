import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, User, Clock } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

interface ChatMessage {
  id: string;
  type: 'user' | 'agent' | 'system';
  message: string;
  timestamp: Date;
  sender?: string;
}

interface LiveChatProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LiveChat({ isOpen, onClose }: LiveChatProps) {
  const { t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [agentName] = useState('Sarah');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initialize chat with welcome message
      const welcomeMessage: ChatMessage = {
        id: '1',
        type: 'system',
        message: t('chat.welcome') || 'Welcome to Stability Treuhand support! How can we help you today?',
        timestamp: new Date()
      };
      
      setMessages([welcomeMessage]);
      
      // Simulate connection after 2 seconds
      setTimeout(() => {
        setIsConnected(true);
        const agentMessage: ChatMessage = {
          id: '2',
          type: 'agent',
          message: t('chat.agentConnected') || `Hello! I'm ${agentName} from Stability Treuhand. I'm here to help you with any questions about our platform, trading, or account services.`,
          timestamp: new Date(),
          sender: agentName
        };
        setMessages(prev => [...prev, agentMessage]);
      }, 2000);
    }
  }, [isOpen, messages.length, t, agentName]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim() || !isConnected) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate agent response
    setTimeout(() => {
      setIsTyping(false);
      const agentResponse = generateAgentResponse(inputMessage);
      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        message: agentResponse,
        timestamp: new Date(),
        sender: agentName
      };
      setMessages(prev => [...prev, agentMessage]);
    }, 1500 + Math.random() * 2000);
  };

  const generateAgentResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('account') || lowerMessage.includes('login')) {
      return 'I can help you with account-related issues. Are you having trouble logging in or accessing specific features? Please provide more details about the issue you\'re experiencing.';
    }
    
    if (lowerMessage.includes('trading') || lowerMessage.includes('trade')) {
      return 'For trading-related questions, I\'m here to help! Are you looking for information about placing orders, market hours, fees, or something else specific to trading?';
    }
    
    if (lowerMessage.includes('kyc') || lowerMessage.includes('verification')) {
      return 'KYC verification is important for account security. Are you having issues uploading documents or checking your verification status? I can guide you through the process.';
    }
    
    if (lowerMessage.includes('deposit') || lowerMessage.includes('withdrawal')) {
      return 'I can assist with deposit and withdrawal questions. Are you looking for information about supported payment methods, processing times, or minimum amounts?';
    }
    
    if (lowerMessage.includes('fee') || lowerMessage.includes('cost')) {
      return 'I\'d be happy to explain our fee structure. What specific fees are you interested in learning about - trading fees, withdrawal fees, or account maintenance fees?';
    }
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
      return 'Hello! Thank you for contacting Stability Treuhand support. How can I assist you today?';
    }
    
    return 'Thank you for your message. I understand you need assistance. Could you please provide more details about your specific question or concern so I can better help you?';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 w-80 h-96 bg-slate-900 rounded-2xl border border-white/10 shadow-2xl flex flex-col z-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-t-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-5 h-5 text-white" />
          <div>
            <h3 className="text-white font-semibold">{t('contact.liveChat')}</h3>
            <div className="flex items-center gap-2 text-blue-100 text-xs">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-yellow-400'}`} />
              {isConnected ? (
                <span>{agentName} - Online</span>
              ) : (
                <span>Connecting...</span>
              )}
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:bg-white/20 p-1 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] ${
              message.type === 'user' 
                ? 'bg-blue-600 text-white rounded-2xl rounded-br-md' 
                : message.type === 'system'
                ? 'bg-slate-700 text-slate-300 rounded-lg'
                : 'bg-slate-800 text-white rounded-2xl rounded-bl-md'
            } p-3`}>
              {message.type === 'agent' && (
                <div className="flex items-center gap-2 mb-2">
                  <User className="w-3 h-3" />
                  <span className="text-xs text-slate-400">{message.sender}</span>
                </div>
              )}
              <p className="text-sm">{message.message}</p>
              <div className="flex items-center justify-end gap-1 mt-2">
                <Clock className="w-3 h-3 opacity-50" />
                <span className="text-xs opacity-50">{formatTime(message.timestamp)}</span>
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-white rounded-2xl rounded-bl-md p-3 max-w-[80%]">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-3 h-3" />
                <span className="text-xs text-slate-400">{agentName}</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={isConnected ? "Type your message..." : "Connecting..."}
            disabled={!isConnected}
            className="flex-1 bg-slate-800 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            onClick={handleSendMessage}
            disabled={!isConnected || !inputMessage.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white p-2 rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        
        <div className="text-xs text-slate-400 mt-2 text-center">
          Press Enter to send • support@stability-power-banking.com
        </div>
      </div>
    </div>
  );
}
