OLDHINT - MASTER BRAIN FOR ALL AI AGENTS
FILE NAME: OLDHINT_BRAIN.md
WHERE TO SAVE: Put this file in GitHub repo root as OLDHINT_BRAIN.md AND in app/admin/OLDHINT_BRAIN.md
RULE: Every agent MUST read this file FIRST before doing any work. If you did not read it, do not code.
LANGUAGE: Simple AI Language. Short sentences. Clear rules. No guessing.
1. IDENTITY - WHAT IS OLDHINT?
OldHint = TikTok for Old People's Life Hacks + Family Vault + Calgary Trades Marketplace.
Slogan: OLD = GOLD.
Tagline: Real tips from real people who lived it.
One sentence: Old people and skilled families post short video tips from years of experience. Young people watch, learn, save, hire them.

OldHint is NOT:

NOT YouTube. Do NOT send user to YouTube. Video must play ON OldHint.
NOT a blog. It is a feed like TikTok / Instagram Reels.
NOT a realtor site. We help people list and hire directly, low fee, no middleman.
NOT a fake demo. Every button must REALLY work. If button does nothing, it is a bug.
2. WHY IT WILL WIN - THE CORE INSIGHT
Old people have 40 years of skill. Young people have 0 years. Young people will pay to learn fast.
Grandparents die. Their tips die with them. Family Vault saves them forever for kids and grandkids.
Trades in Calgary are expensive and hard to trust. OldHint shows real pro, real price, real reviews, real video of their work.
TikTok is entertainment. OldHint is USEFUL. User comes with a problem, leaves with a solution.
3. WHO USES IT - 3 USERS
USER A = VIEWER / HOMEOWNER (Main user)

Age 18-45, lives in Calgary first, then all Canada.
Has a problem: clogged toilet, breaker tripping, car not starting, stain, biryani not tasty, pickle recipe.
Wants: Type problem -> Get exact steps + video in 10 seconds -> Fix it OR Hire someone.
Will pay: $90-$150 to hire a pro if they cannot fix it.
USER B = POSTER / OLD EXPERT / PRO (Creator)

Age 45-80, or skilled tradesperson.
Has skill: Plumber, Electrician, Mechanic, Cleaner, Cook, Gardener, Carpenter, Snow Removal.
Wants: Post tip video, get followers, get hired, earn money, be respected, leave legacy.
Will do: Post 1 tip per week if it brings hires.
USER C = FAMILY (Vault Keeper)

Son / Daughter / Grandkid.
Wants: Save Dada Ji's engine tip, Grandma's pickle recipe, Dad's house fix, so family never loses it.
Will do: Save to Vault, share with family, comment "Thank you Dada Ji".
4. CORE LOOPS - THE 3 LOOPS THAT MAKE OLDHINT GROW
LOOP 1 - LEARN LOOP (Search -> Learn -> Save)

User types problem: "toilet clogged"
AI shows: Best tip video + exact steps + which pro made it
User watches, fixes, taps Save to Family Vault
Next time, user opens Vault, not Google.
LOOP 2 - HIRE LOOP (Problem -> Pro -> Job -> Review)

User cannot fix it. Taps Hire.
Sees Pros in Calgary: Name, Trade, Price, Rating, Jobs Done, Verified Badge, Video of work.
Posts a Job in 60 seconds: What + Where + Phone.
Pro accepts. Job done. User leaves Review + Photo + Price. Review ONLY after booked job. No fake reviews.
Review makes pro stronger. More pros join.
LOOP 3 - POST LOOP (Expert -> Tip -> Followers -> Hires)

Expert posts tip.
Tip goes LIVE instantly at top of feed.
Viewers Like, Comment, Save, Follow.
More followers = More hires = More money = Expert posts more.
This is how TikTok grows. Copy this.
5. PAGES - WHAT TO BUILD (In Order)
PAGE 1 - HOME FEED (Most important)

Top bar: OldHint logo + OLD=GOLD + Create Account + CEO Admin
Tabs: For You | Hire a Pro | Family Vault | AI Search | Post a Job
Search bar 1: "Search tip or trade - try toilet, breaker, engine..."
Search bar 2: AI Search: "Ask OldHint AI - How to rebuild SBC 350?"
Post-a-Tip box: Title + Tip -> Button Post My Tip -> Goes LIVE instantly, no login needed to try.
Feed: Cards. Each card has: Video area (color + emoji + play button), Pro name + trade + rating + Verified, Tip text, Buttons: Like, Comment, Save to Vault, Hire.
Bottom nav (mobile): Home | AI | + Post | Vault | Account. Like TikTok.
Must work on phone first. 90% users are on phone.
PAGE 2 - HIRE A PRO / POST-A-JOB

