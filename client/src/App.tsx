import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownRight, ArrowUpRight, BarChart3, Bell, Boxes, Check, ChevronRight, CircleHelp, CreditCard, Database, FileText, IndianRupee, LayoutDashboard, Menu, MessageCircle, Mic, MicOff, PackagePlus, PanelLeftClose, Plus, RefreshCw, Search, Settings2, ShoppingBag, Sparkles, Store, TrendingUp, UserRound, Users, WalletCards, X, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const formatINR = (value: number | string) => `₹${Math.round(Number(value || 0)).toLocaleString("en-IN")}`;
const formatDate = (value: string | Date) => new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
const formatDateTime = (value: string | Date) => new Date(value).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/assistant", label: "Ask HisabAI", icon: MessageCircle, accent: true },
  { href: "/customers", label: "Customers & Udhaar", icon: Users },
  { href: "/finance", label: "Sales & Expenses", icon: WalletCards },
  { href: "/inventory", label: "Inventory", icon: Boxes },
  { href: "/insights", label: "Business insights", icon: BarChart3 },
  { href: "/history", label: "Transaction history", icon: FileText },
];

function Shell({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dashboard = trpc.dashboard.get.useQuery();
  const shop = dashboard.data?.shop;
  const title = navItems.find(item => item.href === location)?.label ?? (location === "/settings" ? "Settings" : "Workspace");
  return (
    <div className="app-shell">
      <aside className={cn("sidebar", mobileOpen && "sidebar-open")}>
        <div className="brand-lockup">
          <img className="brand-lockup-image" src="/hisabai-logo-lockup.jpg" alt="Hisab AI" />
        </div>
        <div className="shop-switcher">
          <div className="shop-avatar">VG</div>
          <div className="shop-copy"><span className="eyebrow">Current shop</span><strong>{shop?.name ?? "Vaibhav General Store"}</strong></div>
          <ChevronRight size={15} className="muted-icon" />
        </div>
        <nav className="main-nav">
          <div className="nav-label">WORKSPACE</div>
          {navItems.map(item => {
            const Icon = item.icon;
            const active = location === item.href;
            return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={cn("nav-item", active && "active", item.accent && "assistant-nav")}><Icon size={17} strokeWidth={active ? 2.3 : 1.8} /><span>{item.label}</span>{item.accent && <span className="nav-dot" />}</Link>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note"><span className="status-dot" /><div><strong>Sample data</strong><span>Demo environment</span></div></div>
          <Link href="/settings" className={cn("nav-item", location === "/settings" && "active")}><Settings2 size={17} /><span>Settings</span></Link>
          <div className="user-mini"><div className="user-avatar">VP</div><div><strong>Vaibhav Patil</strong><span>Owner account</span></div><MoreDots /></div>
        </div>
      </aside>
      {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><Button variant="ghost" size="icon" className="mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></Button><div className="workspace-search"><Search size={17} /><input aria-label="Search workspace" placeholder="Search customers, products..." /></div><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div></div>
          <div className="topbar-actions"><div className="live-status"><span className="status-dot" /> <span>Online</span></div><Button variant="ghost" size="icon" className="icon-button"><Bell size={18} /></Button><Link href="/settings" className="top-avatar">VP</Link></div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function MoreDots() { return <span className="more-dots"><i /><i /><i /></span>; }
function SectionHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) { return <div className="section-header"><div><div className="section-eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>; }
function PageLoader() { return <div className="loading-state"><RefreshCw size={18} className="spin" /><span>Loading your shop data…</span></div>; }
function EmptyState({ title, copy }: { title: string; copy: string }) { return <div className="empty-state"><Database size={21} /><strong>{title}</strong><span>{copy}</span></div>; }
function MetricCard({ label, value, meta, trend, icon: Icon }: { label: string; value: string; meta: string; trend?: "up" | "down"; icon: React.ElementType }) { return <div className="metric-card"><div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={16} /></span></div><div className="metric-value">{value}</div><div className="metric-meta">{trend && <span className={cn("trend", trend)}>{trend === "up" ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />} {trend === "up" ? "On track" : "Monitor"}</span>}<span>{meta}</span></div></div>; }
function Card({ title, kicker, children, className, action }: { title?: string; kicker?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) { return <section className={cn("surface-card", className)}>{(title || kicker || action) && <div className="card-heading"><div>{kicker && <div className="card-kicker">{kicker}</div>}{title && <h2>{title}</h2>}</div>{action}</div>}{children}</section>; }
function MiniPill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "sage" | "amber" | "rose" }) { return <span className={cn("mini-pill", tone)}>{children}</span>; }
function Rupee({ children }: { children: React.ReactNode }) { return <span className="rupee"><IndianRupee size={13} />{children}</span>; }

function Dashboard() {
  const query = trpc.dashboard.get.useQuery();
  if (query.isLoading || !query.data) return <PageLoader />;
  const data = query.data;
  const lowStock = data.products.filter(product => product.stock <= product.lowStockThreshold);
  return <div className="page-stack">
    <SectionHeader eyebrow="Tuesday, 25 November 2026" title="Welcome back, Vaibhav." description="Here’s the pulse of Vaibhav General Store." action={<div className="header-actions"><MiniPill tone="sage"><span className="status-dot" /> Demo workspace</MiniPill><Link href="/assistant"><Button><Sparkles size={16} /> Ask your business</Button></Link></div>} />
    <div className="metric-grid"><MetricCard label="Sales today" value={formatINR(data.metrics.todaySales)} meta="vs. yesterday · live" trend="up" icon={TrendingUp} /><MetricCard label="Cash out today" value={formatINR(data.metrics.todayExpenses)} meta="expenses + suppliers" icon={ArrowDownRight} /><MetricCard label="Customer udhaar" value={formatINR(data.metrics.outstandingCredit)} meta={`${data.customers.filter(c => c.outstanding > 0).length} customers pending`} icon={CreditCard} /><MetricCard label="Low stock" value={String(data.metrics.lowStockCount).padStart(2, "0")} meta={`${data.metrics.productCount} products tracked`} icon={Boxes} /></div>
    <div className="dashboard-grid">
      <Card title="Sales overview" kicker="Last 7 days" className="chart-card"><div className="chart-legend"><span><i className="legend-dot sage" /> Sales</span><span className="chart-summary">{formatINR(data.metrics.weekSales)} <small>this week</small></span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.weeklySales} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a6a6a6" stopOpacity={0.22} /><stop offset="100%" stopColor="#a6a6a6" stopOpacity={0.02} /></linearGradient></defs><CartesianGrid vertical={false} stroke="#34373c" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#858991", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#858991", fontSize: 10 }} tickFormatter={v => `₹${Math.round(v / 1000)}k`} /><Tooltip cursor={{ stroke: "#666a70", strokeDasharray: "4 4" }} contentStyle={{ border: "1px solid #e6e8df", borderRadius: 10, boxShadow: "0 8px 30px rgba(0,0,0,.28)", fontSize: 12 }} formatter={(value: number) => [formatINR(value), "Sales"]} /><Area type="monotone" dataKey="value" stroke="#a6a6a6" strokeWidth={2.5} fill="url(#salesFill)" /></AreaChart></ResponsiveContainer></div></Card>
      <Card title="Business pulse" kicker="A quick read" className="pulse-card"><div className="pulse-hero"><div className="pulse-icon"><Zap size={19} /></div><div><strong>Steady counter day</strong><p>Sales are moving consistently this week. Keep an eye on {data.metrics.lowStockCount} low-stock items.</p></div></div><div className="pulse-lines"><div><span>Week sales</span><strong>{formatINR(data.metrics.weekSales)}</strong><MiniPill tone="sage">7-day total</MiniPill></div><div><span>Open receivables</span><strong>{formatINR(data.metrics.outstandingCredit)}</strong><MiniPill tone="amber">Follow up</MiniPill></div><div><span>Top mover</span><strong>{data.bestProducts[0]?.name ?? "Not enough data"}</strong><span className="muted-copy">{data.bestProducts[0]?.quantity ?? 0} units</span></div></div><Link href="/insights" className="text-link">See the full read <ChevronRight size={14} /></Link></Card>
    </div>
    <div className="dashboard-grid lower-grid">
      <Card title="Low stock watch" kicker="Action queue" action={<Link href="/inventory" className="text-link">View inventory <ChevronRight size={14} /></Link>}><div className="table-list">{lowStock.length ? lowStock.map(product => <div className="list-row" key={product.id}><div className="product-badge"><PackagePlus size={16} /></div><div className="row-main"><strong>{product.name}</strong><span>Threshold {product.lowStockThreshold} units</span></div><div className="stock-level"><strong>{product.stock}</strong><span>left</span></div><MiniPill tone="amber">Restock</MiniPill></div>) : <EmptyState title="Stock looks healthy" copy="Nothing needs attention right now." />}</div></Card>
      <Card title="Recent transactions" kicker="Latest entries" action={<Link href="/history" className="text-link">All activity <ChevronRight size={14} /></Link>}><div className="table-list">{data.transactions.slice(0, 5).map(transaction => <TransactionRow key={transaction.id} transaction={transaction} />)}</div></Card>
    </div>
    <div className="dashboard-assistant-card">
      <div className="dashboard-assistant-copy"><div className="assistant-orb"><Mic size={23} /></div><div><div className="card-kicker">HisabAI assistant</div><h2>What would you like to know?</h2><p>Ask about sales, stock, customers, or record a transaction in your own words.</p></div></div>
      <div className="assistant-prompt-row"><Link href="/assistant"><Button><Mic size={15} /> Tap to speak</Button></Link><Link href="/assistant" className="assistant-suggestion">“Show today’s sales”</Link><Link href="/assistant" className="assistant-suggestion">“Who owes me money?”</Link></div>
    </div>
    <div className="demo-banner"><div className="demo-banner-icon"><Sparkles size={19} /></div><div><strong>Ready for the 30-second demo?</strong><span>Say “Ramesh ko 500 rupaye ka samaan udhaar diya” and watch the ledger update.</span></div><Link href="/assistant"><Button variant="outline">Open assistant <ChevronRight size={15} /></Button></Link></div>
  </div>;
}

function TransactionRow({ transaction }: { transaction: any }) { const positive = transaction.type === "sale" || transaction.type === "repayment"; const label = transaction.type === "supplier_payment" ? "Supplier payment" : transaction.type[0].toUpperCase() + transaction.type.slice(1); return <div className="list-row transaction-row"><div className={cn("transaction-icon", positive ? "positive" : "neutral")}><ArrowUpRight size={15} /></div><div className="row-main"><strong>{label}</strong><span>{transaction.note || transaction.category || "Ledger entry"}</span></div><div className={cn("transaction-amount", positive ? "positive-text" : "")}>{positive ? "+" : "−"}{formatINR(transaction.amount)}<small>{formatDate(transaction.occurredAt)}</small></div></div>; }

type VoiceStatus = "idle" | "listening" | "processing" | "success" | "error";

function Assistant() {
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string; action?: any; committed?: boolean }>>([{ role: "assistant", text: "Namaste Vaibhav. Main aapke shop ka hisaab samajhne ke liye ready hoon. Aaj kya record karna hai?" }]);
  const [input, setInput] = useState("");
  const [recording, setRecording] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>("idle");
  const [voiceError, setVoiceError] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const cancelledRef = useRef(false);
  const startingRef = useRef(false);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voiceRequestRef = useRef<AbortController | null>(null);
  const parse = trpc.assistant.parse.useMutation();
  const commit = trpc.assistant.commit.useMutation();
  const dashboard = trpc.dashboard.get.useQuery();
  const utils = trpc.useUtils();
  const quickPrompts = ["Ramesh ko 500 rupaye ka samaan udhaar diya", "Ramesh ka total udhaar kitna hai?", "Aaj ka business summary batao", "Kaunse products ka stock khatam hone wala hai?"];

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = null;
  }, []);

  const cleanupMedia = useCallback(() => {
    mediaStreamRef.current?.getTracks().forEach(track => track.stop());
    mediaStreamRef.current = null;
    recorderRef.current = null;
  }, []);

  const speak = useCallback((text: string) => {
    if (!voiceOutputEnabled || typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLanguage === "hi-IN" ? "hi-IN" : "en-IN";
    utterance.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(voice => voice.lang.toLowerCase() === utterance.lang.toLowerCase()) || voices.find(voice => voice.lang.toLowerCase().startsWith(utterance.lang.slice(0, 2)));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  }, [voiceLanguage, voiceOutputEnabled]);

  const transcribeRecording = useCallback(async (audio: Blob) => {
    if (cancelledRef.current) return;
    setVoiceStatus("processing");
    setInterimTranscript("Transcribing with Gemini 2.5 Flash…");
    const controller = new AbortController();
    voiceRequestRef.current = controller;
    try {
      const language = voiceLanguage === "hi-IN" ? "hi" : "en";
      const response = await fetch(`/api/voice/transcribe?language=${language}`, {
        method: "POST",
        headers: { "Content-Type": audio.type || "audio/webm" },
        body: audio,
        signal: controller.signal,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || "Voice transcription failed. Please try again or type your command.");
      const text = typeof payload.text === "string" ? payload.text.trim() : "";
      if (!text) throw new Error("No speech was detected. Try speaking a little closer to the microphone.");
      if (cancelledRef.current) return;
      setInput(text);
      setInterimTranscript("");
      setVoiceError("");
      setVoiceStatus("success");
    } catch (error: any) {
      if (error?.name === "AbortError" || cancelledRef.current) return;
      const message = error?.message || "Voice transcription failed. Please try again or type your command.";
      setVoiceStatus("error");
      setVoiceError(message);
      setInterimTranscript("");
      toast.error(message);
    } finally {
      if (voiceRequestRef.current === controller) voiceRequestRef.current = null;
    }
  }, [voiceLanguage]);

  const stopRecording = useCallback((cancelled = true) => {
    cancelledRef.current = cancelled;
    clearSilenceTimer();
    if (cancelled) voiceRequestRef.current?.abort();
    if (startingRef.current && !recorderRef.current) {
      setRecording(false);
      if (cancelled) {
        setInterimTranscript("");
        setVoiceStatus("idle");
        setVoiceError("");
      }
      return;
    }
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch { /* recorder may already be stopping */ }
    } else {
      cleanupMedia();
      setRecording(false);
    }
    if (cancelled) {
      audioChunksRef.current = [];
      setRecording(false);
      setInterimTranscript("");
      setVoiceStatus("idle");
      setVoiceError("");
    }
  }, [cleanupMedia, clearSilenceTimer]);

  const startRecording = useCallback(async () => {
    if (typeof window === "undefined") return;
    if (recording) { stopRecording(true); return; }
    if (startingRef.current) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      const message = "Audio recording is not supported here. Use Chrome or Edge, or type your command instead.";
      setVoiceStatus("error");
      setVoiceError(message);
      toast.info(message);
      return;
    }

    startingRef.current = true;
    cancelledRef.current = false;
    setVoiceError("");
    setInterimTranscript("Requesting microphone access…");
    setVoiceStatus("listening");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
      if (cancelledRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const mimeType = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(type => MediaRecorder.isTypeSupported(type)) || "";
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.onstart = () => {
        setRecording(true);
        setInterimTranscript("Recording… release the mic to transcribe with Gemini 2.5 Flash.");
        clearSilenceTimer();
        silenceTimerRef.current = setTimeout(() => stopRecording(false), 20000);
      };
      recorder.ondataavailable = event => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        clearSilenceTimer();
        cleanupMedia();
        setRecording(false);
        setVoiceStatus("error");
        setInterimTranscript("");
        setVoiceError("The browser could not record audio. Check your microphone and try again.");
        toast.error("The browser could not record audio. Check your microphone and try again.");
      };
      recorder.onstop = () => {
        clearSilenceTimer();
        setRecording(false);
        const recorded = new Blob(audioChunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
        audioChunksRef.current = [];
        cleanupMedia();
        if (!cancelledRef.current) {
          if (recorded.size > 0) void transcribeRecording(recorded);
          else {
            setVoiceStatus("error");
            setInterimTranscript("");
            setVoiceError("No audio was recorded. Please try again.");
          }
        }
      };
      recorder.start(250);
    } catch (error: any) {
      cleanupMedia();
      const message = error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError"
        ? "Microphone permission was blocked. Allow microphone access in your browser and try again."
        : "No usable microphone was found. Check your microphone and try again.";
      setRecording(false);
      setVoiceStatus("error");
      setInterimTranscript("");
      setVoiceError(message);
      toast.error(message);
    } finally {
      startingRef.current = false;
    }
  }, [cleanupMedia, clearSilenceTimer, recording, stopRecording, transcribeRecording]);

  const send = async (override?: string) => {
    const command = (override ?? input).trim();
    if (!command || parse.isPending) return;
    stopRecording(true);
    setVoiceStatus("processing");
    setVoiceError("");
    setInput("");
    setMessages(prev => [...prev, { role: "user", text: command }]);
    try {
      const result: any = await parse.mutateAsync({ command });
      if (result.kind === "action") {
        setMessages(prev => [...prev, { role: "assistant", text: "I’ve understood this. Please review the entry before it touches your books.", action: result.action }]);
        setVoiceStatus("success");
        speak("I’ve understood this. Please review the entry before it touches your books.");
      } else {
        setMessages(prev => [...prev, { role: "assistant", text: result.response }]);
        setVoiceStatus("success");
        if (result.response) speak(result.response);
      }
    } catch (error: any) {
      setVoiceStatus("error");
      setVoiceError(error.message || "I couldn’t understand that. Please edit the text and try again.");
      toast.error(error.message || "Couldn’t understand that");
    }
  };

  const confirm = async (messageIndex: number, action: any) => {
    setVoiceStatus("processing");
    try {
      await commit.mutateAsync({ action });
      const confirmation = action.kind === "credit" ? `${action.customerName} ka ₹${action.amount.toLocaleString("en-IN")} udhaar record ho gaya. New outstanding is ₹${action.projectedOutstanding.toLocaleString("en-IN")}.` : `Done — ${action.kind.replace("_", " ")} of ${formatINR(action.amount)} is in the ledger.`;
      setMessages(prev => prev.map((message, index) => index === messageIndex ? { ...message, committed: true, text: confirmation } : message));
      await Promise.all([utils.dashboard.get.invalidate(), utils.customers.list.invalidate(), utils.inventory.list.invalidate()]);
      setVoiceStatus("success");
      speak(confirmation);
      toast.success("Ledger updated");
    } catch (error: any) {
      setVoiceStatus("error");
      setVoiceError(error.message || "Couldn’t commit this entry. Nothing was changed.");
      toast.error(error.message || "Couldn’t commit this entry");
    }
  };

  useEffect(() => () => {
    clearSilenceTimer();
    voiceRequestRef.current?.abort();
    try { recorderRef.current?.stop(); } catch { /* recorder may already be stopping */ }
    cleanupMedia();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [cleanupMedia, clearSilenceTimer]);

  const statusCopy: Record<VoiceStatus, string> = { idle: "Ready", listening: "Listening…", processing: "Transcribing…", success: "Ready to review", error: "Needs attention" };
  const speechOutputSupported = typeof window !== "undefined" && "speechSynthesis" in window;
  return <div className="assistant-layout"><div className="assistant-main"><SectionHeader eyebrow="Your business, in conversation" title="Ask HisabAI" description="Speak naturally in Hindi, English or Hinglish. I’ll show you what I understood before anything is recorded." action={<MiniPill tone="sage"><span className="status-dot" /> Demo AI mode</MiniPill>} />
    <div className="assistant-shell"><div className="assistant-thread">{messages.map((message, index) => <div key={index} className={cn("message-row", message.role === "user" ? "user-message" : "assistant-message")}><div className={cn("message-avatar", message.role === "user" ? "user-message-avatar" : "assistant-message-avatar")}>{message.role === "user" ? "VP" : <Sparkles size={15} />}</div><div className="message-stack"><div className="message-bubble">{message.text}</div>{message.action && !message.committed && <ActionConfirmation action={message.action} onConfirm={() => confirm(index, message.action)} onCancel={() => { setMessages(prev => prev.filter((_, i) => i !== index)); setVoiceStatus("idle"); }} pending={commit.isPending} />}{message.committed && <div className="confirmed-note"><Check size={13} /> Saved to transaction history</div>}</div></div>)}</div><div className="assistant-input-wrap"><div className="input-hint">Try: “Ramesh ka total udhaar kitna hai?”</div><div className={cn("assistant-input", recording && "voice-active")}><button className={cn("mic-button", recording && "recording")} onClick={() => recording ? stopRecording(false) : startRecording()} aria-label={recording ? "Stop and transcribe voice input" : "Start voice input"} title={recording ? "Stop and transcribe voice input" : "Start voice input"}>{recording ? <MicOff size={19} /> : <Mic size={19} />}</button><input value={input} onChange={event => { setInput(event.target.value); if (voiceStatus !== "processing") setVoiceStatus("idle"); }} onKeyDown={event => { if (event.key === "Enter") send(); }} placeholder="Type a command or ask a question…" /><Button onClick={() => send()} disabled={parse.isPending || !input.trim()}>{parse.isPending ? <RefreshCw size={15} className="spin" /> : <ArrowUpRight size={16} />}</Button></div>{(recording || interimTranscript || voiceError) && <div className={cn("voice-live-transcript", voiceStatus)} aria-live="polite">{recording ? <><span className="voice-pulse" /> {interimTranscript || "Recording…"}</> : voiceError || input}</div>}<div className="input-footer"><span><span className={cn("status-dot", voiceStatus === "error" && "status-error")} /> Voice: {statusCopy[voiceStatus]}{recording && <button className="voice-cancel" onClick={() => stopRecording(true)}>Cancel</button>}{!recording && voiceStatus === "success" && input && <button className="voice-cancel" onClick={() => { setInput(""); setInterimTranscript(""); setVoiceStatus("idle"); }}>Clear</button>}</span><span className="voice-controls"><select aria-label="Speech language" value={voiceLanguage} onChange={event => setVoiceLanguage(event.target.value)}><option value="en-IN">English / Hinglish</option><option value="hi-IN">Hindi</option></select><button className="voice-output-toggle" disabled={!speechOutputSupported} onClick={() => { const next = !voiceOutputEnabled; setVoiceOutputEnabled(next); if (!next && "speechSynthesis" in window) window.speechSynthesis.cancel(); }} aria-pressed={voiceOutputEnabled}>{speechOutputSupported ? (voiceOutputEnabled ? "Sound on" : "Sound off") : "Sound unavailable"}</button><span>Press Enter to send</span></span></div></div></div>
    <div className="quick-prompts"><span className="eyebrow">Try a prompt</span>{quickPrompts.map(prompt => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div></div><aside className="assistant-rail"><Card title="The demo moment" kicker="Recommended flow"><div className="demo-steps"><DemoStep number="01" label="Say it" copy="Ramesh ko 500 rupaye ka samaan udhaar diya" active /><DemoStep number="02" label="Review it" copy="HisabAI shows the ₹800 projected outstanding" /><DemoStep number="03" label="Confirm it" copy="The ledger and dashboard update instantly" /></div><Link href="/customers" className="text-link">See customer balances <ChevronRight size={14} /></Link></Card><Card title="Live shop context" kicker="Grounded answers"><div className="context-stats"><div><strong>{formatINR(dashboard.data?.metrics.outstandingCredit ?? 0)}</strong><span>receivables</span></div><div><strong>{dashboard.data?.metrics.lowStockCount ?? 0}</strong><span>low-stock items</span></div><div><strong>{formatINR(dashboard.data?.metrics.todaySales ?? 0)}</strong><span>sales today</span></div></div><div className="context-foot"><Database size={14} /> Answers are based on your saved shop records.</div></Card><div className="assistant-note"><CircleHelp size={16} /><span>Voice clips are transcribed securely with Gemini 2.5 Flash and never write to the ledger until you confirm.</span></div></aside></div>;
}
function DemoStep({ number, label, copy, active }: { number: string; label: string; copy: string; active?: boolean }) { return <div className={cn("demo-step", active && "active")}><div className="step-number">{number}</div><div><strong>{label}</strong><span>{copy}</span></div></div>; }
function ActionConfirmation({ action, onConfirm, onCancel, pending }: { action: any; onConfirm: () => void; onCancel: () => void; pending: boolean }) { const isCredit = action.kind === "credit"; return <div className="action-card"><div className="action-card-head"><div className="action-symbol"><CreditCard size={16} /></div><div><span className="card-kicker">Review before saving</span><strong>{isCredit ? "Customer credit entry" : `${action.kind.replace("_", " ")} entry`}</strong></div><MiniPill tone="amber">Needs confirmation</MiniPill></div><div className="action-details"><div><span>{isCredit ? "Customer" : "Entry"}</span><strong>{isCredit ? action.customerName : action.note}</strong></div><div><span>Amount</span><strong>{formatINR(action.amount)}</strong></div>{isCredit && <div><span>New outstanding</span><strong className="sage-text">{formatINR(action.projectedOutstanding)}</strong></div>}</div><div className="action-card-footer"><span><Database size={13} /> Validated on the server</span><div><Button variant="ghost" size="sm" onClick={onCancel} disabled={pending}>Cancel</Button><Button size="sm" onClick={onConfirm} disabled={pending}>{pending ? <RefreshCw size={14} className="spin" /> : <Check size={14} />} Confirm & save</Button></div></div></div>; }

function Customers() {
  const [search, setSearch] = useState(""); const [selected, setSelected] = useState<number | null>(null); const [showForm, setShowForm] = useState(false); const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const query = trpc.customers.list.useQuery({ search }); const detail = trpc.customers.get.useQuery({ id: selected! }, { enabled: Boolean(selected) }); const create = trpc.customers.create.useMutation(); const adjust = trpc.finance.adjust.useMutation(); const utils = trpc.useUtils();
  const add = async () => { if (!name.trim()) return; try { await create.mutateAsync({ name, phone }); setName(""); setPhone(""); setShowForm(false); await utils.customers.list.invalidate(); toast.success("Customer added"); } catch (error: any) { toast.error(error.message); } };
  const correctBalance = async (customerId: number, amount: number, note: string) => { await adjust.mutateAsync({ customerId, amount, note }); await Promise.all([utils.customers.list.invalidate(), utils.customers.get.invalidate({ id: customerId }), utils.dashboard.get.invalidate()]); toast.success("Auditable balance correction added"); };
  return <div className="page-stack"><SectionHeader eyebrow="Relationships & receivables" title="Customers & Udhaar" description="Know who owes you, what they owe, and what happened last." action={<Button onClick={() => setShowForm(true)}><Plus size={16} /> Add customer</Button>} />
    <div className="split-layout"><Card className="customer-list-card"><div className="list-toolbar"><div className="search-field"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search customers" /></div><MiniPill>{query.data?.filter(c => c.outstanding > 0).length ?? 0} pending</MiniPill></div><div className="customer-list">{query.isLoading ? <PageLoader /> : query.data?.map(customer => <button key={customer.id} className={cn("customer-row", selected === customer.id && "selected")} onClick={() => setSelected(customer.id)}><div className="customer-avatar">{customer.name.split(" ").map(part => part[0]).join("").slice(0, 2)}</div><div className="row-main"><strong>{customer.name}</strong><span>{customer.phone || "No phone saved"}</span></div><div className="customer-balance"><strong>{formatINR(customer.outstanding)}</strong><span>{customer.outstanding > 0 ? "outstanding" : "settled"}</span></div><ChevronRight size={16} className="muted-icon" /></button>)}</div></Card><Card className="customer-detail-card">{selected && detail.data ? <CustomerDetail customer={detail.data} onAdjust={(amount, note) => correctBalance(selected, amount, note)} /> : <div className="customer-empty"><div className="empty-illustration"><Users size={25} /></div><h2>Pick a customer</h2><p>Select a name to see their complete udhaar history and balance.</p><span className="sample-caption">Sample data · Vaibhav General Store</span></div>}</Card></div>
    {showForm && <Modal title="Add a customer" onClose={() => setShowForm(false)}><div className="form-stack"><label>Customer name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Neha Joshi" /></label><label>Phone number <span className="optional">optional</span><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. 98 2204 4221" /></label><Button onClick={add} disabled={create.isPending || !name.trim()}>{create.isPending ? "Saving…" : "Add customer"}</Button></div></Modal>}
  </div>;
}
function CustomerDetail({ customer, onAdjust }: { customer: any; onAdjust: (amount: number, note: string) => Promise<void> }) { const [showCorrection, setShowCorrection] = useState(false); const [amount, setAmount] = useState(""); const [note, setNote] = useState(""); const [saving, setSaving] = useState(false); const submitCorrection = async () => { const numeric = Number(amount); if (!numeric || numeric <= 0 || !note.trim()) return; setSaving(true); try { await onAdjust(numeric, note.trim()); setAmount(""); setNote(""); setShowCorrection(false); } catch (error: any) { toast.error(error.message); } finally { setSaving(false); } }; return <div><div className="detail-header"><div className="customer-avatar large">{customer.name.split(" ").map((part: string) => part[0]).join("").slice(0, 2)}</div><div><h2>{customer.name}</h2><p>{customer.phone || "No phone saved"}</p></div><div className="detail-balance"><span>Total outstanding</span><strong>{formatINR(customer.outstanding)}</strong></div></div><div className="detail-actions"><Link href="/assistant"><Button variant="outline"><Plus size={15} /> Record udhaar</Button></Link><Link href="/assistant"><Button variant="ghost"><ArrowDownRight size={15} /> Record repayment</Button></Link><Button variant="ghost" onClick={() => setShowCorrection(true)} disabled={!customer.outstanding}><RefreshCw size={15} /> Correct balance</Button></div><div className="history-heading"><span>Activity history</span><MiniPill>{customer.history.length} entries</MiniPill></div><div className="customer-history">{customer.history.map((entry: any) => <div className="history-row" key={entry.id}><div className={cn("history-marker", entry.type === "repayment" || entry.type === "adjustment" ? "repayment" : "credit")}><ArrowUpRight size={14} /></div><div className="row-main"><strong>{entry.type === "repayment" ? "Repayment received" : entry.type === "adjustment" ? "Balance correction" : "Udhaar added"}</strong><span>{entry.note || "Ledger entry"} · {formatDateTime(entry.occurredAt)}</span></div><strong className={entry.type === "repayment" || entry.type === "adjustment" ? "positive-text" : ""}>{entry.type === "repayment" || entry.type === "adjustment" ? "−" : "+"}{formatINR(entry.amount)}</strong></div>)}</div>{showCorrection && <Modal title="Correct customer balance" onClose={() => setShowCorrection(false)}><div className="form-stack"><p className="muted-copy">This creates a separate auditable reversal entry; it does not overwrite history.</p><label>Amount to reverse<input type="number" min="1" max={customer.outstanding} value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" /></label><label>Reason<input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. Duplicate udhaar entry" /></label><Button onClick={submitCorrection} disabled={saving || !amount || !note.trim()}>{saving ? "Saving…" : "Save correction"}</Button></div></Modal>}</div>; }

function Finance() {
  const dashboard = trpc.dashboard.get.useQuery(); const inventory = trpc.inventory.list.useQuery(); const record = trpc.finance.record.useMutation(); const utils = trpc.useUtils(); const [type, setType] = useState<"sale" | "expense" | "supplier_payment">("sale"); const [amount, setAmount] = useState(""); const [category, setCategory] = useState("Utilities"); const [note, setNote] = useState(""); const [productId, setProductId] = useState(""); const [quantity, setQuantity] = useState("1");
  const submit = async () => { const numeric = Number(amount); if (!numeric || numeric <= 0) return; try { await record.mutateAsync({ type, amount: numeric, category: type === "sale" ? undefined : category, note, productId: type === "sale" && productId ? Number(productId) : undefined, quantity: type === "sale" && productId ? Number(quantity) : undefined }); await Promise.all([utils.dashboard.get.invalidate(), utils.inventory.list.invalidate()]); setAmount(""); setNote(""); setProductId(""); setQuantity("1"); toast.success("Entry added to the ledger"); } catch (error: any) { toast.error(error.message); } };
  if (!dashboard.data) return <PageLoader />; const recent = dashboard.data.transactions.filter((t: any) => ["sale", "expense", "supplier_payment"].includes(t.type));
  return <div className="page-stack"><SectionHeader eyebrow="Cash movement" title="Sales & Expenses" description="A clean record of money moving through the shop. Revenue and outflows stay clearly separated." action={<MiniPill tone="sage"><Check size={13} /> Ledger connected</MiniPill>} /><div className="finance-grid"><Card title="Quick record" kicker="Add an entry"><div className="segmented-control">{([["sale", "Sale"], ["expense", "Expense"], ["supplier_payment", "Supplier payment"]] as const).map(([key, label]) => <button key={key} className={type === key ? "selected" : ""} onClick={() => setType(key)}>{label}</button>)}</div><div className="form-stack compact"><label>Amount<input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" min="1" /><span className="input-prefix">₹</span></label>{type === "sale" && <div className="sale-line"><label>Product<select value={productId} onChange={e => setProductId(e.target.value)}><option value="">Cash sale only</option>{inventory.data?.map(product => <option key={product.id} value={product.id}>{product.name} · {product.stock} left</option>)}</select></label><label>Qty<input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} /></label></div>}{type !== "sale" && <label>Category<select value={category} onChange={e => setCategory(e.target.value)}><option>Utilities</option><option>Transport</option><option>Supplier payment</option><option>Store supplies</option></select></label>}<label>Note <span className="optional">optional</span><input value={note} onChange={e => setNote(e.target.value)} placeholder={type === "sale" ? "Counter sales" : "What was this for?"} /></label><Button onClick={submit} disabled={record.isPending || !amount}>{record.isPending ? <RefreshCw size={15} className="spin" /> : <Plus size={15} />} Record {type === "supplier_payment" ? "payment" : type}</Button></div></Card><Card title="This month at a glance" kicker="Financial view"><div className="finance-summary"><div><span>Sales</span><strong>{formatINR(dashboard.data.metrics.monthSales)}</strong><small className="positive-text"><ArrowUpRight size={12} /> Revenue recorded</small></div><div><span>Outflows</span><strong>{formatINR(dashboard.data.metrics.monthExpenses)}</strong><small><ArrowDownRight size={12} /> This month’s cash out</small></div><div><span>Receivables</span><strong>{formatINR(dashboard.data.metrics.outstandingCredit)}</strong><small>Not counted as cash received</small></div></div><div className="finance-note"><CircleHelp size={15} /><span>Revenue minus expenses is not shown as “net profit” here because full cost of goods sold is not yet modeled.</span></div></Card></div><Card title="Recent financial entries" kicker="Audit trail" action={<Link href="/history" className="text-link">View full history <ChevronRight size={14} /></Link>}><div className="table-list roomy">{recent.map((transaction: any) => <TransactionRow transaction={transaction} key={transaction.id} />)}</div></Card></div>;
}

function Inventory() {
  const query = trpc.inventory.list.useQuery(); const create = trpc.inventory.create.useMutation(); const utils = trpc.useUtils(); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState({ name: "", sellingPrice: "", purchaseCost: "", stock: "", lowStockThreshold: "5" });
  const add = async () => { try { await create.mutateAsync({ name: form.name, sellingPrice: Number(form.sellingPrice), purchaseCost: Number(form.purchaseCost), stock: Number(form.stock), lowStockThreshold: Number(form.lowStockThreshold) }); await utils.inventory.list.invalidate(); await utils.dashboard.get.invalidate(); setShowForm(false); setForm({ name: "", sellingPrice: "", purchaseCost: "", stock: "", lowStockThreshold: "5" }); toast.success("Product added"); } catch (error: any) { toast.error(error.message); } };
  if (query.isLoading || !query.data) return <PageLoader />; const low = query.data.filter(product => product.stock <= product.lowStockThreshold);
  return <div className="page-stack"><SectionHeader eyebrow="Stock room" title="Inventory" description="Stay ahead of what’s moving and what needs a reorder." action={<Button onClick={() => setShowForm(true)}><Plus size={16} /> Add product</Button>} /><div className="inventory-summary"><div className="inventory-callout"><div className="callout-icon amber"><PackagePlus size={19} /></div><div><strong>{low.length} products need attention</strong><span>{low.length ? low.map(item => item.name).join(", ") : "Stock levels look healthy across your catalogue."}</span></div><Link href="#inventory-table" className="text-link">Review <ChevronRight size={14} /></Link></div><div className="inventory-stat"><span>Catalogue value</span><strong>{formatINR(query.data.reduce((sum, product) => sum + Number(product.purchaseCost) * product.stock, 0))}</strong><small>at purchase cost</small></div><div className="inventory-stat"><span>Healthy stock</span><strong>{query.data.length - low.length}<small> / {query.data.length}</small></strong><small>products above threshold</small></div></div><Card title="Product catalogue" kicker="Live stock levels" className="inventory-table" action={<div className="search-field small"><Search size={15} /><input placeholder="Filter products" /></div>}><div id="inventory-table" className="data-table"><div className="data-row data-head"><span>Product</span><span>Sell price</span><span>Purchase cost</span><span>Available</span><span>Status</span></div>{query.data.map(product => <div className="data-row" key={product.id}><span className="product-cell"><span className="product-badge"><ShoppingBag size={15} /></span><strong>{product.name}</strong></span><span>{formatINR(product.sellingPrice)}</span><span>{formatINR(product.purchaseCost)}</span><span><strong>{product.stock}</strong> <small>units</small></span><span>{product.stock <= product.lowStockThreshold ? <MiniPill tone="amber">Low stock</MiniPill> : <MiniPill tone="sage">Healthy</MiniPill>}</span></div>)}</div></Card>{showForm && <Modal title="Add a product" onClose={() => setShowForm(false)}><div className="form-grid"><label>Product name<input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Toor Dal" /></label><label>Selling price<input type="number" value={form.sellingPrice} onChange={e => setForm({ ...form, sellingPrice: e.target.value })} placeholder="0" /></label><label>Purchase cost<input type="number" value={form.purchaseCost} onChange={e => setForm({ ...form, purchaseCost: e.target.value })} placeholder="0" /></label><label>Opening stock<input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" /></label><label>Low-stock threshold<input type="number" value={form.lowStockThreshold} onChange={e => setForm({ ...form, lowStockThreshold: e.target.value })} placeholder="5" /></label></div><Button onClick={add} disabled={create.isPending || !form.name || !form.sellingPrice || !form.purchaseCost || !form.stock}>{create.isPending ? "Saving…" : "Add product"}</Button></Modal>}</div>;
}

function Insights() {
  const dashboard = trpc.dashboard.get.useQuery(); const ask = trpc.insights.ask.useMutation(); const [question, setQuestion] = useState(""); const [answer, setAnswer] = useState<any>(null); const questions = ["What were my sales today?", "How much money do customers owe me?", "Which product sold the most?", "What were my biggest expenses?", "Which products need restocking?", "How did this month compare with last month?"];
  const submit = async (value?: string) => { const q = (value ?? question).trim(); if (!q) return; setQuestion(q); try { setAnswer(await ask.mutateAsync({ question: q })); } catch (error: any) { toast.error(error.message); } };
  return <div className="page-stack"><SectionHeader eyebrow="Ask your business" title="Business insights" description="Plain-language answers, grounded in the records you’ve already saved." action={<MiniPill tone="sage"><Database size={13} /> Data-backed</MiniPill>} /><div className="insights-layout"><Card className="insights-ask-card"><div className="insight-intro"><div className="insight-mark"><Sparkles size={18} /></div><div><h2>What would you like to know?</h2><p>Ask about sales, receivables, expenses or stock.</p></div></div><div className="insight-input"><input value={question} onChange={e => setQuestion(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()} placeholder="e.g. Which product sold the most?" /><Button onClick={() => submit()} disabled={ask.isPending || !question.trim()}>{ask.isPending ? <RefreshCw size={15} className="spin" /> : <ArrowUpRight size={16} />}</Button></div>{answer && <div className="insight-answer"><div className="answer-label"><span className="status-dot" /> Answer from your shop records</div><p>{answer.response}</p>{answer.data && <pre>{JSON.stringify(answer.data, null, 2).replace(/[{}\"]/g, "")}</pre>}</div>}<div className="suggested-questions"><span className="eyebrow">Common questions</span>{questions.map(item => <button key={item} onClick={() => submit(item)}>{item}<ChevronRight size={14} /></button>)}</div></Card><Card title="Performance snapshot" kicker="Current period"><div className="insight-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={dashboard.data?.monthlyRevenue ?? []} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="#34373c" /><XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#858991", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#858991", fontSize: 10 }} tickFormatter={v => `₹${Math.round(v / 1000)}k`} /><Tooltip cursor={{ fill: "#F4F5EF" }} contentStyle={{ border: "1px solid #e6e8df", borderRadius: 10, fontSize: 12 }} formatter={(value: number) => [formatINR(value), "Revenue"]} /><Bar dataKey="value" fill="#A8B7A0" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="mini-insight-list">{(dashboard.data?.bestProducts ?? []).slice(0, 3).map((item, index) => <div key={item.name}><span className="rank">0{index + 1}</span><strong>{item.name}</strong><span>{item.quantity} sold</span></div>)}</div></Card></div></div>;
}

function History() { const dashboard = trpc.dashboard.get.useQuery(); const [filter, setFilter] = useState("all"); if (!dashboard.data) return <PageLoader />; const transactions = dashboard.data.transactions.filter((t: any) => filter === "all" || t.type === filter); return <div className="page-stack"><SectionHeader eyebrow="Your paper trail" title="Transaction history" description="Every entry is visible, timestamped, and easy to trace back." action={<MiniPill><FileText size={13} /> {dashboard.data.transactions.length} recent entries</MiniPill>} /><Card><div className="history-toolbar"><div className="segmented-control compact-control">{[["all", "All"], ["sale", "Sales"], ["credit", "Udhaar"], ["expense", "Expenses"]].map(([key, label]) => <button key={key} className={filter === key ? "selected" : ""} onClick={() => setFilter(key)}>{label}</button>)}</div><div className="search-field small"><Search size={15} /><input placeholder="Search history" /></div></div><div className="data-table history-table"><div className="data-row data-head"><span>Entry</span><span>Type</span><span>Amount</span><span>Source</span><span>When</span></div>{transactions.map((transaction: any) => <div className="data-row" key={transaction.id}><span className="product-cell"><span className={cn("transaction-icon small", transaction.type === "sale" ? "positive" : "neutral")}><ArrowUpRight size={13} /></span><strong>{transaction.note || transaction.category || "Ledger entry"}</strong></span><span><MiniPill tone={transaction.type === "sale" ? "sage" : transaction.type === "credit" ? "amber" : "neutral"}>{transaction.type.replace("_", " ")}</MiniPill></span><span className={transaction.type === "sale" || transaction.type === "repayment" ? "positive-text" : ""}>{formatINR(transaction.amount)}</span><span>{transaction.source === "assistant" ? "Assistant" : transaction.source === "demo_seed" ? "Sample data" : "Manual"}</span><span className="muted-copy">{formatDateTime(transaction.occurredAt)}</span></div>)}</div></Card></div>; }

function Settings() { const reset = trpc.demo.reset.useMutation(); const utils = trpc.useUtils(); const [confirm, setConfirm] = useState(false); const doReset = async () => { try { await reset.mutateAsync(); await Promise.all([utils.dashboard.get.invalidate(), utils.customers.list.invalidate(), utils.inventory.list.invalidate()]); setConfirm(false); toast.success("Demo data reset"); } catch (error: any) { toast.error(error.message); } }; return <div className="page-stack"><SectionHeader eyebrow="Workspace preferences" title="Settings" description="A few honest details about this demo workspace and its integrations." /><div className="settings-grid"><Card title="Shop profile" kicker="Your workspace"><div className="settings-list"><div><span>Shop name</span><strong>Vaibhav General Store</strong></div><div><span>Owner</span><strong>Vaibhav Patil</strong></div><div><span>Location</span><strong>Pune, Maharashtra</strong></div><div><span>Currency</span><strong>Indian Rupee (₹)</strong></div></div></Card><Card title="Integrations & capability" kicker="What’s active"><div className="integration-list"><div><div className="integration-icon sage"><Database size={16} /></div><div><strong>Relational database</strong><span>Connected · records persist across refreshes</span></div><MiniPill tone="sage">Active</MiniPill></div><div><div className="integration-icon sage"><Sparkles size={16} /></div><div><strong>Assistant</strong><span>Deterministic demo mode · grounded in shop data</span></div><MiniPill tone="amber">Demo</MiniPill></div><div><div className="integration-icon neutral"><Mic size={16} /></div><div><strong>Voice input</strong><span>Browser SpeechRecognition where supported</span></div><MiniPill>Browser</MiniPill></div></div></Card><Card title="Reset demo data" kicker="For your live presentation"><p className="settings-copy">Restore the original Vaibhav General Store records and replay the Ramesh udhaar story from a clean state.</p>{confirm ? <div className="confirm-reset"><span>Reset all sample transactions?</span><div><Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="destructive" size="sm" onClick={doReset} disabled={reset.isPending}>{reset.isPending ? "Resetting…" : "Yes, reset"}</Button></div></div> : <Button variant="outline" onClick={() => setConfirm(true)}><RefreshCw size={15} /> Reset sample data</Button>}</Card></div></div>; }

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-header"><h2>{title}</h2><Button variant="ghost" size="icon" onClick={onClose}><X size={18} /></Button></div><div className="modal-body">{children}</div></div></div>; }
function NotFound() { return <div className="not-found"><Store size={25} /><h1>That page got misplaced.</h1><p>Go back to your workspace.</p><Link href="/"><Button>Back to overview</Button></Link></div>; }

export default function App() { return <Shell><Switch><Route path="/" component={Dashboard} /><Route path="/assistant" component={Assistant} /><Route path="/customers" component={Customers} /><Route path="/finance" component={Finance} /><Route path="/inventory" component={Inventory} /><Route path="/insights" component={Insights} /><Route path="/history" component={History} /><Route path="/settings" component={Settings} /><Route component={NotFound} /></Switch></Shell>; }
