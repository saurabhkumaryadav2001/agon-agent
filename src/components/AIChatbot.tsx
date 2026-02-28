import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  X, 
  Send, 
  Mic, 
  Image as ImageIcon, 
  User,
  Loader2,
  Volume2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const CHATBOT_API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  imageUrl?: string;
  isVoice?: boolean;
}

interface AIChatbotProps {
  position?: 'left' | 'right';
}

export default function AIChatbot({ position = 'right' }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      type: 'ai',
      content: 'Hello! I\'m your AI study assistant powered by GPT. Ask me anything - Physics, Chemistry, Math, Biology, exam prep, or general questions. I provide accurate, detailed answers. You can type or share images of your questions!',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const selectedFileRef = useRef<File | null>(null);
  const sessionIdRef = useRef<string>(`session-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Real AI response from OpenAI via backend
  const getAIResponse = async (userMessage: string, imageFile?: File | null): Promise<string> => {
    setIsLoading(true);
    try {
      // Image analysis: send image to backend
      if (imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('message', userMessage || 'What is in this image? Explain or solve it.');
        formData.append('sessionId', sessionIdRef.current);

        const res = await fetch(`${CHATBOT_API}/chatbot/analyze-image`, {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || err.error || `API error: ${res.status}`);
        }
        const data = await res.json();
        return data.response || 'No response received.';
      }

      // Text chat: send message to backend
      const res = await fetch(`${CHATBOT_API}/chatbot/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          sessionId: sessionIdRef.current,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || err.error || `API error: ${res.status}`);
      }
      const data = await res.json();
      return data.response || 'No response received.';
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Something went wrong.';
      if (msg.includes('Chatbot unavailable') || msg.includes('OPENAI_API_KEY')) {
        return 'AI chatbot is not configured. Please add OPENAI_API_KEY to the server .env file.';
      }
      return `Sorry, I couldn't get a response right now. Please try again.\n\n(Error: ${msg})`;
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() && !selectedImage) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputText,
      timestamp: new Date(),
      imageUrl: selectedImage || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    const imageFile = selectedFileRef.current;
    setSelectedImage(null);
    selectedFileRef.current = null;

    // Get AI response from real API
    const aiResponse = await getAIResponse(userMessage.content, imageFile);
    
    const aiMessage: Message = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      content: aiResponse,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMessage]);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      selectedFileRef.current = file;
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Simulate voice-to-text conversion
        setInputText('Voice message: "Explain Newton\'s laws of motion with examples"');
        setIsRecording(false);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopVoiceRecording = () => {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());
  };

  const speakMessage = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  };

  const quickQuestions = [
    'Explain Newton\'s 1st Law',
    'Balance this equation: H₂ + O₂ → H₂O',
    'Solve: x² - 5x + 6 = 0',
    'What is photosynthesis?'
  ];

  return (
    <>
      {/* Chat Button - Fixed Side Bottom */}
      {!isOpen && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => setIsOpen(true)}
          className={`fixed bottom-6 z-40 bg-gradient-to-r from-violet-600 to-purple-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 ${position === 'left' ? 'left-6' : 'right-6'}`}
          title="AI Study Assistant"
        >
          <div className="relative">
            <Bot className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse" />
          </div>
        </motion.button>
      )}

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className={`fixed bottom-24 z-[60] bg-white rounded-2xl shadow-2xl overflow-hidden transition-all duration-300 flex flex-col ${position === 'left' ? 'left-6' : 'right-6'} ${
              isMinimized ? 'w-72 h-12' : 'w-80 h-[60vh] min-h-[400px] max-h-[500px]'
            }`}
          >
            {/* Header */}
            <div className="flex-shrink-0 bg-gradient-to-r from-violet-600 to-purple-600 text-white p-3 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <Bot className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">AI Assistant</h3>
                  <p className="text-xs text-purple-200">Online</p>
                </div>
              </div>
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
                {/* Messages Area - scrollable */}
                <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-3 bg-gray-50">
                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] ${message.type === 'user' ? 'flex-row-reverse' : ''} flex items-start space-x-2`}>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          message.type === 'user' ? 'bg-emerald-500' : 'bg-violet-500'
                        }`}>
                          {message.type === 'user' ? <User className="w-3 h-3 text-white" /> : <Bot className="w-3 h-3 text-white" />}
                        </div>
                        <div className={`p-2 rounded-xl ${
                          message.type === 'user' 
                            ? 'bg-emerald-500 text-white rounded-tr-none' 
                            : 'bg-white shadow-sm rounded-tl-none'
                        }`}>
                          {message.imageUrl && (
                            <img 
                              src={message.imageUrl} 
                              alt="Shared" 
                              className="max-w-full h-32 object-cover rounded-lg mb-2"
                            />
                          )}
                          <p className="text-sm whitespace-pre-line">{message.content}</p>
                          {message.type === 'ai' && (
                            <button
                              onClick={() => speakMessage(message.content)}
                              className="mt-2 text-violet-500 hover:text-violet-700"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex items-center space-x-2 text-gray-500">
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span className="text-sm">AI is thinking...</span>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Questions */}
                {messages.length < 3 && (
                  <div className="flex-shrink-0 px-4 py-2 bg-gray-50 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Quick Questions:</p>
                    <div className="flex flex-wrap gap-2">
                      {quickQuestions.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => { setInputText(q); }}
                          className="px-3 py-1.5 bg-white border border-gray-200 rounded-full text-xs text-gray-600 hover:border-violet-400 hover:text-violet-600 transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Input Area - always visible at bottom */}
                <div className="flex-shrink-0 p-3 bg-white border-t-2 border-gray-200">
                  {/* Image Preview */}
                  {selectedImage && (
                    <div className="mb-3 relative inline-block">
                      <img src={selectedImage} alt="Selected" className="h-16 w-16 object-cover rounded-lg" />
                      <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                      >
                        ×
                      </button>
                    </div>
                  )}

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                      title="Attach Image"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageSelect}
                      accept="image/*"
                      className="hidden"
                    />

                    <button
                      onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                      className={`p-2 rounded-lg transition-colors ${
                        isRecording 
                          ? 'text-red-500 bg-red-50 animate-pulse' 
                          : 'text-gray-400 hover:text-violet-600 hover:bg-violet-50'
                      }`}
                      title={isRecording ? 'Stop Recording' : 'Voice Input'}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder={isRecording ? 'Recording...' : 'Type your question...'}
                      className="flex-1 min-w-0 px-3 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-violet-500 text-sm bg-white"
                      aria-label="Chat input"
                    />

                    <button
                      onClick={handleSend}
                      disabled={(!inputText.trim() && !selectedImage) || isLoading}
                      className="p-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>

                  {isRecording && (
                    <p className="text-xs text-red-500 mt-2 text-center animate-pulse">
                      Recording... Click mic to stop
                    </p>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