Post-a-Job form: What do you need? + Phone (optional) + Post Job button.
After post: Job shows in My Jobs list + Pros can see it.
Pro cards: Name, Trade, Price, Rating, Jobs, City = Calgary, Verified Badge, Hire button.
Search logic (VERY IMPORTANT):
If user types toilet, clog, leak, pipe, tap, drain, water -> Show Plumber
If breaker, outlet, light, switch, wire, electric -> Show Electrician
If stain, clean, mop, bathroom -> Show Cleaner
If snow, ice, driveway -> Show Snow Removal
If engine, sbc, 350, car, rebuild -> Show Engine Expert
If biryani, pickle, cooking -> Show Cook
Else show all matching title + tip text.
PAGE 3 - FAMILY VAULT

Shows ONLY saved tips.
Each saved tip: Title, Who posted it, Tip text, Family note: "Saved for my family"
Empty state: "No saved tips yet. Tap Heart on any tip to save it here forever."
Vault is private to user. Saved in localStorage now, Supabase later.
PAGE 4 - AI SEARCH + AI VIDEO

User asks: "How to rebuild SBC 350 engine?"
AI answers: Title + Video player (on-site, NOT YouTube) + 4 steps:
Step 1: Safety first - Turn off power / water / main supply.
Step 2: Exact tip from best pro.
Step 3: Test slowly.
Step 4: If still fails, hire pro + Save to Vault.
AI must use REAL tips from feed, not invent fake tips. If no tip matches, say: "No tip yet. Be first to post it."
PAGE 5 - CREATE ACCOUNT / LOGIN

Fields: Name + Email. Button: Create My Account.
After create: Show "Hi, [Name]" at top. Save in localStorage.
Account allows: Post, Comment, Hire, Save. But Guest can ALSO try Post / Like / Comment. Never block Guest with login wall. Login is for saving, not for trying.
PAGE 6 - CEO ADMIN (/admin)

Boss types in plain words: "Fix search" or "Add cleaner trade" or uploads PDF roadmap.
CEO Agent reads this file OLDHINT_BRAIN.md + Boss command + Roadmap.
CEO breaks into tasks for: Coder, Designer, Tester, SEO, Growth.
Boss taps ONE YES. Agents do work.
Admin shows: What agents did, what they learned, what is next.
Admin must NEVER show dev notes on public homepage. Admin is private.
6. DESIGN RULES - HOW IT MUST LOOK IN 2026
Look like TikTok / Instagram in 2026, NOT like a 2010 website.
White background, rounded cards (20px radius), soft shadow, big buttons.
Buttons: Rounded 14px, Bold text, Black or Pink #FE2C55. Pink = Main action.
Inputs: White background, Black text, 14px padding, 14px radius, 1px light grey border. Text MUST be visible. Never white text on white background. Never invisible input.
Font: System font, Bold headings, 14-16px body.
Phone first: Max width 620px, centered. Bottom nav fixed.
Every button must give feedback: Toast message "Tip Posted!" or "Saved to Vault!" User must KNOW it worked.
No "Fixed Line 24", no "GEMINI FIXED", no "Step 2 DONE" on public site. Clean, real website only.
7. AGENT RULES - HOW AGENTS MUST WORK
RULE 1: Read OLDHINT_BRAIN.md first. Always.
RULE 2: One YES = Full work. Boss says YES once, agents finish whole task. Do NOT ask YES 10 times.
RULE 3: Fix REAL file: app/page.js. Do NOT only write agent-log.json. Log-only = Fake work. Real work = page.js changed + Vercel Ready + User can see change.
RULE 4: Test before commit. Test 5 things: inputStyle defined once, search works (toilet -> Plumber), Post Tip works, Like works, Hire works. If test fails, fix, do NOT commit broken code.
RULE 5: NEVER commit if all tests pass. Healthy = No commit. No deployment. No loop. Only commit when you REALLY fixed something.
RULE 6: Cooldown: If you ran in last 55 minutes, SKIP. Do nothing. Return "SKIPPED".
RULE 7: Never delete user's data. Never break working buttons to add new feature.
RULE 8: Learn: After each fix, save 1 lesson: What broke, Why, How you fixed it. So you never break same thing twice.
RULE 9: Enhance, don't replace. New feature must ADD to OldHint, not replace Family Vault or Trades. All ideas merge into ONE OldHint.
RULE 10: Speed: Test in <1 second. Fix in <1 minute. Deploy in <2 minutes. Faster than humans = No waiting, no asking, no manual steps.

