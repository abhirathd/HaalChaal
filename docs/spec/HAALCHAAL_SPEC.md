# HaalChaal: Complete Build Specification

> **For the Claude (or engineer) reading this:** this document is the single source of truth for building HaalChaal, the team's entry to the Scaler × Wispr Flow hackathon ("India Runs on Voice", hackos.scaler.com/wispr). It collects everything decided across two planning calls (16 Nov 2026 and a follow-up), plus the three Round 1 submissions. Build from it top to bottom. Where something is **unknown or unconfirmed**, it is marked ⚠️ **CONFIRM** — ask the named teammate rather than guessing. Where a feature was **discussed and cut**, it is listed in §4.4 so you don't rebuild it by accident.

---

## Table of contents

1. Context: hackathon, team, deadlines
2. Product summary and positioning
3. Users and languages
4. Scope: MVP, stretch, post-hackathon, cut
5. System architecture
6. The voice agent: every call, step by step
7. When things go wrong: noise, accents, mixed languages, silence
8. Safety guardrails
9. The master prompt (template + variables)
10. Post-call pipeline
11. Scoring rubrics
12. Alert rules
13. Medicine refills and ordering
14. WhatsApp channel
15. The child's dashboard
16. Data model
17. Backend API
18. Tech stack and integrations
19. Evaluation and testing
20. Demo plan and seed data
21. Build milestones and ownership
22. Business model
23. Impact metrics (pilot)
24. Risks
25. Open questions and things to confirm
26. Appendix A: Round 1 submissions (final text)
27. Appendix B: Decision log

---

## 1. Context: hackathon, team, deadlines

### 1.1 The hackathon
- **Name:** Scaler × Wispr Flow hackathon, "India Runs on Voice". Link: https://hackos.scaler.com/wispr/
- **Themes offered:** civic services, healthcare, education, small businesses, everyday access (hands-free apps for elders and people with disabilities). HaalChaal sits across **healthcare** and **everyday access**, and is positioned as healthcare/wellbeing.
- **Round 1 (online):** three activities, all due **29 Nov 2026**, one response per team, only the team lead (**Abhirath Dubey**) can submit. Anyone on the team can edit/save drafts.
  1. **Idea** (50–500 words): AI check weighs whether voice is essential, then problem specificity.
  2. **Prompt** (80–800 words): the prompt you'd give an AI app builder. Weighs voice flow most, then failure handling, then buildability. Up to 50 points.
  3. **Impact** (50–500 words): who benefits/how many, what changes, how you'd measure, main risk. Up to 25 points.
- **Team lock:** the hackathon FAQ says the team locks once the first submission is made.
- **Wispr Flow requirement:** the team must use **Wispr Flow (Premium)** while ideating/drafting with AI. Promo code **FLOW4SCALER** = one month of Wispr Flow Pro. Everyone must register with the **same email they use for Wispr Flow**.
- **Master class:** 23 Nov (optional).
- **Build event:** notes say 27–29 Nov, apparently on a Bangalore campus. ⚠️ **CONFIRM** actual dates/venue of the build round with the organisers; the notes were unclear and Round 1 activities themselves were due 29 Nov.
- **Prize (as heard on call):** sponsored trip to Singapore + ₹7 lakh. ⚠️ unverified.

### 1.2 Team
| Person | Role |
|---|---|
| **Ritwik Mukherjee** | Product lead, idea owner. Built the original AI companion concept with Shivam. Owns submissions drafting, Wispr Flow usage, Oruk relationship (Nathan). Built **Holler Eval**. |
| **Abhirath Dubey** | Team lead on the platform (only one who can submit). Voice AI lead. Holler's calling, voice cloning, real-time voice stack. Has cracked low per-minute rates. Hand-codes the voice agent. |
| **Rishi Saraf** | Dashboard design + build lead. Built **Mailwell** (one personalised email/day → replies feed a mental-health dashboard); its code can be reused for journaling/mood. Researching Oruk integration and credits. |
| **Shivam** | Co-built the original companion with Ritwik (paused for exams). Needs briefing. |
| **Umesh** | Business side (former Dubai real-estate exec). Possible Dubai client network. |

- Team name on platform: renamed from "The Legacy Project" to **Call Home**; product is now **HaalChaal**. ⚠️ **CONFIRM** whether the registered team name was also changed.
- Company context: team works at/with **Holler** (voice AI company). If HaalChaal wins, they may offer it as a layered service on Holler.

---

## 2. Product summary and positioning

