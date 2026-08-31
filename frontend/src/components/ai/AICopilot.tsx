import React, { useState, useRef, useEffect } from "react"
import { useAuthStore } from "../../stores/authStore"
import { Bot, X, Send, Minimize2, Maximize2, Sparkles } from "lucide-react"

interface Message {
  id: string
  from: "user" | "ai"
  text: string
}

const STUDENT_RULES: [RegExp, () => string][] = [
  [/skill.*(miss|gap|need|require)|missing.*skill|what.*learn/i, () => `🎯 **Top Skill Gaps across Active Tech Drives:**\n\n• **Cloud & DevOps:** Container Orchestration & Microservices (93% demand, 38% verified pool)\n• **AI / ML:** PyTorch, RAG & LLM Fine-Tuning (98% demand, 32% verified)\n• **Full-Stack:** React, TypeScript & Scalable APIs (96% demand)\n• **Core Tech:** DSA & Dynamic Programming (99% demand)\n\n💡 Head over to Assessments to verify your skills and unlock badges.`],
  [/google|microsoft|amazon|goldman|tcs/i, () => `🏢 **Tech Industry Partner Requirements:**\n\n• **Google India (₹34.5 LPA):** DSA & Algorithms: EXPERT, Full-Stack: INTERMEDIATE, CGPA ≥ 8.0\n• **Microsoft IDC (₹28.0 LPA):** DSA & Algorithms: EXPERT, Cloud & DevOps: INTERMEDIATE\n• **Amazon AWS (₹32.0 LPA):** Machine Learning & AI: EXPERT, Python Data Engineering: EXPERT\n• **Goldman Sachs (₹38.0 LPA):** Low-Latency C++ & Algorithms: EXPERT, CGPA ≥ 8.5\n\n✅ Open Career Board to see your live match percentage and apply.`],
  [/noc|clearance|certificate/i, () => `📜 **Digital NOC Process for Internships:**\n\n1. Go to **NOC Portal** → **Request New NOC**\n2. Enter Company Name, Role, CTC & Offer Letter URL\n3. TPO & Academic Dean will digitally sign with SHA-256 seal within 48 hours\n4. Download official university certificate for joining`],
  [/apply|application/i, () => `📋 **How to Apply:**\n\n1. Go to **Career Board**\n2. Find drives with high **Match %** badge\n3. Click **Apply Now** — your verified skill profile is auto-attached\n4. Track: Applied → Shortlisted → Interview → Offer\n\n⚡ Verified skill applications are prioritized by 73% of recruiters.`],
]

const TPO_RULES: [RegExp, () => string][] = [
  [/8.*cgpa|cgpa.*8|docker|filter.*student/i, () => `🔍 **Students matching CGPA ≥ 8.0 + Verified Skills:**\n\n• Aarav Sharma (CSE, 9.1) — DSA: EXPERT, Cloud: Verified\n• Sneha Patel (AI/ML, 9.4) — ML: EXPERT, PyTorch: EXPERT\n• Pooja Reddy (IT, 8.9) — Full-Stack & React: EXPERT\n+18 more eligible students across engineering branches\n\n📥 Go to Analytics → Branch Sourcing to export as CSV.`],
  [/noc.*pending|pending|approve/i, () => `📋 **Pending NOC Requests:**\n\n• Aarav Sharma — ₹34.5 LPA @ Google India (Aug 28)\n• Sneha Patel — ₹32.0 LPA @ Amazon AWS (Aug 29)\n• Pooja Reddy — ₹28.0 LPA @ Microsoft IDC (Aug 30)\n\nNavigate to **NOC Portal** to digitally sign.`],
  [/placement.*rate|statistics|how many placed/i, () => `📊 **Batch 2026 Placement Statistics:**\n\n• Overall: 88.6% across all engineering branches\n• CSE: 94.6% | IT: 91.2% | AI/ML: 96.0% | ECE: 84.5%\n• Average CTC: ₹16.4 LPA | Highest: ₹48.0 LPA\n\n📥 Export the full placement accreditation report from the header bar.`],
]

const RECRUITER_RULES: [RegExp, () => string][] = [
  [/top.*candidate|best|dsa|ml|find.*candidate/i, () => `🏆 **Top Candidates by Verified Competency:**\n\n1. **Sneha Patel** (AI/ML, 9.4) — Machine Learning: EXPERT, PyTorch: EXPERT ⭐\n2. **Aarav Sharma** (CSE, 9.1) — DSA: EXPERT, Cloud APIs: EXPERT ⭐\n3. **Pooja Reddy** (IT, 8.9) — React & TypeScript: EXPERT, UI Systems: EXPERT\n4. **Rohan Verma** (CSE, 8.7) — Distributed Systems: EXPERT\n\nClick **View Applicants** on your drive to shortlist directly.`],
  [/competency|skills|matrix|verification/i, () => `🛡️ **Verified Competency & Skill Distribution Report:**\n\n• High Integrity (90%+): 142 candidates (82.4%)\n• Moderate (75–89%): 26 candidates (14.2%)\n• Flagged (<75%): 6 auto-excluded (3.4%)\n\n✅ Standardized proctored code evaluations with automated test-case suites.`],
  [/time.*hire|fast|pipeline/i, () => `⚡ **Hiring Pipeline Stats:**\n\n• Avg Time-to-Hire: 11.2 days (62% faster)\n• Applied → Shortlisted: 84.1%\n• Interview Conversion: 21.4%\n• Offer Acceptance: 92.8%`],
]

