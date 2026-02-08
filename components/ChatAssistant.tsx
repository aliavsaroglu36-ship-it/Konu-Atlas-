
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Student } from '../types';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface ChatAssistantProps {
  student: Student;
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ student }) => {
  const [displayState, setDisplayState] = useState<'chat' | 'floating' | 'minimized'>('floating');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (displayState === 'chat' && messages.length === 0) {
      setMessages([{
        role: 'model',
        text: `Selam ${student.fullName.split(' ')[0]}! 🤓 Ben Atlas Can. YKS yolculuğunda seninleyim! Konu Atlası'ndaki durumun nasıl? Bugün hangi dersi hallediyoruz? Strateji mi belirleyelim yoksa moral mi depolayalım?`
      }]);
    }
    scrollToBottom();
  }, [displayState, messages, student.fullName]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages, { role: 'user', text: userMessage }].map(m => ({
          parts: [{ text: m.text }],
          role: m.role
        })),
        config: {
          systemInstruction: `Sen, "Konu Atlası" uygulamasının içinde yaşayan, gözlüklü, çalışkan, enerjik ve sempatik bir öğrenci asistanı olan Atlas Can'sın. 
          Dilin samimi, destekleyici ve motive edicidir. YKS (TYT ve AYT) konularına tamamen hakimsin. 
          Öğrenciye rehberlik yap, strateji sun, alternatif çalışma yöntemleri (Pomodoro, sarmal tekrar vb.) öner. 
          Öğrencinin ismi: ${student.fullName}. Cevaplarında maddeler ve emoji kullanarak okunabilirliği artır. 
          Öğrenciyi Konu Atlası'ndaki tablolarını güncellemesi için teşvik et.`
        }
      });

      const modelText = response.text || "Şu an bağlantıda bir sorun yaşıyorum ama hemen döneceğim! 🤓";
      setMessages(prev => [...prev, { role: 'model', text: modelText }]);
    } catch (error) {
      console.error("AI Hatası:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Ufak bir teknik aksaklık oldu, tekrar dener misin? 🤓" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed top-24 right-0 z-[999] flex flex-col items-end pointer-events-none">
      
      {/* 1. MINIMIZED STATE (Sadece kenarda küçük bir sekme) */}
      {displayState === 'minimized' && (
        <button 
          onClick={() => setDisplayState('floating')}
          className="pointer-events-auto flex items-center gap-2 bg-blue-600 text-white pl-4 pr-2 py-3 rounded-l-2xl shadow-2xl border-y border-l border-blue-400 hover:pl-6 transition-all duration-300 group"
        >
          <span className="font-black text-[10px] uppercase tracking-widest italic group-hover:mr-2">Atlas Can</span>
          <span className="text-lg animate-float">🤓</span>
        </button>
      )}

      {/* 2. FLOATING STATE (Hareketli Kafa ve Tooltip) */}
      {displayState === 'floating' && (
        <div className="mr-8 flex items-center gap-4 transition-all duration-500 animate-in slide-in-from-right-10 pointer-events-auto relative group">
          {/* Tooltip */}
          <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl shadow-xl border border-blue-100 animate-float">
            <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter italic">
              Yardıma ihtiyacın olursa buradayım 🤓
            </p>
            <div className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-3 h-3 bg-white border-r border-t border-blue-100 rotate-45"></div>
          </div>

          {/* Floating Avatar Button */}
          <div className="relative">
            <button 
              onClick={() => setDisplayState('chat')}
              className="w-20 h-20 bg-white rounded-full shadow-[0_20px_50px_rgba(37,99,235,0.3)] border-4 border-blue-600 flex items-center justify-center overflow-hidden hover:scale-110 transition-all active:scale-95 animate-float relative"
            >
              <div className="absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <svg className="w-14 h-14 text-slate-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="8" r="4" />
                <path d="M18 21v-2a4 4 0 0 0-4-4H10a4 4 0 0 0-4 4v2" />
                <path d="M10 8h4" className="text-blue-600" strokeWidth="2" />
                <circle cx="9" cy="8" r="1.5" fill="black" />
                <circle cx="15" cy="8" r="1.5" fill="black" />
                <path d="M8 8c0 1 1 2 2 2h4c1 0 2-1 2-2" stroke="blue" />
              </svg>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-emerald-500 border-4 border-white rounded-full live-indicator shadow-lg"></div>
            </button>
            
            {/* Minimize (X) Button for Floating state */}
            <button 
              onClick={(e) => { e.stopPropagation(); setDisplayState('minimized'); }}
              className="absolute -top-1 -left-1 w-6 h-6 bg-slate-900 text-white rounded-full flex items-center justify-center text-[10px] font-black border-2 border-white hover:bg-red-500 transition-colors shadow-lg"
              title="Gizle"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 3. CHAT WINDOW STATE */}
      {displayState === 'chat' && (
        <div className="mr-8 pointer-events-auto w-85 sm:w-96 bg-white/95 backdrop-blur-2xl rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.2)] border border-white overflow-hidden flex flex-col h-[600px] animate-in slide-in-from-right-10 fade-in duration-500">
          <div className="p-8 bg-slate-900 text-white flex justify-between items-center relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>
            </div>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center font-black italic shadow-lg border border-blue-400">AC</div>
              <div>
                <h3 className="font-black text-lg uppercase tracking-tighter italic leading-none">Atlas Can</h3>
                <p className="text-[9px] text-blue-400 font-black uppercase tracking-[0.2em] mt-1">YKS Strateji Asistanı 🤓</p>
              </div>
            </div>
            <button 
              onClick={() => setDisplayState('floating')} 
              className="w-10 h-10 rounded-xl bg-white/10 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center font-black relative z-10"
              title="Küçült"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-slate-50/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-5 rounded-3xl font-bold text-[13px] leading-relaxed shadow-sm ${
                  m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white text-slate-900 border border-slate-100 rounded-tl-none italic'
                }`}>
                  {m.text.split('\n').map((line, idx) => (
                    <p key={idx} className={`${line.startsWith('*') || line.startsWith('-') ? 'ml-2 mb-1' : 'mb-2'}`}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-5 rounded-3xl rounded-tl-none border border-slate-100 shadow-sm flex gap-1.5">
                  <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-6 bg-white border-t border-slate-100">
            <div className="flex gap-3 bg-slate-50 p-3 rounded-[2rem] border-2 border-slate-100 focus-within:border-blue-600 focus-within:bg-white transition-all shadow-inner">
              <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Atlas Can'a bir şey sor... 🤓"
                className="flex-1 bg-transparent border-none outline-none px-3 font-bold text-slate-900 text-sm"
              />
              <button 
                onClick={handleSendMessage}
                disabled={isLoading}
                className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition-all shadow-xl active:scale-90 disabled:opacity-50"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
            <p className="text-[9px] text-center text-slate-400 font-black uppercase tracking-[0.3em] mt-4 italic">Konu Atlası ile zirveye! 🚀</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatAssistant;
