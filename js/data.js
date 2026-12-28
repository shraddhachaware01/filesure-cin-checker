// Code tables only. No logic and no DOM code.
// To add a new code, edit this file and nothing else.
(function (root) {
  "use strict";

  // confirmed: true  -> seen in a government or exchange document
  // confirmed: false -> reported by non-government sources only
  const STATE_CODES = {
    // General Circular 12/2000 (read as a reposted copy)
    AN: { name: "Andaman and Nicobar Islands", confirmed: true },
    AP: { name: "Andhra Pradesh", confirmed: true },
    AR: { name: "Arunachal Pradesh", confirmed: true },
    AS: { name: "Assam", confirmed: true },
    BR: { name: "Bihar", confirmed: true },
    CH: { name: "Chandigarh", confirmed: true },
    CT: { name: "Chhattisgarh", confirmed: true },
    DD: { name: "Daman and Diu", confirmed: true },
    DL: { name: "Delhi", confirmed: true },
    DN: { name: "Dadra and Nagar Haveli", confirmed: true },
    GA: { name: "Goa", confirmed: true },
    GJ: { name: "Gujarat", confirmed: true },
    HP: { name: "Himachal Pradesh", confirmed: true },
    HR: { name: "Haryana", confirmed: true },
    JH: { name: "Jharkhand", confirmed: true },
    JK: { name: "Jammu and Kashmir", confirmed: true },
    KA: { name: "Karnataka", confirmed: true },
    KL: { name: "Kerala", confirmed: true },
    LD: { name: "Lakshadweep", confirmed: true },
    MH: { name: "Maharashtra", confirmed: true },
    ML: { name: "Meghalaya", confirmed: true },
    MN: { name: "Manipur", confirmed: true },
    MP: { name: "Madhya Pradesh", confirmed: true },
    MZ: { name: "Mizoram", confirmed: true },
    NL: { name: "Nagaland", confirmed: true },
    OR: { name: "Odisha", confirmed: true },
    PB: { name: "Punjab", confirmed: true },
    PY: { name: "Puducherry", confirmed: true },
    RJ: { name: "Rajasthan", confirmed: true },
    SK: { name: "Sikkim", confirmed: true },
    TN: { name: "Tamil Nadu", confirmed: true },
    TR: { name: "Tripura", confirmed: true },
    UP: { name: "Uttar Pradesh", confirmed: true },
    UR: { name: "Uttarakhand", confirmed: true },
    WB: { name: "West Bengal", confirmed: true },

    // Added later, seen in official documents
    TG: { name: "Telangana", confirmed: true },
    TZ: { name: "Tamil Nadu (Coimbatore registrar)", confirmed: true },

    // Reported by non-government sources only
    TS: { name: "Telangana", confirmed: false },
    OD: { name: "Odisha", confirmed: false },
    UT: { name: "Uttarakhand", confirmed: false },
    LH: { name: "Ladakh", confirmed: false },
    PN: { name: "Maharashtra (Pune registrar)", confirmed: false },
    DC: { name: "Delhi (Delhi-II registrar)", confirmed: false },
    UW: { name: "Uttar Pradesh (UP-II registrar)", confirmed: false },
    MR: { name: "Maharashtra (Mumbai-II registrar)", confirmed: false },
    ME: { name: "Maharashtra (Nagpur registrar)", confirmed: false },
    WR: { name: "West Bengal (Kolkata-II registrar)", confirmed: false }
  };

  // privateType is used to warn when a private company is marked "listed".
  const COMPANY_TYPES = {
    PLC: { name: "Public limited company", privateType: false },
    PTC: { name: "Private limited company", privateType: true },
    OPC: { name: "One Person Company", privateType: true },
    GOI: { name: "Union government company", privateType: false },
    SGC: { name: "State government company", privateType: false },
    FLC: { name: "Public foreign company incorporated in India", privateType: false },
    FTC: { name: "Private foreign company incorporated in India", privateType: true },
    GAP: { name: "Public guarantee and association company", privateType: false },
    GAT: { name: "Private guarantee and association company", privateType: true },
    ULL: { name: "Public unlimited liability company", privateType: false },
    ULT: { name: "Private unlimited liability company", privateType: true },
    NPL: { name: "Not-for-profit company (Section 8, earlier Section 25)", privateType: false }
  };

  const data = { STATE_CODES, COMPANY_TYPES };

  if (typeof module !== "undefined" && module.exports) module.exports = data;
  else root.CinData = data;
})(typeof globalThis !== "undefined" ? globalThis : this);