function getAIResponse(role: string, msg: string): string {
  const rules = role === "STUDENT" ? STUDENT_RULES : role === "TPO" ? TPO_RULES : RECRUITER_RULES
  for (const [pattern, handler] of rules) {
    if (pattern.test(msg)) return handler()
  }
  const defaults: Record<string, string> = {
    STUDENT: "I am your AI Placement Copilot!\n\nAsk me about:\n• Tech placement drives & company eligibility\n• DSA, Full-Stack, AI/ML, and Cloud skill gaps\n• Internship NOC clearances & portfolio verification\n\nTry: *\"What are the requirements for Google or Amazon?\"*",
    TPO: "I am your AI Placement Intelligence!\n\nAsk me about:\n• Student eligibility across branches (CSE, IT, AI/ML, ECE)\n• Pending NOC approvals & digital signatures\n• Placement batch analytics & NIRF metrics\n\nTry: *\"Show batch 2026 placement statistics\"*",
    COMPANY: "I am your AI Talent Advisor!\n\nAsk me about:\n• Top candidates in Full-Stack, AI/ML, or DSA\n• Verified Competency & Skill Distribution Reports\n• Hiring pipeline velocity\n\nTry: *\"Find top candidates in Machine Learning & DSA\"*",
  }
  return defaults[role] || defaults.STUDENT
}

const SUGGESTIONS: Record<string, string[]> = {
  STUDENT: ["What are Google SDE requirements?", "Explain top skill gaps in cloud", "How do I request an internship NOC?"],
  TPO: ["Show batch placement stats", "Pending NOC approvals", "Students with 8.0 CGPA + Verified Skills"],
  COMPANY: ["Find top candidates in DSA & AI", "Show Verified Competency & Skill Report", "Average time-to-hire?"],
  ACADEMICIAN: ["What is the largest curriculum gap?", "Which tech skills are most in demand?", "Show skill tier breakdown"],
}

