// Script data: lead types, branching flows, rebuttals, appointment lines and tips.
// Placeholders: {client} {CLIENT} {agent} {sponsor} (first name) {sponsorFull} {rel}, and the sponsor's pronouns {She} {she} {her} {their} {theirs}. Text in [brackets] is highlighted (names, stage directions).
var START = "Ok great! Give me one second for my computer to catch up. [(Send the lead to eApp, select \"Start Presentation With Lead,\" and start rapport building.)]";
var NOBANK = "[They don't have a bank, but you still present and collect referrals!]";
var BANKQ = "Ok. Now to qualify for our programs and rates with us, you would need to bank locally with a traditional bank or credit union… Who do you bank with?";
var ADPBANK = "Along with your free benefits today you also have the same opportunities that {sponsor} did because {she} banked locally. Do you also bank with a credit union or traditional bank in your area?";
var KIDS_NEW = "Any kids we need to include under the age of 18?";

function familyNodes(kidsQ) {
  return {
    married: { choices: [
      { label: "Married", say: ["Is your spouse there with you as well?"], next: "spouse", set: { married: true } },
      { label: "Not married", say: [kidsQ], next: "kids", set: { married: false } }
    ] },
    spouse: { choices: [
      { label: "Spouse home", say: [kidsQ], next: "kids", set: { spouseHome: true } },
      { label: "Spouse not home", say: [kidsQ], next: "kids", set: { spouseHome: false } }
    ] },
    kids: { choices: [
      { label: "Has kids", say: [BANKQ], next: "bank" },
      { label: "No kids", say: [BANKQ], next: "bank" }
    ] },
    bank: { choices: [
      { label: "Has local bank", say: [START], end: true, apptCheck: true },
      { label: "No local bank", say: [START, NOBANK], end: true, apptCheck: true }
    ] }
  };
}

function preNodes(kidsQ) {
  var n = familyNodes(kidsQ);
  n.first = { choices: [
    { label: "Yes, someone did", say: ["Ok great! How long ago was it?"], next: "time" },
    { label: "No", say: ["Perfect. Now, were you looking for coverage on yourself, your family, or someone else? [(Wait for answer)]", "Ok great! The company wanted me to reach out to congratulate you first! Because of your interest in our company or products, they are giving you some free benefits. After we set up your free benefits, we can also look into any additional information or coverage that you would need.", "It only takes a few minutes to get everything set up. Are you married?"], next: "married" }
  ] };
  n.time = { choices: [
    { label: "Less than a year", say: ["Ok perfect, did they take care of everything for you? Is there anything I can do while we are on the phone?"], next: "help" },
    { label: "More than a year", say: ["Ok, well since it's been over a year we need to renew your no-cost benefits and also make sure you don't have any gaps in your coverage.", "Are you married?"], next: "married" }
  ] };
  n.help = { choices: [
    { label: "Needs something", say: ["[Send the lead to eApp and start the presentation.]"], end: true },
    { label: "All taken care of", say: ["Ok, well like I said, my name is {agent}. If you ever need anything, feel free to call. Hope you have a great day!"], end: true }
  ] };
  return n;
}

var ADP_NODES = {
  married: { choices: [
    { label: "Married", say: ["Ok great! This will cover your spouse for $3,000 as well.", "Is your spouse there with you now?"], next: "spouse", set: { married: true } },
    { label: "Not married", say: ["Any kids under 18?"], next: "kids", set: { married: false } }
  ] },
  spouse: { choices: [
    { label: "Spouse home", say: ["Perfect! Any kids under 18?"], next: "kids", set: { spouseHome: true } },
    { label: "Spouse not home", say: ["No problem. Any kids under 18?"], next: "kids", set: { spouseHome: false } }
  ] },
  kids: { choices: [
    { label: "Has kids", say: ["Ok perfect! This policy also provides $1,000 for each child as well. [(Florida: $2,000 each)]", ADPBANK], next: "bank" },
    { label: "No kids", say: ["Ok, no worries, this will just cover you for $3,000.", ADPBANK], next: "bank" }
  ] },
  bank: { choices: [
    { label: "Has local bank", say: [START], end: true, apptCheck: true },
    { label: "No local bank", say: [START, NOBANK], end: true, apptCheck: true }
  ] }
};

