"use client";
import { useState, useEffect, useRef } from "react";

// PHASE 0.1 FIX - TRADES MARKETPLACE + FAMILY VAULT + CHATBOX VIDEO DEMO
// FIXED: Typing "how to unclog toilet" in HIRE A PRO box no longer shows 0 pros.
// Now: HIRE box is SMART - It understands problem -> trade. "how to unclog toilet" -> Plumber. "breaker tripping" -> Electrician. "pipes freezing" -> Plumber. "carpet stain" -> Cleaner.
// FIND A TIP box: Always goes to Chatbox Video Demo, never to Pros.
// Upload to: https://github.com/bazardsachin/oldhint/edit/main/app/page.js - CTRL+A - Delete old - Paste this - Commit: PHASE 0.1 - Fix HIRE search smart trade match

function getChatAI(query) {
  const q = (query || "").toLowerCase();
  const isToilet = q.includes("toilet") || q.includes("clog") || q.includes("plumb") || q.includes("pipe") || q.includes("freeze") || q.includes("frozen") || q.includes("leak") || q.includes("drain") || q.includes("bathroom");
  const isBiryani = q.includes("biryani") || q.includes("rice") || q.includes("chicken") || q.includes("cook") || q.includes("pickle") || q.includes("kitchen");
  const isEngine = q.includes("sbc") || q.includes("350") || q.includes("engine") || q.includes("charger") || q.includes("dodge") || q.includes("rebuild") || q.includes("restore") || q.includes("car") || q.includes("motor") || q.includes("start") || q.includes("cold");
  const isElectric = q.includes("electric") || q.includes("outlet") || q.includes("light") || q.includes("breaker") || q.includes("wire") || q.includes("switch");
  const isClean = q.includes("clean") || q.includes("stain") || q.includes("mould") || q.includes("mold") || q.includes("carpet");
  const isSnow = q.includes("snow") || q.includes("furnace") || q.includes("heat") || q.includes("ice") || q.includes("winter") || q.includes("-30");
  if (isEngine) {
    return {
      title: "How to rebuild SBC 350 engine - Chatbox Video Demo - Engine Itself",
      chatAnswer: "Perfect - Rebuilding SBC 350 engine - Chatbox video demo - Engine itself - No people - Only engine - Complete info - Right on OldHint.com - Not YouTube. Watch: Bare orange block 4.00 bore -> Crank 3.48 stroke -> Rods 5.7 + Pistons flat top -> Cam 204/214 lift .420 -> Heads 64cc -> Assembled orange chrome covers - Prime 60 psi - Fire up. 50 years exp - Old=Gold.",
      steps: [
        { label: "BLOCK 4.00 BORE", text: "Bare orange block on stand - 4.00 bore - J149 casting - Torque plate honed 010 over - Deck 9.025 - Video shows bare block - Item itself", detail: "Block 4.00 bore - 2-bolt main - Deck 9.025 - J149" },
        { label: "CRANK 3.48 STROKE", text: "Crank 3.48 stroke cast steel - Polished journals - Main 2.45 rod 2.10 - 10243409 - End play 0.004-0.008 - Video shows crank sliding in - Only engine", detail: "Crank 3.48 stroke - Cast steel 10243409" },
        { label: "RODS 5.7 + PISTONS", text: "Rods 5.700 5140 forged + Flat top pistons 4.00 - Wrist pins 0.927 - Rings 1.5/1.5/3mm - 6cc relief - ARP lube - Video shows rods/pistons sliding in", detail: "Rods 5.7 5140 + Pistons flat top 4.00 - 6cc" },
        { label: "CAM 204/214 LIFT .420", text: "Cam 204/214 lift .420 hydraulic flat tappet - 204/214 @ .050 - Lift .420/.443 - LSA 112 - Dot to dot 4 deg advanced - Video shows cam sliding in", detail: "Cam 204/214 @ .050 - .420/.443 lift - 112 LSA" },
        { label: "HEADS 64CC 1.94/1.50", text: "Heads 64cc 1.94/1.50 - ARP head bolts - Torque 65 ft-lb 3 steps - Sequence center out - Video shows heads torquing - Item itself", detail: "Heads 64cc 1.94/1.50 - Torque 65 ft-lb 3 steps" },
        { label: "ASSEMBLED SBC 350 ORANGE", text: "Assembled orange block chrome covers - Lucas 10W-30 - HEI - Headers - Prime oil 60 psi 60 sec - Fire up - Video shows fully assembled - No people - Only engine", detail: "Assembled orange - Chrome covers - HEI - Prime 60 sec" }
      ],
      parts: ["Block: 4.00 bore J149 orange 2-bolt main deck 9.025 torque plate honed 010 over", "Crank: 3.48 stroke cast steel 10243409 main 2.45 rod 2.10 polished", "Rods: 5.700 5140 forged + Pistons: 4.00 flat top 6cc relief 1.5/1.5/3mm", "Cam: 204/214 @ .050 .420/.443 lift 112 LSA hydraulic flat tappet dot to dot", "Heads: 64cc 1.94/1.50 torque 65 ft-lb 3 steps center out ARP bolts", "Assembled: Orange block 350 chrome covers HEI headers prime 60 sec fire up"],
      video: "/videos/sbc350-real-ai-video.mp4",
      expert: "Engine Guru - 77 - 50 years",
      trade: "Car Restore",
      hireText: "Hire Engine Guru for SBC 350 rebuild in Calgary"
    };
  }
  if (isToilet || q.includes("plumb")) {
    return {
      title: "How to unclog toilet without plumber - Chatbox Video Demo - Toilet Itself - Hire Plumber in Calgary",
      chatAnswer: "Perfect - Fix clogged toilet in 2 min without plumber - Chatbox video demo - Toilet itself - No people - Only toilet + plunger + soap + hot water - Complete info - Right on OldHint.com - Not YouTube. Dish soap first -> Wait 5 min -> Hot water not boiling -> Plunger once firm -> Flush - Saves $200 - 40 years exp - Old=Gold. If still clogged - Post a Job - Get 3 plumbers in Calgary.",
      steps: [
        { label: "CHECK TOILET CLOGGED", text: "Check toilet - Water rising slow - Not flushing - Understand clog - Video shows toilet itself - Item itself - No people", detail: "Check toilet - Water rising - Clog in trap" },
        { label: "DISH SOAP FIRST", text: "Pour dish soap - Half cup - Secret soap not power - Soap breaks grease - Video shows soap going in - Toilet itself", detail: "Dish soap half cup - Breaks grease - Secret soap" },
        { label: "WAIT 5 MIN", text: "Wait 5 min - Let soap go down - Patience not power - My father taught - Video shows waiting - Toilet itself", detail: "Wait 5 min - Let soap work - Patience" },
        { label: "HOT WATER NOT BOILING", text: "Pour hot water not boiling - Half bucket - From waist height - Not boiling or crack porcelain - Video shows hot water pouring - Toilet itself", detail: "Hot water not boiling - Half bucket - Waist height" },
        { label: "PLUNGER ONCE FIRM", text: "Plunger once firm - Not 5 times - One firm push - Seal tight - Video shows plunger once firm - Toilet itself - No people", detail: "Plunger once firm - Not 5 times - One firm push" },
        { label: "FLUSH - SAVED $200", text: "Flush - Works - Saves $200 plumber - Video shows flush working - Toilet itself - Complete info - Old=Gold - If still clogged - Post a Job", detail: "Flush works - Saves $200 - If not - Post Job" }
      ],
      parts: ["Dish soap: Half cup - Secret soap not power", "Hot water: Half bucket - Not boiling - Waist height - Not crack porcelain", "Plunger: One firm push - Seal tight - Not 5 times", "Wait: 5 min - Let soap work - Patience"],
      video: "/videos/image_20261015_213543.mp4",
      expert: "Papa - 59 - 40 years - Plumber",
      trade: "Plumber",
      hireText: "Still clogged? Post a Job - Get 3 Plumbers in Calgary"
    };
  }
  if (isElectric) {
    return {
      title: "How to fix outlet / breaker tripping - Chatbox Video Demo - Hire Electrician in Calgary",
      chatAnswer: "Perfect - Breaker tripping - Chatbox video demo - Item itself - Complete info - Right on OldHint.com - Not YouTube. Unplug all -> Reset breaker once -> Plug one by one -> Find bad appliance -> If spark / burn smell - STOP - Post a Job - Get 3 Electricians in Calgary - Safety first - 35 years exp.",
      steps: [
        { label: "UNPLUG ALL", text: "Unplug all on that circuit - Remove load - Video shows unplugging - Item itself", detail: "Unplug all - Remove load" },
        { label: "RESET BREAKER ONCE", text: "Reset breaker once - Firm OFF then ON - Not 5 times - Video shows breaker - Item itself", detail: "Reset once - OFF then ON - Firm" },
        { label: "PLUG ONE BY ONE", text: "Plug one by one - Find which trips - Video shows testing - Item itself", detail: "Plug one by one - Find bad appliance" },
        { label: "CHECK BAD APPLIANCE", text: "Bad appliance = heater / kettle / hair dryer overload - Video shows appliance - Item itself", detail: "Bad appliance = heater / kettle overload" },
        { label: "IF SPARK - STOP", text: "If spark / burn smell / hot outlet - STOP - Do not touch - Post a Job - Get Electrician - Safety first", detail: "If spark - STOP - Post Job - Electrician" },
        { label: "HIRE ELECTRICIAN", text: "Hire Electrician in Calgary - Verified - Reviews with job photos - Price paid shown - Old=Gold", detail: "Hire Verified Electrician - Reviews + Price paid" }
      ],
      parts: ["Safety: If spark / burn smell - STOP - Post Job", "Breaker: Reset once OFF then ON - Not 5 times", "Test: Plug one by one - Find bad appliance", "Hire: Verified Electrician Calgary - Reviews with photos"],
      video: "/videos/image_20261015_213541.mp4",
      expert: "Master Electrician - 58 - 35 years",
      trade: "Electrician",
      hireText: "Spark? Post a Job - Get 3 Electricians in Calgary"
    };
  }
  if (isSnow || isClean) {
    const isSnowQ = isSnow;
    return {
      title: isSnowQ ? "How to stop pipes freezing at -30 in Calgary - Chatbox Video Demo - Hire Plumber / Furnace" : "How to clean carpet stain without machine - Chatbox Video Demo - Hire Cleaner",
      chatAnswer: isSnowQ ? "Perfect - Stop pipes freezing at -30 in Calgary - Chatbox video demo - Item itself - Complete info - Right on OldHint.com - Not YouTube. Keep heat 18C min -> Open cabinet under sink -> Drip tap slow -> Insulate outside pipes -> If frozen - No torch - Call Plumber - Post a Job - Get 3 Plumbers in Calgary - 30 years exp." : "Perfect - Clean carpet stain - Chatbox video demo - Item itself - Complete info - Right on OldHint.com - Not YouTube. Blot not rub -> Cold water + dish soap -> Blot again -> Baking soda 15 min -> Vacuum - If deep stain - Post a Job - Get 3 Cleaners in Calgary.",
      steps: isSnowQ ? [
        { label: "KEEP HEAT 18C MIN", text: "Keep heat 18C min even if away - Never 10C - Video shows thermostat - Item itself", detail: "Keep heat 18C min - Never 10C" },
        { label: "OPEN CABINET", text: "Open cabinet under sink - Let warm air reach pipes - Video shows cabinet - Item itself", detail: "Open cabinet - Warm air to pipes" },
        { label: "DRIP TAP SLOW", text: "Drip tap slow - Pencil thin - Moving water not freeze - Video shows drip - Item itself", detail: "Drip tap slow - Pencil thin - Moving water" },
        { label: "INSULATE OUTSIDE PIPES", text: "Insulate outside pipes - Foam sleeve - Video shows insulation - Item itself", detail: "Insulate outside pipes - Foam sleeve" },
        { label: "IF FROZEN - NO TORCH", text: "If frozen - No torch - No hair dryer on high - Call Plumber - Video shows frozen pipe - Item itself", detail: "If frozen - No torch - Call Plumber" },
        { label: "POST A JOB - PLUMBER", text: "Post a Job - Get 3 Plumbers in Calgary - Verified - Reviews with job photos - Price paid shown", detail: "Post Job - 3 Plumbers Calgary - Verified" }
      ] : [
        { label: "BLOT NOT RUB", text: "Blot not rub - Rub spreads stain - Video shows blotting - Item itself", detail: "Blot not rub - Rub spreads" },
        { label: "COLD WATER + SOAP", text: "Cold water + dish soap - Half spoon - Video shows soap - Item itself", detail: "Cold water + dish soap - Half spoon" },
        { label: "BLOT AGAIN", text: "Blot again - Lift stain - Video shows blotting - Item itself", detail: "Blot again - Lift stain" },
        { label: "BAKING SODA 15 MIN", text: "Baking soda 15 min - Absorbs smell - Video shows baking soda - Item itself", detail: "Baking soda 15 min - Absorbs smell" },
        { label: "VACUUM", text: "Vacuum - Clean - Video shows vacuum - Item itself", detail: "Vacuum - Clean" },
        { label: "POST A JOB - CLEANER", text: "Deep stain? Post a Job - Get 3 Cleaners in Calgary - Verified - Reviews with job photos", detail: "Post Job - 3 Cleaners Calgary - Verified" }
      ],
      parts: isSnowQ ? ["Heat: 18C min - Never 10C", "Drip: Pencil thin - Moving water not freeze", "Insulate: Foam sleeve outside pipes", "If frozen: No torch - Post Job - Plumber"] : ["Blot: Not rub - Rub spreads", "Soap: Cold water + dish soap half spoon", "Baking soda: 15 min - Absorbs smell", "Deep stain: Post Job - Cleaner"],
      video: "/videos/image_20261015_213541.mp4",
      expert: isSnowQ ? "Calgary Plumber - 52 - 30 years" : "Cleaner Expert - 48 - 25 years",
      trade: isSnowQ ? "Plumber" : "Cleaner",
      hireText: isSnowQ ? "Frozen? Post a Job - Get 3 Plumbers in Calgary" : "Deep stain? Post a Job - Get 3 Cleaners in Calgary"
    };
  }
  if (isBiryani) {
    return {
      title: "How to make biryani fluffy not sticky - Chatbox Video Demo - Biryani Itself",
      chatAnswer: "Perfect - Make biryani fluffy not sticky - Chatbox video demo - Biryani itself - No people - Only rice + pot + onions - Complete info - Right on OldHint.com - Not YouTube. Soak rice 20 min not more -> Drain fully -> Oil in water before boil -> Layer with fried onions -> Dum on low 20 min no open - 55 years exp - Old=Gold.",
      steps: [
        { label: "SOAK RICE 20 MIN", text: "Soak rice 20 min not more - Not 30 min - Video shows rice soaking - Item itself", detail: "Soak rice 20 min - Not more - Drain fully" },
        { label: "DRAIN FULLY", text: "Drain fully - No water left - Video shows draining - Rice itself", detail: "Drain fully - No water - Fluffy secret" },
        { label: "OIL IN WATER BEFORE BOIL", text: "Oil in water before boil - One spoon oil - Video shows oil in water - Pot itself", detail: "Oil in water - One spoon - Before boil" },
        { label: "LAYER WITH FRIED ONIONS", text: "Layer with fried onions - Crispy onions - Video shows layering - Biryani itself", detail: "Layer fried onions - Crispy - Dum secret" },
        { label: "DUM LOW 20 MIN NO OPEN", text: "Dum on low 20 min no open - Do not open lid - Video shows dum - Pot itself", detail: "Dum low 20 min - No open - Do not open lid" },
        { label: "FLUFFY BIRYANI DONE", text: "Fluffy biryani done - Not sticky - Video shows fluffy biryani - Biryani itself - Old=Gold", detail: "Fluffy biryani - Not sticky - 55 years trick" }
      ],
      parts: ["Rice: Soak 20 min - Drain fully", "Oil: One spoon in water before boil", "Onions: Fried crispy layer", "Dum: Low 20 min no open"],
      video: "/videos/image_20261015_213543.mp4",
      expert: "Biji - 75 - 55 years",
      trade: "Cooking",
      hireText: "Save to Family Vault - Share with family"
    };
  }
  const topic = query.slice(0, 60);
  return {
    title: `How to do "${topic}" - Chatbox Video Demo - Item Itself - Hire Pro in Calgary`,
    chatAnswer: `Perfect - How to do "${topic}" - Chatbox video demo - Item itself - No people - Only item - Complete info - Right on OldHint.com - Not YouTube. Check "${topic}" -> Gather exact tools -> Old expert trick 50 years -> Do step by step -> Test -> Solved - Saves money/time - Old=Gold. If stuck - Post a Job - Get 3 Pros in Calgary.`,
    steps: [
      { label: `CHECK ${topic.toUpperCase().slice(0,18)}`, text: `Check problem: ${topic} - Understand what is "${topic}" - Video shows item itself - No people`, detail: `Check ${topic} - Understand problem` },
      { label: "GATHER TOOLS/PARTS", text: `Gather exact tools for ${topic} - Simple tools no power first - Video shows tools - Item itself`, detail: `Gather tools for ${topic} - Simple` },
      { label: "OLD TRICK 50 YEARS", text: `Old expert trick for ${topic} - My father taught 1972 - 50 years exp - Patience not power - Video shows trick - Item itself`, detail: `Old trick for ${topic} - Patience not power` },
      { label: `DO ${topic.toUpperCase().slice(0,12)} STEP BY STEP`, text: `Do step by step for ${topic} - Exact sequence - Torque/time/temperature - Video shows step by step - Item itself`, detail: `Do ${topic} step by step - Exact sequence` },
      { label: `TEST ${topic.toUpperCase().slice(0,14)} WORKS`, text: `Test ${topic} - Check works - Save money - Video shows test - Item itself`, detail: `Test ${topic} works - Save money` },
      { label: `SOLVED - POST A JOB IF STUCK`, text: `Final result ${topic} works - Saves money - Old trick - Video shows final - Item itself - Old=Gold - If stuck - Post a Job - Get 3 Pros in Calgary`, detail: `Solved ${topic} - If stuck - Post Job` }
    ],
    parts: [`Tools for "${topic}": Simple tools - Exact part info - Right on site`, `Old trick for "${topic}": Patience 50 years - Complete info`, `Sequence for "${topic}": Exact order - Right on site`, `If stuck: Post a Job - Get 3 Pros in Calgary - Verified`],
    video: "/videos/image_20261015_213541.mp4",
    expert: "Old Expert - 50 years",
    trade: "Handyman",
    hireText: "Stuck? Post a Job - Get 3 Pros in Calgary"
  };
}

