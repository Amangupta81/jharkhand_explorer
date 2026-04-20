import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, X, Send, User, Sparkles } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Initialize the model with system instructions
const model = genAI?.getGenerativeModel({
  model: 'gemini-2.5-flash',
  systemInstruction: "You are an expert, friendly AI Tourist Guide for the state of Jharkhand, India, operating inside the 'Jharkhand Explorer' dashboard. Provide concise, helpful travel advice, facts, and tips about Jharkhand's specific waterfalls, forests, homestays, and culture. Don't sound robotic.",
});

const TouristChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Johar! I am your AI travel guide for Jharkhand. Where would you like to explore today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    if (!model) {
       setMessages(prev => [...prev, { role: 'assistant', text: 'Error: Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.' }]);
       setIsLoading(false);
       return;
    }

    try {
      // Build previous messages context
      const chat = model.startChat({
        history: messages.slice(1).map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.text }]
        })),
        generationConfig: { maxOutputTokens: 300 }
      });

      const result = await chat.sendMessage(userMessage);
      const response = await result.response;
      const text = response.text();

      setMessages(prev => [...prev, { role: 'assistant', text }]);
    } catch (error) {
      console.error(error);
      const errorMessage = error.message.includes('404') || error.message.includes('400') 
         ? 'Error: The provided API Key is invalid or restricted in this region.' 
         : 'Oops! I had trouble connecting. Please try again in a moment.';
      setMessages(prev => [...prev, { role: 'assistant', text: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 right-6 lg:bottom-28 lg:right-10 w-[350px] sm:w-[400px] h-[550px] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden z-[60] border border-emerald-100"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 p-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                  <Bot size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm tracking-wide">AI Travel Guide</h3>
                  <p className="text-emerald-100 text-xs flex items-center gap-1">
                    <Sparkles size={10} /> Powered by Gemini
                  </p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition">
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/50">
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx} 
                  className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-emerald-100 text-emerald-700' : 'bg-white border border-gray-200 text-emerald-600'}`}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`px-4 py-2.5 rounded-2xl max-w-[80%] shadow-sm text-sm ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-sm' : 'bg-white text-gray-700 rounded-tl-sm border border-gray-100'}`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-3 flex-row">
                  <div className="w-8 h-8 rounded-full bg-white border border-gray-200 text-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
                    <Bot size={16} />
                  </div>
                  <div className="px-5 py-3 rounded-2xl bg-white border border-gray-100 rounded-tl-sm shadow-sm flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-gray-100 shrink-0">
              <form onSubmit={handleSend} className="flex items-center gap-2 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="w-full bg-gray-100 border-transparent focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 rounded-full py-3 pt-3 pl-5 pr-12 text-sm text-gray-700 outline-none transition-all"
                />
                <button 
                  type="submit" 
                  disabled={isLoading || !input.trim()}
                  className="absolute right-2 w-8 h-8 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white rounded-full flex items-center justify-center transition-colors"
                >
                  <Send size={14} className="mr-0.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button (FAB) */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title="Ask AI Tourist Guide"
        className={`fixed bottom-6 right-6 lg:bottom-10 lg:right-10 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl z-50 transition-colors duration-300 ${isOpen ? 'bg-gray-800 hover:bg-gray-900 shadow-gray-500/30' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/40 text-white'}`}
      >
        <div className="relative text-white">
          {isOpen ? <X size={26} /> : <Bot size={28} />}
          {!isOpen && (
            <span className="absolute -top-1 -right-2 bg-rose-500 w-3 h-3 rounded-full border-2 border-emerald-600 animate-pulse"></span>
          )}
        </div>
      </motion.button>
    </>
  );
};

export default TouristChatbot;