const AICopilot: React.FC = () => {
  const { user } = useAuthStore()
  const role = user?.role || "STUDENT"
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([{
    id: "welcome", from: "ai",
    text: role === "STUDENT"
      ? `👋 Hi ${user?.full_name?.split(" ")[0] || "there"}! I am your AI Placement Copilot.\n\nAsk me about skill gaps, NOC status, drive eligibility, or career strategy.`
      : role === "TPO"
      ? `📊 AI Placement Intelligence ready.\n\nQuery student eligibility, NOC approvals, or placement analytics.`
      : `🏢 AI Talent Advisor ready.\n\nFind top candidates, analyze your pipeline, or review candidate competency tiers.`
  }])
  const [input, setInput] = useState("")
  const [thinking, setThinking] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }) }, [messages])

  const sendMessage = async (text?: string) => {
    const query = (text || input).trim()
    if (!query) return
    setInput("")
    setMessages(m => [...m, { id: Date.now().toString(), from: "user", text: query }])
    setThinking(true)
    await new Promise(r => setTimeout(r, 850))
    setMessages(m => [...m, { id: (Date.now()+1).toString(), from: "ai", text: getAIResponse(role, query) }])
    setThinking(false)
  }

  const suggestions = SUGGESTIONS[role] || SUGGESTIONS["STUDENT"]
  const showSuggestions = messages.length <= 1

  if (!open) return (
    <button id="ai-copilot-fab" onClick={() => setOpen(true)} title="AI Placement Copilot"
      style={{ position:"fixed", bottom:"2rem", right:"2rem", zIndex:1000, width:"56px", height:"56px", borderRadius:"50%", background:"linear-gradient(135deg,#8B5CF6,#06B6D4)", border:"none", boxShadow:"0 4px 24px rgba(139,92,246,0.45)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <Bot size={26} color="#fff" />
    </button>
  )

  return (
    <div id="ai-copilot-panel" style={{ position:"fixed", bottom:"2rem", right:"2rem", zIndex:1000, width:"400px", maxHeight: minimized ? "60px" : "580px", borderRadius:"18px", overflow:"hidden", background:"var(--bg-surface)", border:"1px solid rgba(139,92,246,0.35)", boxShadow:"0 16px 60px rgba(0,0,0,0.5)", display:"flex", flexDirection:"column", transition:"max-height 0.3s ease" }}>
      {/* Header */}
      <div style={{ padding:"0.85rem 1.25rem", display:"flex", alignItems:"center", gap:"0.75rem", background:"linear-gradient(135deg,rgba(139,92,246,0.2),rgba(6,182,212,0.1))", borderBottom:"1px solid rgba(139,92,246,0.2)", flexShrink:0 }}>
        <div style={{ width:"34px", height:"34px", borderRadius:"50%", background:"linear-gradient(135deg,#8B5CF6,#06B6D4)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Bot size={17} color="#fff" />
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, fontSize:"0.88rem" }}>AI Placement Copilot</div>
          <div style={{ fontSize:"0.7rem", color: thinking ? "#F59E0B" : "#10B981", display:"flex", alignItems:"center", gap:"0.3rem" }}>
            <div style={{ width:"6px", height:"6px", borderRadius:"50%", backgroundColor: thinking ? "#F59E0B" : "#10B981" }} />
            {thinking ? "Thinking..." : "Online · SIH 2026 Intelligence"}
          </div>
        </div>
        <button onClick={() => setMinimized(m => !m)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-secondary)" }}>
          {minimized ? <Maximize2 size={15} /> : <Minimize2 size={15} />}
        </button>
        <button onClick={() => setOpen(false)} style={{ background:"none", border:"none", cursor:"pointer", color:"var(--text-secondary)" }}>
          <X size={15} />
        </button>
      </div>

      {!minimized && <>
        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"0.9rem", display:"flex", flexDirection:"column", gap:"0.75rem" }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ display:"flex", flexDirection: msg.from === "user" ? "row-reverse" : "row", gap:"0.5rem", alignItems:"flex-start" }}>
              <div style={{ width:"26px", height:"26px", borderRadius:"50%", flexShrink:0, background: msg.from === "ai" ? "linear-gradient(135deg,#8B5CF6,#06B6D4)" : "rgba(139,92,246,0.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.6rem", fontWeight:700, color: msg.from === "ai" ? "#fff" : "var(--accent-primary)" }}>
                {msg.from === "ai" ? <Bot size={13} color="#fff" /> : "ME"}
              </div>
              <div style={{ maxWidth:"82%", padding:"0.65rem 0.85rem", borderRadius: msg.from === "user" ? "14px 4px 14px 14px" : "4px 14px 14px 14px", backgroundColor: msg.from === "user" ? "rgba(139,92,246,0.15)" : "var(--bg-base)", border:"1px solid var(--border-surface)", fontSize:"0.8rem", lineHeight:1.6, whiteSpace:"pre-wrap" }}
                dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\*(.*?)\*/g,"<em>$1</em>") }}
              />
            </div>
          ))}
          {thinking && (
            <div style={{ display:"flex", gap:"0.5rem", alignItems:"center" }}>
              <div style={{ width:"26px", height:"26px", borderRadius:"50%", background:"linear-gradient(135deg,#8B5CF6,#06B6D4)", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Bot size={13} color="#fff" />
              </div>
              <div style={{ padding:"0.65rem 0.85rem", borderRadius:"4px 14px 14px 14px", backgroundColor:"var(--bg-base)", border:"1px solid var(--border-surface)", display:"flex", gap:"4px" }}>
                {[0,1,2].map(i => <div key={i} style={{ width:"6px", height:"6px", borderRadius:"50%", backgroundColor:"var(--accent-primary)", opacity: 0.7 + i * 0.1 }} />)}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions */}
        {showSuggestions && (
          <div style={{ padding:"0 0.9rem 0.6rem", display:"flex", flexDirection:"column", gap:"0.35rem" }}>
            <p style={{ fontSize:"0.7rem", color:"var(--text-secondary)", marginBottom:"0.1rem" }}>Try asking:</p>
            {suggestions.map(s => (
              <button key={s} onClick={() => sendMessage(s)} style={{ textAlign:"left", padding:"0.4rem 0.7rem", borderRadius:"8px", background:"rgba(139,92,246,0.08)", border:"1px solid rgba(139,92,246,0.2)", color:"var(--accent-primary)", fontSize:"0.76rem", cursor:"pointer" }}>
                <Sparkles size={11} style={{ marginRight:"0.3rem", verticalAlign:"middle" }} />{s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ padding:"0.65rem 0.9rem", borderTop:"1px solid var(--border-surface)", display:"flex", gap:"0.5rem", alignItems:"center" }}>
          <input id="ai-copilot-input" type="text" className="input-field" placeholder="Ask me anything..." value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); sendMessage() } }}
            style={{ flex:1, fontSize:"0.83rem" }} />
          <button id="ai-copilot-send" onClick={() => sendMessage()} disabled={!input.trim() || thinking}
            style={{ padding:"0.5rem", borderRadius:"8px", background: input.trim() ? "linear-gradient(135deg,#8B5CF6,#06B6D4)" : "var(--bg-base)", border:"1px solid var(--border-surface)", cursor: input.trim() ? "pointer" : "not-allowed", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Send size={14} color={input.trim() ? "#fff" : "var(--text-secondary)"} />
          </button>
        </div>
      </>}
    </div>
  )
}

export default AICopilot