// SMART TRADE MATCH - FIX FOR PHASE 0.1
// User types problem, not trade name. We map problem -> trade.
// "how to unclog toilet" -> Plumber, "breaker tripping" -> Electrician, "carpet stain" -> Cleaner, "pipes freezing" -> Plumber, "snow" -> Snow / Furnace
function smartTradeFromText(text) {
  const q = (text || "").toLowerCase();
  if (q.includes("toilet") || q.includes("clog") || q.includes("plumb") || q.includes("pipe") || q.includes("freeze") || q.includes("frozen") || q.includes("leak") || q.includes("drain") || q.includes("bathroom") || q.includes("tap") || q.includes("toilet")) return "Plumber";
  if (q.includes("electric") || q.includes("outlet") || q.includes("breaker") || q.includes("wire") || q.includes("switch") || q.includes("light") || q.includes("spark")) return "Electrician";
  if (q.includes("clean") || q.includes("stain") || q.includes("mould") || q.includes("mold") || q.includes("carpet") || q.includes("move-out") || q.includes("move out")) return "Cleaner";
  if (q.includes("snow") || q.includes("furnace") || q.includes("heat") || q.includes("ice") || q.includes("winter") || q.includes("-30") || q.includes("driveway")) return "Snow / Furnace";
  if (q.includes("handyman") || q.includes("door") || q.includes("shelf") || q.includes("hang") || q.includes("patch") || q.includes("assemble") || q.includes("fix")) return "Handyman";
  if (q.includes("plumber")) return "Plumber";
  if (q.includes("electrician")) return "Electrician";
  if (q.includes("cleaner")) return "Cleaner";
  if (q.includes("handyman")) return "Handyman";
  return "";
}

