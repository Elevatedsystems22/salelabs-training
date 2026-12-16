// Globe Life presentation script (from Brandon's presentation file).
// Block types: s = spoken line, t = coaching text, d = direction (green), q = bold cue,
// h = sub-heading, ol = numbered list, rebuttals = objection buttons, formNotes = F.O.R.M. notes.
// {client} {agent} {sponsor} {rel} {spouse} fill in automatically; [text] = highlighted placeholder.
window.CA_PRES = (() => {
  const INTROS = {
    "appointment-zoom": [
      { s: "Hey, {client}? This is {agent} reaching out to you for our [(time)] appointment to go over {topic}. I just sent over the link for our Zoom meeting. Let me know when you've received it." },
      { q: "Once the client confirms they've received the email or text:" },
      { s: "Go ahead & click that link to join the call. It should allow you to join the meeting from your browser." },
      { d: "Confirm their video & sound are connected & then hang up from the phone." },
      { d: "Build rapport with the F.O.R.M. method" }
    ],
    "appointment-phone": [
      { s: "Hey, {client}? This is {agent} calling for our [(time)] appointment to go over {topic}. Are you in a good place to talk for about 15-20 minutes?" },
      { q: "Once they confirm they're ready:" },
      { s: "Perfect! I'll walk you through everything as we go. Stop me anytime you have a question." },
      { d: "Build rapport with the F.O.R.M. method" }
    ],
    "now-zoom": [
      { s: "Hey, {client}? This is {agent}. I have a few minutes available right now and wanted to reach out about {topic}. Do you have about 15-20 minutes to go over this information with me right now via video call?" },
      { q: "If they say yes:" },
      { s: "Great! I'm sending you a Zoom link so I can show you the information as we go. It'll just take a second." },
      { d: "Send Zoom link and wait for them to join" },
      { d: "Build rapport with the F.O.R.M. method before you share your screen" },
      { q: "If they say no:" },
      { s: "No problem at all. When would be a better time for you? I can schedule a proper appointment that works with your schedule." }
    ],
    "now-phone": [
      { s: "Hey, {client}? This is {agent}. I have a few minutes available right now and wanted to reach out about {topic}. Do you have about 15-20 minutes to go over this information with me right now over the phone?" },
      { q: "If they say yes:" },
      { s: "Perfect! I'll walk you through everything as we go. Are you in a quiet place where you can focus for a few minutes?" },
      { d: "Begin rapport building with the F.O.R.M. method" },
      { q: "If they say no:" },
      { s: "No problem at all. When would be a better time for you? I can schedule a proper appointment that works with your schedule." }
    ]
  };

  const LEAD_INTROS = {
    policyOwner: { title: "Policy Owner Service", blocks: [
      { s: "Well, {client}, I reached out to you so I can service your policy and to make sure you're all up to date. Do you remember how your policy works?" },
      { d: "Wait for an answer" },
      { s: "To keep in touch with our policyholders regularly, the company asked that I reach out to you to set up this meeting." },
      { s: "During this meeting, I'm going to do three simple things:" },
      { ol: ["Thank you for being a policyholder with our company by renewing your No-Cost benefits.", "Do a new needs analysis to ensure your current coverage is still adequate to address your needs.", "Review your existing coverage and what it provides for you and your family. If you're like most of our clients, you probably don't remember all your policy details."] },
      { s: "To renew your no-cost benefits, I need to verify the information I have on file." },
      { d: "Verify every detail with them on Customer and State Entry. Virtual sale is always Yes. Supervisor on the call? Field Training is Yes: pick the trainer and trainee. Leave Test Mode off unless it's a test run. Lead type: Policy Owner Service" }
    ] },
    inquiry: { title: "Globe Life Inquiry", blocks: [
      { s: "Well, {client}, I'm speaking with you today in response to your request for more information about life insurance. I've been asked to meet with you to answer any questions you have." },
      { s: "We have a simple 2-step process." },
      { ol: ["We'll set up the no-cost benefits you are entitled to by simply inquiring with our company.", "We'll also go through a needs analysis to see exactly what you qualify for and what you need to protect your family best."] },
      { s: "To get started, I need some basic information." },
      { d: "Verify every detail with them on Customer and State Entry. Virtual sale is always Yes. Supervisor on the call? Field Training is Yes: pick the trainer and trainee. Leave Test Mode off unless it's a test run. Lead type: Globe" }
    ] },
    lapsed: { title: "Globe Life Lapsed", blocks: [
      { s: "Well, {client}, I'm speaking with you today because I noticed your Globe Life policy has lapsed. Our records show that you were previously interested in having life insurance coverage." },
      { s: "Today, I'd like to:" },
      { ol: ["Understand what led to your policy lapsing", "See if we can find a solution that better fits your current situation", "Review what benefits you're eligible for now"] },
      { s: "To get started, I need to verify some information with you." },
      { d: "Verify every detail with them on Customer and State Entry. Virtual sale is always Yes. Supervisor on the call? Field Training is Yes: pick the trainer and trainee. Leave Test Mode off unless it's a test run. Lead type: Globe Lapsed" }
    ] },
    referral: { title: "Referral Lead", blocks: [
      { s: "Well, {client}, I'm speaking with you today because your {rel}, {sponsor}, thought it would be beneficial for us to talk. They recently met with me regarding their insurance needs and mentioned you might appreciate similar information." },
      { s: "Our meeting today is simple:" },
      { ol: ["I'd like to set up your no-cost benefits that you're entitled to as a referral from one of our valued clients", "Go through a brief needs analysis to see what solutions might work best for your unique situation"] },
      { s: "To get started, I just need to verify some basic information." },
      { d: "Verify every detail with them on Customer and State Entry. Virtual sale is always Yes. Supervisor on the call? Field Training is Yes: pick the trainer and trainee. Leave Test Mode off unless it's a test run. Lead type: Referral" }
    ] },
    renewal: { title: "No-Cost Renewal", blocks: [
      { s: "Well, {client}, I'm reaching out today because you're eligible for our no-cost benefits renewal. As a valued contact in our system, you qualify for certain complimentary benefits." },
      { s: "During our meeting today, I'll:" },
      { ol: ["Review the no-cost benefits you're eligible for", "Update your information in our system", "Answer any questions you might have about additional coverage options"] },
      { s: "Let me first verify the information we have on file." },
      { d: "Verify every detail with them on Customer and State Entry. Virtual sale is always Yes. Supervisor on the call? Field Training is Yes: pick the trainer and trainee. Leave Test Mode off unless it's a test run. Lead type: No-Cost Renewal" }
    ] }
  };

  const TIE_DOWN = (q) => [{ h: "Tie down" }, { s: q }, { d: "Get a verbal yes" }, { s: "Why is this benefit important to you?" }];

  const STEPS = [
    { id: "intro", eapp: "Pick the lead, press Start Presentation With Lead", section: "Foundation", title: "General Introduction", intro: true },
    { id: "rapport", eapp: "Stay on camera. Don't share your screen yet", section: "Foundation", title: "Rapport Building", blocks: [
      { formInputs: true },
      { q: "40% of the presentation is rapport-building" },
      { t: "When you get on the call, don't start closing right away! Go slow and build rapport first." },
      { t: "Spend the first 8-10 minutes building rapport before you start screen-sharing with the presentation." },
      { t: "The client must buy you first, the company second, and then products. This cannot go in any other order; therefore, you must build rapport initially." },
      { h: "The F.O.R.M. Method" },
      { q: "Family" }, { s: "So, are you from this area? Does your family live nearby? What family do you have in this area?" }, { d: "These are potential referral sources to collect later." },
      { q: "Occupation" }, { s: "How long have you been at your job? What exactly do you do there?" }, { d: "People like to talk about their work. Show genuine interest and note referral opportunities." },
      { q: "Recreation" }, { s: "What do you do for fun?" }, { d: "Discover hobbies for common ground and additional referral sources." },
      { q: "Me" }, { t: "Share commonalities like living in the same area, knowing the same people, having similar hobbies, etc." }, { d: "Don't dominate the conversation - share strategically to build trust." },
      { t: "Remember: don't make it an interrogation. The rapport building must have a purpose, so follow the F.O.R.M. guidelines naturally." }
    ] },
    { id: "leadIntro", eapp: "Customer and State Entry", section: "Lead Types", title: "Lead Type Opener", leadIntro: true },
    { id: "company", slides: ["company"], eapp: "Welcome to Globe Life slide", section: "Presentation", title: "Company Introduction", blocks: [
      { s: "The name of our company is Globe Life Liberty National Division. We've been committed to protecting American families where we live and serve for over 120 years. Due to our unique one-on-one service, the Globe Life companies combined have more policyholders than any other life insurance company in the country. With more than 129,000 claims fulfilled every year, we're proud to help lessen the financial strain on the worst day in a family's life." }
    ] },
    { id: "mtb", slides: ["mtb"], eapp: "Make Tomorrow Better slide", section: "Presentation", title: "Make Tomorrow Better", blocks: [
      { s: "As we grow, so do our efforts to give back to the communities we protect. Through our Make Tomorrow Better program, we donate millions of dollars and spend countless hours helping those in need. We're looking forward to helping you Make Tomorrow Better." }
    ] },
    { id: "sports", slides: ["sports"], eapp: "Sports Partnerships slide", section: "Presentation", title: "Sports Partnerships", blocks: [
      { s: "Now, {client}, are you a sports fan?" },
      { s: "After checking out our background, financial strength and mission, we're very proud to say that we're the official life insurance of the Texas Rangers, the Dallas Cowboys and the Los Angeles Lakers, and a proud partner of the Atlanta Braves." }
    ] },
    { id: "adp", slides: ["adp"], eapp: "Accidental Death Policy slide, then press Continue", section: "Presentation", title: "Accidental Death Policy", blocks: [
      { s: "{client}, the purpose of our meeting today is to set up your no-cost Accidental Death Policy. Accidents are the leading cause of death among those 1 to 44 years old, and the third leading cause overall. They can happen to anyone, unexpectedly. This benefit will cover you [(and your spouse)] with $3,000 [(with kids:)] and each of your children with $1,000. It's designed to provide an immediate payout to your family if an unexpected death occurs. I'm sure you can see how valuable that would be, right?" },
      { d: "Wait for an answer" }
    ] },
    { id: "referrals", eapp: "Add Leads", section: "Presentation", title: "Referral Collection", blocks: [
      { s: "{client}, the company is now allowing you to gift this same No-Cost Benefit to people in your circle who you think can use it the most. Most of my clients give this to a minimum of 10 people. Let's start with your beneficiary. In the event of your unexpected death, who would handle your final expenses?" },
      { d: "Use the F.O.R.M. notes below for names. This is why you built rapport." },
      { s: "Who's next?" },
      { d: "For each name, ask:" },
      { s: "Are they married? What's the spouse's name?" },
      { s: "Any kids? I have a child safe kit that I can give them. I just need their names to assign it to them." },
      { s: "Just so I don't catch them at work, where do they work, and what time do they get off?" },
      { d: "Cell = their number. Home = the spouse's number. Two numbers in one family is still one referral." },
      { d: "Notes, always in this order: Married to (name), kids' names, where they work, what time they get off." },
      { formNotes: true }
    ] },
    { id: "thanks", slides: ["thanks"], eapp: "Introductory Offer, press Continue, then A Word of Thanks", section: "Presentation", title: "A Word of Thanks", blocks: [
      { s: "What I have next is a brief thank you letter explaining the purpose of our meeting today outside of our no-cost benefits." },
      { s: "We'd like to thank you for listening to the agent who is speaking with you today. We are a trusted name in insurance. The Globe Life companies issue more life insurance policies and have more policyholders than any other life insurance company in the country. Our benefits are not in competition with any benefits you may already have and are meant to work in conjunction with any benefits through your employer, or other coverage you have in place. Please listen to the agent speaking with you. If we can help you with any of your needs, please take advantage of this coverage today." },
      { s: "In other words, after I've answered any questions you may have, I expect a simple 'yes' or 'no'. We anticipate these benefits will make sense to you, so go ahead and take advantage of them today. Any questions so far?" },
      { d: "Get a verbal confirmation that they understand" }
    ] },
    { id: "types", slides: ["types"], eapp: "Which type of life insurance is right for you?", section: "Presentation", title: "Insurance Types", blocks: [
      { s: "{client}, every person I meet with has different needs regarding insuring themselves and their families. Since every situation is unique, I will briefly explain the 2 kinds of life insurance. That way, you can make the best decision for those you would be leaving behind." }
    ] },
    { id: "hill", slides: ["hill"], eapp: "Term and Whole Life slide, then Continue", section: "Presentation", title: "Term & Whole Life (Hill Slide)", blocks: [
      { s: "Generally speaking, life insurance is offered in whole life or term life policies." },
      { s: "Simply put, whole life insurance covers you from the time the policy begins through the end of your life. Once in force, the coverage will never decrease, and premiums will never increase. This makes the coverage best suited for needs that will never change, such as end-of-life expenses." },
      { s: "Term life, on the other hand, covers a specific length of time, or term. It's typically used for temporary needs, such as replacing income, covering the mortgage, or paying for your children's education." },
      { only: "phone", s: "Picture life like a hill. As you go up, you add a spouse, a home, kids. That's when you need the most protection. As you come down the other side, the house gets paid off and the kids grow up." },
      { s: "As life progresses and those obligations are taken care of, term life insurance is no longer needed. Then, you can fall back on your whole life policy, which will cover any remaining needs for the rest of your life." },
      { s: "Make sense?" }
    ] },
    { id: "survey", eapp: "Needs Survey, Steps 1 to 3", section: "Assessment", title: "Needs Survey", blocks: [
      { s: "Now that you have more information on the different types of life insurance, I'll ask you some questions to see exactly what you qualify for, and we'll go on from there." },
      { d: "Verify every answer with the client. ALL CAPS is fine." },
      { h: "Step 1: Personal Information" },
      { t: "Check height and weight on the chart every time: Agent Resources, then the Height/Weight chart." },
      { t: "Ask each person about tobacco in the last 12 months. Mark No only if they haven't used any." },
      { h: "Step 2: Employment" },
      { t: "Leave Employer's Phone Number blank. Who's in charge of benefits: HR if they work for someone, Self if they own the business." },
      { t: "Paid weekly? Use the calculator next to monthly pay. If someone has no income, ask your manager how to enter it." },
      { t: "Life insurance, through work and outside of work: ask how much and what kind." },
      { s: "Since you don't know for sure, I'd rather you have too much coverage than not enough." },
      { d: "Can't tell you a specific amount? Put 0 and say the line above." },
      { h: "Step 3: Household" },
      { t: "Mortgage = Own. Get the real balance and years left. Leave it on Inflation." },
      { t: "Local checking has to be a brick-and-mortar bank or credit union. If they don't have one, check your manager's list of accepted accounts. If nothing qualifies, thank them and end here." }
    ] },
    { id: "medical", eapp: "Needs Survey, Steps 4 and 5", section: "Assessment", title: "Medical Questions", blocks: [
      { s: "The way you qualify for life insurance coverage is you must be in relatively good health. Some people who want coverage don't qualify medically, so I'll go ahead and ask you and {spouse} some questions about your family's health." },
      { d: "Answer exactly what they tell you. Not sure if they qualify? Use the underwriting guide in Agent Resources." }
    ] },
    { id: "fe", slides: ["fe1"], eapp: "Final Expense slide 1", section: "Benefits", title: "Final Expense Protection", blocks: [
      { h: "Introduce and explain the benefit" },
      { s: "The first thing you qualify for is final expense protection. This benefit will provide the money needed to cover your final expenses." },
      { s: "Some things your loved ones may be asked to pay for include transportation, embalming or cremation, preparation of the body, the facility fee for viewing, the hearse, memorial materials, a metal casket, urn or vault, a cemetery plot, opening and closing of the grave, and a monument and marker." },
      { s: "Funeral and cemetery expenses can be up to $15,000 today, and cremation prices can range up to $10,000 depending on what services are selected. If you qualify, Social Security only pays a $255 death benefit." },
      { s: "Remember, just like other things, funerals are subject to inflation. In the next 20 years, final expenses are projected to cost up to $30,000." }
    ] },
    { id: "foc", slides: ["fe2"], eapp: "Final Expense slide 2 (Freedom of Choice), then Continue", section: "Benefits", title: "Freedom of Choice", blocks: [
      { s: "We also have what's called the Freedom of Choice Certificate to handle a massive burden for your family. Your beneficiary will take this to the funeral home instead of handing your policy to the funeral director." },
      { s: "What's great about the certificate is that it has no dollar amounts on it. {client}, if the funeral director knew you had $30,000 of coverage, how much would they charge your beneficiary for all your final expenses?" },
      { d: "Wait for response" },
      { s: "Exactly! Since they won't know how much coverage you have, your beneficiary can negotiate and get the best deal possible. Any remaining benefit goes back to your loved ones." }
    ] },
    { id: "feRecap", eapp: "Final Expense table. If they have kids, Head Start comes up next", section: "Benefits", title: "Final Expense Recap", blocks: [
      { d: "No coverage now? Read the first. Some coverage? Read the second." },
      { s: "You don't have any protection here, so you'll need [(coverage needed)], which is the amount we're providing you with. Make sense so far?" },
      { s: "You only have [($X)] of coverage, so you'll need [(coverage needed)], which is the amount we're providing you with. Make sense so far?" }
    ].concat(TIE_DOWN("I'm sure you can see how important this benefit is when something happens to you, right?")) },
    { id: "income", slides: ["ip1"], eapp: "Income Protection slide, then its table", section: "Benefits", title: "Income Protection", blocks: [
      { h: "Introduce and explain the benefit" },
      { only: "zoom", s: "Now, on your screen, you should see 'Income Protection.'" },
      { only: "phone", s: "Next, I want to talk about Income Protection." },
      { s: "In addition to providing the money needed for your final expenses, another major concern is how your family would continue to pay all the bills after your paycheck has stopped coming in." },
      { s: "{client}, most families can't afford to lose just one check, let alone the rest of their earnings forever! We recommend you have at least 1 to 2 years of your income protected for your family." },
      { h: "Recap the benefit" },
      { s: "{client}, we've provided 2 years of income protection for [(both of)] you. This would allow your family to maintain their quality of life in the event of your death." },
      { s: "Does that make sense so far?" }
    ].concat(TIE_DOWN("I'm sure you can see how vitally important this is when you die, right?")) },
    { id: "mortgage", slides: ["mp1"], eapp: "Mortgage Protection slide, then its table", section: "Benefits", title: "Mortgage Protection", blocks: [
      { h: "Introduce and explain the benefit" },
      { s: "Remember that there will be an adjustment period after the death of the breadwinner. But the most expensive bill, which is usually the mortgage, will still need to be paid." },
      { s: "{client}, the last thing we want is for your family to lose you and possibly their home in the same year." },
      { s: "Stability will be essential at that time so they can rebuild their lives." },
      { d: "If they rent, talk about keeping a roof over the family instead." },
      { h: "Recap the benefit" },
      { s: "We'll provide [$(X)] of mortgage protection. This would pay off your home in the event of [(breadwinner's)] death. Does that make sense so far?" }
    ].concat(TIE_DOWN("Once again, I'm sure you can see how important this protection is for your family, right?")) },
    { id: "college", slides: ["hs1", "hs2"], eapp: "Head Start slides, then its table for the kids' numbers", section: "Benefits", title: "College Education", blocks: [
      { h: "Introduce and explain the benefit" },
      { only: "zoom", s: "Okay, the next slide discusses the importance of your children's college education. Can you see that?" },
      { only: "phone", s: "Okay, next I want to talk about the importance of your children's college education." },
      { s: "Most children rely on their parents to attend college, whether that means helping pay for it or simply co-signing student loans." },
      { s: "A college education can affect future generations of your family. The current average cost of a 2- to 6-year college education is between $25,000 and $116,000." },
      { h: "Recap the benefit" },
      { s: "We've provided [$(amount)] of coverage for [(name of child(ren))]." }
    ].concat(TIE_DOWN("It probably goes without saying how important that is, right?")) },
    { id: "close", eapp: "Final Offer. Read the Monthly Premium and the Non-Inflation Option", section: "Closing", title: "Final Recap & Close", blocks: [
      { s: "To recap, your plan covers your final expenses, protects your income so your family can maintain their lifestyle, handles your mortgage, and safeguards your children's education. If everything makes sense, starting today, you will take a crucial step towards being fully protected. Since this plan is tailored to fit your current needs, the only question I have for you is this: which option works best for you?" },
      { d: "Keep it simple. Less is more: two options, two prices, then stop talking." },
      { s: "Option 1, at [$(price)] a month, has all the benefits with inflation built in for the cost of final expenses in the future" },
      { q: "OR" },
      { s: "Option 2, at [$(price)] a month, has all the benefits and covers your final expenses at today's cost." },
      { s: "Which option works best for you?" },
      { d: "Once the client has given you an official answer, ask, \"Why is this coverage important?\"" },
      { rebuttals: [
        { label: "I already have insurance", paras: ["Yes, and the Needs Analysis has already taken that into consideration, and it has exposed the need for more coverage. What you currently have is good, but it's not enough to ensure your family is protected. It's better to find out that your protection is too little now than when it's too late because you can do something about it now. The last thing you'd want to do is leave your family open to severe financial strain when you are not around anymore to protect them. Your family will be protected with either option you pick, so which one works best?"] },
        { label: "I need to think about it", paras: ["I completely understand; this is a big decision for your family, and you must do it right. I help many families make this decision each day. Now, I have found that when someone needs to think about it, it usually comes down to one or two things: do they see the need for this? Which you already told me you did. Or can they afford this?", "I don't pretend to know any family's financial situation, but what would make a bigger impact on your family on the day you die, having this monthly premium in the bank or having all these needs taken care of? The good news is that there are two options, so if Option 1 is too much, you can always start with Option 2 and add later. The important thing is to get something started now.", "Which option would be better for you to get started today?"] },
        { label: "I can't afford it", paras: ["OK, I understand. Let me ask you: Do you understand how important this is? So here's what we can do: adjust the Final Expense benefit to $15,000. That should help cover the cost of a funeral. Your income protection will remain the same, along with your mortgage coverage and the college education benefit. Let's recalculate and see where we're at. Does this make you feel better?"] },
        { label: "Just email me something", paras: ["I completely understand wanting to look it over. Earlier I mentioned that after I answered your questions, I'd expect a simple yes or no, and you said that was fair. Everything an email would show you is what we just went over together. What part would you want to look at again? Let's go over it right now.", "[(Answer it, then:)] Your family's protected with either option, so which one works best to get started today?"] },
        { label: "I need to talk to my spouse", paras: ["That makes sense; this affects you both. Let me ask: if {spouse} were here right now, what do you think their biggest question would be?", "[(Answer it, then:)] Most spouses want to know two things: that the family's protected, and that it fits the budget. Option 2 does both. Can {spouse} hop on for a minute so I can answer any questions directly? If not, let's set a quick time today when you're both available."] },
        { label: "Our last policy didn't work out", paras: ["I appreciate you telling me that. What happened?", "[(Listen fully. Don't defend or interrupt.)]", "That's exactly why I'm here today: to make sure your coverage fits where you are now, not where you were then. We built today's plan around your current needs and budget, and you have two options. Which one feels right for where you are now?"] },
        { label: "I'm busy right now", paras: ["I understand, and I respect your time. We're close to done, and it's just a few more minutes to get your family protected. Do you have those few minutes now, or would later today or tomorrow be better so we can finish properly?", "[(If later: book a specific time before you hang up.)]"] }
      ] }
    ] }
  ];

  const TIPS = {
    "Foundation": [
      ["First impressions matter", "Take time to build genuine rapport. 40% of your success depends on the client buying YOU first, then the company, then the products."],
      ["F.O.R.M. method", "Use Family, Occupation, Recreation, Me to build natural connections. Look for referral opportunities in every conversation."],
      ["Timing is key", "Spend 8-10 minutes on rapport before screen sharing. Don't rush into the presentation - let trust develop naturally."]
    ],
    "Lead Types": [
      ["Know your lead", "Each lead type requires a different approach. Policy owners need service, inquiries need information, lapsed need solutions."],
      ["Verify information", "Always verify client information and set the correct lead type in your system for proper tracking."],
      ["Consistent process", "Follow the same verification process regardless of lead type to maintain professionalism."]
    ],
    "Presentation": [
      ["Company credibility", "Emphasize Globe Life's 120+ year history, more policyholders than any other life insurance company, and 129,000+ claims fulfilled a year."],
      ["Social proof", "Use sports partnerships and community giving to build credibility and find common ground."],
      ["Engagement check", "Regularly ask \"Do you see that on your screen?\" to ensure client engagement and understanding."]
    ],
    "Assessment": [
      ["Thorough analysis", "Complete the needs survey carefully - it determines coverage amounts and builds client buy-in."],
      ["Health qualification", "Address medical questions sensitively but thoroughly. Some clients may not qualify medically."],
      ["Educational approach", "Explain the difference between term and whole life clearly using the hill slide visual."]
    ],
    "Benefits": [
      ["Value demonstration", "Show specific dollar amounts and real costs. Make the need tangible with actual funeral costs (up to $15,000)."],
      ["Tie-down questions", "After each benefit, ask \"Why is this important to you?\" to get emotional buy-in and commitment."],
      ["Inflation factor", "Emphasize that costs will rise over time. Funeral costs projected to reach $30,000 in 20 years."]
    ],
    "Closing": [
      ["Assumptive close", "Present two options, not yes/no. \"Which option works best for you?\" assumes they're buying."],
      ["Handle objections", "Have ready responses for common objections. Address concerns directly and redirect to benefits."],
      ["Confidence is key", "Expect a \"yes\" or \"no\" as stated in the Word of Thanks. Project confidence in your solution."]
    ]
  };

  // Which lead-type opener fits the lead the panel detected.
  function leadIntroFor(scriptKey, rawType) {
    const t = (rawType || "").toLowerCase();
    if (/renewal/.test(t)) return "renewal";
    if (/inquiry/.test(t)) return "inquiry";
    if (scriptKey === "policy") return "policyOwner";
    if (scriptKey === "globe") return "lapsed";
    if (scriptKey === "adp") return "referral";
    if (scriptKey === "pre") return "inquiry";
    return "inquiry";
  }

  // What the opening says the call is about, for each lead type.
  const TOPICS = { referral: "the no-cost policy {sponsor} gifted you", inquiry: "the life insurance information you requested", lapsed: "your Globe Life coverage", policyOwner: "your Globe Life policy", renewal: "your no-cost benefits" };

  return { TOPICS, INTROS, LEAD_INTROS, STEPS, TIPS, leadIntroFor };
})();