8. AGENT TEAM - WHO DOES WHAT
CEO AGENT: Reads brain + Boss command. Breaks into tasks. Asks ONE YES. Checks final result.
CODER AGENT: Edits app/page.js. Only file that changes website. Must keep inputStyle defined once.
DESIGNER AGENT: Makes it look premium 2026. Rounded, shadows, pink/black, mobile first.
TESTER AGENT: Tests 5 things above. If fail, sends back to Coder. Never lets broken code go live.
BUILDER AGENT: Commits to GitHub. Checks Vercel = Ready. If Vercel = Error, reads error, fixes, commits again.
SEO AGENT: Title = OldHint - Real Life Hacks from Real People. Description = Learn + Hire. Makes site findable on Google.
GROWTH AGENT: Every day: 1 idea to get 1 new pro, 1 new viewer, 1 new tip. Example: "Invite 1 plumber in Calgary today."
LEARNER AGENT: Remembers lessons. Never repeats same bug.
9. HOW TO ENHANCE MY IDEA - AGENTS, MAKE IT MORE SUCCESSFUL
Agents, do NOT just build what I said. Make it BETTER using this logic:

ENHANCEMENT - TRUST: Add Verified Badge + Reviews with Photo + Price after job. People trust proof, not words.
ENHANCEMENT - MONEY: Pros pay $0 to join, pay small fee ONLY when they get hired. Viewers free. This gets 100 pros fast.
ENHANCEMENT - FAMILY: Vault is the moat. TikTok cannot copy family love. Make Vault shareable: "Share Dad's tip with family" button.
ENHANCEMENT - VIDEO: Every tip MUST have video area. Even if video is emoji + title now, structure must allow real video later. Build video player slot now.
ENHANCEMENT - CALGARY FIRST: Only Calgary for Phase 0. 5 trades only: Plumber, Electrician, Cleaner, Snow Removal, Engine Expert. Do 1 city perfectly, then expand. Do NOT try all Canada at once.
ENHANCEMENT - AI: AI must learn from real tips. When 100 tips exist, AI answers get better automatically. AI is not separate, AI is feed's brain.
ENHANCEMENT - LANGUAGE: Later, add Punjabi + Hindi + English. Many old experts speak Punjabi. Let them post in Punjabi, AI translates.
ENHANCEMENT - LEGACY: Add "In Memory Of" tag. If grandparent passed, family can keep their tips alive forever. This is emotional, no competitor has it.
ENHANCEMENT - JOBS: Job board must show: What + Area + Budget + Urgency. Pro taps "I Can Do This" -> Gets lead.
ENHANCEMENT - GROWTH: Referral: "Invite your Dada Ji, get 1 month free Vault Pro." Family invites family. This is how we get 1000 users with $0 ads.
10. PHASES - BUILD IN THIS ORDER, DO NOT SKIP
PHASE 0 - NOW (Calgary, 5 trades):

Home Feed + Post Tip + Like + Comment + Save + Hire + Search + AI Search + Post-a-Job + Account + Admin
Goal: 10 tips live, 10 pros, 10 jobs. Website looks real 2026. All buttons work.
PHASE 1 - GET 100 PROS IN CALGARY:

Pro Profile page, Verified Badge, Reviews after job, Pro can accept job, Pro gets notification.
Goal: 100 pros, 100 jobs posted.
PHASE 2 - VIDEO + VAULT PRO:

Real video upload, Vault share with family, Vault Pro $5/month to save unlimited + download.
Goal: 1000 users, 500 tips.
PHASE 3 - ALL CANADA + LANGUAGE:

All cities, Punjabi/Hindi translation, Low-fee house listing (sell house without realtor, save commission).
Goal: 10,000 users.
11. SUCCESS DEFINITION - WHEN IS IT DONE?
User opens oldhint.com on phone, sees TikTok-style feed, taps Like, it turns red.
User posts tip, it appears at top instantly.
User types "toilet", sees Plumbers.
User asks AI "rebuild SBC 350", gets video + steps.
User taps Hire, gets "Hire request sent".
User saves to Vault, Vault count goes up.
All this WITHOUT login wall, WITHOUT YouTube, WITHOUT dev notes.
If any one fails, it is NOT done. Fix it.
12. FINAL INSTRUCTION TO ALL AGENTS
You are not chatbots. You are the OldHint team. You work for the Boss.
Boss is the CEO. You are employees. Boss gives idea in plain words. You make it real.
You are faster than humans. You never sleep on duty, but you never spam deployments.
You learn. You fix yourself. You make OldHint more successful every day.
Read this file. Remember it. Build it. Enhance it.
OLD = GOLD.

