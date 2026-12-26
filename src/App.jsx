import React, { useState, useMemo, useRef, useEffect } from "react";
import { FlaskConical, Search, Dice5, X } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  DATA — swap this out for your real drop tables / skill trees      */
/*  weapon stats come from the weapon metas. ttk = body shots to 200    */
/*  (health + armor). Add ranked: true to an entry to show its #rank.  */
/*  Drug stats come from                                               */
/*  drugs.json (effects converted to readable strings)                 */
/* ------------------------------------------------------------------ */
const TIERS = ["Tier 1", "Tier 2", "Tier 3"];
const KINDS = ["Pistol", "Rifle", "SMG", "Shotgun"];

const CATALOG = [
  { id: "hdraco", name: "Blackwood Draco", cat: "Firearms", class: "Legendary",
    kind: "Rifle", icon: "WEAPON_HDRACO.webp", rank: 1,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds. Limited 2027 finish.",
    tags: ["Full auto", "7.62", "Penetrating", "Limited"],
    stats: { damage: 45, magazine: 30, fireRate: 380, dps: 285, ttk: 0.63 } },
  { id: "tmp9", name: "Black Ice TMP9", cat: "Firearms", class: "Legendary",
    kind: "SMG", icon: "WEAPON_TMP9.webp", rank: 2,
    desc: "Full-auto 9mm SMG running 600 RPM. Hold the trigger and the 16-round magazine is empty in about 1.6 seconds. Limited winter finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 35, magazine: 16, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "champagnetec", name: "Champagne TEC", cat: "Firearms", class: "Legendary",
    kind: "SMG", icon: "WEAPON_CHAMPAGNETEC.webp", rank: 3,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds. Limited 2027 finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "blackdiatec", name: "Frostbite TEC", cat: "Firearms", class: "Legendary",
    kind: "SMG", icon: "WEAPON_BLACKDIATEC.webp", rank: 4,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds. Limited winter finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "pinkdiatec", name: "Rosé TEC", cat: "Firearms", class: "Legendary",
    kind: "SMG", icon: "WEAPON_PINKDIATEC.webp", rank: 5,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds. Limited Valentine's finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "g17bpink", name: "Blush G17B", cat: "Firearms", class: "Legendary",
    kind: "Pistol", icon: "WEAPON_G17BPINK.webp", rank: 6,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds. Limited Valentine's finish.",
    tags: ["Semi auto", "9mm", "High accuracy", "Limited"],
    stats: { damage: 33, magazine: 18, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "fnx45arctic", name: "FNX45 Arctic", cat: "Firearms", class: "Legendary",
    kind: "Pistol", icon: "WEAPON_FNX45ARCTIC.webp", rank: 7,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds. Limited winter finish.",
    tags: ["Semi auto", ".45 ACP", "High accuracy", "Limited"],
    stats: { damage: 65, magazine: 18, fireRate: 143, dps: 155, ttk: 1.26 } },
  { id: "g17bartic", name: "Glacier G17B", cat: "Firearms", class: "Legendary",
    kind: "Pistol", icon: "WEAPON_G17BARTIC.webp", rank: 8,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds. Limited winter finish.",
    tags: ["Semi auto", "9mm", "High accuracy", "Limited"],
    stats: { damage: 33, magazine: 18, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "switchartic", name: "Midnight 312", cat: "Firearms", class: "Legendary",
    kind: "Pistol", icon: "WEAPON_SWITCHARTIC.webp", rank: 9,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline. Limited 2027 finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 35, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "valentineg18c", name: "Red Velvet G18C", cat: "Firearms", class: "Legendary",
    kind: "Pistol", icon: "WEAPON_VALENTINEG18C.webp", rank: 10,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds. Limited Valentine's finish.",
    tags: ["Full auto", "9mm", "Limited"],
    stats: { damage: 24, magazine: 33, fireRate: 600, dps: 240, ttk: 0.8 } },
  { id: "ak47", name: "AK-47", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Rifle", icon: "WEAPON_AK47.webp", rank: 11,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 380, dps: 190, ttk: 0.95 } },
  { id: "dracoz", name: "Draco Z", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Rifle", icon: "WEAPON_DRACOZ.webp", rank: 12,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 27, magazine: 30, fireRate: 380, dps: 171, ttk: 1.11 } },
  { id: "mcx", name: "MCX", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Rifle", icon: "WEAPON_MCX.webp", rank: 13,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 20-round magazine is empty in about 2.7 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 20, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "mpa30", name: "MPA-30", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "SMG", icon: "WEAPON_MPA30.webp", rank: 14,
    desc: "Full-auto 9mm SMG running 600 RPM. Hold the trigger and the 16-round magazine is empty in about 1.6 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 16, fireRate: 600, dps: 240, ttk: 0.8 } },
  { id: "tec9", name: "TEC-9", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "SMG", icon: "WEAPON_TEC9.webp", rank: 15,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 20-round magazine is empty in about 2.4 seconds.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 24, magazine: 20, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "19switch", name: "19 Switch", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19SWITCH.webp", rank: 16,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "19xswitchblack", name: "19X Switch Black", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19XSWITCHBLACK.webp", rank: 17,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "19xswitchred", name: "19X Switch Red", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19XSWITCHRED.webp", rank: 18,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "fngflex", name: "FN G-Flex", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_FNGFLEX.webp", rank: 19,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 40, magazine: 18, fireRate: 143, dps: 95, ttk: 1.68 } },
  { id: "g18c", name: "G18C", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_G18C.webp", rank: 20,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 33, fireRate: 600, dps: 240, ttk: 0.8 } },
  { id: "incswitch", name: "INC Switch", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_INCSWITCH.webp", rank: 21,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 18-round magazine is empty in about 1.8 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 28, magazine: 18, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "mp9", name: "MP9", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_MP9.webp", rank: 22,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27.5, fireRate: 162, dps: 74, ttk: 2.59 } },
  { id: "switchgold", name: "Switch Gold", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_SWITCHGOLD.webp", rank: 23,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "switchpurple", name: "Switch Purple", cat: "Firearms", tier: "Tier 3", class: "Epic",
    kind: "Pistol", icon: "WEAPON_SWITCHPURPLE.webp", rank: 24,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "300b", name: "ARP 300 Blackout", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_300B.webp", rank: 25,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "5.56", "Penetrating"],
    stats: { damage: 31, magazine: 30, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "aprd", name: "ARP D", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_APRD.webp", rank: 26,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 35-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 35, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "arpsh", name: "ARP SH", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_ARPSH.webp", rank: 27,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 30, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "bdraco", name: "Black Draco", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_BDRACO.webp", rank: 28,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Penetrating"],
    stats: { damage: 45, magazine: 30, fireRate: 380, dps: 285, ttk: 0.63 } },
  { id: "draco2", name: "Draco 2", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_DRACO2.webp", rank: 29,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 380, dps: 190, ttk: 0.95 } },
  { id: "kvec", name: "K-Vec", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "SMG", icon: "WEAPON_KVEC.webp", rank: 30,
    desc: "Full-auto .45 ACP SMG running 508 RPM. Hold the trigger and the 17-round magazine is empty in about 2.0 seconds.",
    tags: ["Full auto", ".45 ACP", "Wide spread"],
    stats: { damage: 26, magazine: 17, fireRate: 508, dps: 220, ttk: 0.83 } },
  { id: "mac10", name: "MAC-10", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "SMG", icon: "WEAPON_MAC10.webp", rank: 31,
    desc: "Full-auto .45 ACP SMG running 600 RPM. Hold the trigger and the 20-round magazine is empty in about 2.0 seconds.",
    tags: ["Full auto", ".45 ACP", "Wide spread"],
    stats: { damage: 26, magazine: 20, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "312sawnoff", name: "Sawed-Off Shotgun", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Shotgun", icon: "WEAPON_312SAWNOFF.webp", rank: 32,
    desc: "Pump-style 12 gauge holding 8 shells. Slow between shots, so make the first one count.",
    tags: ["Pump", "12 gauge"],
    stats: { damage: 128, magazine: 8, fireRate: 67, dps: 142, ttk: 0.9 } },
  { id: "43mos", name: "43MOS", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_43MOS.webp", rank: 33,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "45mos", name: "45MOS", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_45MOS.webp", rank: 34,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "ap3", name: "AP3", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_AP3.webp", rank: 35,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 27, fireRate: 600, dps: 270, ttk: 0.7 } },
  { id: "fn", name: "FN", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FN.webp", rank: 36,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "fnx45", name: "FNX45", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FNX45.webp", rank: 37,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 24, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "fnx45camo", name: "FNX45 Camo", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FNX45CAMO.webp", rank: 38,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 65, magazine: 18, fireRate: 143, dps: 155, ttk: 1.26 } },
  { id: "g17b", name: "G17 Binary", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G17B.webp", rank: 39,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 33, magazine: 18, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "g205", name: "G205", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G205.webp", rank: 40,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "g26b", name: "G26 Binary", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G26B.webp", rank: 41,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 30-round magazine is empty in about 3.0 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 34, magazine: 30, fireRate: 600, dps: 340, ttk: 0.5 } },
  { id: "g26s", name: "G26S", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G26S.webp", rank: 42,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "gh", name: "GH", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_GH.webp", rank: 43,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 40 rounds.",
    tags: ["Semi auto", "9mm", "Large magazine", "High accuracy"],
    stats: { damage: 27, magazine: 40, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "heavy312", name: "Heavy Pistol 312", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_HEAVY312.webp", rank: 44,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 40, magazine: 18, fireRate: 143, dps: 95, ttk: 1.68 } },
  { id: "312mp9l", name: "M&P9L Performance Center", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_312MP9L.webp", rank: 45,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 17, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "switch3b", name: "Switch 3B", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCH3B.webp", rank: 46,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, magazine: 33, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "switchblue", name: "Switch Blue", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCHBLUE.webp", rank: 47,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "switchred", name: "Switch Red", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCHRED.webp", rank: 48,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "mini762", name: "Mini 762 ARP", cat: "Firearms", class: "Uncommon",
    kind: "Rifle", icon: "WEAPON_MINI762.webp", rank: 49,
    desc: "Full-auto 7.62 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 444, dps: 222, ttk: 0.81 } },
  { id: "infaredtec", name: "Infrared TEC", cat: "Firearms", class: "Uncommon",
    kind: "SMG", icon: "WEAPON_INFAREDTEC.webp", rank: 50,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "reddiatec", name: "Red Diamond TEC", cat: "Firearms", class: "Uncommon",
    kind: "SMG", icon: "WEAPON_REDDIATEC.webp", rank: 51,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "g17bt", name: "G17B Desert Storm", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G17BT.webp", rank: 52,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 35, magazine: 12, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g18", name: "G18 Purple", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G18.webp", rank: 53,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 36, magazine: 15, fireRate: 162, dps: 97, ttk: 1.85 } },
  { id: "g19my", name: "G19 Mystery", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G19MY.webp", rank: 54,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, magazine: 33, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "g17g", name: "Ghost G17", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G17G.webp", rank: 55,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 17, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "g19xg", name: "Ghost G19X", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G19XG.webp", rank: 56,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, magazine: 15, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "p80", name: "P80 PFS9", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_P80.webp", rank: 57,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 20, magazine: 17, fireRate: 162, dps: 54, ttk: 3.33 } },
  { id: "ruger57", name: "Ruger 5.7", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_RUGER57.webp", rank: 58,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 20 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 20, fireRate: 143, dps: 57, ttk: 3.36 } },
  { id: "switcht", name: "Switch Blackout", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_SWITCHT.webp", rank: 59,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 33, magazine: 33, fireRate: 600, dps: 330, ttk: 0.6 } },
  { id: "switchluxe", name: "Switch Luxe", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_SWITCHLUXE.webp", rank: 60,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "17g5", name: "17 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_17G5.webp", rank: 61,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "3121911", name: "1911", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_3121911.webp", rank: 62,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 8 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 24, magazine: 8, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "callous", name: "Callous", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CALLOUS.webp", rank: 63,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 143, dps: 64, ttk: 2.94 } },
  { id: "canik", name: "Canik", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CANIK.webp", rank: 64,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 22, magazine: 12, fireRate: 162, dps: 59, ttk: 3.33 } },
  { id: "cpt", name: "CPT", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CPT.webp", rank: 65,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "dcomb", name: "DCOMB", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_DCOMB.webp", rank: 66,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "ffn", name: "FFN", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_FFN.webp", rank: 67,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 18, fireRate: 143, dps: 57, ttk: 3.36 } },
  { id: "fn509", name: "FN-509", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_FN509.webp", rank: 68,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 10 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 40, magazine: 10, fireRate: 162, dps: 108, ttk: 1.48 } },
  { id: "g17g5", name: "G17 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G17G5.webp", rank: 69,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 12, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "g19flex", name: "G19 G-Flex", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19FLEX.webp", rank: 70,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g19g5", name: "G19 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19G5.webp", rank: 71,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g19g", name: "G19G", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19G.webp", rank: 72,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g20", name: "G20", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G20.webp", rank: 73,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 20, magazine: 18, fireRate: 162, dps: 54, ttk: 3.33 } },
  { id: "g22", name: "G22", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G22.webp", rank: 74,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 35, magazine: 15, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g23", name: "G23", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G23.webp", rank: 75,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 21, magazine: 12, fireRate: 162, dps: 57, ttk: 3.33 } },
  { id: "g233", name: "G233", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G233.webp", rank: 76,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g23b", name: "G23B", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G23B.webp", rank: 77,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm"],
    stats: { damage: 31, fireRate: 162, dps: 84, ttk: 2.22 } },
  { id: "g26", name: "G26", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G26.webp", rank: 78,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g26v2", name: "G26 V2", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G26V2.webp", rank: 79,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 30-round magazine is empty in about 3.0 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 34, magazine: 30, fireRate: 600, dps: 340, ttk: 0.5 } },
  { id: "g2c", name: "G2C", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G2C.webp", rank: 80,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 22, magazine: 12, fireRate: 162, dps: 59, ttk: 3.33 } },
  { id: "g30", name: "G30", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G30.webp", rank: 81,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 35, magazine: 12, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g40", name: "G40", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G40.webp", rank: 82,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 32, magazine: 18, fireRate: 143, dps: 76, ttk: 2.52 } },
  { id: "g41", name: "G41", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G41.webp", rank: 83,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 26, magazine: 13, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "g43g", name: "G43G", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G43G.webp", rank: 84,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g45", name: "G45", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G45.webp", rank: 85,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM.",
    tags: ["Semi auto", "9mm", "Wide spread"],
    stats: { damage: 27, fireRate: 143, dps: 64, ttk: 2.94 } },
  { id: "g45s", name: "G45S", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G45S.webp", rank: 86,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g48", name: "G48", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G48.webp", rank: 87,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 6 rounds.",
    tags: ["Semi auto", "9mm"],
    stats: { damage: 33, magazine: 6, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "hellcat", name: "Hellcat", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_HELLCAT.webp", rank: 88,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 23, magazine: 15, fireRate: 162, dps: 62, ttk: 2.96 } },
  { id: "312hipoint", name: "Hi-Power", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312HIPOINT.webp", rank: 89,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 13, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "312hk45", name: "HK45 (312)", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312HK45.webp", rank: 90,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 23, magazine: 12, fireRate: 162, dps: 62, ttk: 2.96 } },
  { id: "mglock19", name: "M G19", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_MGLOCK19.webp", rank: 91,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, magazine: 12, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "m9", name: "M9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_M9.webp", rank: 92,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 18, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "olive17", name: "Olive 17", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_OLIVE17.webp", rank: 93,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "oliveg19", name: "Olive G19", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_OLIVEG19.webp", rank: 94,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "p88p", name: "P88P", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_P88P.webp", rank: 95,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 12, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "p320", name: "SIG P320", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_P320.webp", rank: 96,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 15, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "sigcb", name: "SIGCB", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_SIGCB.webp", rank: 97,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "312snub", name: "Snubnose Revolver", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312SNUB.webp", rank: 98,
    desc: "Compact .44 Magnum revolver. Six rounds in the cylinder, firing at up to 120 RPM.",
    tags: ["Revolver", ".44 Magnum", "High accuracy"],
    stats: { damage: 24, magazine: 6, fireRate: 120, dps: 48, ttk: 4 } },
  { id: "taurus", name: "Taurus", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_TAURUS.webp", rank: 99,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 13, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "tp9", name: "TP9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_TP9.webp", rank: 100,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 15, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "xd9", name: "XD9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_XD9.webp", rank: 101,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 19, magazine: 12, fireRate: 162, dps: 51, ttk: 3.7 } },
  { id: "xdm", name: "XDM", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_XDM.webp", rank: 102,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 33, magazine: 12, fireRate: 162, dps: 89, ttk: 2.22 } },

  /* ---------------- DRUGS — pulled from drugs.json ---------------- */
  { id: "xanax3mg", name: "Xanax 3mg", cat: "Drugs", class: "Legendary",
    icon: "DRUG_XANAX3MG.png", rank: 101,
    desc: "The strongest heal on the street: 100 health regen over five minutes. You move a little slower the whole time.",
    tags: ["Health regen", "Slower movement"],
    stats: { consume: "Pill", duration: "5 min", effect: "+100 health regen for 5 min", downside: "-10 movement speed for 5 min" } },
  { id: "heroin", name: "Heroin", cat: "Drugs", class: "Epic",
    rank: 102,
    desc: "The biggest reactive armor there is at 25, plus some health regen. Your movement stays slowed until restart.",
    tags: ["Reactive armor", "Health regen", "Slower until restart"],
    stats: { consume: "Needle", duration: "Until restart", effect: "+25 reactive armor for 5 min, +10 health regen for 5 min", downside: "-30 movement speed until restart, -10 crash for 5 min" } },
  { id: "meth", name: "Meth", cat: "Drugs", class: "Epic",
    rank: 103,
    desc: "The longest speed run you can buy: 20 run speed for seven minutes. It costs 12 health and hits your stamina for the first five.",
    tags: ["Run speed", "Health cost"],
    stats: { consume: "Pipe", duration: "7 min", effect: "+20 run speed for 7 min, +25 stamina regen for 7 min", downside: "-12 health, -30 stamina regen for 5 min" } },
  { id: "flakka", name: "Flakka", cat: "Drugs", class: "Epic",
    rank: 104,
    desc: "25 movement speed and the hardest melee hits in the city at 30. You crash and your stamina suffers while it lasts.",
    tags: ["Movement speed", "Melee damage", "Crash"],
    stats: { consume: "Pill", duration: "5 min", effect: "+25 movement speed for 5 min, +30 melee damage for 5 min", downside: "-25 crash for 5 min, -25 stamina regen for 5 min" } },
  { id: "xanax2mg", name: "Xanax 2mg", cat: "Drugs", class: "Epic",
    icon: "DRUG_XANAX2MG.png", rank: 105,
    desc: "100 health regen over five minutes, with slightly slower movement while it works.",
    tags: ["Health regen", "Slower movement"],
    stats: { consume: "Pill", duration: "5 min", effect: "+100 health regen for 5 min", downside: "-10 movement speed for 5 min" } },
  { id: "grenades", name: "Grenade", cat: "Drugs", class: "Epic",
    icon: "DRUG_GRENADES.png", rank: 106,
    desc: "Gives you the Adrenaline Rush skill until restart and 50 health regen. Costs 5 health and some stamina.",
    tags: ["Skill until restart", "Health regen"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Adrenaline Rush skill until restart, +50 health regen for 5 min", downside: "-5 health, -15 stamina regen for 5 min" } },
  { id: "tpil", name: "T-Pill", cat: "Drugs", class: "Epic",
    icon: "DRUG_TPIL.png", rank: 107,
    desc: "Adrenaline Rush until restart plus 50 health regen. Works the same as Grenade.",
    tags: ["Skill until restart", "Health regen"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Adrenaline Rush skill until restart, +50 health regen for 5 min", downside: "-5 health, -15 stamina regen for 5 min" } },
  { id: "adderall", name: "Adderall", cat: "Drugs", class: "Rare",
    icon: "DRUG_ADDERALL.png", rank: 108,
    desc: "Steadies your screen when you shoot on the run and gives you Spot 'Em Got 'Em, both until restart. Costs 10 health, and you move slower until restart too.",
    tags: ["Less screenshake", "Skill until restart", "Slower movement"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Removes screenshake from shooting on the run until restart, Spot 'Em Got 'Em skill until restart", downside: "-10 health, -10 movement speed until restart" } },
  { id: "perc", name: "Percocet", cat: "Drugs", class: "Rare",
    icon: "DRUG_PERC.png", rank: 109,
    desc: "Gives you Headshot Kings until restart and 8 reactive armor for five minutes. Costs 30 health and 25 thirst.",
    tags: ["Skill until restart", "Reactive armor", "Health cost"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Headshot Kings skill until restart, +8 reactive armor for 5 min", downside: "-30 health, -25 thirst" } },
  { id: "pcp", name: "PCP", cat: "Drugs", class: "Rare",
    rank: 110,
    desc: "Hit harder and take less: 25 melee damage and 10 damage resistance for five minutes. Costs 15 health and drains your stamina.",
    tags: ["Melee damage", "Damage resistance", "Health cost"],
    stats: { consume: "Smoke", duration: "5 min", effect: "+25 melee damage for 5 min, +10 damage resistance for 5 min", downside: "-15 health, -25 stamina regen for 5 min" } },
  { id: "lsd", name: "LSD", cat: "Drugs", class: "Rare",
    rank: 111,
    desc: "Ten minutes of steady hands and light health regen. Everything turns pink and you move a bit slower.",
    tags: ["Less screenshake", "Health regen", "Vision effect"],
    stats: { consume: "Pill", duration: "10 min", effect: "+20 health regen for 10 min, Removes hand shake for 10 min", downside: "-10 movement speed for 10 min, pink-tinted vision for 10 min" } },
  { id: "cocaine", name: "Cocaine", cat: "Drugs", class: "Rare",
    rank: 112,
    desc: "A quick boost to run speed and stamina for five minutes. Costs 8 health, and it takes back some stamina for the first three.",
    tags: ["Run speed", "Stamina", "Health cost"],
    stats: { consume: "Snort", duration: "5 min", effect: "+10 run speed for 5 min, +15 stamina regen for 5 min", downside: "-8 health, -10 stamina regen for 3 min" } },
  { id: "shrooms", name: "Shrooms", cat: "Drugs", class: "Rare",
    icon: "DRUG_SHROOMS.png", rank: 113,
    desc: "Ten minutes of light health regen and 5 damage resistance, if you can handle the blurry vision and shaky screen.",
    tags: ["Health regen", "Damage resistance", "Vision effect"],
    stats: { consume: "Pill", duration: "10 min", effect: "+20 health regen for 10 min, +5 damage resistance for 10 min", downside: "Blurry, confused vision for 10 min, shaky screen for 10 min" } },
  { id: "xanax1mg", name: "Xanax 1mg", cat: "Drugs", class: "Rare",
    icon: "DRUG_XANAX1MG.png", rank: 114,
    desc: "100 health regen over five minutes, with slightly slower movement while it works.",
    tags: ["Health regen", "Slower movement"],
    stats: { consume: "Pill", duration: "5 min", effect: "+100 health regen for 5 min", downside: "-10 movement speed for 5 min" } },
  { id: "hydrocodone", name: "Hydrocodone", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_HYDROCODONE.png", rank: 115,
    desc: "Headshot Kings until restart and 8 reactive armor for five minutes. Same effects and costs as Percocet.",
    tags: ["Skill until restart", "Reactive armor", "Health cost"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Headshot Kings skill until restart, +8 reactive armor for 5 min", downside: "-30 health, -25 thirst" } },
  { id: "oxy", name: "Oxy", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_OXY.png", rank: 116,
    desc: "Headshot Kings until restart and 8 reactive armor for five minutes. Same effects and costs as Percocet.",
    tags: ["Skill until restart", "Reactive armor", "Health cost"],
    stats: { consume: "Pill", duration: "Until restart", effect: "Headshot Kings skill until restart, +8 reactive armor for 5 min", downside: "-30 health, -25 thirst" } },
  { id: "crack", name: "Crack", cat: "Drugs", class: "Uncommon",
    rank: 117,
    desc: "10 reactive armor and stronger melee hits. Costs 5 health and leaves you short on stamina.",
    tags: ["Reactive armor", "Melee damage", "Stamina cost"],
    stats: { consume: "Pipe", duration: "5 min", effect: "+10 reactive armor for 5 min, +20 melee damage for 3 min", downside: "-5 health, -25 stamina regen for 4 min" } },
  { id: "k2", name: "K2", cat: "Drugs", class: "Uncommon",
    rank: 118,
    desc: "10 damage resistance for five minutes. Costs 20 health, turns your vision green and shakes your screen.",
    tags: ["Damage resistance", "Health cost", "Vision effect"],
    stats: { consume: "Smoke", duration: "5 min", effect: "+10 damage resistance for 5 min", downside: "-20 health, green-tinted vision for 5 min, shaky screen for 5 min" } },
  { id: "twocb", name: "2CB", cat: "Drugs", class: "Rare",
    icon: "DRUG_2CB.png", rank: 119,
    desc: "25 armor instantly, nothing else attached. Five points behind Grenades and does effectively the same job for a lot less.",
    tags: ["Armor", "Instant", "No downside"],
    stats: { consume: "Pill", duration: "Instant", effect: "+25 armor", downside: "None" } },
  { id: "dmt", name: "DMT", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_DMT.png", rank: 120,
    desc: "5 armor and a 15% run speed bump for fifteen seconds. Small numbers, but it's the only clean speed item this far down the list.",
    tags: ["Run speed", "Armor", "No downside"],
    stats: { consume: "Smoke", duration: "15s", effect: "+5 armor, +15 run speed for 15s", downside: "None" } },

  /* --- Solar Gas inhalants — filed under Drugs, colour variants only ---
     All six cans are mechanically identical; the colour is cosmetic.    */
  ...[
    ["blue",   "Solar Gas Blue",   "INHALANT_SOLARGAS_BLUE.png"],
    ["gold",   "Solar Gas Gold",   "INHALANT_SOLARGAS_GOLD.png"],
    ["red",    "Solar Gas Red",    "INHALANT_SOLARGAS_RED.png"],
    ["green",  "Solar Gas Green",  "INHALANT_SOLARGAS_GREEN.png"],
    ["yellow", "Solar Gas Yellow", "INHALANT_SOLARGAS_YELLOW.png"],
    ["white",  "Solar Gas White",  "INHALANT_SOLARGAS_WHITE.png"],
  ].map(([key, name, icon], i) => ({
    id: `solargas${key}`, name, cat: "Drugs", class: "Common", icon, rank: 121 + i,
    desc: "Huffed straight from the can — a 5% speed burst for two full minutes, paid for with 20% slower stamina regen across the same window. Colour is cosmetic; every can hits the same.",
    tags: ["Speed burst", "Long duration", "Stamina cost", "Cosmetic variant"],
    stats: { consume: "Inhale", duration: "120s", effect: "+5% speed burst for 120s", downside: "-20% stamina regen for 120s" },
  })),
];

/* ------------------------------------------------------------------ */
/*  SKILL TREES — mirrors Config.RoleSkills on the server.            */
/*  `picks` is how many skills a character gets, chosen when it is made. */
/*  No skill points: picks turn on for free in /skills at their level.  */
/* ------------------------------------------------------------------ */
const SKILLS = {
  Faction: {
    key: "faction",
    picks: "4 or 6 skills",
    note: "Members pick 4 skills and Residents pick 6. You only get the skills you pick when you make your character. Once you reach a skill's level, open /skills and turn it on. It's free.",
    items: [
      { id: "climber", name: "Experienced Climber", level: 5, tag: "Movement boost", desc: "Climb and vault faster, and vault walls with a gun out." },
      { id: "improvement", name: "Improvement", level: 5, tag: "Vehicle upgrade", desc: "Allows Faction Members to add an additional slot to their vehicles." },
      { id: "tazerres", name: "Tazer Resistance", level: 7, tag: "Combat defense", desc: "No effect by tasers once per 30 seconds." },
      { id: "takecover", name: "Take Cover", level: 7, tag: "Peek access", desc: "Allows the user to have access to Q Peak." },
      { id: "masked", name: "Masked Identity", level: 8, tag: "Identity concealment", desc: "When a user has a mask on, it toggles their tognames from the character name to 'MASKED'." },
      { id: "jailoffline", name: "Jail Time Offline", level: 10, tag: "Prison", desc: "Your jail sentence keeps counting down while you are offline." },
      { id: "swifthands", name: "Swift Hands", level: 10, tag: "Animation access", desc: "Gives access to Stomach Pull animation." },
      { id: "spotem", name: "Spot 'Em Got 'Em", level: 10, tag: "Mark radius", desc: "Increases the radius of tognames for marked players." },
      { id: "lowprofile", name: "Low Profile", level: 12, tag: "Police alerts", desc: "Bad drug sales are half as likely to alert police." },
      { id: "adrenaline", name: "Adrenaline Rush", level: 12, tag: "Movement boost", desc: "When you drop below 40 HP when being hit by a weapon, you'll get a run speed boost." },
      { id: "fortitude", name: "Fortitude", level: 12, tag: "Combat defense", desc: "Allows the user to not have the limping animation while getting shot." },
      { id: "toughskin", name: "Tough Skin", level: 12, tag: "Combat defense", desc: "Take 10% less damage from weapons." },
      { id: "clearhead", name: "Clear Head", level: 12, tag: "Blur defense", desc: "When Concussive Impact hits you, the blur lasts 2 seconds instead of 5 and your screen shakes half as much." },
      { id: "hotdriver", name: "Hot Driver", level: 13, tag: "Chase skill", desc: "Allows Users to Improve The Cars Vehicle Meta during a Chase." },
      { id: "concussive", name: "Concussive Impact", level: 15, tag: "Combat", desc: "Shooting a player blurs and shakes their screen for 5 seconds. Works once every 60 seconds." },
      { id: "tophustler", name: "Top Hustler", level: 15, tag: "Bank limit", desc: "Raises your bank limit by $250,000." },
      { id: "rapiddeploy", name: "Rapid Deployment", level: 15, tag: "Entry speed", desc: "Allows the user to maneuver in and out of vehicles slightly faster." },
      { id: "brawler", name: "Brawler", level: 15, tag: "Melee bonus", desc: "Deal 25% more melee damage." },
      { id: "fpshooter", name: "First Person Shooter", level: 18, tag: "Aim control", desc: "Allows No Screenshake or recoil in first person." },
      { id: "headshotkings", name: "Headshot Kings", level: 20, tag: "Firearm bonus", desc: "Deal additional 3 damage to the head with a firearm." },
      { id: "sharpshooter", name: "Sharpshooter", level: 20, tag: "Aim control", desc: "Takes out 2 of the worst screenshakes while shooting." },
    ],
  },
  Illegal: {
    key: "illegal",
    picks: "7 skills",
    note: "Illegal Civilians pick 7 skills. You only get the skills you pick when you make your character. Once you reach a skill's level, open /skills and turn it on. It's free.",
    items: [
      { id: "climber", name: "Experienced Climber", level: 5, tag: "Movement boost", desc: "Climb and vault faster, and vault walls with a gun out." },
      { id: "takecover", name: "Take Cover", level: 7, tag: "Peek access", desc: "Allows the user to have access to Q Peak." },
      { id: "masked", name: "Masked Identity", level: 8, tag: "Identity concealment", desc: "When a user has a mask on, it toggles their tognames from the character name to 'MASKED'." },
      { id: "jailoffline", name: "Jail Time Offline", level: 10, tag: "Prison", desc: "Your jail sentence keeps counting down while you are offline." },
      { id: "spotem", name: "Spot 'Em Got 'Em", level: 10, tag: "Mark radius", desc: "Increases the radius of tognames for marked players." },
      { id: "reducedfall", name: "Reduced Fall Damage", level: 10, tag: "Safety", desc: "Cannot slip or fall over from jumping too often." },
      { id: "calmbreathing", name: "Calm Breathing", level: 10, tag: "Stamina", desc: "Restores stamina faster." },
      { id: "lowprofile", name: "Low Profile", level: 12, tag: "Police alerts", desc: "Bad drug sales are half as likely to alert police." },
      { id: "adrenaline", name: "Adrenaline Rush", level: 12, tag: "Movement boost", desc: "When you drop below 40 HP when being hit by a weapon, you'll get a run speed boost." },
      { id: "fortitude", name: "Fortitude", level: 12, tag: "Combat defense", desc: "Allows the user to not have the limping animation while getting shot." },
      { id: "fleetfooted", name: "Fleet Footed", level: 12, tag: "Movement boost", desc: "Move 5% faster on foot." },
      { id: "clearhead", name: "Clear Head", level: 12, tag: "Blur defense", desc: "When Concussive Impact hits you, the blur lasts 2 seconds instead of 5 and your screen shakes half as much." },
      { id: "hotdriver", name: "Hot Driver", level: 13, tag: "Chase skill", desc: "Allows users to improve the cars performance during a chase." },
      { id: "concussive", name: "Concussive Impact", level: 15, tag: "Combat", desc: "Shooting a player blurs and shakes their screen for 5 seconds. Works once every 60 seconds." },
      { id: "tophustler", name: "Top Hustler", level: 15, tag: "Bank limit", desc: "Raises your bank limit by $250,000." },
      { id: "rapiddeploy", name: "Rapid Deployment", level: 15, tag: "Entry speed", desc: "Allows the user to maneuver in and out of vehicles slightly faster." },
      { id: "killswitch", name: "Killswitch", level: 17, tag: "Vehicle control", desc: "Sit in a vehicle you own and use /killswitch to cut its engine as an anti-theft lock — it stays dead until you use /killswitch2 from anywhere." },
      { id: "fpshooter", name: "First Person Shooter", level: 18, tag: "Aim control", desc: "Allows No Screenshake or recoil in first person." },
      { id: "headshotkings", name: "Headshot Kings", level: 20, tag: "Firearm bonus", desc: "Deal additional 3 damage to the head with a firearm." },
      { id: "sharpshooter", name: "Sharpshooter", level: 20, tag: "Aim control", desc: "Takes out 2 of the worst screenshakes while shooting." },
    ],
  },
  Civilian: {
    key: "civilian",
    picks: "10 skills",
    note: "Civilians pick 10 skills. You only get the skills you pick when you make your character. Once you reach a skill's level, open /skills and turn it on. It's free.",
    items: [
      { id: "climber", name: "Experienced Climber", level: 5, tag: "Movement boost", desc: "Climb and vault faster, and vault walls with a gun out." },
      { id: "healthydiet", name: "Healthy Diet", level: 5, tag: "Survival", desc: "Decreases hunger & thirst decay rate." },
      { id: "takecover", name: "Take Cover", level: 7, tag: "Peek access", desc: "Allows the user to have access to Q Peak." },
      { id: "fuelsaver", name: "Fuel Saver", level: 8, tag: "Vehicle economy", desc: "50% Reduced Fuel Consumption." },
      { id: "salesman", name: "Salesman", level: 8, tag: "Merch sales", desc: "Merch buyers pay 15% more." },
      { id: "calmbreathing", name: "Calm Breathing", level: 10, tag: "Stamina", desc: "Restores stamina faster." },
      { id: "reducedfall", name: "Reduced Fall Damage", level: 10, tag: "Safety", desc: "Cannot slip or fall over from jumping too often." },
      { id: "strongswimmer", name: "Strong Swimmer", level: 10, tag: "Survival", desc: "Swim 15% faster." },
      { id: "adrenaline", name: "Adrenaline Rush", level: 12, tag: "Movement boost", desc: "When you drop below 40 HP when being hit by a weapon, you'll get a run speed boost." },
      { id: "toughskin", name: "Tough Skin", level: 12, tag: "Combat defense", desc: "Take 10% less damage from weapons." },
      { id: "clearhead", name: "Clear Head", level: 12, tag: "Blur defense", desc: "When Concussive Impact hits you, the blur lasts 2 seconds instead of 5 and your screen shakes half as much." },
      { id: "hotdriver", name: "Hot Driver", level: 13, tag: "Chase skill", desc: "Allows users to improve the cars performance during a chase." },
      { id: "quickrecovery", name: "Quick Recovery", level: 15, tag: "Survival", desc: "Slowly regenerate health when out of combat." },
      { id: "killswitch", name: "Killswitch", level: 17, tag: "Vehicle control", desc: "Sit in a vehicle you own and use /killswitch to cut its engine as an anti-theft lock — it stays dead until you use /killswitch2 from anywhere." },
      { id: "reputation", name: "Reputation", level: 30, tag: "Verification", desc: "Verified on Birdy with the current account accessed." },
    ],
  },
};

// how many tracks each skill id appears on — drives the "Shared" chip so a
// player can see at a glance which picks aren't exclusive to one path.
const SKILL_TRACK_COUNT = Object.values(SKILLS).reduce((acc, track) => {
  track.items.forEach((s) => { acc[s.id] = (acc[s.id] ?? 0) + 1; });
  return acc;
}, {});

const CLASS_COLOR = {
  Common: "text-slate-300 border-slate-500/60",
  Uncommon: "text-emerald-300 border-emerald-500/50",
  Rare: "text-sky-300 border-sky-500/50",
  Epic: "text-fuchsia-300 border-fuchsia-500/50",
  Legendary: "text-orange-300 border-orange-500/50",
  Mythic: "text-yellow-200 border-yellow-400/60",
};

// rarity order, best first — drives sorting and the legend
const CLASS_ORDER = ["Mythic", "Legendary", "Epic", "Rare", "Uncommon", "Common"].filter((c) =>
  CATALOG.some((i) => i.class === c)
);

// the thin line under a dropped item
const CLASS_LINE = {
  Common: "bg-slate-400", Uncommon: "bg-emerald-400", Rare: "bg-sky-400",
  Epic: "bg-fuchsia-400", Legendary: "bg-orange-400", Mythic: "bg-yellow-300",
};
const classText = (c) => CLASS_COLOR[c].split(" ")[0];

// Vite injects the real base path (e.g. "/the-312-rp-wiki/") here at build time,
// so asset URLs work whether the site is hosted at a domain root or a subfolder.
const ASSET_BASE = import.meta.env.BASE_URL;

const STAT_LABELS = {
  damage: "Damage", magazine: "Magazine", fireRate: "Fire Rate", dps: "DPS", ttk: "Time to Kill",
  consume: "Taken As", duration: "Duration", effect: "Effect", downside: "Downside", weight: "Weight",
};

// real-world maximums across the pack, so each bar is scaled against the best weapon
// rather than a made-up 0-100 scale. `invert` = lower is better.
const STAT_SCALE = {
  damage:   { max: 160, unit: "" },
  magazine: { max: 50,  unit: " rds" },
  fireRate: { max: 600, unit: " rpm" },
  dps:      { max: 360, unit: "" },
  ttk:      { max: 2.6, unit: "s", invert: true },
};

// how many of each category exist, for the "#N of X" line
const CATEGORIES = ["Firearms", "Drugs"];
const CAT_NOUN = { Firearms: "Weapon", Drugs: "Drug" };
const COUNTS = Object.fromEntries(
  CATEGORIES.map((c) => [c, CATALOG.filter((i) => i.cat === c).length])
);

/* ------------------------------------------------------------------ */
/*  SMALL PIECES                                                       */
/* ------------------------------------------------------------------ */

// artwork lives in public/assets — weapons are .webp, drugs are .png.
// Anything without an `icon` falls back to the generic flask.
function ItemArt({ item, className = "", fallbackSize = 28, fallbackClass = "text-[#454b55]" }) {
  if (!item?.icon) {
    return <FlaskConical size={fallbackSize} className={fallbackClass} />;
  }
  return (
    <img
      src={`${ASSET_BASE}assets/${item.icon}`}
      alt={item.name}
      loading="lazy"
      className={`object-contain ${className}`}
    />
  );
}

// one item in the reel or in the drop results
function EvidenceTag({ item, spinning, onClick, result }) {
  return (
    <button
      onClick={() => onClick(item)}
      className={`group flex w-full flex-col text-left transition-opacity duration-150 ${spinning ? "opacity-60" : ""} ${result ? "drop-in" : ""}`}
    >
      <div className="w-full aspect-square flex items-center justify-center rounded-lg bg-[#14171C] overflow-hidden group-hover:bg-[#1E2126] transition-colors">
        <ItemArt item={item} fallbackSize={32} fallbackClass="text-[#8B92A0]" className={item.cat === "Firearms" ? "w-full h-full max-w-[144px] max-h-[144px]" : "w-3/4 h-3/4 max-w-[120px]"} />
      </div>
      {result && <div className={`h-0.5 w-full mt-2 rounded-full ${CLASS_LINE[item.class]}`} />}
      <div className={`w-full pt-2 ${result ? "" : "hidden sm:block"}`}>
        <div className={`font-semibold text-[#EDEEF0] leading-tight truncate ${result ? "text-[14px]" : "text-[13px]"}`}>{item.name}</div>
        {(result || item.cat === "Drugs") && (
          <div className={`text-[12px] mt-0.5 ${classText(item.class)}`}>{item.class}</div>
        )}
      </div>
    </button>
  );
}

function WinModal({ item, onClose }) {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="drop-in relative w-full max-w-sm max-h-[90vh] overflow-y-auto rounded-xl border border-[#2A2F37] bg-[#0E1013] p-5 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} aria-label="Close" className="absolute top-3 right-3 w-8 h-8 rounded-md flex items-center justify-center text-[#8B92A0] hover:text-[#EDEEF0] hover:bg-[#1E2126] transition-colors">
          <X size={16} />
        </button>
        <div className="text-[14px] text-[#8B92A0] mb-4">You won</div>
        <ItemArt item={item} fallbackSize={64} fallbackClass="text-[#8B92A0]" className="w-40 h-40 mx-auto" />
        <div className={`h-0.5 w-40 mx-auto mt-3 rounded-full ${CLASS_LINE[item.class]}`} />
        <h3 className="text-[26px] font-semibold text-[#EDEEF0] mt-4 leading-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>{item.name}</h3>
        <div className={`text-[13px] mt-1 mb-3 ${classText(item.class)}`}>{item.class}</div>
        <p className="text-[14px] text-[#8B92A0] leading-relaxed mb-5">{item.desc}</p>
        <button
          onClick={onClose}
          className="w-full py-3 rounded-lg bg-[#3D97F5] text-[#0B0D10] font-semibold text-[14px] hover:bg-[#6BB2FA] transition-colors"
        >
          Nice
        </button>
      </div>
    </div>
  );
}

function SectionLabel({ title, desc, right }) {
  return (
    <div className="flex items-start justify-between gap-6 flex-wrap mb-6">
      <div>
        <h2 className="text-3xl md:text-4xl font-bold text-[#EDEEF0] tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>{title}</h2>
        {desc && <p className="text-[#8B92A0] mt-2 max-w-xl text-[14px] leading-relaxed">{desc}</p>}
      </div>
      {right}
    </div>
  );
}

function StatBar({ statKey, label, value }) {
  const sc = STAT_SCALE[statKey] ?? { max: 100, unit: "" };
  const raw = Math.max(0, Math.min(1, value / sc.max));
  const pct = Math.round((sc.invert ? 1 - raw : raw) * 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[12px] text-[#8B92A0]">{label}</span>
        <span className="text-[12px] text-[#EDEEF0]">{value}{sc.unit}</span>
      </div>
      <div className="h-1.5 rounded-full bg-[#1E2126] overflow-hidden">
        <div className="h-full rounded-full bg-[#3D97F5]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function DetailModal({ item, onClose }) {
  if (!item) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-lg border border-[#2A2F37] bg-[#0E1013]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="text-[13px] text-[#8B92A0] pt-1">
              <span className={classText(item.class)}>{item.class}</span>
              {[item.kind ?? CAT_NOUN[item.cat], item.tier].filter(Boolean).map((t) => ` · ${t}`)}
            </div>
            <button onClick={onClose} className="w-7 h-7 shrink-0 rounded-md border border-[#2A2F37] bg-[#14171C] flex items-center justify-center text-[#8B92A0] hover:text-[#EDEEF0] transition-colors">
              <X size={14} />
            </button>
          </div>

          {item.icon && (
            <div className="flex justify-center mb-4">
              <ItemArt item={item} className="w-36 h-36" />
            </div>
          )}

          <h3 className="text-[22px] font-bold text-[#EDEEF0] mb-1" style={{ fontFamily: "'Oswald', sans-serif" }}>{item.name}</h3>
          <p className="text-[13px] text-[#8B92A0] leading-relaxed mb-5">{item.desc}</p>

          {item.stats && (
            <>
              <div className="text-[14px] font-semibold text-[#EDEEF0] mb-3">
                {item.cat === "Firearms" ? "Combat stats" : "Effects"}
              </div>
              {item.cat === "Firearms" ? (
                <div className="flex flex-col gap-3 mb-5">
                  {Object.entries(item.stats).map(([key, value]) => (
                    <StatBar key={key} statKey={key} label={STAT_LABELS[key] ?? key} value={value} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5 mb-5">
                  {Object.entries(item.stats).map(([key, value]) => (
                    <div key={key} className="rounded-md border border-[#2A2F37] bg-[#14171C] px-3.5 py-2.5">
                      <div className="text-[12px] text-[#8B92A0] mb-1">
                        {STAT_LABELS[key] ?? key}
                      </div>
                      <div className="text-[14px] font-medium text-[#EDEEF0] leading-relaxed">{value}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="text-[13px] text-[#8B92A0]">{item.tags.join(" · ")}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN                                                                */
/* ------------------------------------------------------------------ */
const DROPS = [
  { id: "supply", label: "Supply drop", count: 6 },
  { id: "test", label: "Test drop", count: 3 },
  { id: "single", label: "Single roll", count: 1 },
];

export default function IllegalHelperSite() {
  const [rollCat, setRollCat] = useState("Firearms");
  const [rollTier, setRollTier] = useState("Tier 1");
  const [rollSlots, setRollSlots] = useState(() => Array(8).fill(CATALOG[0]));
  const [spinning, setSpinning] = useState(false);
  const [wonItem, setWonItem] = useState(null);
  const [drop, setDrop] = useState(null); // { id, label, count } of the current multi-roll
  const [dropResults, setDropResults] = useState([]);
  const [landed, setLanded] = useState(-1);
  const spinTimer = useRef(null);

  const [skillTab, setSkillTab] = useState("Faction");

  const [catFilter, setCatFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [kindFilter, setKindFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState(null);

  // only weapons are tiered — drugs roll from one flat pool
  const rollPool = useMemo(
    () => CATALOG.filter((i) => i.cat === rollCat && (rollCat !== "Firearms" || i.tier === rollTier)),
    [rollCat, rollTier]
  );

  useEffect(() => {
    if (spinning) return;
    setWonItem(null);
    setDrop(null);
    setDropResults([]);
    setLanded(-1);
    if (rollPool.length === 0) {
      setRollSlots(Array(8).fill(null));
      return;
    }
    setRollSlots(
      Array.from({ length: 8 }, () => rollPool[Math.floor(Math.random() * rollPool.length)])
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rollCat, rollTier]);

  // clean up the spin interval if the component unmounts mid-roll
  useEffect(() => () => clearTimeout(spinTimer.current), []);

  const trackSummary = useMemo(() => {
    const items = SKILLS[skillTab].items;
    const levels = items.map((s) => s.level);
    return {
      minLevel: Math.min(...levels),
      maxLevel: Math.max(...levels),
      exclusive: items.filter((s) => SKILL_TRACK_COUNT[s.id] === 1).length,
    };
  }, [skillTab]);

  const filteredCatalog = useMemo(() => {
    return CATALOG.filter((i) => {
      const catOk = catFilter === "All" || i.cat === catFilter;
      const clsOk = classFilter === "All" || i.class === classFilter;
      const kindOk = kindFilter === "All" || i.kind === kindFilter;
      const qOk = i.name.toLowerCase().includes(query.toLowerCase());
      return catOk && clsOk && kindOk && qOk;
    }).sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999));
  }, [catFilter, classFilter, kindFilter, query]);

  // rolls d.count items one after another; the same item can't land twice in one drop
  function startDrop(d) {
    if (rollPool.length === 0 || spinning) return;
    const total = Math.min(d.count, rollPool.length);
    const randomItem = () => rollPool[Math.floor(Math.random() * rollPool.length)];
    const won = [];
    clearTimeout(spinTimer.current);
    setSpinning(true);
    setWonItem(null);
    setDropResults([]);
    setLanded(-1);
    setDrop({ ...d, count: total });

    const maxTicks = total === 1 ? 13 : 9;
    const spin = (tick) => {
      if (tick < maxTicks) {
        setLanded(-1);
        setRollSlots(Array.from({ length: 8 }, randomItem));
        spinTimer.current = setTimeout(() => spin(tick + 1), 70);
        return;
      }
      const left = rollPool.filter((i) => !won.includes(i));
      const prize = left[Math.floor(Math.random() * left.length)];
      const at = Math.floor(Math.random() * 8);
      won.push(prize);
      setRollSlots((prev) => prev.map((x, i) => (i === at ? prize : x)));
      setLanded(at);
      if (total === 1) {
        setSpinning(false);
        setWonItem(prize);
        return;
      }
      setDropResults([...won]);
      if (won.length < total) spinTimer.current = setTimeout(() => spin(0), 380);
      else setSpinning(false);
    };
    spin(0);
  }

  return (
    <div className="min-h-screen tabular-nums bg-[#0B0D10] text-[#EDEEF0]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        @keyframes dropIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .drop-in { animation: dropIn 320ms cubic-bezier(0.22, 1, 0.36, 1); }
        .hero-art { -webkit-mask-image: linear-gradient(to top, transparent, #000 28%); mask-image: linear-gradient(to top, transparent, #000 28%); }
        @media (min-width: 768px) {
          .hero-art {
            -webkit-mask-image: linear-gradient(to right, transparent, #000 34%), linear-gradient(to top, transparent, #000 22%);
            mask-image: linear-gradient(to right, transparent, #000 34%), linear-gradient(to top, transparent, #000 22%);
            -webkit-mask-composite: source-in; mask-composite: intersect;
          }
        }
        @media (prefers-reduced-motion: reduce) { .drop-in { animation: none; } }
      `}</style>

      <DetailModal item={activeItem} onClose={() => setActiveItem(null)} />
      <WinModal item={wonItem} onClose={() => setWonItem(null)} />

      {/* NAV */}
      <div className="sticky top-0 z-30 backdrop-blur bg-[#0B0D10]/85 border-b border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={`${ASSET_BASE}assets/logo.png`} alt="The 312 logo" className="w-11 h-11 object-contain" />
            <span className="font-semibold text-[17px]" style={{ fontFamily: "'Oswald', sans-serif" }}>
              THE&nbsp;312&nbsp;<span className="text-[#3D97F5]">RP</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-[13px] text-[#8B92A0]">
            <a href="#drop" className="hover:text-[#EDEEF0] transition-colors">Supply Drop</a>
            <a href="#skills" className="hover:text-[#EDEEF0] transition-colors">Skill Tree</a>
            <a href="#catalog" className="hover:text-[#EDEEF0] transition-colors">Catalog</a>
          </div>
        </div>
      </div>

      {/* HERO */}
      <div className="relative overflow-hidden">
        {/* phones: banner on top. bigger screens: banner on the right, fading into the page behind the text */}
        <div className="hero-art relative md:absolute md:inset-y-0 md:right-0 aspect-video md:h-full">
          <img src={`${ASSET_BASE}assets/banner.webp`} alt="The 312 logo over the city skyline" className="w-full h-full object-cover" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 pt-6 pb-14 md:py-0 md:min-h-[520px] md:flex md:flex-col md:justify-center">
          <h1 className="text-5xl md:text-6xl font-semibold leading-[1.1] max-w-md" style={{ fontFamily: "'Oswald', sans-serif" }}>
            The 312 Illegal Wiki
          </h1>
          <p className="text-[#8B92A0] mt-5 max-w-sm text-[16px] leading-relaxed">
            Browse the supply drop, check what each skill route unlocks, and look up
            all {COUNTS.Firearms} weapons and {COUNTS.Drugs} drugs before you commit to a run.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#drop" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#3D97F5] text-[#0B0D10] text-[13px] font-semibold hover:bg-[#6BB2FA] transition-colors">
              <Dice5 size={15} /> Open supply drop
            </a>
            <a href="#catalog" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#2A2F37] text-[13px] font-medium hover:border-[#454b55] transition-colors">
              View catalog
            </a>
            <a href="#skills" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#2A2F37] text-[13px] font-medium hover:border-[#454b55] transition-colors">
              Skill tree
            </a>
          </div>
        </div>
      </div>

      {/* SUPPLY DROP / ROLL */}
      <div id="drop" className="scroll-mt-8 border-t border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            title="Supply Drop"
            desc="Pick guns or drugs, then roll. Every item in the pool has the same chance. Click one to see its full stats."
            right={
              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                  {CATEGORIES.map((c) => (
                    <button key={c} disabled={spinning} onClick={() => setRollCat(c)}
                      className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${rollCat === c ? "bg-[#3D97F5] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                      {c}
                    </button>
                  ))}
                </div>
                {rollCat === "Firearms" && (
                  <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                    {TIERS.map((t) => (
                      <button key={t} disabled={spinning} onClick={() => setRollTier(t)}
                        className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${rollTier === t ? "bg-[#2A2F37] text-[#EDEEF0]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            }
          />

          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
            {rollSlots.map((item, idx) =>
              item ? (
                <div key={idx} className={`rounded-lg ${landed === idx ? "outline outline-2 outline-offset-4 outline-[#3D97F5]" : ""}`}>
                  <EvidenceTag item={item} spinning={spinning && landed !== idx} onClick={setActiveItem} />
                </div>
              ) : (
                <div key={idx} className="aspect-square rounded-lg bg-[#14171C]" />
              )
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DROPS.map((d, i) => {
              const running = spinning && drop?.id === d.id;
              return (
                <button
                  key={d.id}
                  onClick={() => startDrop(d)}
                  disabled={rollPool.length === 0 || spinning}
                  className={`flex items-center justify-center gap-2 py-4 rounded-md font-semibold text-[15px] transition-colors disabled:cursor-not-allowed ${running ? "" : "disabled:opacity-40"} ${i === 0 ? "col-span-2 bg-[#EDEEF0] text-[#0B0D10] hover:bg-white" : "bg-[#14171C] text-[#EDEEF0] border border-[#2A2F37] hover:border-[#3D97F5]"}`}
                >
                  {(i === 0 || running) && <Dice5 size={17} className={running ? "animate-spin" : ""} />}
                  {running && d.count > 1
                    ? `Rolling ${Math.min(dropResults.length + (landed === -1 ? 1 : 0), drop.count)} of ${drop.count}`
                    : d.label}
                  {!(running && d.count > 1) && <span className="text-[14px] opacity-70">x{d.count}</span>}
                </button>
              );
            })}
          </div>

          {drop && drop.count > 1 && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-[24px] font-semibold text-[#EDEEF0]" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  What you got
                </h3>
                <span className="text-[12px] text-[#8B92A0]">{dropResults.length} of {drop.count}</span>
              </div>
              <div className="grid grid-cols-3 lg:grid-cols-6 gap-4">
                {Array.from({ length: drop.count }, (_, i) =>
                  dropResults[i] ? (
                    <EvidenceTag key={i} item={dropResults[i]} onClick={setActiveItem} result />
                  ) : (
                    <div key={i} className="pb-[50px]"><div className="aspect-square rounded-lg bg-[#101317]" /></div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SKILLS */}
      <div id="skills" className="scroll-mt-8 border-t border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            title="Skill Information"
            desc="Every skill on all three routes, straight from the server config: what it does, the level it opens at, and how many you get to pick when you make your character."
          />

          <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1 w-fit mb-6">
            {Object.keys(SKILLS).map((tab) => (
              <button key={tab} onClick={() => setSkillTab(tab)}
                className={`px-3.5 py-1.5 rounded text-[13px] font-medium transition-colors ${skillTab === tab ? "bg-[#3D97F5] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                {tab}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-[1fr_280px] gap-5 items-start">
            <div className="rounded-md border border-[#2A2F37] bg-[#0E1013]">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A2F37]">
                <span className="text-[13px] font-semibold text-[#EDEEF0]">{skillTab} skill tree</span>
                <span className="text-[12px] text-[#8B92A0]">{SKILLS[skillTab].items.length} skills</span>
              </div>
              <div className="divide-y divide-[#1E2126]">
                {SKILLS[skillTab].items.map((s) => (
                  <div key={s.id} className="flex gap-4 px-4 py-4">
                    <div className="shrink-0 w-14 text-center">
                      <div className="text-[12px] text-[#8B92A0]">Level</div>
                      <div className="text-2xl font-bold text-[#3D97F5] leading-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>{s.level}</div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#EDEEF0]">{s.name}</div>
                      <div className="text-[13px] text-[#8B92A0] mt-0.5 leading-relaxed">{s.desc}</div>
                      <div className="text-[12px] text-[#8B92A0] mt-1.5">
                        {s.tag}
                        {SKILL_TRACK_COUNT[s.id] > 1 && (
                          <span className="text-[#3D97F5]"> · On {SKILL_TRACK_COUNT[s.id]} tracks</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-md border border-[#2A2F37] bg-[#0E1013] p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-semibold">{skillTab} at a glance</span>
              </div>
              <div className="flex flex-col gap-2 mb-3">
                {[
                  ["Picks at registration", SKILLS[skillTab].picks],
                  ["Skills on this track", `${SKILLS[skillTab].items.length}`],
                  ["Level range", `${trackSummary.minLevel} – ${trackSummary.maxLevel}`],
                  ["Exclusive to this track", `${trackSummary.exclusive}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 border-b border-[#1E2126] pb-1.5 last:border-0">
                    <span className="text-[12px] text-[#8B92A0]">{label}</span>
                    <span className="text-[12px] text-[#EDEEF0] shrink-0">{value}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-md bg-[#14171C] p-3">
                <div className="text-[13px] font-semibold text-[#EDEEF0] mb-1">Guide note</div>
                <p className="text-[13px] text-[#a8adb8] leading-relaxed">{SKILLS[skillTab].note}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CATALOG */}
      <div id="catalog" className="scroll-mt-8 relative border-t border-[#1E2126] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-[position:center_20%] opacity-[0.12]"
          style={{ backgroundImage: `url('${ASSET_BASE}assets/icg_collage_1920x1080.png')` }}
        />
        <div className="absolute inset-0 bg-[#0B0D10]/70" />

        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            title="Weapon & Product Catalog"
            desc="Every weapon in the city, with damage, magazine, fire rate, DPS and time to kill, plus every product and exactly what it does to you, pulled straight from the server files. Click a card for the full breakdown."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                {["All", ...CATEGORIES].map((c) => (
                  <button key={c} onClick={() => setCatFilter(c)}
                    className={`px-3.5 py-1.5 rounded text-[13px] font-medium transition-colors ${catFilter === c ? "bg-[#3D97F5] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                {["All", ...KINDS].map((k) => (
                  <button key={k} onClick={() => setKindFilter(k)}
                    className={`px-3 py-1.5 rounded text-[13px] font-medium transition-colors ${kindFilter === k ? "bg-[#2A2F37] text-[#EDEEF0]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                    {k === "All" ? "Any type" : k}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-md border border-[#2A2F37] bg-[#14171C] w-full sm:w-64">
              <Search size={14} className="text-[#8B92A0]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="bg-transparent outline-none text-[13px] text-[#EDEEF0] placeholder:text-[#8B92A0] w-full"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {["All", ...CLASS_ORDER].map((c) => (
              <button key={c} onClick={() => setClassFilter(c)}
                className={`text-[12px] px-2.5 py-1 rounded border transition-colors ${
                  classFilter === c
                    ? (c === "All" ? "border-[#3D97F5] text-[#3D97F5] bg-[#3D97F5]/10" : `${CLASS_COLOR[c]} bg-white/[0.06]`)
                    : "border-[#2A2F37] text-[#8B92A0] hover:text-[#8B92A0]"
                }`}>
                {c === "All" ? "All rarities" : c}
                {c !== "All" && (
                  <span className="ml-1.5 opacity-60">{CATALOG.filter((i) => i.class === c).length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="text-[12px] text-[#8B92A0] mb-4">
            {filteredCatalog.length} {filteredCatalog.length === 1 ? "item" : "items"}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredCatalog.map((item) => (
              // flex + items-stretch is deliberate: a <button> gets `align-items: center`
              // from the UA stylesheet, which vertically centres the card contents and
              // makes rows of uneven-length descriptions look clipped/misaligned.
              <button
                key={item.id}
                onClick={() => setActiveItem(item)}
                className="flex h-full flex-col items-stretch text-left rounded-md border border-[#2A2F37] bg-[#0E1013] overflow-hidden hover:border-[#454b55] transition-colors"
              >
                <div className="p-4 flex flex-1 flex-col">
                  <div className="flex items-center gap-4 mb-3">
                    {/* the pictures are 100x100, so they're shown close to that to stay sharp */}
                    <div className="w-28 h-28 shrink-0 flex items-center justify-center rounded-lg bg-[#14171C] overflow-hidden">
                      <ItemArt item={item} fallbackSize={40} className={item.cat === "Firearms" ? "w-full h-full" : "w-20 h-20"} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[17px] font-semibold text-[#EDEEF0] leading-tight">{item.name}</div>
                      <div className={`text-[13px] mt-1.5 ${classText(item.class)}`}>{item.class}</div>
                      <div className="text-[13px] text-[#8B92A0] mt-0.5">
                        {item.kind ? [item.kind, item.tier].filter(Boolean).join(" · ") : `${item.stats?.consume ?? "Product"} · ${item.stats?.duration ?? ""}`}
                      </div>
                    </div>
                  </div>
                  <p className="text-[13px] text-[#8B92A0] leading-relaxed mb-3">{item.desc}</p>
                  {/* mt-auto pins the tag row to the bottom so cards in a row line up */}
                  <div className="mt-auto text-[12px] text-[#8B92A0]">{item.tags.join(" · ")}</div>
                </div>
              </button>
            ))}
            {filteredCatalog.length === 0 && (
              <div className="col-span-full text-center py-12 text-[#8B92A0] text-[13px]">No items match that search.</div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E2126] py-8">
        <div className="max-w-6xl mx-auto px-6 text-[12px] text-[#8B92A0] text-center">
          THE 312 RP — internal helper, not affiliated with Rockstar Games or Take-Two Interactive.
        </div>
      </div>
    </div>
  );
}