var GLOBE_NODES = familyNodes(KIDS_NEW);
GLOBE_NODES.reason = { choices: [
  { label: "Too expensive", say: ["I completely understand. It can be pretty expensive, especially if you have too much or the wrong coverage.", "The good news is that the company is giving you some free benefits at no cost! Are you married?"], next: "married" },
  { label: "Changed banks", say: ["I gotcha! That happens all the time.", "The good news is that the company is giving you some free benefits at no cost! Are you married?"], next: "married" },
  { label: "Found cheaper insurance", say: ["Well that's good!", "The good news is that the company is giving you some free benefits at no cost that will be additional to what you already have! Are you married?"], next: "married" },
  { label: "Never had a Globe policy", say: ["We get that all the time. Usually you either had some through work and didn't realize it was with Globe Life, or it's been a little while and you just forgot.", "Either way, the good news is that the company is giving you some free benefits at no cost! Are you married?"], next: "married" }
] };

var POLICY_NODES = {
  q1: { choices: [
    { label: "Over a year", say: ["Ok, well I'm glad I called. As a policyholder you are entitled to some free benefits every year. Since it has been over a year, we need to renew those free benefits along with checking over everything."], next: "q2" },
    { label: "Less than a year", say: ["Ok, awesome. Glad someone has reached out already. Did they happen to renew the no-cost benefits you're entitled to as a policyholder while they were there?"], next: "q2" }
  ] },
  q2: { choices: [
    { label: "Benefits renewed", say: ["Perfect! Just to make sure everything is still current, have there been any changes in your family situation, address, or beneficiary information since your last review?"], end: true },
    { label: "Needs renewal", say: ["No problem, that's exactly why I'm calling. Let's get those benefits renewed for you and make sure everything else is up to date. This will only take a few minutes."], end: true }
  ] }
};

var PRE_REBS = [
  ["I don't know what you're talking about", ["I can't tell you how many times I get this. That was your address, right? Ok, so you probably started this request at some point, either scrolling or just doing some research, and didn't give it a second thought… Either way, the only reason I'm reaching out to you is because you never claimed the no-cost insurance policy you're entitled to for simply showing interest in our company. It's my job to set it up for you. It's pretty simple and we can knock this out really quick. Are you home now?"]],
  ["Just looking for quotes", ["Ok, so to get you what you're looking for, I'll need to get your no-cost insurance set up first, and then I can generate those quotes and see what you qualify for. That way, whether we can cover you or meet your budget, you didn't waste your time… So, to get started, let's verify the spelling of your first name. [(Verify name on lead)]"]],
  ["Already taken care of", ["Great, so which one of our no-cost insurance benefits did you get set up with us?"]],
  ["Can't talk right now", ["Makes sense, that's why I'm actually calling to get a good time to get this knocked out with you. What time are you and your spouse home from work… later on this evening or tomorrow? [(Find out post-work routines)]"]]
];

var ADP_TIPS_BEST = [
  "Tonality is everything! Be excited about what you have to give them. This is a transfer of belief.",
  "Never ask \"Is this…\" or \"May I speak with…\". Use the assumption approach in your intro at all times.",
  "Build rapport and comfortability while gathering post-work routines when scheduling the appointment.",
  "Use your referral notes to tailor the script: insert spouse name, children, etc. It keeps you in control and buys more air time."
];
var ADP_BENEFITS = ["$3,000 coverage for member", "$3,000 coverage for spouse", "$1,000 for each child under 18 ($2,000 in Florida)", "Free gift, no cost to them", "Only takes a few minutes to set up"];
var ADP_INFO = ["Referred by a family member, friend or coworker through a presentation.", "A no-cost benefit lead: a great way to get your foot in the door.", "You'll know spouse, children and the relationship to who referred them."];
var PRE_APPT = ["Emphasize \"free benefits\" before quoting", "Acknowledge their interest in our company", "Position it as congratulations for applying", "Set up free benefits FIRST, then quotes", "Be ready for the \"just want a quote\" objection"];

