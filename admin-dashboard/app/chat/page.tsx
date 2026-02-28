'use client';

import { useState, useRef, useEffect } from 'react';
import Header from '@/components/Header';
import { sendAdminChatMessage } from '@/services/complaintService';
import { ChatMessage } from '@/types/complaint';
import { SendHorizontal, Bot, User, Sparkles } from 'lucide-react';

const SUGGESTIONS = [
    'Show high urgency complaints',
    'Which department has most pending issues?',
    'How many infrastructure complaints are there?',
    'What is the current resolution rate?',
];

function MessageBubble({ message }: { message: ChatMessage }) {
    const isAdmin = message.role === 'admin';
    return (
        <div className={`flex gap-3 ${isAdmin ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1 ${isAdmin ? 'bg-[#1B3A6B]' : 'bg-sky-100'
                }`}>
                {isAdmin
                    ? <User size={15} className="text-white" />
                    : <Bot size={15} className="text-sky-600" />
                }
            </div>
            <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${isAdmin
                    ? 'bg-[#1B3A6B] text-white rounded-tr-sm'
                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-sm shadow-sm'
                }`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{
                    __html: message.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/•/g, isAdmin ? '•' : '<span class="text-sky-500">•</span>')
                }} />
                <p className={`text-xs mt-1.5 ${isAdmin ? 'text-blue-300' : 'text-slate-400'}`}>
                    {new Date(message.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>
        </div>
    );
}

export default function ChatPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '0',
            role: 'assistant',
            content: 'Namaste! I am the ApnaSamadhan AI Assistant for admins.\n\nI can help you analyze complaint data, identify trends, and surface actionable insights. What would you like to know?',
            timestamp: new Date().toISOString(),
        }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (text?: string) => {
        const messageText = text || input.trim();
        if (!messageText || loading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'admin',
            content: messageText,
            timestamp: new Date().toISOString(),
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const reply = await sendAdminChatMessage(messageText, messages);
            const botMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: reply,
                timestamp: new Date().toISOString(),
            };
            setMessages(prev => [...prev, botMsg]);
        } catch {
            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date().toISOString(),
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col">
            <Header title="AI Assistant" subtitle="Ask questions about complaint data — powered by Gemini" />

            <div className="flex-1 flex flex-col p-8 gap-5 max-w-4xl mx-auto w-full">
                {/* Suggestions */}
                {messages.length <= 1 && (
                    <div className="bg-gradient-to-r from-[#1B3A6B] to-[#2A52A0] rounded-xl p-5 text-white">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles size={16} />
                            <p className="font-semibold text-sm">Try asking...</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {SUGGESTIONS.map(s => (
                                <button
                                    key={s}
                                    onClick={() => handleSend(s)}
                                    className="text-left text-sm bg-white/10 hover:bg-white/20 rounded-lg px-3 py-2.5 text-blue-100 transition-colors"
                                >
                                    "{s}"
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Messages */}
                <div className="flex-1 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[300px] max-h-[480px]">
                        {messages.map(msg => (
                            <MessageBubble key={msg.id} message={msg} />
                        ))}
                        {loading && (
                            <div className="flex gap-3">
                                <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center shrink-0">
                                    <Bot size={15} className="text-sky-600" />
                                </div>
                                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                                    <div className="flex gap-1.5 items-center h-5">
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div className="border-t border-slate-200 p-4 flex gap-3">
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
                            placeholder="Ask about complaint data..."
                            disabled={loading}
                            className="flex-1 text-sm border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-sky-300 text-slate-700 placeholder-slate-400"
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={!input.trim() || loading}
                            className="w-11 h-11 rounded-xl bg-[#1B3A6B] text-white flex items-center justify-center hover:bg-[#2A52A0] transition-colors disabled:opacity-40"
                        >
                            <SendHorizontal size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