const TRADES = [
  { name: "Plumber", icon: "🔧", color: "#2563eb", desc: "Leak, clog, frozen pipe, toilet, tap", example: "Fix clogged toilet - 2 min - Save $200", q: "how to unclog toilet without plumber" },
  { name: "Electrician", icon: "⚡", color: "#f59e0b", desc: "Outlet, breaker, light, switch, wire", example: "Breaker tripping - Find bad appliance", q: "breaker tripping how to fix outlet" },
  { name: "Cleaner", icon: "🧹", color: "#10b981", desc: "Deep clean, carpet, move-out, mould", example: "Carpet stain - Blot not rub - Save $150", q: "how to clean carpet stain without machine" },
  { name: "Handyman", icon: "🔨", color: "#ef4444", desc: "Fix anything, hang, assemble, patch", example: "Fix door, hang shelf, patch wall", q: "how to fix door that wont close" },
  { name: "Snow / Furnace", icon: "❄️", color: "#06b6d4", desc: "Snow removal, furnace, pipes freeze -30", example: "Stop pipes freezing at -30 - Calgary", q: "how to stop pipes freezing at -30 Calgary" }
];

const PROS = [
  { id: "plumber-1", name: "Gurpreet Singh", trade: "Plumber", age: 52, years: "30 years", city: "Calgary - NW", rating: 4.9, jobs: 214, price: "$85/hr", verified: true, badge: "Verified Pro - $99/yr", phone: "(403) 555-0142", photo: "G", tip: "Stop pipes freezing at -30: Keep heat 18C min, open cabinet under sink, drip tap pencil thin. My father taught 1990.", tipTitle: "Stop pipes freezing at -30 - Calgary - 30 yr trick", tipVideo: "/videos/image_20261015_213541.mp4", reviews: [{ name: "Sarah - Edgewood Dr", text: "Fixed toilet in 20 min - Showed me soap trick - $95 - Fair - Would hire again", pricePaid: "$95", job: "Clogged toilet", photo: "Toilet fixed - Photo", date: "Nov 2026" }, { name: "Mike - Brentwood", text: "Frozen pipe thawed - No torch - Safe - $180 - Explained everything", pricePaid: "$180", job: "Frozen pipe", photo: "Pipe thawed - Photo", date: "Nov 2026" }] },
  { id: "electrician-1", name: "Harman Kaur", trade: "Electrician", age: 48, years: "25 years", city: "Calgary - NE", rating: 4.8, jobs: 186, price: "$95/hr", verified: true, badge: "Verified Pro - $99/yr", phone: "(403) 555-0187", photo: "H", tip: "Breaker tripping? Unplug all, reset once OFF then ON, plug one by one. If spark / burn smell - STOP - Call electrician.", tipTitle: "Breaker tripping - Find bad appliance in 2 min", tipVideo: "/videos/image_20261015_213541.mp4", reviews: [{ name: "John - Panorama", text: "Fixed outlet - Found bad heater - $120 - Safe - Explained breaker", pricePaid: "$120", job: "Outlet fix", photo: "Outlet fixed - Photo", date: "Nov 2026" }] },
  { id: "cleaner-1", name: "Manpreet Gill", trade: "Cleaner", age: 45, years: "22 years", city: "Calgary - SW", rating: 4.9, jobs: 342, price: "$45/hr", verified: true, badge: "Verified Pro - $99/yr", phone: "(403) 555-0119", photo: "M", tip: "Carpet stain: Blot not rub. Cold water + dish soap half spoon. Blot again. Baking soda 15 min. Vacuum. Rub spreads stain.", tipTitle: "Carpet stain - Blot not rub - Save $150", tipVideo: "/videos/image_20261015_213543.mp4", reviews: [{ name: "Amandeep - Tuscany", text: "Move-out clean - 4 hrs - $180 - Landlord happy - Deposit back", pricePaid: "$180", job: "Move-out clean", photo: "Clean home - Photo", date: "Nov 2026" }] },
  { id: "handyman-1", name: "Dada Ji", trade: "Handyman", age: 82, years: "50 years", city: "Calgary - NW", rating: 5.0, jobs: 512, price: "$65/hr", verified: true, badge: "Verified Pro - $99/yr - Grandmaster", phone: "(403) 555-0165", photo: "D", tip: "Start any old car in -30C in 10 sec: Dont pump gas 5 times. One time. Choke half. Wait 7 sec. Then crank. My father taught 1972.", tipTitle: "Start any old car in -30C in 10 sec - 50 yr trick", tipVideo: "/videos/image_20261015_213541.mp4", reviews: [{ name: "Raj - Edgemont", text: "Fixed door + shelf + tap - 2 hrs - $130 - Dada knows everything - 50 years", pricePaid: "$130", job: "Door + shelf + tap", photo: "Fixed - Photo", date: "Nov 2026" }] },
  { id: "snow-1", name: "Balwinder Singh", trade: "Snow / Furnace", age: 55, years: "28 years", city: "Calgary - SE", rating: 4.9, jobs: 298, price: "$55/driveway", verified: true, badge: "Verified Pro - $99/yr", phone: "(403) 555-0133", photo: "B", tip: "Furnace not heating? Check filter first - Dirty filter = No heat. Change filter every 3 months. Saves $200 call.", tipTitle: "Furnace not heating - Check filter first - Save $200", tipVideo: "/videos/image_20261015_213541.mp4", reviews: [{ name: "Lisa - Mahogany", text: "Snow removal all winter - $55/driveway - Always on time - 5 stars", pricePaid: "$55", job: "Snow removal", photo: "Driveway cleared - Photo", date: "Nov 2026" }] },
  { id: "plumber-2", name: "Engine Guru", trade: "Plumber", age: 77, years: "50 years", city: "Calgary - NW", rating: 5.0, jobs: 423, price: "$110/hr", verified: true, badge: "Verified Pro - $99/yr - Grandmaster", phone: "(403) 555-0198", photo: "E", tip: "SBC 350: Block 4.00 bore, crank 3.48 stroke, rods 5.7, pistons flat top, cam 204/214 lift .420, heads 64cc, torque main 65 ft-lb.", tipTitle: "Rebuild SBC 350 engine - Step by step - Exact parts", tipVideo: "/videos/sbc350-real-ai-video.mp4", reviews: [{ name: "Chris - Airdrie", text: "Rebuilt SBC 350 - Exact parts - Torque 65 ft-lb - Runs perfect - $2,400 - Worth it", pricePaid: "$2,400", job: "SBC 350 rebuild", photo: "Engine built - Photo", date: "Nov 2026" }] }
];

const TIPS = [
  { id: "tip-1", title: "Stop pipes freezing at -30 - Calgary - 30 yr trick", pro: "Gurpreet Singh", trade: "Plumber", years: "30 years", city: "Calgary - NW", video: "/videos/image_20261015_213541.mp4", desc: "Keep heat 18C min, open cabinet under sink, drip tap pencil thin. My father taught 1990. Saves $500 burst pipe.", difficulty: "Easy", cost: "$0 - Free", time: "5 min", q: "how to stop pipes freezing at -30 Calgary", saves: 1243 },
  { id: "tip-2", title: "Fix clogged toilet without plumber - 2 min - Save $200", pro: "Papa", trade: "Plumber", years: "40 years", city: "Calgary - NW", video: "/videos/image_20261015_213543.mp4", desc: "Hot water not boiling. Pour dish soap first. Wait 5 min. Pour hot water. Plunger once. Saves $200.", difficulty: "Easy", cost: "$0 - Soap only", time: "7 min", q: "how to unclog toilet without plumber", saves: 3210 },
  { id: "tip-3", title: "Rebuild SBC 350 engine - Step by step - Exact parts", pro: "Engine Guru", trade: "Car Restore", years: "50 years", city: "Calgary - NW", video: "/videos/sbc350-real-ai-video.mp4", desc: "Block 4.00 bore, crank 3.48 stroke, rods 5.7, pistons flat top, cam 204/214 lift .420, heads 64cc, torque 65 ft-lb.", difficulty: "Expert", cost: "$1,800 parts", time: "2 days", q: "how to rebuild sbc 350 engine", saves: 3421 },
  { id: "tip-4", title: "Make biryani fluffy not sticky - 55 yr trick", pro: "Biji", trade: "Cooking", years: "55 years", city: "Delhi", video: "/videos/image_20261015_213543.mp4", desc: "Soak rice 20 min not more. Water drain fully. Oil in water before boil. Layer with fried onions.", difficulty: "Easy", cost: "$12", time: "45 min", q: "how to make biryani fluffy not sticky", saves: 4102 },
  { id: "tip-5", title: "Breaker tripping - Find bad appliance in 2 min", pro: "Harman Kaur", trade: "Electrician", years: "25 years", city: "Calgary - NE", video: "/videos/image_20261015_213541.mp4", desc: "Unplug all, reset once OFF then ON, plug one by one. If spark / burn smell - STOP - Call electrician.", difficulty: "Easy", cost: "$0", time: "2 min", q: "breaker tripping how to fix outlet", saves: 892 },
  { id: "tip-6", title: "Carpet stain - Blot not rub - Save $150", pro: "Manpreet Gill", trade: "Cleaner", years: "22 years", city: "Calgary - SW", video: "/videos/image_20261015_213543.mp4", desc: "Blot not rub. Cold water + dish soap half spoon. Blot again. Baking soda 15 min. Vacuum. Rub spreads stain.", difficulty: "Easy", cost: "$2", time: "20 min", q: "how to clean carpet stain without machine", saves: 2104 }
];

