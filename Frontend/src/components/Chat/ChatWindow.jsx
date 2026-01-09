import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, MessageSquare } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { readStream } from "../../utils/stream.js";
import { cn } from "../../utils/cn";

export default function ChatWindow({ docId }) {
    const { token, api } = useAuth();
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([]);
    const [streaming, setStreaming] = useState(false);
    const [error, setError] = useState("");
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, streaming]);

    const ask = async (e) => {
        e.preventDefault();
        if (!question || streaming) return;
        setError("");
        setStreaming(true);
        setMessages((m) => [...m, { role: "user", text: question }]);
        const currentQuestion = question;
        setQuestion("");

        try {
            const resp = await fetch(`${api.baseUrl}/api/chat/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ doc_id: Number(docId), question: currentQuestion }),
            });
            if (!resp.ok) throw new Error("Chat request failed");

            let buffer = "";
            let isFirstChunk = true;
            for await (const chunk of readStream(resp.body)) {
                buffer += chunk;
                setMessages((m) => {
                    const next = [...m];
                    const last = next[next.length - 1];
                    if (isFirstChunk && (!last || last.role !== "assistant")) {
                        return [...next, { role: "assistant", text: buffer }];
                    }
                    if (last && last.role === "assistant") {
                        last.text = buffer;
                        return [...next];
                    }
                    return next;
                });
                isFirstChunk = false;
            }
        } catch (err) {
            setError(err.message || "Chat failed");
        } finally {
            setStreaming(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
                <div className="p-2 bg-[#7c77c9]/10 text-[#7c77c9] rounded-lg">
                    <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                    <h2 className="font-semibold text-slate-800 text-sm">Legal Assistant</h2>
                    <p className="text-xs text-slate-500">Ask questions about this contract</p>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-60">
                        <Bot className="w-12 h-12 text-slate-300 mb-3" />
                        <p className="text-sm font-medium text-slate-500">How can I help you with this document?</p>
                        <p className="text-xs text-slate-400 mt-1">Try asking about liabilities or termination clauses.</p>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} className={cn("flex gap-4", msg.role === "user" ? "flex-row-reverse" : "flex-row")}>
                        <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border shadow-sm",
                            msg.role === "user" ? "bg-white border-slate-200 text-slate-600" : "bg-[#7c77c9] border-[#7c77c9] text-white"
                        )}>
                            {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>
                        <div className={cn(
                            "max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-wrap shadow-sm",
                            msg.role === "user"
                                ? "bg-[#7c77c9] text-white rounded-tr-none"
                                : "bg-white border border-slate-200 text-slate-700 rounded-tl-none"
                        )}>
                            {msg.text}
                        </div>
                    </div>
                ))}

                {streaming && (
                    <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-[#7c77c9] flex items-center justify-center shrink-0">
                            <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5 h-12">
                            <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce" />
                            <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce delay-150" />
                            <span className="w-2 h-2 rounded-full bg-slate-300 animate-bounce delay-300" />
                        </div>
                    </div>
                )}

                {error && <div className="text-center text-xs text-red-500 bg-red-50 p-2 rounded border border-red-100">{error}</div>}
            </div>

            {/* Input */}
            <div className="p-4 bg-white border-t border-slate-100">
                <form onSubmit={ask} className="relative flex items-center gap-2">
                    <input
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#7c77c9] focus:ring-1 focus:ring-[#7c77c9]/20 transition-all hover:bg-white"
                        placeholder="Type your legal question..."
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        disabled={streaming}
                    />
                    <button
                        className="p-3 bg-[#7c77c9] hover:bg-[#6c67b9] text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                        type="submit"
                        disabled={streaming || !question.trim()}
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </div>
        </div>
    );
}