var SCRIPTS = {
  adpNew: {
    title: "ADP Referral (New)", start: "married", nodes: ADP_NODES,
    intro: ["Hey, {client}! My name is {agent}, I'm reaching out because your {rel}, {sponsorFull}, gifted you a $3,000 no-cost life insurance policy through my company Globe Life. {She} took advantage of this and figured you would too. This is at no cost to you, it's just a gift from {sponsor} to you.", "It's just my job to set it up for you. Are you married?"],
    rebs: [
      ["I'm not interested", ["Totally get it. Just so you know, it's not something you're buying… I'm only reaching out because {sponsor} figured you'd want it too after {she} claimed {theirs}. My job is just to deliver it and show you how it works. After that, you decide if it's a fit… Is now a good time for a quick run-through, or is later better for you?"]],
      ["I already have insurance", ["Perfect, assumed as much… I'm only calling because {sponsor} asked me to make sure you got the no-cost benefit. It doesn't compete with or replace what you've got, and it doesn't take long to sign it over to you and explain how it works… You home now to knock this out?"]],
      ["Not a good time", ["Makes sense, that's why I'm calling to get a good time to get this knocked out with you on behalf of your {rel} {sponsor}. What time are you and your spouse home from work… later this evening or tomorrow? [(Find out post-work routines)]"]],
      ["Wrong number", ["Totally get it, this happens sometimes. An old friend or family member likely listed your number, maybe by mistake. Either way, the no-cost accidental death policy is tied to this number, so by default it's now yours to claim.", "It's quick and we do it over the phone or via Zoom. Are you home now to knock yours out real fast?"]],
      ["I don't know who that is", ["Totally get it, this happens sometimes. Someone must have had this number down for someone else in their contacts and referred them to us to claim their no-cost insurance. Either way, the policy is tied to this number, so by default it's now yours to claim.", "It's quick and easy since we do this over the phone or on a quick Zoom. Are you home now to knock yours out real fast?"]],
      ["Why is it free?", ["We get that a lot. It's free to YOU because it was gifted to you by {sponsor} for being a great client with us. Instead of paying millions of dollars on advertising, we invest in our communities through programs like this and empower others to pay it forward… Are you home now to knock yours out?"]]
    ],
    tips: [{ h: "ADP lead info", items: ADP_INFO }, { h: "New ADP referral tips", items: ADP_TIPS_BEST }, { h: "Benefits to highlight", items: ADP_BENEFITS }]
  },
  adpOld: {
    title: "ADP Referral (Old)", start: "married", nodes: ADP_NODES,
    intro: ["Hey {client}! My name is {agent} and I'm getting back to you about that no-cost life insurance your {rel}, {sponsorFull}, gave you a while back. I'm showing you never claimed yours and the company has me circling back to make sure it gets set up for you. It's pretty simple to knock out. Are you married?"],
    rebs: [
      ["Not interested", ["I'm sorry {client}, did you say that you weren't interested?", "I've never really had someone tell me that they weren't interested in free benefits to protect their family. Are you sure?", "[If still not interested:] Who can you give it to so it doesn't have to go to waste?"]],
      ["I already have insurance", ["That's great!", "This would be additional to anything that you already have in place. Like I said, it's simply a gift from {sponsor} to you and I'm just calling to set everything up.", "It only takes a few minutes, let's go ahead and knock it out now!"]],
      ["Why is it free?", ["It's free to you because {sponsor} gifted it to you by being a great client with us.", "Instead of spending millions of dollars on advertising, we invest into products that help protect our communities.", "By giving our clients the ability to gift it away, it helps us insure and protect many other people."]],
      ["Wrong number", ["Oh, I'm sorry! Well, I guess it's your lucky day!", "The policy is attached to this number, so for the inconvenience, I'll just give it to you. A free $3,000 life insurance policy sounds like a good deal for answering a number you didn't know, right?", "[If still no:] Ok, I understand, I just hate that it would be going to waste… Who would you give it to instead?"]],
      ["Busy / at work", ["I completely understand, so am I.", "I'll try to make this as fast as possible."]]
    ],
    tips: [{ h: "ADP lead info", items: ADP_INFO.concat(["This lead could be older but not DEAD! Any unresolved referral is an open opportunity, regardless of age."]) }, { h: "Best tips and practices", items: ["Lean into the obvious: acknowledge right away that this was some time ago but still unclaimed."].concat(ADP_TIPS_BEST) }, { h: "Benefits to highlight", items: ADP_BENEFITS }]
  },
  preNew: {
    title: "Pre-Submit (New)", start: "first", nodes: preNodes(KIDS_NEW),
    intro: ["Hey {client}, this is {agent} calling from Globe Life about an application you started online with us. Has anyone reached out to set up your free benefits yet?"],
    rebs: PRE_REBS,
    tips: [
      { h: "New Pre-Submit lead info", items: ["A digital lead from someone who started an application or requested info but never finished.", "A warm lead: they already showed interest and are in the shopping mindset.", "You'll have name, phone and address, which builds confidence and credibility."] },
      { h: "Best tips and practices", items: ["CALL ASAP! The sooner you call, the warmer the lead.", "Take control and progress the call into a rolled presentation. Don't ask permission, assume you can.", "Lead with how you can help AND what you're giving them at no cost.", "Verify the address immediately to kill the skeptics."] },
      { h: "Appointment set details", items: PRE_APPT }
    ]
  },
  preOld: {
    title: "Pre-Submit (Old)", start: "first", nodes: preNodes("Any kids under 18?"),
    intro: ["Hey {client}, my name is {agent} and I'm getting back to you about that life insurance request with Globe Life that you sent in a while ago.", "Did someone set up your free benefits? It says on my end that you never got them and the company has me circling back to make sure it gets set up for you."],
    rebs: PRE_REBS,
    tips: [
      { h: "Old Pre-Submit lead info", items: ["An older digital lead from someone who started an application or requested info but never finished.", "May not seem warm because of the created date, but treat it as warm: it was never resolved.", "You'll still have name, phone and address, which builds credibility on the phone."] },
      { h: "Best tips and practices", items: ["CALL ASAP! The lead is still alive.", "Lean into the obvious. Make it about the free unclaimed policy, not the sale.", "Take control and progress into a rolled presentation. Don't ask permission.", "Verify the address immediately to kill the skeptics and buy air time."] },
      { h: "Appointment set details", items: PRE_APPT }
    ]
  },
  globe: {
    title: "Globe Lapsed", start: "reason", nodes: GLOBE_NODES,
    intro: ["Hey {client}, my name is {agent}. I'm reaching out because you had some coverage with our parent company Globe Life.", "I'm not calling to collect any premiums or anything. In fact, I'm calling because the company is giving you some no-cost coverage for being a former policyholder. This will give you some protection until everything is situated. Was the coverage too expensive or did you happen to change banks?"],
    rebs: [
      ["I'm not interested", ["Like I said, I'm not calling for any other reason than to notify you of your lapsed coverage and set up the free benefits the company sent me to do.", "This will at least give you something until you can figure something else out. It's at no cost to you, and there's no obligation to purchase anything else.", "Would you at least like to have some basic protection in place while you decide what you want to do long-term?"]],
      ["I deliberately canceled", ["I completely understand that you made a deliberate decision, {client}, and I respect that.", "Since you were a policyholder with us, the company still wants to provide you with some basic protection at absolutely no cost. This is separate from your previous policy and requires no payment from you.", "Even if you don't want to continue with a paid policy, would you accept this complimentary coverage? It's already been approved for you."]],
      ["I found better coverage", ["Congratulations on finding coverage that better suits your needs! Making sure your family is protected is what matters most.", "The free benefit I'm offering would be supplemental to your current coverage. It specifically covers accidental death, which is a good complement to most standard life insurance policies.", "Since it's at no cost and only takes a few minutes to set up, would you like to add this extra layer of protection?"]],
      ["Thinks it's a debt collector", ["I want to be absolutely clear, {client}: this is NOT a debt collection call. You don't owe us anything.", "I'm calling from the benefits department at Globe Life. When policies lapse, we follow up to offer a complimentary accidental death policy as a courtesy to former policyholders.", "This is completely free, requires no payment information, and has no obligation attached."]],
      ["Can't talk now", ["I completely understand, timing is everything and I appreciate that you're busy right now.", "This will only take about 5 minutes to set up, but I'm happy to call back at a more convenient time. The important thing is making sure you don't miss out on these free benefits.", "What would be a better time for me to reach you? Evening? Weekend?"]]
    ],
    tips: [
      { h: "Lapsed policy info", items: ["Check the date the policy lapsed", "Verify current address", "Confirm name spelling", "Check for marital status updates", "Verify children status updates"] },
      { h: "Lapsed policy tips", items: ["Clarify it's NOT debt collection", "Focus on giving them \"something\" for now", "Emphasize it's from the company at no cost", "Position as a stopgap until permanent coverage", "Use \"existing policyholder\" to establish the relationship"] },
      { h: "Coverage details", items: ["$3,000 for member (accidental)", "$3,000 for spouse (accidental)", "$1,000 for each child under 18 ($2,000 in Florida)", "No medical exam required", "Coverage starts immediately"] }
    ]
  },
  policy: {
    title: "Policy Owner", start: "q1", nodes: POLICY_NODES,
    intro: ["Hey {client}, this is {agent} with your insurance company Globe Life - Liberty National.", "I was calling to see when the last time was that you spoke with someone about your policies? We want to make sure that if a claim was to be made, everything on the account is correct and it's received quickly by the right person."],
    rebs: [
      ["Why do you need to verify?", ["{client}, I appreciate your question. Regular verification is crucial because outdated information could delay benefit payments to your loved ones if a claim needs to be filed.", "People move, family situations change, and beneficiary information may need updating. We want to ensure your coverage works as intended when your family needs it most.", "This quick review also gives you access to free benefits you're entitled to as a policyholder. Does that make sense?"]],
      ["Too busy right now", ["I completely understand how valuable your time is, {client}. Most of our policyholders are busy too.", "This will only take a few minutes, and it ensures your policy is up to date should your family ever need to make a claim. Plus, we need to renew your complimentary policyholder benefits.", "Would you prefer I call back at a specific time, or would you rather take care of it quickly right now?"]],
      ["What free benefits?", ["As a valued policyholder with Globe Life, you're entitled to several complimentary benefits each year that many people aren't aware of.", "These include a free policy review, beneficiary updates at no charge, a coverage gap analysis, and additional no-cost accidental death benefits.", "I'd be happy to go through these with you and make sure you're taking full advantage of everything available."]],
      ["Wrong number", ["I apologize for the confusion. I was trying to reach {client} regarding their Globe Life insurance policy.", "Do you know {client} or how I might reach them? It's important that we update their policy information.", "[If they confirm wrong number:] Thank you for letting me know. As a courtesy for the inconvenience, we'd like to offer you a complimentary $3,000 accidental death policy. Would that be of interest to you?"]],
      ["Already reviewed recently", ["That's excellent to hear! It's great that you're staying on top of your coverage.", "Just to confirm, during that review did they renew your annual no-cost accidental death benefit? It's separate from your main policy and needs to be renewed each year.", "Also, have there been any changes in your family situation since that review?"]]
    ],
    tips: [
      { h: "Policy check questions", items: ["When was the last review?", "Has anyone renewed the free benefits?", "Any life changes since the policy started?", "Is beneficiary information current?", "Any address or contact info changes?"] },
      { h: "Policy owner tips", items: ["Position as important policy verification", "Emphasize claim process efficiency", "Reference \"free benefits every year\"", "Use \"entitled as a policyholder\" language", "Focus on their protection and investment"] },
      { h: "Annual benefits", items: ["Free policy review", "Beneficiary updates", "Coverage gap analysis", "Additional no-cost benefits", "Special policyholder discounts"] }
    ]
  }
};