export default function Page() {
  const [view, setView] = useState("home");
  const [selectedPro, setSelectedPro] = useState(null);
  const [selectedTip, setSelectedTip] = useState(null);
  const [jobSearch, setJobSearch] = useState("");
  const [tipSearch, setTipSearch] = useState("");
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi - I am OldHint AI - Perfect chatbox video demo - Ask me anything - How to do this, how to do that - I will show video demo + step by step + exact parts + Hire Pro in Calgary - Right on OldHint.com - Not YouTube - Try: how to unclog toilet, how to stop pipes freezing at -30, how to rebuild sbc 350 engine", ai: null }
  ]);
  const [input, setInput] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", pass: "" });
  const [savedTips, setSavedTips] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [jobForm, setJobForm] = useState({ trade: "Plumber", title: "", desc: "", budget: "$50 - $150", postal: "", urgency: "Today", photos: "No photos yet - Add after posting" });
  const [proForm, setProForm] = useState({ name: "", trade: "Plumber", city: "Calgary - NW", phone: "", exp: "", tip: "" });
  const [showProSignup, setShowProSignup] = useState(false);
  const [showJobSuccess, setShowJobSuccess] = useState(false);
  const [showProSuccess, setShowProSuccess] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { try { const u = localStorage.getItem("oldhint_user"); if (u) setUser(JSON.parse(u)); const s = localStorage.getItem("oldhint_saved"); if (s) setSavedTips(JSON.parse(s)); const j = localStorage.getItem("oldhint_jobs"); if (j) setMyJobs(JSON.parse(j)); } catch (e) {} }, []);
  useEffect(() => { const id = setInterval(() => setActiveStep(s => s + 1), 2400); return () => clearInterval(id); }, []);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  function doAuth() { if (!authForm.email || !authForm.pass) { alert("Add email and pass"); return; } const newUser = { name: authForm.name || authForm.email.split("@")[0], email: authForm.email }; localStorage.setItem("oldhint_user", JSON.stringify(newUser)); setUser(newUser); setShowAuth(false); setAuthForm({ name: "", email: "", pass: "" }); }
  function doLogout() { localStorage.removeItem("oldhint_user"); setUser(null); }
  function sendChat(text) {
    const q = (text || input).trim();
    if (!q) return;
    const ai = getChatAI(q);
    setMessages(prev => [...prev, { role: "user", text: q, ai: null }, { role: "ai", text: ai.chatAnswer, ai: ai }]);
    setInput("");
    setActiveStep(0);
    setView("chat");
  }
  function saveTip(tip) {
    const exists = savedTips.find(t => t.id === tip.id);
    let next;
    if (exists) next = savedTips.filter(t => t.id !== tip.id);
    else next = [...savedTips, tip];
    setSavedTips(next);
    localStorage.setItem("oldhint_saved", JSON.stringify(next));
  }
  function postJob() {
    if (!jobForm.title || !jobForm.desc) { alert("Add job title + what needs fixing - Example: Clogged toilet - Water rising slow"); return; }
    const newJob = { id: Date.now(), ...jobForm, status: "Posted - Getting 3 Pros in Calgary", date: new Date().toLocaleDateString(), pros: PROS.filter(p => p.trade === jobForm.trade || (jobForm.trade === "Snow / Furnace" && p.trade === "Snow / Furnace")).slice(0, 3) };
    const next = [newJob, ...myJobs];
    setMyJobs(next);
    localStorage.setItem("oldhint_jobs", JSON.stringify(next));
    setShowJobSuccess(true);
  }
  function signupPro() {
    if (!proForm.name || !proForm.phone || !proForm.tip) { alert("Add name + phone + your 1 tip - Example: Stop pipes freezing - Keep heat 18C"); return; }
    setShowProSuccess(true);
  }

  const lastAi = [...messages].reverse().find(m => m.role === "ai" && m.ai)?.ai || null;

  // PHASE 0.1 - SMART FILTER - Never show 0 pros for a problem sentence
  const smartTrade = smartTradeFromText(jobSearch);
  const filteredPros = (() => {
    if (!jobSearch) return PROS;
    if (smartTrade) return PROS.filter(p => p.trade === smartTrade);
    const q = jobSearch.toLowerCase();
    const byName = PROS.filter(p => p.trade.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.tipTitle.toLowerCase().includes(q) || p.tip.toLowerCase().includes(q));
    if (byName.length > 0) return byName;
    return PROS; // Fallback - Show all pros, never 0 pros
  })();
  const filteredTips = TIPS.filter(t => tipSearch === "" || t.title.toLowerCase().includes(tipSearch.toLowerCase()) || t.trade.toLowerCase().includes(tipSearch.toLowerCase()) || t.pro.toLowerCase().includes(tipSearch.toLowerCase()));

  // HIRE search: typing -> show Pros, but smart. ENTER -> also show Chatbox tip + Pros
  function onHireSearchChange(val) {
    setJobSearch(val);
    if (val) setView("pros");
  }
  function onHireSearchEnter(val) {
    if (!val) return;
    // If user typed a problem like "how to unclog toilet" in HIRE box, also show chatbox answer + pros
    sendChat(val);
    setJobSearch(val);
  }
  // FIND TIP search: typing -> Vault, ENTER -> Chatbox Video Demo
  function onTipSearchChange(val) {
    setTipSearch(val);
    if (val) setView("vault");
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FFFBEB", display: "flex", flexDirection: "column", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* HEADER - PHASE 0.1 - 2 SMART SEARCH BARS */}
      <div style={{ background: "white", borderBottom: "1px solid #f5e6c8", padding: "12px 14px", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
          <div onClick={() => { setView("home"); setJobSearch(""); setTipSearch(""); }} style={{ fontWeight: "900", fontSize: "20px", cursor: "pointer", whiteSpace: "nowrap" }}>OldHint <span style={{ fontSize: "10px", background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "3px 8px", verticalAlign: "middle" }}>CALGARY</span> <span style={{ fontSize: "10px", background: "#fde68a", color: "#1a1a1a", borderRadius: "12px", padding: "3px 8px", verticalAlign: "middle" }}>PHASE 0.1 - FIXED SEARCH</span></div>
          <div style={{ flex: 1, minWidth: "280px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "220px", position: "relative" }}>
              <input value={jobSearch} onChange={e => onHireSearchChange(e.target.value)} onKeyDown={e => { if (e.key === "Enter") onHireSearchEnter(jobSearch); }} placeholder="HIRE: Type problem or trade - unclog toilet, breaker, carpet stain, snow..." style={{ width: "100%", background: "#FFFBEB", border: "2px solid #1a1a1a", borderRadius: "24px", padding: "11px 16px 11px 44px", fontSize: "12.5px", outline: "none", boxSizing: "border-box" }} />
              <div style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "4px 8px", fontSize: "8.5px", fontWeight: "900", whiteSpace: "nowrap" }}>HIRE A PRO</div>
              {jobSearch && smartTrade ? <div style={{ position: "absolute", right: "10px", top: "50%", transform: "translateY(-50%)", background: "#dcfce7", color: "#166534", borderRadius: "12px", padding: "3px 8px", fontSize: "9px", fontWeight: "900" }}>→ {smartTrade} found</div> : null}
            </div>
            <div style={{ flex: 1, minWidth: "220px", position: "relative" }}>
              <input value={tipSearch} onChange={e => onTipSearchChange(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendChat(tipSearch); }} placeholder="TIP: How to unclog toilet, stop pipes freezing, rebuild SBC 350..." style={{ width: "100%", background: "white", border: "2px solid #ef4444", borderRadius: "24px", padding: "11px 16px 11px 44px", fontSize: "12.5px", outline: "none", boxSizing: "border-box" }} />
              <div style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", background: "#ef4444", color: "white", borderRadius: "12px", padding: "4px 8px", fontSize: "8.5px", fontWeight: "900", whiteSpace: "nowrap" }}>FIND A TIP</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            <div onClick={() => { setView("home"); setJobSearch(""); setTipSearch(""); }} style={{ fontSize: "11px", fontWeight: "800", background: view === "home" ? "#1a1a1a" : "white", color: view === "home" ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Home</div>
            <div onClick={() => setView("post-job")} style={{ fontSize: "11px", fontWeight: "900", background: "#ef4444", color: "white", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Post a Job - Free</div>
            <div onClick={() => { setJobSearch(""); setView("pros"); }} style={{ fontSize: "11px", fontWeight: "800", background: view === "pros" ? "#1a1a1a" : "white", color: view === "pros" ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Pros ({PROS.length})</div>
            <div onClick={() => { setTipSearch(""); setView("vault"); }} style={{ fontSize: "11px", fontWeight: "800", background: view === "vault" ? "#1a1a1a" : "white", color: view === "vault" ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Vault ({TIPS.length} tips)</div>
            <div onClick={() => setView("chat")} style={{ fontSize: "11px", fontWeight: "800", background: view === "chat" ? "#ef4444" : "white", color: view === "chat" ? "white" : "#1a1a1a", border: view === "chat" ? "none" : "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Chatbox Video Demo</div>
            <div onClick={() => setShowProSignup(true)} style={{ fontSize: "11px", fontWeight: "800", background: "#fde68a", color: "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Join as Pro</div>
            {user ? <><div style={{ fontSize: "11px", fontWeight: "800", background: "white", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 12px", whiteSpace: "nowrap" }}>Hi {user.name} - Saved: {savedTips.length} - Jobs: {myJobs.length}</div><div onClick={() => doLogout()} style={{ fontSize: "11px", background: "#f5f5f4", borderRadius: "20px", padding: "8px 12px", cursor: "pointer" }}>Logout</div></> : <><div onClick={() => { setShowAuth(true); setAuthMode("login"); }} style={{ fontSize: "11px", fontWeight: "800", background: "white", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Login</div><div onClick={() => { setShowAuth(true); setAuthMode("signup"); }} style={{ fontSize: "11px", fontWeight: "900", background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "8px 14px", cursor: "pointer" }}>Create account</div></>}
          </div>
        </div>
        {jobSearch && smartTrade ? <div style={{ maxWidth: "1200px", margin: "8px auto 0 auto", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: "10px", padding: "8px 12px", fontSize: "11px", color: "#166534" }}>✅ Smart Search: "{jobSearch}" → Found <b>{smartTrade}</b> — Showing {filteredPros.length} {smartTrade} pros in Calgary. Press ENTER to also see Chatbox Video Demo for this problem. <span onClick={() => { setJobSearch(""); setView("home"); }} style={{ fontWeight: "900", cursor: "pointer", marginLeft: "8px" }}>Clear ×</span></div> : null}
      </div>

      {/* HOME VIEW */}
      {view === "home" ? (
        <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ background: "#1a1a1a", color: "white", borderRadius: "20px", padding: "22px", display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: "280px" }}>
              <div style={{ fontSize: "11px", fontWeight: "900", color: "#fde68a" }}>OLDHINT - CALGARY - PHASE 0.1 - TRADES MARKETPLACE + FAMILY VAULT - OLD = GOLD - SEARCH FIXED</div>
              <div style={{ fontSize: "28px", fontWeight: "900", lineHeight: "1.05", marginTop: "8px" }}>Need a Pro in Calgary?<br />Get 3 quotes. Compare.<br />Hire with trust.</div>
              <div style={{ fontSize: "13px", opacity: 0.85, marginTop: "10px", lineHeight: "1.5" }}>Post a Job in 60 seconds - Free. Get up to 3 vetted pros. Compare quotes, reviews with job photos + price paid. Every job creates a real tip in the Vault - From real people - Not generic AI - Right on OldHint.com - Not YouTube.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "14px", flexWrap: "wrap" }}>
                <div onClick={() => setView("post-job")} style={{ background: "#ef4444", color: "white", borderRadius: "20px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Post a Job - Free - Get 3 Pros →</div>
                <div onClick={() => setView("vault")} style={{ background: "white", color: "#1a1a1a", borderRadius: "20px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Browse Vault Tips →</div>
                <div onClick={() => setView("chat")} style={{ background: "#fde68a", color: "#1a1a1a", borderRadius: "20px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Ask Chatbox - Video Demo →</div>
              </div>
              <div style={{ display: "flex", gap: "16px", marginTop: "14px", fontSize: "11px", fontWeight: "800" }}><span>⭐ 4.9 avg - 2,041 jobs</span><span>✅ Verified Pros only</span><span>📸 Reviews with job photos + price paid</span></div>
            </div>
            <div style={{ width: "320px", maxWidth: "100%", background: "white", color: "#1a1a1a", borderRadius: "16px", overflow: "hidden" }}>
              <div style={{ background: "#ef4444", color: "white", padding: "10px 14px", fontWeight: "900", fontSize: "11px", display: "flex", justifyContent: "space-between" }}><span>CHATBOX VIDEO DEMO - ITEM ITSELF</span><span style={{ background: "white", color: "#ef4444", borderRadius: "8px", padding: "2px 6px", fontSize: "9px" }}>LIVE AI</span></div>
              <div style={{ aspectRatio: "16/10", background: "#000", position: "relative" }}><video src="/videos/image_20261015_213543.mp4" autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(0,0,0,0.5), transparent, rgba(0,0,0,0.6))", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px" }}><div style={{ fontSize: "18px", fontWeight: "900", color: "#fde68a", textAlign: "center" }}>FIX CLOGGED TOILET - 2 MIN</div><div style={{ fontSize: "11px", color: "white", textAlign: "center", marginTop: "6px", fontWeight: "700" }}>Dish soap first → Wait 5 min → Hot water not boiling → Plunger once → Flush - Save $200</div></div></div>
              <div style={{ padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "13px" }}>How to unclog toilet without plumber - Chatbox Video Demo</div><div style={{ fontSize: "11px", color: "#57534e", marginTop: "4px", lineHeight: "1.4" }}>Toilet itself - No people - Only toilet - Complete info - Right on OldHint.com - Not YouTube</div><div onClick={() => sendChat("how to unclog toilet without plumber")} style={{ marginTop: "8px", background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "9px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>Ask Chatbox - Video Demo for this →</div><div onClick={() => { setJobForm({ ...jobForm, trade: "Plumber", title: "Clogged toilet - Water rising slow", desc: "Toilet clogged - Water rising slow - Tried soap trick - Still clogged" }); setView("post-job"); }} style={{ marginTop: "6px", background: "#ef4444", color: "white", borderRadius: "12px", padding: "9px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>Still clogged? Post a Job - Get 3 Plumbers →</div></div>
            </div>
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: "900", fontSize: "17px" }}>Calgary Trades - Phase 0 - 5 trades only</div><div style={{ fontSize: "11px", color: "#57534e" }}>Calgary only - Verified Pros - Reviews with job photos + price paid</div></div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: "10px", marginTop: "10px" }}>
              {TRADES.map(t => (
                <div key={t.name} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "14px", cursor: "pointer" }} onClick={() => { setJobSearch(t.name); setView("pros"); }}>
                  <div style={{ fontSize: "28px" }}>{t.icon}</div>
                  <div style={{ fontWeight: "900", fontSize: "14px", marginTop: "8px" }}>{t.name}</div>
                  <div style={{ fontSize: "11px", color: "#57534e", marginTop: "4px", lineHeight: "1.4" }}>{t.desc}</div>
                  <div style={{ fontSize: "11px", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "8px", marginTop: "8px", lineHeight: "1.4" }}><span style={{ fontWeight: "900" }}>Example tip:</span> {t.example}</div>
                  <div onClick={(e) => { e.stopPropagation(); setJobForm({ ...jobForm, trade: t.name }); setView("post-job"); }} style={{ marginTop: "8px", background: t.color, color: "white", borderRadius: "12px", padding: "8px", textAlign: "center", fontWeight: "900", fontSize: "11px" }}>Post a Job - {t.name} →</div>
                  <div onClick={(e) => { e.stopPropagation(); sendChat(t.q); }} style={{ marginTop: "6px", background: "white", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "8px", textAlign: "center", fontWeight: "800", fontSize: "11px" }}>Ask Chatbox - Video Demo →</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "12px" }}>
            <div>
              <div style={{ fontWeight: "900", fontSize: "16px", marginBottom: "8px" }}>Trending Tips - Family Vault - Real people - Real tips</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {TIPS.slice(0, 3).map(tip => (
                  <div key={tip.id} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", overflow: "hidden", display: "flex", gap: "10px", padding: "10px" }}>
                    <div style={{ width: "110px", height: "110px", borderRadius: "12px", overflow: "hidden", background: "#000", flexShrink: 0, position: "relative" }}><video src={tip.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "900", fontSize: "12.5px", lineHeight: "1.25" }}>{tip.title}</div>
                      <div style={{ fontSize: "10.5px", color: "#57534e", marginTop: "4px" }}>{tip.pro} - {tip.years} - {tip.city} - {tip.trade}</div>
                      <div style={{ fontSize: "10.5px", marginTop: "4px", lineHeight: "1.4" }}>{tip.desc.slice(0, 110)}...</div>
                      <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                        <div onClick={() => { setSelectedTip(tip); setView("tip-detail"); }} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "900", cursor: "pointer" }}>View Tip →</div>
                        <div onClick={() => saveTip(tip)} style={{ background: savedTips.find(t => t.id === tip.id) ? "#fde68a" : "white", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "800", cursor: "pointer" }}>{savedTips.find(t => t.id === tip.id) ? "★ Saved to Vault" : "☆ Save to Vault"}</div>
                        <div onClick={() => sendChat(tip.q)} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "900", cursor: "pointer" }}>Video Demo →</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div onClick={() => setView("vault")} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "10px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>View All Vault Tips →</div>
              </div>
            </div>
            <div>
              <div style={{ fontWeight: "900", fontSize: "16px", marginBottom: "8px" }}>Top Verified Pros - Calgary - Reviews with job photos + price paid</div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {PROS.slice(0, 3).map(pro => (
                  <div key={pro.id} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "12px", display: "flex", gap: "10px" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#fde68a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "16px", flexShrink: 0 }}>{pro.photo}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: "900", fontSize: "13px" }}>{pro.name} - {pro.trade} - {pro.years}</div>
                      <div style={{ fontSize: "10.5px", color: "#57534e", marginTop: "2px" }}>{pro.city} - ⭐ {pro.rating} - {pro.jobs} jobs - {pro.price} - ✅ {pro.badge}</div>
                      <div style={{ fontSize: "11px", marginTop: "6px", lineHeight: "1.4", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "8px" }}><span style={{ fontWeight: "900" }}>Tip:</span> {pro.tip.slice(0, 130)}...</div>
                      <div style={{ display: "flex", gap: "6px", marginTop: "6px", flexWrap: "wrap" }}>
                        <div onClick={() => { setSelectedPro(pro); setView("pro-detail"); }} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "900", cursor: "pointer" }}>View Pro Profile →</div>
                        <div onClick={() => { setJobForm({ ...jobForm, trade: pro.trade, title: `Need ${pro.trade} - ${pro.name} - ${pro.trade} job`, desc: `Hi ${pro.name}, I need ${pro.trade} help in Calgary - ${pro.tipTitle}` }); setView("post-job"); }} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "900", cursor: "pointer" }}>Hire This Pro →</div>
                      </div>
                    </div>
                  </div>
                ))}
                <div onClick={() => setView("pros")} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "10px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>View All Pros →</div>
              </div>
            </div>
          </div>

          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "16px" }}>
            <div style={{ fontWeight: "900", fontSize: "15px" }}>How Trades Marketplace Works - Phase 0 - Calgary only</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "10px", marginTop: "10px" }}>
              <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>1. Post a Job - Free - 60 sec</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Trade, photos, budget range, postal code, urgency - Example: Clogged toilet - $50-$150 - NW - Today</div></div>
              <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>2. Get up to 3 Pros</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Verified pros reply with quote + tip + reviews - Compare price, rating, job photos + price paid</div></div>
              <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>3. Book + Review</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Book pro - Job done - Review only after booked job - With job photos + price paid - Kills fake reviews</div></div>
              <div style={{ background: "#FFFBEB", borderRadius: "12px", padding: "12px" }}><div style={{ fontWeight: "900", fontSize: "12px" }}>4. Tip Goes to Vault</div><div style={{ fontSize: "11px", marginTop: "4px", lineHeight: "1.4" }}>Every job creates a real tip - Saved to Family Vault - Next homeowner finds it - Flywheel</div></div>
            </div>
          </div>
        </div>
      ) : null}

      {/* POST A JOB VIEW */}
      {view === "post-job" ? (
        <div style={{ maxWidth: "900px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ background: "#1a1a1a", color: "white", borderRadius: "16px", padding: "18px" }}><div style={{ fontWeight: "900", fontSize: "20px" }}>Post a Job - Free - Get 3 Pros in Calgary</div><div style={{ fontSize: "12px", opacity: 0.85, marginTop: "6px", lineHeight: "1.5" }}>60-second form - Trade, photos, budget range, postal code, urgency - Example: Clogged toilet - Water rising slow - $50-$150 - NW - Today - Every job creates a tip in Vault</div></div>
          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>{TRADES.map(t => <div key={t.name} onClick={() => setJobForm({ ...jobForm, trade: t.name })} style={{ background: jobForm.trade === t.name ? "#1a1a1a" : "white", color: jobForm.trade === t.name ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "800", cursor: "pointer" }}>{t.icon} {t.name}</div>)}</div>
            <input value={jobForm.title} onChange={e => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Job title - Example: Clogged toilet - Water rising slow" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px 14px", fontSize: "13px", outline: "none" }} />
            <textarea value={jobForm.desc} onChange={e => setJobForm({ ...jobForm, desc: e.target.value })} placeholder="What needs fixing? Example: Toilet clogged - Tried soap trick - Still clogged - Water rising - Need today" rows={4} style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px 14px", fontSize: "13px", outline: "none", resize: "vertical" }} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "8px" }}>
              <select value={jobForm.budget} onChange={e => setJobForm({ ...jobForm, budget: e.target.value })} style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px", fontSize: "12px" }}><option>$50 - $150</option><option>$150 - $300</option><option>$300 - $500</option><option>$500 - $1,000</option><option>$1,000+</option><option>Not sure - Get quotes</option></select>
              <input value={jobForm.postal} onChange={e => setJobForm({ ...jobForm, postal: e.target.value })} placeholder="Postal code - Example: T3J 0A1 - Calgary NW" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px", fontSize: "12px", outline: "none" }} />
              <select value={jobForm.urgency} onChange={e => setJobForm({ ...jobForm, urgency: e.target.value })} style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px", fontSize: "12px" }}><option>Today</option><option>Tomorrow</option><option>This week</option><option>Flexible</option></select>
            </div>
            <div style={{ fontSize: "11px", color: "#57534e", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px" }}>Photos: {jobForm.photos} - After posting, pros will ask for photos in chat - For now, describe clearly - Tip: Add photo of toilet / pipe / breaker / stain</div>
            <div onClick={() => postJob()} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "13px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>Post a Job - Free - Get 3 Pros in Calgary →</div>
            <div style={{ fontSize: "11px", textAlign: "center", color: "#57534e" }}>Free for homeowners - Pros pay per lead $15-$75 - Verified Pros only - Reviews with job photos + price paid</div>
          </div>
          {showJobSuccess ? (
            <div style={{ background: "#dcfce7", border: "1px solid #16a34a", borderRadius: "16px", padding: "16px" }}>
              <div style={{ fontWeight: "900", fontSize: "14px", color: "#166534" }}>✅ Job Posted - Getting 3 Pros in Calgary - Success!</div>
              <div style={{ fontSize: "12px", marginTop: "6px", lineHeight: "1.5", color: "#166534" }}>Your job: "{jobForm.title}" - Trade: {jobForm.trade} - Budget: {jobForm.budget} - Urgency: {jobForm.urgency} - Pros will reply with quote + tip + reviews - Check My Jobs below - Every job creates a tip in Vault</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "10px", flexWrap: "wrap" }}>
                <div onClick={() => setView("pros")} style={{ background: "#166534", color: "white", borderRadius: "12px", padding: "9px 14px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>View Pros for this job →</div>
                <div onClick={() => { setShowJobSuccess(false); setJobForm({ trade: "Plumber", title: "", desc: "", budget: "$50 - $150", postal: "", urgency: "Today", photos: "No photos yet - Add after posting" }); }} style={{ background: "white", border: "1px solid #16a34a", borderRadius: "12px", padding: "9px 14px", fontSize: "11px", fontWeight: "800", cursor: "pointer" }}>Post Another Job</div>
              </div>
            </div>
          ) : null}
          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "16px" }}>
            <div style={{ fontWeight: "900", fontSize: "14px" }}>My Jobs - {myJobs.length} posted</div>
            {myJobs.length === 0 ? <div style={{ fontSize: "12px", color: "#57534e", marginTop: "8px" }}>No jobs yet - Post your first job above - Example: Clogged toilet - Get 3 Plumbers in Calgary</div> : myJobs.map(j => (
              <div key={j.id} style={{ background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px", marginTop: "8px" }}>
                <div style={{ fontWeight: "900", fontSize: "12.5px" }}>{j.title} - {j.trade} - {j.budget} - {j.urgency}</div>
                <div style={{ fontSize: "11px", color: "#57534e", marginTop: "4px" }}>{j.desc} - Postal: {j.postal || "Calgary"} - Status: {j.status}</div>
                <div style={{ fontSize: "11px", marginTop: "6px" }}>Pros for this job: {j.pros?.map(p => p.name + " - " + p.price).join(" | ") || "Getting pros..."}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* PROS VIEW - PHASE 0.1 FIXED */}
      {view === "pros" ? (
        <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}><div style={{ fontWeight: "900", fontSize: "18px" }}>Verified Pros - Calgary - {filteredPros.length} pros {smartTrade ? ` - ${smartTrade}` : ""}</div><div style={{ fontSize: "11px", color: "#57534e" }}>{jobSearch ? `Smart Search: "${jobSearch}" → ${smartTrade ? `Found ${smartTrade} - Showing ${filteredPros.length} pros` : `Showing ${filteredPros.length} pros`} -` : ""} Reviews only after booked job - With job photos + price paid - Kills fake reviews</div></div>
          {jobSearch && smartTrade ? <div style={{ background: "#dcfce7", border: "1px solid #16a34a", borderRadius: "12px", padding: "10px 12px", fontSize: "12px", color: "#166534" }}>✅ You searched: "{jobSearch}" → We found <b>{smartTrade}</b> — Showing {filteredPros.length} {smartTrade} pros. Want video tip first? <span onClick={() => sendChat(jobSearch)} style={{ fontWeight: "900", cursor: "pointer", textDecoration: "underline" }}>Click here - Chatbox Video Demo for "{jobSearch}" →</span> <span onClick={() => { setJobSearch(""); }} style={{ fontWeight: "900", cursor: "pointer", marginLeft: "8px" }}>Show All Pros ×</span></div> : null}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "12px" }}>
            {filteredPros.map(pro => (
              <div key={pro.id} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", overflow: "hidden" }}>
                <div style={{ aspectRatio: "16/9", background: "#000", position: "relative" }}><video src={pro.tipVideo} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", top: "8px", left: "8px", background: "#fde68a", color: "#1a1a1a", borderRadius: "12px", padding: "4px 8px", fontSize: "9px", fontWeight: "900" }}>TIP VIDEO - {pro.tipTitle.slice(0, 30)}</div><div style={{ position: "absolute", bottom: "8px", left: "8px", right: "8px", background: "rgba(0,0,0,0.6)", color: "white", borderRadius: "10px", padding: "8px", fontSize: "11px", lineHeight: "1.4" }}>{pro.tip.slice(0, 110)}...</div></div>
                <div style={{ padding: "14px" }}>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center" }}><div style={{ width: "48px", height: "48px", borderRadius: "50%", background: "#fde68a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "16px" }}>{pro.photo}</div><div style={{ flex: 1 }}><div style={{ fontWeight: "900", fontSize: "14px" }}>{pro.name} - {pro.trade}</div><div style={{ fontSize: "11px", color: "#57534e" }}>{pro.city} - {pro.years} - ⭐ {pro.rating} - {pro.jobs} jobs</div></div><div style={{ background: "#dcfce7", color: "#166534", borderRadius: "12px", padding: "6px 10px", fontSize: "9px", fontWeight: "900", textAlign: "center" }}>✅ VERIFIED<br />{pro.badge}</div></div>
                  <div style={{ display: "flex", gap: "6px", marginTop: "10px", fontSize: "10px", fontWeight: "800" }}><span style={{ background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "4px 8px" }}>Price: {pro.price}</span><span style={{ background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "4px 8px" }}>Phone: {pro.phone}</span><span style={{ background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "4px 8px" }}>{pro.jobs} jobs</span></div>
                  <div style={{ marginTop: "10px", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px", fontSize: "11px", lineHeight: "1.4" }}><span style={{ fontWeight: "900" }}>Tip:</span> {pro.tip}</div>
                  <div style={{ marginTop: "10px" }}><div style={{ fontWeight: "900", fontSize: "11px" }}>Reviews - Only after booked job - With job photos + price paid:</div>{pro.reviews.map((r, ri) => <div key={ri} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "8px", marginTop: "6px", fontSize: "11px", lineHeight: "1.4" }}><div style={{ fontWeight: "900" }}>{r.name} - {r.job} - Paid: {r.pricePaid} - {r.date}</div><div style={{ marginTop: "2px" }}>{r.text}</div><div style={{ fontSize: "10px", color: "#57534e", marginTop: "2px" }}>📸 {r.photo}</div></div>)}</div>
                  <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
                    <div onClick={() => { setSelectedPro(pro); setView("pro-detail"); }} style={{ flex: 1, background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "10px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>View Pro Profile →</div>
                    <div onClick={() => { setJobForm({ ...jobForm, trade: pro.trade, title: `Need ${pro.trade} - ${pro.name}`, desc: `Hi ${pro.name}, I need ${pro.trade} help in Calgary - ${pro.tipTitle}` }); setView("post-job"); }} style={{ flex: 1, background: "#ef4444", color: "white", borderRadius: "12px", padding: "10px", textAlign: "center", fontWeight: "900", fontSize: "11px", cursor: "pointer" }}>Hire This Pro →</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* VAULT VIEW */}
      {view === "vault" ? (
        <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}><div style={{ fontWeight: "900", fontSize: "18px" }}>Family Vault - Real Tips - Real People - {filteredTips.length} tips</div><div style={{ fontSize: "11px", color: "#57534e" }}>Saved to Vault: {savedTips.length} - Every tip creates a hire - Every hire creates a tip</div></div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "12px" }}>
            {filteredTips.map(tip => (
              <div key={tip.id} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", overflow: "hidden" }}>
                <div style={{ aspectRatio: "16/10", background: "#000", position: "relative" }}><video src={tip.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", top: "8px", left: "8px", background: "#ef4444", color: "white", borderRadius: "12px", padding: "4px 8px", fontSize: "9px", fontWeight: "900" }}>VAULT TIP - {tip.trade.toUpperCase()}</div><div style={{ position: "absolute", bottom: "8px", left: "8px", background: "rgba(0,0,0,0.6)", color: "white", borderRadius: "10px", padding: "6px 10px", fontSize: "10px", fontWeight: "800" }}>Difficulty: {tip.difficulty} - Cost: {tip.cost} - Time: {tip.time} - Saves: {tip.saves}</div></div>
                <div style={{ padding: "14px" }}>
                  <div style={{ fontWeight: "900", fontSize: "14px", lineHeight: "1.25" }}>{tip.title}</div>
                  <div style={{ fontSize: "11px", color: "#57534e", marginTop: "4px" }}>{tip.pro} - {tip.years} - {tip.city} - {tip.trade}</div>
                  <div style={{ fontSize: "12px", marginTop: "8px", lineHeight: "1.5" }}>{tip.desc}</div>
                  <div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap" }}>
                    <div onClick={() => { setSelectedTip(tip); setView("tip-detail"); }} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "8px 12px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>View Tip Page →</div>
                    <div onClick={() => saveTip(tip)} style={{ background: savedTips.find(t => t.id === tip.id) ? "#fde68a" : "white", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "8px 12px", fontSize: "11px", fontWeight: "800", cursor: "pointer" }}>{savedTips.find(t => t.id === tip.id) ? "★ Saved to Vault" : "☆ Save to Family Vault"}</div>
                    <div onClick={() => sendChat(tip.q)} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "8px 12px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>Video Demo →</div>
                    <div onClick={() => { setJobForm({ ...jobForm, trade: tip.trade === "Car Restore" ? "Handyman" : tip.trade === "Cooking" ? "Handyman" : tip.trade, title: `Need ${tip.trade} - ${tip.title}`, desc: `Hi, I saw tip: ${tip.title} - Need ${tip.trade} help in Calgary` }); setView("post-job"); }} style={{ background: "#fde68a", color: "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "8px 12px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>Hire This Pro →</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {savedTips.length > 0 ? <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", padding: "16px" }}><div style={{ fontWeight: "900", fontSize: "14px" }}>My Family Vault - {savedTips.length} saved tips</div>{savedTips.map(t => <div key={t.id} style={{ fontSize: "12px", marginTop: "6px" }}>★ {t.title} - {t.pro} - {t.trade} - Saved</div>)}</div> : null}
        </div>
      ) : null}

      {/* PRO DETAIL */}
      {view === "pro-detail" && selectedPro ? (
        <div style={{ maxWidth: "900px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div onClick={() => setView("pros")} style={{ fontSize: "11px", fontWeight: "800", cursor: "pointer", color: "#57534e" }}>← Back to Pros</div>
          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", overflow: "hidden" }}>
            <div style={{ aspectRatio: "16/9", background: "#000", position: "relative" }}><video src={selectedPro.tipVideo} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", bottom: "10px", left: "10px", background: "rgba(0,0,0,0.6)", color: "white", borderRadius: "10px", padding: "8px 12px", fontSize: "12px", fontWeight: "900" }}>Tip Video: {selectedPro.tipTitle}</div></div>
            <div style={{ padding: "18px" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}><div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#fde68a", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "900", fontSize: "22px" }}>{selectedPro.photo}</div><div style={{ flex: 1 }}><div style={{ fontWeight: "900", fontSize: "20px" }}>{selectedPro.name} - {selectedPro.trade}</div><div style={{ fontSize: "12px", color: "#57534e", marginTop: "2px" }}>{selectedPro.city} - {selectedPro.years} - ⭐ {selectedPro.rating} - {selectedPro.jobs} jobs - {selectedPro.price}</div><div style={{ fontSize: "11px", marginTop: "4px", background: "#dcfce7", color: "#166534", display: "inline-block", borderRadius: "12px", padding: "4px 10px", fontWeight: "900" }}>✅ {selectedPro.badge} - Phone: {selectedPro.phone}</div></div></div>
              <div style={{ marginTop: "12px", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px", fontSize: "13px", lineHeight: "1.5" }}><span style={{ fontWeight: "900" }}>Pro Tip:</span> {selectedPro.tip}</div>
              <div style={{ marginTop: "12px" }}><div style={{ fontWeight: "900", fontSize: "13px" }}>Reviews - Only after booked job - With job photos + price paid:</div>{selectedPro.reviews.map((r, ri) => <div key={ri} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px", marginTop: "6px", fontSize: "12px", lineHeight: "1.4" }}><div style={{ fontWeight: "900" }}>{r.name} - {r.job} - Paid: {r.pricePaid} - {r.date}</div><div style={{ marginTop: "2px" }}>{r.text}</div><div style={{ fontSize: "11px", color: "#57534e" }}>📸 {r.photo}</div></div>)}</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                <div onClick={() => { setJobForm({ ...jobForm, trade: selectedPro.trade, title: `Need ${selectedPro.trade} - ${selectedPro.name}`, desc: `Hi ${selectedPro.name}, I need ${selectedPro.trade} help in Calgary - ${selectedPro.tipTitle}` }); setView("post-job"); }} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Hire {selectedPro.name} - Post a Job →</div>
                <div onClick={() => sendChat(selectedPro.tipTitle)} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Ask Chatbox - Video Demo →</div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* TIP DETAIL */}
      {view === "tip-detail" && selectedTip ? (
        <div style={{ maxWidth: "900px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <div onClick={() => setView("vault")} style={{ fontSize: "11px", fontWeight: "800", cursor: "pointer", color: "#57534e" }}>← Back to Vault</div>
          <div style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", overflow: "hidden" }}>
            <div style={{ aspectRatio: "16/9", background: "#000", position: "relative" }}><video src={selectedTip.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", top: "10px", left: "10px", background: "#ef4444", color: "white", borderRadius: "12px", padding: "6px 10px", fontSize: "10px", fontWeight: "900" }}>VAULT TIP - {selectedTip.trade.toUpperCase()} - ITEM ITSELF</div></div>
            <div style={{ padding: "18px" }}>
              <div style={{ fontWeight: "900", fontSize: "20px", lineHeight: "1.2" }}>{selectedTip.title}</div>
              <div style={{ fontSize: "12px", color: "#57534e", marginTop: "6px" }}>{selectedTip.pro} - {selectedTip.years} - {selectedTip.city} - {selectedTip.trade} - Difficulty: {selectedTip.difficulty} - Cost: {selectedTip.cost} - Time: {selectedTip.time} - Saves: {selectedTip.saves}</div>
              <div style={{ fontSize: "13px", marginTop: "10px", lineHeight: "1.6", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px" }}>{selectedTip.desc} - Complete info - Right on OldHint.com - Not YouTube - Old=Gold - My father taught - 50 years exp.</div>
              <div style={{ display: "flex", gap: "8px", marginTop: "12px", flexWrap: "wrap" }}>
                <div onClick={() => saveTip(selectedTip)} style={{ background: savedTips.find(t => t.id === selectedTip.id) ? "#fde68a" : "#1a1a1a", color: savedTips.find(t => t.id === selectedTip.id) ? "#1a1a1a" : "white", borderRadius: "12px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>{savedTips.find(t => t.id === selectedTip.id) ? "★ Saved to Family Vault" : "☆ Save to Family Vault"}</div>
                <div onClick={() => sendChat(selectedTip.q)} style={{ background: "#ef4444", color: "white", borderRadius: "12px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Ask Chatbox - Video Demo →</div>
                <div onClick={() => { setJobForm({ ...jobForm, trade: selectedTip.trade === "Car Restore" ? "Handyman" : selectedTip.trade === "Cooking" ? "Handyman" : selectedTip.trade, title: `Need ${selectedTip.trade} - ${selectedTip.title}`, desc: `Hi, I saw tip: ${selectedTip.title} - Need help in Calgary` }); setView("post-job"); }} style={{ background: "#fde68a", color: "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 18px", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Hire This Pro →</div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* CHATBOX VIDEO DEMO VIEW */}
      {view === "chat" ? (
        <div style={{ maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "16px 14px 40px 14px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: "320px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ background: "#1a1a1a", color: "white", borderRadius: "16px", padding: "16px" }}><div style={{ fontWeight: "900", fontSize: "16px" }}>Perfect Chatbox - Video Demonstration - How to do this, how to do that</div><div style={{ fontSize: "12px", opacity: 0.85, marginTop: "6px", lineHeight: "1.5" }}>Type any question - AI shows VIDEO DEMO + step by step + exact parts + Hire Pro in Calgary - Right on OldHint.com - Not YouTube - Try: how to unclog toilet, how to stop pipes freezing at -30, how to rebuild sbc 350 engine</div><div style={{ display: "flex", gap: "6px", marginTop: "10px", flexWrap: "wrap" }}>{["how to unclog toilet without plumber", "how to stop pipes freezing at -30 Calgary", "how to rebuild sbc 350 engine", "breaker tripping how to fix outlet", "how to make biryani fluffy not sticky"].map(q => <div key={q} onClick={() => sendChat(q)} style={{ background: "white", color: "#1a1a1a", borderRadius: "20px", padding: "6px 12px", fontSize: "10px", fontWeight: "800", cursor: "pointer" }}>{q}</div>)}</div></div>
            {lastAi ? (
              <div style={{ background: "white", border: "2px solid #ef4444", borderRadius: "16px", overflow: "hidden" }}>
                <div style={{ background: "#ef4444", color: "white", padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: "900", fontSize: "11px" }}>CHATBOX VIDEO DEMO - ITEM ITSELF - NOT SAVED DADA</div><div style={{ background: "white", color: "#ef4444", borderRadius: "8px", padding: "3px 8px", fontSize: "9px", fontWeight: "900" }}>VIDEO DEMO</div></div>
                <div style={{ aspectRatio: "16/10", background: "#000", position: "relative" }}><video src={lastAi.video} autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /><div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(0,0,0,0.55), rgba(0,0,0,0.15), rgba(0,0,0,0.65))", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "12px" }}><div style={{ fontSize: "22px", fontWeight: "900", color: "#fde68a", textAlign: "center", lineHeight: "0.95" }}>{lastAi.steps[activeStep % lastAi.steps.length].label}</div><div style={{ marginTop: "8px", fontSize: "12px", fontWeight: "800", color: "white", textAlign: "center", lineHeight: "1.3" }}>{lastAi.steps[activeStep % lastAi.steps.length].text.slice(0, 120)}</div><div style={{ marginTop: "8px", background: "rgba(0,0,0,0.7)", border: "1px solid rgba(253,230,138,0.5)", borderRadius: "8px", padding: "6px 10px", fontSize: "10px", color: "#fde68a", textAlign: "center", fontWeight: "700" }}>{lastAi.steps[activeStep % lastAi.steps.length].detail} - VIDEO DEMO - ITEM ITSELF</div></div></div>
                <div style={{ padding: "12px", background: "#f5f5f4", display: "flex", gap: "4px", alignItems: "center" }}><div style={{ fontSize: "8px", fontWeight: "900", whiteSpace: "nowrap" }}>VIDEO DEMO:</div><div style={{ flex: 1, display: "flex", gap: "3px" }}>{lastAi.steps.map((s, i) => <div key={i} style={{ flex: 1, height: "8px", borderRadius: "4px", background: i === (activeStep % lastAi.steps.length) ? "#ef4444" : i < (activeStep % lastAi.steps.length) ? "#15803d" : "#e7e5e4" }} />)}</div><div style={{ fontSize: "8px", fontWeight: "800", background: "#ef4444", color: "white", borderRadius: "6px", padding: "3px 6px" }}>{activeStep + 1}/{lastAi.steps.length}</div></div>
                <div style={{ padding: "14px" }}><div style={{ fontWeight: "900", fontSize: "14px", lineHeight: "1.2" }}>{lastAi.title}</div><div style={{ fontSize: "12px", color: "#57534e", marginTop: "6px", lineHeight: "1.5" }}>{lastAi.chatAnswer}</div><div style={{ marginTop: "10px", background: "#1a1a1a", color: "white", borderRadius: "10px", padding: "10px" }}><div style={{ fontWeight: "900", color: "#fde68a", fontSize: "10px" }}>CURRENT STEP - VIDEO DEMO - ITEM ITSELF:</div><div style={{ marginTop: "6px", fontSize: "12px", lineHeight: "1.4", fontWeight: "700" }}>{lastAi.steps[activeStep % lastAi.steps.length].text}</div></div><div style={{ marginTop: "10px", background: "#FFFBEB", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "10px" }}><div style={{ fontWeight: "900", fontSize: "10px" }}>EXACT PARTS - COMPLETE INFO:</div>{lastAi.parts.map((p, pi) => <div key={pi} style={{ fontSize: "11px", marginTop: "3px" }}>• {p}</div>)}<div style={{ marginTop: "6px", fontSize: "10px", fontWeight: "800" }}>Expert: {lastAi.expert} - Trade: {lastAi.trade}</div></div><div onClick={() => { setJobForm({ ...jobForm, trade: lastAi.trade === "Car Restore" ? "Handyman" : lastAi.trade === "Cooking" ? "Handyman" : lastAi.trade, title: `Need ${lastAi.trade} - ${lastAi.title}`, desc: `Hi, I saw chatbox demo: ${lastAi.title} - Need help in Calgary` }); setView("post-job"); }} style={{ marginTop: "10px", background: "#ef4444", color: "white", borderRadius: "12px", padding: "11px", textAlign: "center", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>{lastAi.hireText} →</div></div>
              </div>
            ) : null}
          </div>
          <div style={{ width: "360px", maxWidth: "100%", background: "white", border: "1px solid #f5e6c8", borderRadius: "16px", display: "flex", flexDirection: "column", overflow: "hidden", maxHeight: "700px" }}>
            <div style={{ padding: "12px", borderBottom: "1px solid #f5e6c8", fontWeight: "900", fontSize: "13px" }}>Chat History - Perfect Chatbox - Video Demo</div>
            <div style={{ flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              {messages.map((m, i) => (
                <div key={i} style={{ background: m.role === "user" ? "#1a1a1a" : "#FFFBEB", color: m.role === "user" ? "white" : "#1a1a1a", border: m.role === "user" ? "none" : "1px solid #f5e6c8", borderRadius: "14px", padding: "10px", fontSize: "11.5px", lineHeight: "1.45" }}>
                  <div style={{ fontWeight: "900", fontSize: "9px", marginBottom: "4px", color: m.role === "user" ? "#fde68a" : "#ef4444" }}>{m.role === "user" ? "YOU - ASKED HOW TO DO THIS" : "OLDHINT AI - CHATBOX VIDEO DEMO - ITEM ITSELF"}</div>
                  <div>{m.text}</div>
                  {m.ai ? <div style={{ marginTop: "8px", background: "white", border: "1px solid #f5e6c8", borderRadius: "10px", padding: "8px" }}><div style={{ fontWeight: "900", fontSize: "9px" }}>EXACT PARTS:</div>{m.ai.parts.map((p, pi) => <div key={pi} style={{ fontSize: "10.5px", marginTop: "3px" }}>• {p}</div>)}<div style={{ marginTop: "6px", fontSize: "9px", fontWeight: "800" }}>Expert: {m.ai.expert}</div></div> : null}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div style={{ padding: "10px", borderTop: "1px solid #f5e6c8", display: "flex", gap: "6px" }}>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") sendChat(); }} placeholder="Ask chatbox - how to do this, how to do that?" style={{ flex: 1, border: "1px solid #f5e6c8", borderRadius: "20px", padding: "10px 14px", fontSize: "12px", outline: "none" }} />
              <div onClick={() => sendChat()} style={{ background: "#ef4444", color: "white", borderRadius: "20px", padding: "10px 16px", fontSize: "12px", fontWeight: "900", cursor: "pointer" }}>Send</div>
            </div>
          </div>
        </div>
      ) : null}

      {/* FOOTER */}
      <div style={{ background: "#1a1a1a", color: "white", padding: "18px 14px", marginTop: "auto" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center" }}>
          <div><div style={{ fontWeight: "900", fontSize: "16px" }}>OldHint - Calgary - Old = Gold - Phase 0.1 - Trades + Vault - Search Fixed</div><div style={{ fontSize: "11px", opacity: 0.7, marginTop: "4px" }}>Post a Job - Get 3 Pros - Compare - Hire with trust - Every job creates a tip - Every tip creates a hire - Right on OldHint.com - Not YouTube</div></div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <div onClick={() => setView("post-job")} style={{ background: "#ef4444", color: "white", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>Post a Job - Free</div>
            <div onClick={() => setShowProSignup(true)} style={{ background: "white", color: "#1a1a1a", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>Join as Pro - $149/mo</div>
            <div onClick={() => setView("vault")} style={{ background: "#fde68a", color: "#1a1a1a", borderRadius: "20px", padding: "8px 14px", fontSize: "11px", fontWeight: "900", cursor: "pointer" }}>Family Vault</div>
          </div>
        </div>
      </div>

      {/* PRO SIGNUP MODAL */}
      {showProSignup ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "16px" }}>
          <div style={{ background: "#FFFBEB", borderRadius: "20px", padding: "22px", maxWidth: "480px", width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: "900", fontSize: "17px" }}>Join as Pro - Calgary - Phase 0</div><div onClick={() => setShowProSignup(false)} style={{ background: "white", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "6px 12px", fontSize: "11px", cursor: "pointer" }}>Close</div></div>
            <div style={{ fontSize: "12px", color: "#57534e", marginTop: "6px", lineHeight: "1.5" }}>1 Pro per trade per area first 100 - Get leads $15-$75 each - Pro plan $149/mo - Verified Badge $99/yr - You MUST leave 1 tip video - Tip creates trust - Trust creates jobs</div>
            <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <input value={proForm.name} onChange={e => setProForm({ ...proForm, name: e.target.value })} placeholder="Your name - Example: Gurpreet Singh" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 14px", fontSize: "12px", background: "white", outline: "none" }} />
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>{TRADES.map(t => <div key={t.name} onClick={() => setProForm({ ...proForm, trade: t.name })} style={{ background: proForm.trade === t.name ? "#1a1a1a" : "white", color: proForm.trade === t.name ? "white" : "#1a1a1a", border: "1px solid #f5e6c8", borderRadius: "20px", padding: "6px 12px", fontSize: "10px", fontWeight: "800", cursor: "pointer" }}>{t.icon} {t.name}</div>)}</div>
              <input value={proForm.city} onChange={e => setProForm({ ...proForm, city: e.target.value })} placeholder="Area - Example: Calgary - NW" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 14px", fontSize: "12px", background: "white", outline: "none" }} />
              <input value={proForm.phone} onChange={e => setProForm({ ...proForm, phone: e.target.value })} placeholder="Phone - Example: (403) 555-0142" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 14px", fontSize: "12px", background: "white", outline: "none" }} />
              <input value={proForm.exp} onChange={e => setProForm({ ...proForm, exp: e.target.value })} placeholder="Years exp - Example: 30 years - My father taught 1990" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 14px", fontSize: "12px", background: "white", outline: "none" }} />
              <textarea value={proForm.tip} onChange={e => setProForm({ ...proForm, tip: e.target.value })} placeholder="Your 1 tip - REQUIRED - Example: Stop pipes freezing at -30: Keep heat 18C min, open cabinet, drip tap pencil thin" rows={3} style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "11px 14px", fontSize: "12px", background: "white", outline: "none", resize: "vertical" }} />
              <div onClick={() => signupPro()} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "12px", textAlign: "center", fontWeight: "900", fontSize: "12px", cursor: "pointer" }}>Join as Pro - Get Leads - $149/mo - Verified $99/yr</div>
              <div style={{ fontSize: "10px", textAlign: "center", color: "#57534e" }}>Phase 0: First 100 pros - Free Verified Badge - 1 tip video = Profile live</div>
            </div>
            {showProSuccess ? <div style={{ marginTop: "10px", background: "#dcfce7", border: "1px solid #16a34a", borderRadius: "12px", padding: "12px", fontSize: "12px", lineHeight: "1.5", color: "#166534" }}><span style={{ fontWeight: "900" }}>✅ Pro Signup Received - {proForm.name} - {proForm.trade} - {proForm.city}</span><br />Your tip: "{proForm.tip}" - Will go to Vault - You will get leads $15-$75 each - Verified Badge $99/yr - Pro plan $149/mo - We will call {proForm.phone} in 24 hrs - Calgary only - Phase 0</div> : null}
          </div>
        </div>
      ) : null}

      {/* AUTH MODAL */}
      {showAuth ? (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: "16px" }}>
          <div style={{ background: "#FFFBEB", borderRadius: "20px", padding: "22px", maxWidth: "380px", width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontWeight: "900", fontSize: "16px" }}>{authMode === "login" ? "Login - Trades + Vault" : "Create account - Trades + Vault"}</div><div onClick={() => setShowAuth(false)} style={{ background: "white", borderRadius: "20px", padding: "6px 12px", fontSize: "11px", cursor: "pointer", border: "1px solid #f5e6c8" }}>Close</div></div>
            <div style={{ marginTop: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
              {authMode === "signup" ? <input value={authForm.name} onChange={e => setAuthForm({ name: e.target.value, email: authForm.email, pass: authForm.pass })} placeholder="Your name" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px 14px", fontSize: "13px", background: "white", outline: "none" }} /> : null}
              <input value={authForm.email} onChange={e => setAuthForm({ name: authForm.name, email: e.target.value, pass: authForm.pass })} placeholder="Email" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px 14px", fontSize: "13px", background: "white", outline: "none" }} />
              <input value={authForm.pass} onChange={e => setAuthForm({ name: authForm.name, email: authForm.email, pass: e.target.value })} placeholder="Password" type="password" style={{ border: "1px solid #f5e6c8", borderRadius: "12px", padding: "12px 14px", fontSize: "13px", background: "white", outline: "none" }} />
              <div onClick={() => doAuth()} style={{ background: "#1a1a1a", color: "white", borderRadius: "12px", padding: "12px", textAlign: "center", fontWeight: "900", fontSize: "13px", cursor: "pointer" }}>{authMode === "login" ? "Login - Trades + Vault" : "Create account - Trades + Vault - NOT YOUTUBE"}</div>
              <div onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")} style={{ textAlign: "center", fontSize: "11px", cursor: "pointer", color: "#57534e" }}>{authMode === "login" ? "No account? Create account" : "Have account? Login"}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
