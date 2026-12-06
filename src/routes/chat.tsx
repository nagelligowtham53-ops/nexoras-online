import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { authedFetch } from "@/lib/authed-fetch";
import { PageShell } from "@/components/PageShell";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Send, Loader2, Trash2, Bot, UserRound, Plus, Copy, RotateCcw, Square, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { listMentorConversations, readMentorConversation, createMentorConversation, saveMentorMessage, deleteMentorConversation } from "@/lib/mentor.functions";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [ { title: "AI Personal Mentor — Nexoras" }, { name: "description", content: "Ask educational and career questions with your private Nexoras AI Mentor and saved conversations." }, { property: "og:title", content: "AI Personal Mentor — Nexoras" }, { property: "og:description", content: "Personalized study guidance and private conversation history for Nexoras students." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }),
  component: () => <RequireAuth><ChatPage /></RequireAuth>,
});

type Msg = { id: string; role: "user" | "assistant"; content: string; failed?: boolean };

function ChatPage() {
  const { user } = useAuth();
  const queries = useQueryClient();
  const list = useServerFn(listMentorConversations);
  const read = useServerFn(readMentorConversation);
  const create = useServerFn(createMentorConversation);
  const saveMessage = useServerFn(saveMentorMessage);
  const remove = useServerFn(deleteMentorConversation);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inFlightRef = useRef(false);
  const initialRef = useRef(false);
  const conversations = useQuery({ queryKey: ["mentor-conversations", user?.id], queryFn: () => list(), enabled: Boolean(user) });
  const history = useQuery({ queryKey: ["mentor-messages", user?.id, conversationId], queryFn: () => conversationId ? read({ data: { id: conversationId } }) : Promise.resolve([]), enabled: Boolean(user && conversationId) });

  useEffect(() => {
    if (conversations.data && !initialRef.current) {
      initialRef.current = true;
      setConversationId(conversations.data[0]?.id ?? null);
    }
  }, [conversations.data]);
  useEffect(() => { if (history.data && !inFlightRef.current) setMessages(history.data); }, [history.data]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [messages]);
  useEffect(() => () => { abortRef.current?.abort(); }, []);

  async function send() {
    const text = input.trim();
    if (!text || inFlightRef.current || streaming || deleting || (conversationId && history.isFetching)) return;
    inFlightRef.current = true;
    setStreaming(true);
    setStorageError(false);
    const userMsg: Msg = { id: crypto.randomUUID(), role: "user", content: text };
    const assistantId = crypto.randomUUID();
    const context = [...messages.filter(m => !m.failed && m.content), userMsg];
    const controller = new AbortController();
    abortRef.current = controller;
    let id = conversationId;
    let accumulated = "";
    let userSaved = false;
    let finalMessages: Msg[] = messages;
    try {
      if (!id) {
        const created = await create({ data: { title: text.slice(0, 120) } });
        id = created.id;
        setConversationId(id);
        await queries.invalidateQueries({ queryKey: ["mentor-conversations", user?.id] });
      }
      await saveMessage({ data: { id: userMsg.id, conversation_id: id, role: "user", content: text } });
      userSaved = true;
      finalMessages = [...messages, userMsg];
      setInput("");
      setMessages([...messages, userMsg, { id: assistantId, role: "assistant", content: "" }]);
      const response = await authedFetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mentor: true, messages: context.slice(-30).map(m => ({ role: m.role, content: m.content })) }), signal: controller.signal });
      if (!response.ok || !response.body) {
        const error = await response.json().catch(() => ({}));
        throw new Error(typeof error.error === "string" ? error.error : "AI could not respond. Please try again later.");
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        accumulated += decoder.decode(chunk.value, { stream: true });
        setMessages(previous => previous.map(m => m.id === assistantId ? { ...m, content: accumulated } : m));
      }
      accumulated += decoder.decode();
      if (!accumulated.trim()) throw new Error("No AI response was received. Please retry.");
      finalMessages = [...finalMessages, { id: assistantId, role: "assistant", content: accumulated }];
      try {
        await saveMessage({ data: { id: assistantId, conversation_id: id, role: "assistant", content: accumulated } });
      } catch { setStorageError(true); toast.error("Your reply is visible but could not be saved. Copy it before leaving."); }
    } catch (error) {
      const message = controller.signal.aborted ? "Generation stopped." : error instanceof Error && error.message !== "Failed to fetch" ? error.message : "The connection was interrupted. Please retry.";
      toast.error(message);
      if (userSaved) {
        finalMessages = [...finalMessages, { id: assistantId, role: "assistant", failed: true, content: accumulated ? `${accumulated}\n\n[Response interrupted]` : message }];
        setMessages(finalMessages);
      }
    } finally {
      if (id) queries.setQueryData(["mentor-messages", user?.id, id], finalMessages);
      setStreaming(false);
      abortRef.current = null;
      inFlightRef.current = false;
      void queries.invalidateQueries({ queryKey: ["mentor-conversations", user?.id] });
    }
  }

  function selectConversation(id: string | null) {
    if (inFlightRef.current || deleting) return;
    setConversationId(id); setMessages([]); setInput(""); setStorageError(false);
  }
  async function clear() {
    if (!conversationId || inFlightRef.current || deleting) return;
    if (!window.confirm("Delete this conversation and all its messages?")) return;
    setDeleting(true);
    try {
      await remove({ data: { id: conversationId } });
      queries.removeQueries({ queryKey: ["mentor-messages", user?.id, conversationId] });
      setConversationId(null); setMessages([]);
      await queries.invalidateQueries({ queryKey: ["mentor-conversations", user?.id] });
      toast.success("Conversation deleted");
    } catch { toast.error("Your conversation could not be deleted."); }
    finally { setDeleting(false); }
  }

  const loading = Boolean(conversationId && history.isFetching && !streaming);
  return <PageShell><div className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Sparkles className="h-6 w-6 text-accent" /><div><h1 className="font-display text-2xl font-bold">Nexoras AI Mentor</h1><p className="text-xs text-muted-foreground">Private conversations · Gemini</p></div></div><Button variant="outline" size="sm" disabled={streaming || deleting} onClick={() => selectConversation(null)}><Plus className="h-4 w-4" /> New conversation</Button></header>
    <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="min-w-0 border-b border-border pb-4 lg:border-b-0 lg:border-r lg:pr-4"><h2 className="mb-3 text-sm font-semibold">Conversations</h2>{conversations.isPending ? <Loader2 role="status" className="h-4 w-4 animate-spin" /> : conversations.isError ? <Button variant="outline" onClick={() => conversations.refetch()}><RefreshCw className="h-4 w-4" /> Retry history</Button> : <div className="flex gap-2 overflow-x-auto lg:max-h-[65dvh] lg:flex-col lg:overflow-y-auto">{conversations.data?.map(c => <Button key={c.id} title={c.title} variant={c.id === conversationId ? "secondary" : "ghost"} className="h-auto min-h-9 shrink-0 justify-start whitespace-normal text-left lg:w-full" disabled={streaming || deleting} onClick={() => selectConversation(c.id)}><span className="line-clamp-2 break-words">{c.title}</span></Button>)}</div>}</aside>
      <section className="flex min-w-0 flex-col">
        <div className="mb-3 flex justify-end"><Button variant="ghost" size="sm" onClick={clear} disabled={!conversationId || streaming || deleting}><Trash2 className="h-4 w-4" /> Delete conversation</Button></div>
        <div ref={scrollRef} aria-live="polite" className="min-h-80 max-h-[58dvh] flex-1 space-y-5 overflow-y-auto rounded-lg border border-border bg-background/40 p-4 sm:p-6">
          {loading ? <p role="status" className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Loading conversation…</p> : history.isError && conversationId ? <div role="alert"><p>This conversation could not be loaded.</p><Button variant="outline" onClick={() => history.refetch()} className="mt-3">Retry</Button></div> : messages.length === 0 ? <div className="py-8 text-center"><Bot className="mx-auto h-10 w-10 text-accent" /><h2 className="mt-4 font-display text-2xl font-bold">What are you learning today?</h2><div className="mx-auto mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">{["Explain Big-O notation with examples", "Make a 7-day physics revision plan", "Suggest a beginner project for my interests", "Help me prepare for a technical interview"].map(s => <Button key={s} variant="outline" className="h-auto min-h-12 whitespace-normal text-left" onClick={() => setInput(s)}>{s}</Button>)}</div></div> : messages.map((message, index) => <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : ""}`}><div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-secondary">{message.role === "user" ? <UserRound className="h-4 w-4" /> : <Bot className="h-4 w-4 text-accent" />}</div><div className="min-w-0 max-w-[85%] rounded-lg border border-border bg-secondary/30 px-4 py-3 text-sm leading-relaxed"><div className="whitespace-pre-wrap break-words">{message.content || (streaming ? "Thinking…" : "")}</div>{message.role === "assistant" && message.content && !streaming && <div className="mt-3 flex gap-2"><Button variant="ghost" size="icon" title="Copy response" aria-label="Copy response" onClick={async () => { try { await navigator.clipboard.writeText(message.content); toast.success("Response copied"); } catch { toast.error("Copy is unavailable in this browser."); } }}><Copy className="h-4 w-4" /></Button>{index === messages.length - 1 && <Button variant="ghost" size="icon" title="Retry response" aria-label="Retry response" onClick={() => { const previous = messages.slice(0, index).reverse().find(m => m.role === "user"); if (previous) setInput(previous.content); }}><RotateCcw className="h-4 w-4" /></Button>}</div>}</div></div>)}
        </div>
        {storageError && <p role="alert" className="mt-2 text-sm text-destructive">This reply could not be saved. Copy it before leaving.</p>}
        <form className="mt-4 flex items-end gap-2 rounded-lg border border-border p-2" onSubmit={e => { e.preventDefault(); void send(); }}><Textarea aria-label="Message Nexoras AI" value={input} maxLength={8000} rows={2} placeholder="Message Nexoras AI…" disabled={streaming || loading || Boolean(conversationId && history.isError)} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }} className="min-h-12 resize-none border-0 shadow-none" />{streaming ? <Button type="button" variant="outline" size="icon" aria-label="Stop" onClick={() => abortRef.current?.abort()}><Square className="h-4 w-4" /></Button> : <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || loading || deleting || Boolean(conversationId && history.isError)}><Send className="h-4 w-4" /></Button>}</form>
        <p className="mt-2 text-center text-xs text-muted-foreground">AI may make mistakes. Verify important information.</p>
      </section>
    </div>
  </div></PageShell>;
}
