"use client";

import { useEffect, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { ProductCard } from "@/components/products/product-card";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Product } from "@/types";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  products?: Product[];
  isWelcome?: boolean;
};

export function CreonestAssistant() {
  const { data: session } = authClient.useSession();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: "assistant",
    content: "Hi! Ask me anything about CreoNest, or tell me what kind of digital product you need.",
    isWelcome: true,
  }]);
  const [error, setError] = useState("");
  const userName = session?.user.name.trim();
  const welcomeMessage = userName
    ? `Hi, ${userName}! Welcome to CreoNest. Ask me anything about CreoNest, or tell me what kind of digital product you need.`
    : "Hi! Ask me anything about CreoNest, or tell me what kind of digital product you need.";

  useEffect(() => {
    const openPanel = () => setOpen(true);
    window.addEventListener("open-creonest-assistant", openPanel);
    return () => window.removeEventListener("open-creonest-assistant", openPanel);
  }, []);

  async function ask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = query.trim();
    if (!message || loading) return;

    const history = messages.slice(-10).map(({ role, content, isWelcome }) => ({
      role,
      content: isWelcome ? welcomeMessage : content,
    }));
    setMessages((current) => [...current, { role: "user", content: message }]);
    setQuery("");
    setLoading(true);
    setError("");

    try {
      const result = await apiFetch<{ message: string; products: Product[] }>("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, history }),
      });
      setMessages((current) => [...current, {
        role: "assistant",
        content: result.message,
        products: result.products,
      }]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "CreoNest Assistant couldn't reply.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Ask CreoNest Assistant"
        title="Ask CreoNest Assistant"
        className="brutal-button fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-full shadow-lg"
      >
        <Bot size={20} />
      </button>
      {open ? (
        <aside className="fixed bottom-[76px] right-5 z-[70] flex max-h-[70vh] w-[min(380px,calc(100vw-40px))] flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl">
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--border)] pb-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Bot className="text-[var(--accent)]" size={19} />
              CreoNest Assistant
            </h2>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close CreoNest Assistant"
              className="grid size-8 place-items-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              <X size={18} />
            </button>
          </div>
          <div aria-live="polite" className="mt-4 min-h-36 flex-1 space-y-4 overflow-y-auto pr-1">
            {messages.map((entry, index) => (
              <div key={`${entry.role}-${index}`} className={`flex flex-col gap-3 ${entry.role === "user" ? "items-end" : "items-start"}`}>
                <p className={`max-w-[90%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${entry.role === "user" ? "bg-[var(--accent)] text-white" : "bg-[var(--surface-2)] text-[var(--text)]"}`}>
                  {entry.isWelcome ? welcomeMessage : entry.content}
                </p>
                {entry.products?.map((product) => (
                  <div key={product._id} className="w-full">
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            ))}
            {loading ? <p className="text-sm text-[var(--muted)]">CreoNest Assistant is thinking...</p> : null}
          </div>
          {error ? <p role="alert" className="mt-2 text-sm text-[var(--accent)]">{error}</p> : null}
          <form onSubmit={ask} className="mt-4 flex shrink-0 gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={1000}
              disabled={loading}
              placeholder="Ask a question or find a product..."
              className="h-11 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-60"
            />
            <button
              aria-label="Send message"
              disabled={loading || !query.trim()}
              className="grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={17} />
            </button>
          </form>
        </aside>
      ) : null}
    </>
  );
}