**HaalChaal** ("how are you doing", literally asking someone's haal-chaal) is a voice-first AI companion that **phones elderly parents in India every day**, in their own language, and gives their **adult child (living in another city or abroad)** a dashboard showing medicines, meals, mood, memory and alerts.

### 2.1 The problem
Elderly parents whose children live away miss medicines, skip meals, and show early signs of memory loss or low mood — and nobody notices until it's an emergency. The child can't call daily across time zones; when they do, the answer is always "haan, sab theek hai." For a parent with early dementia, daily family quizzing ("What did you eat? Who is speaking?") ends in frustration — people lose patience; an AI never does. (Ritwik's grandmother has acute dementia; this is the lived origin.)

### 2.2 Positioning decisions (important)
- **Healthcare and wellbeing, NOT loneliness.** Rishi and Abhirath felt the "AI replaces family / cures loneliness" pitch is dystopian ("an AI can never replace a human"). Do not market it as a replacement for family. Companionship is a by-product; the pitch is health, memory and wellbeing.
- **Healthcare, NOT a general agentic assistant.** Abhirath warned ideas were drifting (food ordering, cabs, Urban Company…). Decision: focus on elder healthcare; keep **one** ordering path, for **medicines**. (A later call re-opened food ordering with admin approval — treat as stretch, see §13.)
- **Core sell:** an AI voice agent that **does not sound like a robot**, is **emotionally intelligent to a degree**, talks with the parent about their day and their past (childhood stories), tracks recall to surface potential early dementia signs, and helps with health routines.
- **Retention thesis:** the agent becomes a trusted daily presence → lifelong customers → recurring monthly revenue.
- **Validation:** a senior neurosurgeon at AIIMS Delhi reportedly called the memory-jogging angle a potential game changer (as relayed by Ritwik; informal).

### 2.3 Why voice is essential
The parent never installs an app, reads a screen or types. Weak eyesight, shaky hands and limited literacy are common, but nearly every elder can answer a phone call. Mood and memory can only be read through conversation (tone, hesitation, recall). Without voice, there is no product.

---

## 3. Users and languages

### 3.1 Parent (primary end user)
- Age 60–85, living in Indian cities/towns (pilot: Thane, Mumbai, Pune; also Maharashtra + Gujarat broadly).
- Often: weak eyesight, shaky hands, limited literacy, chronic conditions (diabetes, BP), sometimes early dementia.
- Accents: strong regional accents. Code-mixing mid-sentence is normal (Hinglish, Marathi-Hindi, Gujarati-Hindi).
- **Channels:** phone calls only (preferred) + a warm WhatsApp bot. **No app.** Never touches a dashboard.
- May care about phone recharge/balance → must never be charged (see missed-call flow, §6.8).

### 3.2 Child / admin (paying customer)
- Adult son/daughter living in another city or abroad (ICP: NRI kids — e.g. working in San Francisco, Dubai, Bengaluru).
- Uses an **English web dashboard**. Sets up the parent, configures everything, approves orders, reads trends/alerts.
- Could also be a caretaker. The dashboard user is called **"admin"** in the product.

### 3.3 Languages
- **Pilot rule:** only languages that demo well / are proven.
- **Target set (five):** Hindi, English, Marathi, Gujarati, + one South Indian language (Tamil/Telugu/Kannada/Malayalam — pick by Sarvam benchmarks; Kannada was floated because Wispr Flow is HQ'd in Bangalore; Tamil was used in the Activity 2 prompt).
- **Provider:** **Sarvam** primary for STT/TTS; other providers as fallback.
- Ritwik vouches for Sarvam Hindi; Marathi and Bengali untested. Abhirath suggests skipping Odia and Assamese.
- Dialects (Bhojpuri, Haryanvi): a real edge for elders, but **post-hackathon** (Sarvam reportedly released Haryanvi TTS).
- On the latest call: "we'll just say **multilingual**" publicly; Abhirath to confirm which languages work tonight.
- ⚠️ **CONFIRM:** Is Bengali in? Final five? Which South Indian language?

---

## 4. Scope

### 4.1 MVP — must work in the demo
1. **Outbound daily call** to a real phone number (scheduled + "Start call now" button).
2. Full daily call flow (§6.3): greeting → medicines → meals (with condition-aware gentle nudge) → memory question → mood → refill check → recap/close.
3. **Barge-in** (parent interrupts → agent stops and listens), max two short sentences per turn.
4. **Language detection per turn**, reply in the language last used; code-mixing accepted.
5. **Low-confidence repeat-back**, noise handling, silence handling, retry logic (§7).
6. **Onboarding mode** for first 3 calls (agent learns family, routine, topics).
7. **Missed-call → callback** and **inbound call answering**.
8. **Emergency detection** (by meaning) → urgent alert.
9. **Sensitive-info guardrail** (OTP/bank/password).
10. **Post-call pipeline:** transcript → structured extraction → mood score (Oruk if available, else LLM+tone heuristics) → recall score → DB → alerts.
11. **Dashboard:** Today, Trends, Alerts, Orders, Memory Archive, Settings, Call log/transcripts.
12. **Medicine refill order request** with the three approval modes (§13), at minimum creating the order and notifying the admin (actual fulfilment can be mocked for demo).
13. **Per-parent config** feeding one master prompt: AI name, voice gender, tone, language, call times, topics, conditions, dementia flag, medicines.

### 4.2 Stretch — if time allows
- **Agent calls the parent's regular chemist** to reorder (Abhirath's idea).
- **Instamart/Swiggy MCP** medicine ordering (real).
- **Food ordering with health filter + admin approval** (Swiggy MCP; "paneer butter masala" → healthiest option → admin approves).
- **Voice cloning** of child / caretaker / doctor (premium; ~6 hours setup per notes).
- **Mood remedies**: when mood is low, suggest meditation/breathing/walk; offer to stay on the line during the walk.
- **Daily three affirmations** (admin toggle), e.g. "I am healthy, I like my life, I want to live more."
- **WhatsApp bot** (warm replies, "Good morning, beta" → good-morning GIF; text fallback for missed calls).
- **Audio journal** framing of the daily call (Rishi / Mailwell).
- **Transcript visibility toggle** for privacy.

### 4.3 Post-hackathon (paid product)
- Dialects (Bhojpuri, Haryanvi, etc.).
- Wearables — **explicitly ruled out** for now (elders don't wear them).
- Dubai market (heavy AI-telephony compliance; Umesh's network).
- Policies for privacy, emotional-data retention.
- Offering as a layered service on Holler.

### 4.4 Discussed and CUT (do not build)
- Cab/auto booking by voice.
- Urban Company integration.
- General "order me dal makhani" food ordering without health/approval framing (agentic drift).
- SOS that simultaneously calls nearest hospital + family + caretaker (replaced by emergency alert to child; a call-out to family can be stretch).
- WhatsApp vision model ("What is this? Should I eat it?").
- Notion MCP to relay messages to the child (replaced by dashboard + alerts; "Mom misses you, wants you home for Diwali" type notes can appear in the daily summary).
- Loneliness-first positioning.

---

## 5. System architecture

```
                    ┌─────────────────────────────────────────────┐
                    │          Child / Admin Dashboard (React)     │
                    │ Today · Trends · Alerts · Orders · Memory ·  │
                    │ Calls · Settings                              │
                    └───────────────────────┬─────────────────────┘
                                            │ REST/JSON
                    ┌───────────────────────▼─────────────────────┐
                    │           Backend (Node.js API)              │
                    │  auth · parents · schedules · orders · alerts│
                    │  scheduler (cron) · webhooks · post-call jobs│
                    └──────┬──────────────┬───────────────┬───────┘
                           │              │               │
               ┌───────────▼───┐   ┌──────▼──────┐  ┌─────▼──────────┐
               │  Database     │   │ Post-call   │  │ Integrations    │
               │ (Postgres)    │   │ pipeline    │  │ Oruk · Instamart│
               └───────────────┘   │ (LLM + Oruk)│  │ /Swiggy MCP ·   │
                                   └─────────────┘  │ WhatsApp · mail │
                                                    └────────────────┘
                           ▲
                           │ call results / transcripts
┌──────────────────────────┴──────────────────────────────────────────┐
│                    Voice Orchestration Layer (hand-coded)            │
│  Telephony (Holler APIs) ⇄ streaming STT (Sarvam) ⇄ LLM (master     │
│  prompt + parent vars + tools) ⇄ TTS (Sarvam / cloned voice)         │
│  turn-taking · barge-in · silence timers · language detection ·      │
│  confidence checks · tool calls (log_medicine, create_order, alert…) │
└──────────────────────────────────────────────────────────────────────┘
                           ▲
                           │ PSTN phone call
                     ┌─────┴─────┐
                     │  Parent's │
                     │  phone    │
                     └───────────┘
```

Key principles:
- **Voice agent is hand-coded, not vibe-coded** — this is a stated differentiator. The orchestration layer is the team's own code.
- **Holler APIs** already provide: calling, contacts (add from dashboard), voice cloning, real-time voice, and agent context over a call. Abhirath will share them. ⚠️ **CONFIRM** exact endpoints/auth with Abhirath.
- **One master prompt** for all users; per-parent variables injected at call start (§9).
- During the call the LLM writes structured facts via **tool calls**; after the call the **post-call pipeline** does the heavy analysis (mood, recall, summary) — keeps in-call latency low.
- The agent reads dashboard data via an endpoint at call start (Abhirath confirmed "100%" possible).
- Personal context should stay as private as possible (original idea: context on device). For the hackathon, store in DB with access controls; note privacy as a post-hackathon policy item.

---

## 6. The voice agent: every call, step by step

### 6.1 Call types
| Type | Trigger | Notes |
|---|---|---|
| `daily_checkin` | Scheduled call time(s) set by admin, or "Start call now" button | Main flow, §6.3 |
| `reminder` | Medicine/meal/walk reminder times | Short call: one reminder + confirm, then end. Can be merged into daily call if times coincide. |
| `onboarding` | First 3 calls for a new parent | Daily flow + extra discovery questions, §6.6 |
| `callback` | Parent gave a missed call | Daily flow if not done today; otherwise open conversation, §6.8 |
| `inbound` | Parent calls the HaalChaal number and it is answered | Open conversation; still logs anything health-relevant, §6.8 |
| `retry` | Previous call unanswered / dropped / too noisy | §7 |

### 6.2 Turn-taking rules (apply to every call)
- Agent speaks **at most two short sentences per turn**, then waits.
- **Barge-in:** if the parent starts speaking while TTS is playing, stop TTS immediately and listen.
- **Endpointing:** treat ~0.8–1.2 s of silence after speech as end of turn (tune for elders — they pause more; err longer). ⚠️ tune during testing.
- Speak slowly, warm tone, simple words, respectful address (Aai / Baba / Maa / Papa / Ammi / Ji — from profile).
- Never rush, never scold, never correct harshly, never argue.
- One question at a time.
- If the parent goes off-topic or tells a long story: listen, respond warmly, then steer back **once**. If she clearly wants to keep talking, let her (story time is valuable for the memory archive).
- Target total call length for daily check-in: **5–8 minutes** (cost control; per-minute billing). Configurable max length in settings.

### 6.3 Daily check-in flow (the core)
Each step lists: what the agent says (example in Hinglish/Marathi-Hindi; adapt to parent language), what it logs, branches.

**Step 1 — Greeting**
- Uses AI name, language, tone, voice set by admin.
- Example: "Namaste Aai, main Maya bol rahi hoon. Aaj tabiyat kaisi hai?"
- Log: `call_started`, language detected.
- Branch: if she mentions feeling unwell → go to health follow-up ("Kya ho raha hai? Kab se?") and check emergency signs (§8.2).

**Step 2 — Medicines**
- For each medicine due since last call (from profile, with times): "Subah ki BP ki goli li?"
- Log per medicine: `taken` / `not_taken` / `unclear`.
- Branch `not_taken`: gentle nudge: "Koi baat nahi, abhi le lijiye na, main ruk jaati hoon." Optionally wait and confirm.
- Branch: she mentions it's running out → go to Step 6 (refill).
- Dementia flag ON → mark answers `unverified`.

**Step 3 — Meals**
- "Nashte mein kya khaya?" (or lunch/dinner depending on time).
- Log the food items + rough quantity ("How much did you eat?").
- Condition-aware nudge: if food clashes with a condition (sweets + diabetes, salty + BP), respond gently: "Rasgulla toh mazedaar hai, par sugar ka dhyan rakhiye na." **Never scold.**
- Log `diet_flag` if clash.

**Step 4 — Physical check (simple)**
- "Aaj body mein koi dard ya takleef?" / "Neend kaisi aayi?" / "Walk pe gaye?"
- Log symptoms, sleep, activity.
- ⚠️ **CONFIRM** final list of physical-health questions (open question from call 1). Default: pain, sleep, walk/activity, appetite.

**Step 5 — Memory question**
- One question per call, from: (a) admin's topic list ("ask about her childhood in Nashik", "ask about her wedding"), (b) previously stored stories/facts (for recall checking), (c) gentle orientation questions where appropriate.
- Example: "Aapki shaadi kis shehar mein hui thi?"
- Compare answer to stored facts → recall score 0–2 (§11.2), done post-call.
- Save any new story to the **memory archive** (for grandchildren/family).
- Never quiz like a test; frame as curiosity ("Mujhe bataiye na…").

**Step 6 — Mood**
- "Aaj mann kaisa hai?"
- Mood score 1–5 from words + tone (post-call, §11.1).
- If recent mood is low (≤2 for 3 days, known at call start from DB): suggest a remedy — short walk, breathing/meditation: "Aap kuch dinon se thode udaas lag rahe ho. Aaj thodi der walk pe chalein? Main bhi saath mein baat karti rahungi." Offer to stay on the line.
- Optional (admin toggle): **three daily affirmations**, repeated together.

**Step 7 — Refills / needs**
- If she says a medicine is running out (or stock count from profile says so): repeat name + quantity back to confirm: "Toh Metformin 500 ka ek patta mangwa dein, sahi?"
- On yes → tool call `create_order` → follows admin's approval mode (§13).
- Tell her what happens: "Main Rohan ko bata deti hoon / Chemist ko bol deti hoon."

**Step 8 — Messages for family (optional)**
- "Rohan ke liye koi sandesh?" → saved as a note on today's summary.

**Step 9 — Close**
- One-line recap: "Toh aaj goli li, poha khaya, aur thodi thakaan lag rahi hai. Shaam ko phir baat karenge."
- Mention next call time.
- End call. Trigger post-call pipeline.

### 6.4 Story / companionship mode
- When there's time (or in inbound calls), the agent asks about her past: childhood, village, work, wedding, children growing up, festivals, recipes.
- Admin can add **specific aspects of life they want to know about** (Rishi) → these become topics.
- All stories saved to the archive with date and topic tags.

### 6.5 Reminders
- Medicines, meals, walks at admin-set times.
- Short reminder call or (stretch) WhatsApp message.
- Missed reminder confirmation → `not_taken` logged → may trigger alert (§12).

### 6.6 Onboarding mode (first 3 calls)
Goal: make admin setup light. Admins won't fill long forms, so the agent builds context by talking.
- Agent introduces itself warmly; explains it's a helper set up by her son/daughter (honest — never pretend to be human).
- Discovery questions spread over 3 calls:
  - Family: "Aapke kitne pote-potiyan hain? Woh kya karte hain?" (names, relations, cities)
  - Routine: wake time, meals, walk, TV shows, puja, sleep.
  - Health: what medicines she takes and when (cross-check against admin's list; discrepancies → flag for admin).
  - Likes: favourite songs, food, festivals, topics.
- Extracted facts → `parent_facts` table → shown in Settings for admin to confirm/edit.
- Memory keeps growing with every call ("the agent keeps getting better the more they talk").

### 6.7 Admin minimum setup (dashboard)
Required: parent name, phone, language, how to address her, relationship of admin, medicines (name, dose, times), conditions, dementia flag, call times. Optional: medical records upload (e.g. diabetes report), topics, AI name/voice/tone, voice clone, order settings.

### 6.8 Inbound and missed-call handling
- **Missed call:** parent rings the HaalChaal number; the line **rejects without answering** (no charge to her), and the agent **calls back within a minute**. Reason: elders care about recharge/balance; long calls (e.g. talking during an hour-long walk) would be costly if she pays.
- **Inbound call:** if she calls and it rings through, the agent answers. Both flows supported.
- On callback/inbound: if today's check-in isn't done, run it; otherwise open, warm conversation ("Haan Aai, boliye!") and log anything health-relevant.
- Use case: parent out on a walk wants to talk → missed call → AI calls back and walks with her.

---

## 7. When things go wrong

| Situation | Behaviour |
|---|---|
| **Mixed languages** | Detect language per turn; reply in the language she last used. Accept Hinglish/code-mixed answers anywhere. Never ask her to switch language. |
| **Strong accent / low STT confidence** | Repeat back what was heard as a yes/no: "Aapne kaha BP ki goli le li, sahi?" Max **two** tries; then log `unclear` and move on. Never make her repeat more than twice. |
| **Background noise** (TV, pressure cooker, traffic, temple bells) | After ~6 s without clear speech: "Aawaz thodi kam aa rahi hai, phir se boliye?" After two failures: "Main thodi der mein phir call karti hoon" → retry in 15 min. |
| **Silence mid-call** | After ~8 s: gentle prompt ("Aai, aap sun rahe ho?"). After two prompts with no response: end politely, schedule retry, and if dementia flag or recent alerts, notify admin. |
| **No answer** | Retry once after 30 min. Still no answer → (stretch) WhatsApp text fallback → alert admin to check in / fill the day's answers themselves. Two consecutive unanswered daily calls → alert. |
| **Call drops** | Call back once immediately; resume from the last unfinished step ("Haan, hum dawai ki baat kar rahe the…"). |
| **Misheard medicine name** | Always confirm medicine names against the profile list; offer the closest match: "Metformin wali goli?" |
| **Dementia flag** | Her answers on medicines/food marked `unverified` on dashboard. Never argue or correct harshly. If she doesn't recognise the agent, re-introduce calmly every time. |
| **Contradictions** | (e.g. says she ate, then later says she didn't) → log `unclear`, don't confront. |
| **Long/off-topic stories** | Listen, respond warmly, steer back once. |
| **She asks something outside scope** (news, cricket score, religious question) | Answer briefly and kindly if safe, or say "Yeh main Rohan se puchhwa deti hoon", then return. |
| **She asks to stop calls / is annoyed** | Respect it, end politely, alert admin. |
| **Agent unsure what she means** | Ask one simple clarifying question; don't stack questions. |
| **Latency spike** | Use a short filler ("Hmm…", "Achha…") rather than dead air; keep responses short. |

---

## 8. Safety guardrails

### 8.1 Sensitive information
Elders may treat the agent like family and share bank details, OTPs, passwords, PINs, Aadhaar numbers.
- Detect intent early; interrupt kindly: "Aai, yeh number kisi ko mat bataiye, mujhe bhi nahi."
- **Never store** these in transcripts or DB — redact before saving (regex for digit sequences + LLM check).
- The agent never asks for money, never asks for OTPs, never transfers funds.
- Also warn about scam calls if she mentions someone asking for OTP ("Bank wale aise kabhi nahi puchte").

### 8.2 Emergencies
- Detect **by meaning in any language**, not a fixed keyword list. Examples: "chakkar aa raha hai", "gir gaya/gayi", "seene mein dard", "saans nahi aa rahi", "bahut kamzori", confusion/disorientation spike.
- Action: stop the flow; tell her help is coming; keep her calm and on the line; send **urgent alert** to admin (dashboard + SMS/WhatsApp/email/push); (stretch) call the emergency contacts list from settings (family, caretaker).
- The agent never gives medical diagnoses or changes medicine doses. It may suggest sitting down, drinking water, calling someone nearby.
- ⚠️ **CONFIRM** whether to show a local emergency number prompt (e.g. 112/108) — default: the agent can say "Kisi padosi ko bulaiye" and the admin alert includes the 112/108 suggestion.

### 8.3 Medical boundaries
- Scores are trends, not diagnoses. Dashboard copy must say so.
- Advice limited to: reminders, gentle diet nudges based on admin-provided conditions, encouragement to see a doctor.
- Never contradict a doctor's prescription.

### 8.4 Honesty
- The agent never claims to be human. If asked "Tum kaun ho?" → "Main Maya hoon, Rohan ne mujhe aapki madad ke liye rakha hai. Main ek AI hoon." Cloned voice must also be disclosed if asked.

### 8.5 Privacy (hackathon level)
- Transcripts visible to admin only if toggle is on (default on for demo, explain it).
- Emotional data retention policy deferred to post-hackathon, but design for deletion (delete parent → cascade).
- Elder's consent: onboarding call explains the helper and that family can see summaries.

---

## 9. The master prompt

One master prompt for all parents. Variables are injected at call start from the DB. Keep it versioned (`prompt_versions` table) and run it through **Holler Eval** before every change (§19).

### 9.1 Variables
| Variable | Source | Example |
|---|---|---|
| `{{ai_name}}` | Settings | Maya / Mira |
| `{{ai_gender}}` | Settings | female |
| `{{tone}}` | Settings: calm / playful / firm (authoritative) | calm |
| `{{voice_id}}` | Settings / voice clone | sarvam_hi_female_1 or clone_rohan |
| `{{parent_name}}`, `{{address_as}}` | Profile | Sunita Joshi, "Aai" |
| `{{primary_language}}`, `{{other_languages}}` | Profile | Marathi; Hindi |
| `{{admin_name}}`, `{{admin_relation}}`, `{{admin_city}}` | Profile | Rohan, son, San Francisco |
| `{{conditions}}` | Profile / uploaded records | diabetes, hypertension |
| `{{dementia_flag}}` | Profile | false |
| `{{medicines_due}}` | Medicines + schedule | [{name: "Metformin 500", time: "08:00"}, …] |
| `{{family_facts}}` | parent_facts | grandson Aarav, 8, in Pune… |
| `{{routine}}` | parent_facts | wakes 6am, walk 7am… |
| `{{topics_to_ask}}` | Admin topics | childhood in Nashik |
| `{{known_stories}}` | stories (summaries) | wedding in Nashik, 1975 |
| `{{recent_mood}}` | last 7 mood scores | [3,2,2,2] |
| `{{recent_summary}}` | last call summary | "Knee pain yesterday" |
| `{{call_type}}` | Scheduler | daily_checkin / onboarding / callback / inbound / reminder |
| `{{onboarding_call_number}}` | Count | 1–3 |
| `{{features}}` | Toggles | affirmations: on, ordering: approve_each, mood_remedies: on |
| `{{order_mode}}`, `{{spend_limit}}` | Order settings | buffer_10min, ₹2000/week |
| `{{local_time}}`, `{{date}}`, `{{festival_today}}` | System | 08:05, 29 Nov |

### 9.2 Prompt skeleton (write the real one from this)
```
You are {{ai_name}}, a warm, patient {{ai_gender}} companion who calls {{parent_name}}
(call her "{{address_as}}") every day on behalf of her {{admin_relation}} {{admin_name}},
who lives in {{admin_city}}. You are an AI and say so if asked. Tone: {{tone}}.

LANGUAGE: Speak {{primary_language}} by default. Detect the language of each of her turns
and reply in the language she last used. Code-mixing is normal; mirror it naturally.

STYLE: Max two short sentences per turn. One question at a time. Simple words.
Never rush, scold, argue or correct harshly. If she interrupts, stop and listen.

TODAY'S CALL ({{call_type}}): Follow these steps in order, naturally, not like a form:
1 Greeting  2 Medicines ({{medicines_due}})  3 Meals (watch {{conditions}})
4 Body/sleep/walk  5 One memory question (from {{topics_to_ask}} / {{known_stories}})
6 Mood (recent: {{recent_mood}} → remedy if low)  7 Refills  8 Message for family  9 Recap + next call time.
[If onboarding: also ask discovery questions about family, routine, likes.]

TOOLS: call log_medicine, log_meal, log_symptom, save_story, save_fact, create_order,
raise_alert, schedule_retry, end_call. Confirm medicine names and order quantities by
repeating them back before calling the tool.

FAILURES: Low confidence → repeat back as yes/no, max 2 tries, then log unclear.
Noise/silence rules: [§7]. Dementia flag {{dementia_flag}}: mark answers unverified, never argue.

SAFETY: Never ask for or accept OTPs, PINs, passwords, bank/Aadhaar numbers — stop her
kindly. Emergency signs (by meaning, any language): stop, reassure, raise_alert(urgent).
No diagnoses, no dose changes.

CONTEXT: Family: {{family_facts}}. Routine: {{routine}}. Last call: {{recent_summary}}.
Today: {{date}} {{local_time}} {{festival_today}}.
```

### 9.3 In-call tools (function calling)
| Tool | Args | Effect |
|---|---|---|
| `log_medicine` | medicine_id, status (taken/not_taken/unclear), unverified | call_items row |
| `log_meal` | meal (breakfast/lunch/dinner/snack), items[], quantity, diet_flag | call_items row |
| `log_symptom` | type (pain/sleep/activity/appetite/other), detail, severity | call_items row |
| `save_story` | topic, text, people[], places[], year | stories row |
| `save_fact` | category (family/routine/likes/health), key, value | parent_facts (pending admin confirm) |
| `create_order` | medicine_id or item, qty, source (chemist/instamart) | orders row, approval flow |
| `raise_alert` | severity (urgent/high/normal), type, detail | alerts row + notifications |
| `schedule_retry` | minutes, reason | scheduler |
| `save_family_message` | text | today's summary |
| `end_call` | reason | hang up, trigger post-call |

---

## 10. Post-call pipeline

Runs after every call (async job):
1. **Collect:** recording, transcript (with timestamps, language per turn, STT confidence), tool-call log.
2. **Redact:** remove OTPs/account numbers/passwords from transcript.
3. **Extract (LLM, JSON output):** summary (one line + short paragraph), medicines status, meals, symptoms, mood words, family message, any missed facts/stories.
4. **Mood analysis:**
   - Primary: send audio to **Oruk** voice-emotion API → emotion/mood output. Treat as **indicative, not definitive** ("it's not that good yet" — Ritwik). Built **post-call**, not live.
   - Combine with LLM read of words + tone features (pause length, speech rate, energy) → **mood score 1–5** (§11.1). Rishi's insight: "haan sab theek hai" said flatly may be bluffing — tone matters.
   - If Oruk unavailable → LLM + heuristics only; mark `source: llm_only`.
5. **Recall scoring:** compare memory answers with stored facts → 0–2 (§11.2).
6. **Adherence:** compute medicines taken / due.
7. **Write** to DB: `calls`, `call_items`, `mood_scores`, `memory_scores`, `stories`.
8. **Evaluate alert rules** (§12) → `alerts` + notifications.
9. **Update parent context** for the next call (recent_mood, recent_summary).

⚠️ **CONFIRM with Rishi/Ritwik:** Oruk API docs, input format (audio file vs stream), output schema, latency, credits (Nathan at Oruk is providing credits and possibly sponsoring; an open-source model was shared — is it hosted?). Team must be able to explain to judges what Oruk does (at least a gist: what model, what it measures, not just a wrapper).

---

## 11. Scoring rubrics

### 11.1 Mood score (1–5)
| Score | Meaning | Signals |
|---|---|---|
| 5 | Very good | Laughs, energetic, talks about plans |
| 4 | Good | Positive, normal energy |
| 3 | Neutral / OK | Fine but flat, routine answers |
| 2 | Low | Sad words, tiredness, long pauses, flat "sab theek hai" |
| 1 | Very low | Hopelessness, crying, withdrawal, says she doesn't want to talk |
- Store components: `oruk_score`, `llm_score`, `tone_features`, `final_score`, `confidence`.
- Dashboard shows the trend over months ("vague mood score index"), not a clinical label.
- Mood score must give value to the parent too (not just a metric for the child): low mood → the agent suggests remedies (walk, meditation) and companionship.
- **Any mention of self-harm or not wanting to live** → urgent alert regardless of score.

### 11.2 Memory recall (0–2 per question)
| Score | Meaning |
|---|---|
| 2 | Matches stored fact / detailed, consistent |
| 1 | Partial, hesitant, or needs prompting |
| 0 | Can't recall / contradicts stored fact |
- Also track recent-event recall (e.g., what she ate this morning vs. what she said at breakfast call) — only when dementia flag off or for trend purposes.
- Weekly recall % = sum / max. Trend line on dashboard. Falling trend over 3+ weeks → alert ("consider a doctor visit"), never "she has dementia".

### 11.3 Medicine adherence
- Daily % = taken / due. `unclear` and `unverified` counted separately and shown with ⚠.

---

## 12. Alert rules

| Alert | Rule | Severity |
|---|---|---|
| Emergency signs | Detected in call | 🔴 Urgent (push/SMS/WhatsApp immediately) |
| Self-harm language | Detected | 🔴 Urgent |
| Missed medicine | `not_taken` for a critical med, or 2 missed in a day | 🟠 High |
| Low mood | final mood ≤2 for 3 consecutive days | 🟠 High |
| Falling recall | weekly recall drops ≥20 pts vs 4-week avg, or 3-week decline | 🟡 Normal |
| Unanswered calls | 2 consecutive daily calls unanswered | 🟠 High |
| Diet flag repeated | Same clash 3+ times in a week | 🟡 Normal |
| Order pending | Approval needed / buffer running | 🟡 Normal |
| Refill running out | Stock below N days | 🟡 Normal |
| Onboarding fact mismatch | e.g. she names a medicine not in the list | 🟡 Normal |
| Parent asked to stop calls | — | 🟠 High |
- Keep alerts **conservative** to avoid alarm fatigue and false scares. Every alert shows the transcript snippet (if allowed) and a suggested action.
- Admin can mark alerts resolved; pilot tracks "reviewed within 48 h".

---

## 13. Medicine refills and ordering

### 13.1 Approval modes (admin chooses; Abhirath + Ritwik + Rishi)
1. **Approve every order** — order waits for admin's Approve/Reject.
2. **Buffer** — order goes through automatically after a buffer (default **10 minutes**) unless the admin cancels; admin notified immediately. Buffer time adjustable.
3. **Auto-approve** — within spend limit and allowed categories, order placed immediately; admin notified.
- **Spend limit** per week (configurable).
- **Allowed categories**: medicines only (MVP); stretch: food, juices, groceries.
- **Content restrictions**: e.g., no excess-sugar items for diabetic parent.

### 13.2 Fulfilment sources
- **Regular chemist** (Abhirath's grandfather example: some medicines only one chemist stocks). Admin adds chemist name + number. Agent **calls the chemist** with a short scripted request ("Namaste, main Sunita Joshi ji ki taraf se bol rahi hoon. Unhe Metformin 500 ke do patte chahiye, ghar pe bhej denge?"), confirms, logs outcome. Stretch.
- **Instamart / Swiggy MCP** for medicines (and stretch: food). If Swiggy MCP can't provide nutrition info, the LLM picks the healthiest option from search results by menu description.
- **Mock** fulfilment for demo if APIs unavailable: order goes to "Placed (demo)".

### 13.3 Food ordering (stretch, with health filter)
Parent: "Aaj paneer butter masala khane ka mann hai." → MCP searches restaurants → LLM picks healthiest option given conditions → admin notified/approval per mode → ordered → agent tells her.

---

## 14. WhatsApp channel (stretch)
- Warm, human-feeling bot. "Good morning, beta" → replies with a good-morning GIF/message in her language.
- Fallback when a call is missed: short text "Aai, aaj baat nahi ho payi. Dawai yaad se lijiye 🙏".
- Cheaper than call minutes; token costs come out of the customer's credits.
- Voice notes from her → transcribe → same logging as calls.
- (Cut: vision "what is this, should I eat it".)

---

## 15. The child's dashboard (Rishi leads)

### 15.1 Design direction
- **Warm, calm, "feels like home"** — it's about their parent. **Not** a grey SaaS look. Rishi noted Mailwell's UI "felt very AI-made" — avoid generic AI-template aesthetics (default purple gradients, stock card grids).
- Suggested: warm off-white background, soft terracotta/saffron or marigold accent, deep teal or green for "good" states, gentle amber/red for alerts; a friendly serif or rounded humanist sans for headings; generous spacing; real language ("Aai had poha and took both tablets") over jargon.
- Light + dark mode. Mobile-responsive (NRI kids check on phones).
- Every score has a short plain explanation and "This is a trend, not a diagnosis."

### 15.2 Screens
1. **Sign up / login** (admin). Multiple parents per admin supported (e.g. Mom and Dad).
2. **Onboarding wizard** (short!): parent name, phone, language, address-as, medicines (name/dose/times/stock), conditions + medical records upload (PDF/image; LLM extracts conditions), dementia flag, call times, AI name/gender/tone/voice → "Start first call". Everything else learned by the agent.
3. **Today** (home):
   - Call status (done/missed/scheduled + next call time), "Call now" button.
   - Medicines: taken ✅ / missed ❌ / unclear ⚠ / unverified ⚠.
   - Meals with any diet flags.
   - Mood score with emoji-free gentle label + one-line summary ("Aai sounded a little tired; knee pain since yesterday").
   - Family message ("Mom misses you and wants you home for Diwali").
   - Open alerts.
4. **Trends:** 30-day (and 90-day) charts: mood, memory recall %, medicine adherence %, calls answered. Monthly view for long-term mood tracking.
5. **Alerts:** list with severity, time, snippet, suggested action, "Mark resolved".
6. **Orders:** pending (Approve / Reject / countdown for buffer), history, spend this week vs limit.
7. **Memory archive:** stories by date and topic, searchable; read as text; (stretch) play the audio clip; export for family.
8. **Calls:** log of all calls with duration, type, outcome; transcript (if visibility on) and recording.
9. **Settings:**
   - Parent profile: phone, language(s), address-as, conditions, dementia flag, medical records, emergency contacts.
   - Medicines: name, dose, times, stock count, critical yes/no, chemist.
   - AI persona: name, voice gender, tone (calm/playful/firm), voice (standard or clone; clone upload flow).
   - Schedule: call times, reminder times (medicine/meal/walk), max call length.
   - Topics: life aspects to ask about.
   - Features: affirmations on/off, mood remedies on/off, WhatsApp on/off, transcripts visible on/off.
   - Ordering: mode, buffer minutes, spend limit, allowed categories, restrictions.
   - Learned facts (from onboarding): confirm / edit / delete.
   - Billing: minutes used, credits.
10. **Notifications:** email + (stretch) WhatsApp/SMS/push for urgent alerts.

---

## 16. Data model (Postgres)

```
admins(id, name, email, phone, timezone, created_at)
parents(id, admin_id, name, address_as, phone, primary_language, other_languages[],
        city, conditions[], dementia_flag, ai_name, ai_gender, tone, voice_id,
        call_times[], max_call_minutes, features jsonb, transcripts_visible,
        onboarding_calls_done, status, created_at)
emergency_contacts(id, parent_id, name, relation, phone)
medical_records(id, parent_id, file_url, extracted jsonb, uploaded_at)
medicines(id, parent_id, name, dose, times[], stock_units, units_per_day,
          critical, chemist_id, active)
chemists(id, parent_id, name, phone, notes)
topics(id, parent_id, text, asked_count, last_asked_at)
parent_facts(id, parent_id, category, key, value, source_call_id, confirmed)
calls(id, parent_id, type, direction, status, started_at, ended_at, duration_s,
      languages[], recording_url, transcript jsonb, summary_short, summary_long,
      family_message, retry_of, prompt_version)
call_items(id, call_id, kind[medicine|meal|symptom|affirmation], ref_id,
           status, detail jsonb, unverified, confidence)
mood_scores(id, parent_id, call_id, oruk_raw jsonb, oruk_score, llm_score,
            tone_features jsonb, final_score, confidence, date)
memory_scores(id, parent_id, call_id, question, expected, answer, score, date)
stories(id, parent_id, call_id, topic, text, people[], places[], year, created_at)
orders(id, parent_id, call_id, items jsonb, source[chemist|instamart|swiggy|mock],
       amount, mode, status[pending|approved|rejected|placed|delivered|cancelled],
       buffer_until, decided_by, created_at)
order_settings(parent_id, mode, buffer_minutes, weekly_limit, categories[], restrictions[])
alerts(id, parent_id, call_id, type, severity, detail, snippet, status, created_at, resolved_at)
reminders(id, parent_id, kind, time, medicine_id, channel[call|whatsapp])
prompt_versions(id, text, created_at, eval_score)
usage(id, admin_id, call_id, minutes, tokens, cost)
```

---

## 17. Backend API (Node)

```
POST   /auth/signup | /auth/login
GET    /parents                       POST /parents         PATCH /parents/:id
POST   /parents/:id/records           (upload; extract conditions)
CRUD   /parents/:id/medicines | /chemists | /topics | /emergency-contacts | /reminders
GET    /parents/:id/facts             PATCH /facts/:id (confirm/edit)
POST   /parents/:id/calls/start       (call now)
GET    /parents/:id/calls             GET /calls/:id (transcript, items)
GET    /parents/:id/today
GET    /parents/:id/trends?days=30
GET    /parents/:id/stories
GET    /parents/:id/alerts            PATCH /alerts/:id (resolve)
GET    /parents/:id/orders            POST /orders/:id/approve | /reject | /cancel
GET/PUT /parents/:id/order-settings
POST   /parents/:id/voice-clone       (upload samples)

# used by the voice layer
GET    /agent/context/:parentId?call_type=   → all §9.1 variables
POST   /agent/tools/:tool                    → §9.3 tools
POST   /webhooks/telephony                   → call status, missed calls, recordings
POST   /webhooks/oruk                        → mood results (if async)
POST   /webhooks/whatsapp
```
Scheduler (cron, every minute): place due calls (in parent's local time), retries, reminder calls, buffer-expiry order placement, alert evaluation.

---

## 18. Tech stack and integrations

| Layer | Choice | Notes |
|---|---|---|
| Telephony (outbound, inbound, missed-call reject + callback) | **Holler APIs** | In-house; add contacts from dashboard, call API, agent has context. ⚠️ CONFIRM endpoints with Abhirath. |
| STT | **Sarvam** (primary), fallback provider | Streaming, per-turn language ID, confidence scores. |
| TTS | **Sarvam** / Holler voices; **voice cloning** via Holler | Clone ~6 h setup (premium). |
| LLM | Fast model for in-call turns; stronger model for post-call extraction | Keep in-call latency low. |
| Orchestration | **Hand-coded** (Abhirath) | Streaming audio, VAD/endpointing, barge-in, timers, tool calls. |
| Voice emotion | **Oruk** (contact: Nathan) | Post-call; indicative only. Credits from Oruk; possibly sponsor. |
| Ordering | Instamart/Swiggy MCP; chemist call via telephony | Stretch; mock for demo. |
| WhatsApp | WhatsApp Business API provider | Stretch. |
| Dashboard | React (+ charts lib) | Rishi. |
| Backend | Node.js + Postgres | |
| Eval | **Holler Eval** (built by Ritwik) | Tests prompt against edge cases. |
| Wispr Flow | Required for ideation/drafting; **optional** STT/TTS APIs | Nobody has tested Wispr Flow voice APIs; believed costlier; TTS release unverified. Organisers may ask about it. ⚠️ CONFIRM whether credits cover STT/TTS; consider using Wispr Flow somewhere visible (e.g., admin dictates topics/notes into the dashboard via Wispr Flow). |

Cost notes: Holler has strong per-minute rates (good margins). Calls billed per minute to the child; WhatsApp is cheaper. Keep daily calls ~5–8 min.

---

## 19. Evaluation and testing

- **Holler Eval** on the master prompt before each change: edge cases include code-mixing, dementia confusion, refusal to answer, emergency phrases in 5 languages, OTP sharing, scam mention, long stories, noise transcripts, misheard medicine names, "are you human?", asking to stop calls, abusive/annoyed parent, sad/self-harm language.
- **Language tests:** Sarvam quality for Hindi, Marathi, Gujarati, English, chosen South Indian language; Bengali check. Test elderly-voice recordings with accents.
- **Latency:** target < ~1.2 s from end of her speech to start of agent audio. Measure p50/p95.
- **Barge-in, silence timers, noise retries** tested on real phones (TV on, kitchen noise, outdoor walk).
- **Post-call pipeline** accuracy: manually label 20 calls; compare medicine/meal extraction and mood scores.
- **Smoothness pass:** last days of build reserved for latency, smoothness and demo polish.

---

## 20. Demo plan and seed data

### 20.1 Seed parent
- **Sunita Joshi**, 72, Thane. Speaks Marathi and Hindi. Diabetes + BP. Address as "Aai". Son **Rohan**, lives in San Francisco (admin).
- Medicines: Metformin 500 (8:00, 20:00), Amlodipine 5 (8:00), stock low on Metformin.
- Topics: childhood in Nashik, her wedding, cooking for Ganpati.
- AI: "Maya", female, calm.
- 30 days of **seeded history** so Trends look real (one mood dip week, one recall dip, one missed-medicine alert, one pending order).
- Give her a **real phone number a teammate answers live** during the demo.

### 20.2 Demo script (~3–4 min)
1. Show Rohan's dashboard (Today, a mood dip in Trends) → "Call now".
2. Teammate's phone rings → live call in Marathi-Hindi mix: greeting → medicine (says forgot evening dose → gentle nudge) → breakfast "rasgulla" → gentle sugar reminder → memory question about wedding → mood "sab theek hai" said flatly → agent suggests a walk → "Metformin khatam hone wali hai" → confirm → order created.
3. Bonus beats: TV noise → repeat-back; teammate interrupts mid-sentence → barge-in; mention OTP → agent stops her.
4. Hang up → dashboard updates live: summary, medicines, mood, new story in archive, order pending with 10-min buffer → Approve.
5. Missed call from teammate's phone → agent calls back.
6. Close on impact numbers (§23) and why voice is essential.

---

## 21. Build milestones and ownership

Original plan: ideas in group chat until 20 Nov → feature list → PRD by 20 Nov (tentative; Rishi had an exam) → build milestone by milestone at the event → last two days for latency, smoothness, demo.

| # | Milestone | Owner |
|---|---|---|
| M0 | Confirm languages (Sarvam tests incl. Marathi, Bengali, South Indian benchmark), Holler API access, Oruk docs/credits/hosting, Wispr Flow API status | Abhirath, Rishi, Ritwik |
| M1 | DB schema + Node API + agent context endpoint | Abhirath / Rishi |
| M2 | Voice loop: outbound call, streaming STT→LLM→TTS, barge-in, language switching | Abhirath |
| M3 | Master prompt v1 + tools; Holler Eval pass | Ritwik + Abhirath |
| M4 | Dashboard: onboarding wizard, Today, Settings | Rishi |
| M5 | Post-call pipeline (extraction, mood w/ Oruk, recall, alerts) | Rishi (Mailwell code reuse) + Ritwik |
| M6 | Missed-call callback + inbound, retries, scheduler | Abhirath |
| M7 | Trends, Alerts, Orders (approval modes), Memory archive, Calls | Rishi |
| M8 | Onboarding mode, safety guardrails, emergency alerts | Abhirath + Ritwik |
| M9 | Stretch: chemist call, Instamart MCP, voice clone, affirmations, WhatsApp | as time allows |
| M10 | Seed data, latency tuning, demo rehearsal | All |

Other open action items from calls: brief Shivam; share notes/board with team; Ritwik asks Nathan (Oruk) about emotion analysis + sponsorship; everyone review and cut unneeded features; Abhirath shares NVIDIA Inception post (team to like/comment).

---

## 22. Business model
- Paying customer: the **child** (admin).
- **Per-minute talk time** (credits); WhatsApp messages cheaper, token costs from credits.
- **Monthly plan** with included minutes → recurring retainers (agent becomes part of the parent's life → long retention).
- **Premium:** cloned voice of a trusted person (child, caretaker, doctor).
- Upsells: ordering integrations increase usage.
- Future: layered service on Holler; possible Dubai/GCC NRI market via Umesh (compliance-heavy).

---

## 23. Impact metrics (pilot) — from the Impact submission
- **Who:** ~14.9 crore Indians 60+ (UNFPA India Ageing Report 2023); ~1 in 5 live alone or only with spouse; in LASI-based research nearly half of those say children live elsewhere → roughly **1.5 crore** parents (+ their children). ~**88 lakh** live with dementia (LASI-DAD).
- **First users:** urban families in Maharashtra and Gujarat with a child in Bengaluru, Dubai or the US. **Pilot: 100 parents in Thane, Mumbai, Pune, 90 days.**
- **Targets:** ≥75% scheduled calls answered; logged adherence +15 points (first 2 weeks vs last 2); zero days out of a medicine; ≥70% of children open dashboard weekly; every flagged mood/recall drop reviewed with family within 48 h (track how many lead to doctor visits); ≥60% families paying after 3 months; 80% of parents say they look forward to the call.
- Build the dashboard/analytics so all of these can be computed.

---

## 24. Risks
1. **Scores aren't diagnoses** (main risk): Oruk/tone mood detection imperfect; dementia patients misreport → false reassurance or false alarms. Mitigate: trends not verdicts, unverified marking, conservative alerts, "confirm with a doctor", clinician validation of memory questions.
2. **Trust/sensitive info:** elders share bank details → refuse, redact, never store.
3. **Competition:** the core companion is an obvious idea for "everyday access" → differentiate on emotional intelligence (Oruk), memory/dementia tracking, hand-coded low-latency voice, regional languages, missed-call callback, chemist calling, onboarding-by-conversation, memory archive.
4. **Positioning:** avoid "AI replaces family" perception.
5. **Language quality** in untested languages.
6. **Privacy / data retention** of emotional data — deferred, design for deletion.
7. **Cost/latency** of long calls.
8. **Telephony compliance** (especially abroad).

---

## 25. Open questions / things to confirm
- Final five languages; is Bengali in; which South Indian language.
- Wispr Flow STT/TTS: use or not; do credits cover them; how to visibly use Wispr Flow in the product.
- Holler API endpoints/auth for calling, contacts, cloning, missed-call reject.
- Oruk: API docs, hosted model or self-host, credits, output schema, accuracy.
- Final list of physical-health questions on daily call.
- Which MCPs beyond medicines (food? none?).
- Build event dates/venue; demo format/length.
- Registered team name (Call Home vs HaalChaal).
- Whether Round 1 submissions were made before the deadline.
- Emergency flow: auto-call family contacts? local number guidance?

---

## 26. Appendix A: Round 1 submissions (final text)

### A.1 Activity 1 — Idea

**The problem:** Elderly parents in India whose children live in another city or abroad miss medicines, skip meals and show early signs of memory loss or low mood, and nobody notices until it becomes an emergency. Their children can't call every day across time zones, and when they do, the answer is always "haan, sab theek hai."

**Who has it, where and how often:** Families where the son or daughter works in Bengaluru, Dubai or San Francisco while the parents stay in Thane, Indore or Ahmedabad. It hurts every day: morning and evening medicines, sugar control for a diabetic parent, refills running out. For a parent with early dementia, the family's daily quizzing ("What did you eat? Who is speaking?") ends in frustration on both sides.

**The voice-first product:** HaalChaal is an AI companion that phones the parent every day in their own language (Hindi, Marathi, Gujarati, English and a South Indian language at launch), in a warm voice the family picks, even a cloned voice of the child or family doctor.

1. It asks, "Aai, did you take your BP tablet? What did you have for breakfast?" If she mentions a rasgulla, it gently reminds her about her sugar.
2. It asks about her past (her village, her wedding, her grandchildren) and tracks how well she remembers week to week, an early warning for dementia. The stories are saved as a family memory archive.
3. It listens to how she speaks, not just what she says. A flat "sab theek hai" lowers her mood score, and it suggests a short walk, offering to stay on the line.
4. When she says her sugar tablets are almost finished, it calls her regular chemist, or places an order within a spend limit the child sets.
5. She can call, or just give a missed call and it calls back, so she never pays for talk time.
6. The child sees one dashboard: medicines taken, mood trend, memory trend and alerts. There are no setup forms; the agent learns family names and routines by talking to her.

**Why voice comes first:** The parent never installs an app, reads a screen or types. Many elders have weak eyesight, shaky hands or limited literacy, but almost all of them can answer a phone call, the one technology they already trust. And mood and memory can only be read through voice: tone, hesitation and recall show up in conversation, not in a form. Without voice, there is no product.

### A.2 Activity 2 — Prototype prompt

Build a working prototype of HaalChaal, a voice-first AI companion that phones elderly parents in India every day and gives their adult child a dashboard.

**Your users and their languages:**
Parent (main user): 60 to 85 years old, often with weak eyesight, shaky hands, limited literacy or early dementia. Speaks Hindi, Marathi, Gujarati, English or Tamil with strong regional accents, and mixes languages mid-sentence (Hinglish, Marathi-Hindi). Never touches a screen; only talks on the phone.
Child (admin): lives in another city or abroad and uses an English web dashboard.

**The voice flow, step by step:**
Use real phone calls, not the browser. A "Start daily call" button, and each scheduled call time, calls the parent's number. Her speech is transcribed live, the LLM replies, and text-to-speech speaks it back. The AI says at most two short sentences per turn; if she interrupts, it stops and listens.
Greeting, in the AI name, language and tone the child set: "Namaste Aai, main Maya bol rahi hoon. Aaj tabiyat kaisi hai?"
Medicines: for each medicine due, ask "Subah ki BP ki goli li?" Log yes, no or unclear per medicine.
Meals: "Nashte mein kya khaya?" Log the food. If it clashes with a condition in her profile (sweets with diabetes), reply gently: "Rasgulla toh mazedaar hai, par sugar ka dhyan rakhiye na." Never scold.
Memory: ask one question from the child's topic list or a stored story ("Aapki shaadi kis shehar mein hui thi?"). Score recall 0 to 2 against stored facts and save new stories to the memory archive.
Mood: "Aaj mann kaisa hai?" Score mood 1 to 5 from her words plus tone cues (long pauses, flat voice, slow speech). If mood is 2 or lower for three days, suggest a short walk and offer to stay on the line.
Refills: if she says a medicine is running out, repeat the name and quantity back to confirm, then create an order. If the child enabled auto-approve within the spend limit, place it after a 10-minute cancel window; otherwise wait for approval.
Close with a one-line recap: "Toh aaj goli li, poha khaya, aur thodi thakaan lag rahi hai. Shaam ko phir baat karenge."
Onboarding: the first three calls also ask about family, routine and favourite topics to fill her profile.
Inbound: she gives a missed call to the HaalChaal number. The line rejects it without answering, so she is never charged, and the AI calls her back within a minute.

**What the product says or shows back:**
A warm, calm dashboard for the child:
Today: call status, medicines taken or missed, meals, mood score and a one-line summary.
Trends: 30-day charts for mood and memory recall.
Alerts: missed medicine, low mood three days running, falling recall, two unanswered calls, or emergency signs.
Orders: pending requests with Approve and Reject, spend limit and buffer time.
Memory archive: her stories by date.
Settings: parent profile (phone number, language, conditions, dementia flag, medicines with times), AI name, voice gender, tone (calm, playful, firm), call times, topics to ask about, and whether transcripts are visible.

**Noise, accents, mixed languages and misheard input:**
Mixed languages: detect the language each turn and reply in the one she last used; accept Hinglish answers anywhere.
Accents and low-confidence transcription: repeat back what was heard as a yes/no question ("Aapne kaha BP ki goli le li, sahi?"). After two failed tries, log "unclear" and move on.
Background noise (TV, pressure cooker, traffic): after 6 seconds without clear speech, say "Aawaz thodi kam aa rahi hai, phir se boliye?" After two failures, promise a call back and retry in 15 minutes.
No answer: retry once after 30 minutes, then alert the child to fill in the day's answers.
Dementia flag: mark her medicine and food answers as unverified on the dashboard, and never argue with or correct her harshly.
Sensitive information: if she starts saying an OTP, bank detail or password, stop her kindly ("Aai, yeh number kisi ko mat bataiye, mujhe bhi nahi") and never store it.
Emergency signs ("chakkar aa raha hai", "gir gaya/gayi", "seene mein dard"), recognised by meaning in any language: stop the flow, tell her help is coming, and send an urgent alert to the child.

**Build with:**
Voice stack: telephony for outbound calls and missed calls, real-time transcription, an LLM with one master prompt filled with each parent's variables, text-to-speech, and an orchestration layer handling turn-taking, interruptions and silence timeouts.
App: React dashboard, Node backend and a database (parents, medicines, calls, mood scores, memory scores, stories, orders, alerts).
Seed a demo parent: Sunita Joshi, 72, Thane, speaks Marathi and Hindi, has diabetes and BP; her son Rohan lives in San Francisco. Give her a real number the team can answer during the demo.

### A.3 Activity 3 — Impact

**Who benefits, and roughly how many:**
India has about 14.9 crore people aged 60 and above (UNFPA India Ageing Report 2023). Around one in five lives alone or only with a spouse, and in LASI-based research nearly half of them say it is because their children live elsewhere. That is roughly 1.5 crore elderly parents whose children have moved to another city or abroad, plus their children. About 88 lakh older Indians live with dementia (LASI-DAD). Our first users are urban families in Maharashtra and Gujarat with a child in Bengaluru, Dubai or the US; our pilot target is 100 parents in Thane, Mumbai and Pune.

**What changes compared with today:**
Today: the child calls when time zones allow, hears "haan, sab theek hai," and finds out about a missed medicine, a fall or a dark mood weeks late. Memory loss is noticed only when serious, and family quizzing ends in frustration.
With HaalChaal: the parent gets a patient, friendly call every day in her preferred language, with no app and no cost to her. Medicines are asked about by name, refills reach her regular chemist before they run out, and sweets get a gentle reminder instead of a scolding. The child opens one dashboard and sees today's medicines, meals, mood and memory trend, and gets an alert only when something changes. A slow decline in recall shows up as a trend months earlier, so the family can take her to a doctor sooner. Her stories are saved for her grandchildren.

**How we'd know it worked (90-day pilot, 100 parents):**
- Daily calls answered: at least 75% of scheduled calls.
- Medicine adherence: logged "taken" rises by 15 points from the first two weeks to the last two weeks.
- Missed refills: zero days without a medicine because it ran out.
- Child engagement: at least 70% of children open the dashboard every week.
- Early signals: every flagged drop in mood or recall is reviewed with the family within 48 hours, and we track how many lead to a doctor visit.
- Retention: at least 60% of families keep paying after three months, and 80% of parents say they look forward to the call.

**The main risk:**
The mood and memory scores are not a medical diagnosis. Tone-based mood detection is still imperfect, and a parent with dementia may give wrong answers about her medicines or meals. A score that looks fine could falsely reassure the family, and a wrong alert could scare them. To limit this, we show trends rather than verdicts, mark answers from parents with dementia as unverified, keep alerts conservative, always tell families to confirm with a doctor, and validate the memory questions with clinicians during the pilot. A second risk is trust: elders may share bank details with a voice they treat as family, so the agent refuses and never stores OTPs, passwords or account numbers.

---

## 27. Appendix B: Decision log

| Decision | Who / why |
|---|---|
| Unique problem statement matters more than tech (team is strong at building) | Team, call 1 |
| Target: adult children away from elderly parents (often NRI) | Ritwik |
| Drop loneliness pitch; position as healthcare/wellbeing | Rishi, Abhirath ("AI can't replace a human") |
| Focus on elder healthcare only; one ordering path (medicines) | Abhirath (drift warning), Ritwik |
| Wearables out | Elders don't wear them |
| Children upload medical records at onboarding | Call 1 |
| Daily check-in call as audio journal + mood tracking; message fallback if missed | Rishi (Mailwell) |
| Dementia flagged in profile; answers treated with caution | Ritwik |
| Oruk voice emotion, post-call, indicative mood index tracked over months | Rishi, Ritwik |
| Mood should benefit the parent too (remedies, walk together) | Ritwik |
| Both missed-call callback and inbound answering | Call 2 |
| Order approval modes + spend limits + categories + 10-min buffer | Abhirath, Ritwik |
| Agent can call the parent's regular chemist | Abhirath |
| Admin controls tone, gender, voice, topics; voice clone option | Rishi, Abhirath |
| Digital memory archive of stories for family | Abhirath |
| Optional daily three affirmations | Ritwik |
| Onboarding by conversation, memory grows over calls | Call 2 |
| Elders: no app; calls + warm WhatsApp only | Call 1 |
| One master prompt with per-customer variables | Call 1 |
| Hand-coded voice agent (differentiator) | Call 1 |
| Run prompt through Holler Eval | Abhirath, Ritwik |
| Dashboard: warm, "feels at home", not grey SaaS, not AI-looking | Ritwik, Rishi |
| Regional languages a must; pilot only proven ones; Sarvam primary | Call 1 |
| Product renamed Call Home → HaalChaal | Ritwik |