var APPT_SPOUSE = ["When is a good time to meet with you and your spouse to go ahead and set these free benefits up? [(Give 2 closest options)]", "What's a good email address for you? Go ahead and spell it out for me.", "Lastly {CLIENT}, if I'm setting some time aside for you then that means I can't help another family at that time. Are you certain that this will be a good time?"];
var APPT_GENERAL = ["Are you home now to knock this out? [(If yes, start the presentation.)]", "What time will you be home later today for me to give you a call back? [(Give 2 closest options)]", "[If married:] Will your spouse be home as well? [(Book a time that both will be home)]", "What's a good email address for you? Go ahead and spell it out for me.", "Ok {CLIENT}, if I'm booking an appointment with you, then I'm telling another family I'm not available at that time. Are you sure this will be a good time for you?", "Ok, I'll see you at [(time)]. Have a great day!"];

var LEAD_LABELS = { adp: "ADP Referral", pre: "Pre-Submit", globe: "Globe Lapsed", policy: "Policy Owner" };

window.CA_DATA = { SCRIPTS: SCRIPTS, APPT_SPOUSE: APPT_SPOUSE, APPT_GENERAL: APPT_GENERAL, LEAD_LABELS: LEAD_LABELS };

// Smart pronouns: guess "she" or "he" from the sponsor's first name, so the script says "She took advantage of this".
// Unknown or unisex names fall back to "they". The lead can also carry the sponsor's gender (sponsorGender: "F" or "M").
var FEMALE_NAMES = "aaliyah abigail adriana aisha alana alexis alicia alison allison alyssa amanda amber amy ana andrea angela angelica angie anita ann anna annie april ariel ashley audrey aubree autumn ava barbara beatrice becky bertha beth betty beverly bonnie brandi brenda brianna bridget brittany brooke caitlin camille candace cara carla carmen carol caroline carolyn carrie cassandra catherine cathy charlene charlotte chelsea cheryl christina christine cindy claire clara claudia colleen connie courtney crystal cynthia daisy danielle daphne darlene dawn deanna debbie deborah debra deidre delores denise destiny diana diane dolores donna doris dorothy ebony edna eileen elaine eleanor elizabeth ella ellen emily emma erica erin esther ethel eva evelyn faith felicia florence frances gail gina gladys gloria grace gwendolyn hailey hannah hazel heather heidi helen holly ida irene isabella jacqueline jada jane janet janice jasmine jeanette jeannie jennifer jenny jessica jill joan joann joanna jocelyn josephine joy joyce juanita judith judy julia julie june kaitlyn karen kate katherine kathleen kathryn kathy katie kayla keisha kelly kendra kiara kimberly krista kristen kristin lacey latasha latoya laura lauren laverne leah lena leslie lillian linda lisa lois loretta lori lorraine louise lucille lucy lydia mackenzie madison mae marcia margaret maria marie marilyn marjorie marlene martha mary maxine megan melanie melinda melissa mia michelle mildred miranda misty molly monica nancy naomi natalie natasha nicole nikki nina nora norma olivia paige pam pamela patricia paula pauline pearl peggy penny phyllis priscilla rachel raven rebecca regina renee rhonda rita roberta rochelle rosa rose rosemary ruby ruth sabrina sally samantha sandra sara sarah savannah shanice shannon sharon shawna sheila shelby shirley sierra sonya sophia stacey stacy stephanie sue susan sylvia tabitha tamara tameka tammy tanya tara tasha teresa terri theresa tiffany tina tonya tracy valerie vanessa vera veronica vicki victoria violet virginia wanda wendy whitney wilma yolanda yvonne zoe".split(" ");
var MALE_NAMES = "aaron adam adrian alan albert alexander alfred alvin andre andrew angelo anthony antonio arthur austin barry ben benjamin bernard bill billy bobby brad bradley brandon brendan brent brian bruce bryan byron calvin carl carlos cedric chad charles chester christian christopher clarence clayton clifford clint cody cole corey craig curtis dale dan daniel danny darius darnell darrell darren dave david dean dennis derek derrick devin dewayne dominic don donald donnie doug douglas dustin dwayne earl eddie edgar edward elijah eric ernest eugene evan floyd francis frank franklin fred gabriel gary gene george gerald gilbert glen glenn gordon greg gregory harold harry harvey hector henry herbert howard isaac ivan jack jacob jake james jamal jared jason jay jeff jeffery jeffrey jeremiah jeremy jerome jerry jesus jim jimmy joe joel john johnny jon jonathan jorge jose joseph joshua juan justin keith ken kenneth kenny kevin kyle lamar lance larry lawrence leon leonard leroy lewis lloyd logan louis lucas luis malik manuel marcus mario mark marshall martin marvin mason matthew maurice max melvin michael miguel mike mitchell nathan nathaniel neil nicholas noah norman oscar patrick paul peter philip phillip ralph randall randy ray raymond reggie reginald ricardo richard rick ricky robert rodney roger roland ronald ronnie ross roy russell ryan samuel scott sean seth shane shawn stanley stephen steve steven terrance terrell theodore thomas tim timothy todd tom tommy tony travis trent trevor troy tyler tyrone vernon victor vincent walter warren wayne wesley william willie zachary".split(" ");
function SPONSOR_PRONOUNS(first, given) {
  var g = String(given || "").trim().toUpperCase().charAt(0), n = String(first || "").trim().toLowerCase();
  if (g !== "F" && g !== "M") g = FEMALE_NAMES.indexOf(n) >= 0 ? "F" : MALE_NAMES.indexOf(n) >= 0 ? "M" : "";
  return g === "F" ? { She: "She", she: "she", her: "her", their: "her", theirs: "hers" } : g === "M" ? { She: "He", she: "he", her: "him", their: "his", theirs: "his" } : { She: "They", she: "they", her: "them", their: "their", theirs: "theirs" };
}
