// Shared settings (stored with chrome.storage.sync so they follow your Chrome profile).
window.CA_DEFAULTS = {
  agentName: "",
  ce3Url: "",
  fieldLabels: {
    name: "Name, Full Name",
    firstName: "First Name",
    phone: "Phone, Mobile Phone, Mobile, Home Phone, Updated Phone Number",
    leadType: "Lead Type, Record Type",
    campaignType: "Campaign Type, Lead Source, Source",
    status: "Status",
    sponsor: "Sponsor, Sponsor Name, Referred By, Referrer",
    relationship: "Sponsor Relationship, Relationship",
    spouse: "Spouse, Spouse Name",
    age: "Age",
    address: "Address, Mailing Address, Street",
    email: "Email, Email Address"
  },
  // keyword (found anywhere in the EPIC lead type, any case) = script
  leadTypeRules: "accidental death = adp\nadp = adp\nreferral = adp\npre-submit = pre\npre submit = pre\npresubmit = pre\nlapse = globe\npolicy owner = policy\npolicyholder = policy\nowner = policy",
  // When a lead has no lead type but has a sponsor, load this script ("none" = don't guess)
  sponsorFallback: "adp",
  // In Geopointe Mapped Data, open the row's map bubble to read its Lead Type
  autoBubble: true,
  // Presentation scripts shown in the floating window over CE3
  presZoom: "# Before you start\n[Send {client} the Zoom link and wait for them to join.]\n\n[Paste your Zoom presentation script here: Settings → Presentation scripts. Start each section with a line beginning with # and its title.]\n\n# Rapport\n[Your rapport section]\n\n# Introduction\n[Your introduction]\n\n# Family & needs\n[Your needs questions]\n\n# Present the options\n[Your options section]\n\n# Close\n[Your close]\n\n# Referrals\n[Your referral section]",
  presPhone: "# Before you start\n[Phone presentation: {client} can't get on Zoom.]\n\n[Paste your phone presentation script here: Settings → Presentation scripts. Start each section with a line beginning with # and its title.]\n\n# Rapport\n[Your rapport section]\n\n# Introduction\n[Your introduction]\n\n# Family & needs\n[Your needs questions]\n\n# Present the options\n[Your options section]\n\n# Close\n[Your close]\n\n# Referrals\n[Your referral section]",
  dispositionField: "Disposition, Call Disposition, Call Result",
  fillEpic: true,
  // one per line; a * at the start means "ask for a date/time"
  dispositions: "No Answer\nLeft Voicemail\n*Callback\n*Appointment Set\nPresented - Sold\nPresented - Not Sold\nNot Interested\nWrong Number\nDisconnected\nDo Not Call"
};

const OLD_RULES = "adp = adp\nreferral = adp\npre-submit = pre\npre submit = pre\npresubmit = pre\nlapse = globe\npolicy = policy\nowner = policy";

window.CA_loadSettings = function () {
  return new Promise((resolve) => {
    chrome.storage.sync.get({ settings: null }, (res) => {
      const d = window.CA_DEFAULTS;
      const s = Object.assign({}, d, res.settings || {});
      // Upgrade untouched old default rules to the current defaults.
      if (s.leadTypeRules === OLD_RULES) s.leadTypeRules = d.leadTypeRules;
      s.fieldLabels = Object.assign({}, d.fieldLabels, (res.settings && res.settings.fieldLabels) || {});
      resolve(s);
    });
  });
};

window.CA_saveSettings = function (s) {
  return new Promise((resolve) => chrome.storage.sync.set({ settings: s }, resolve));
};
