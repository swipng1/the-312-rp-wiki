import React, { useState, useMemo, useRef, useEffect } from "react";
import { Shield, Crosshair, FlaskConical, Search, Dice5, ChevronRight, X } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  DATA — swap this out for your real drop tables / skill trees      */
/*  weapon stats come from the weapon metas. ttk = body shots to 200    */
/*  (health + armor). Add ranked: true to an entry to show its #rank.  */
/*  Drug stats come from                                               */
/*  drugs.json (effects converted to readable strings)                 */
/* ------------------------------------------------------------------ */
const TIERS = ["Tier 1", "Tier 2"];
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
  { id: "ak47", name: "AK-47", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Rifle", icon: "WEAPON_AK47.webp", rank: 11,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 380, dps: 190, ttk: 0.95 } },
  { id: "ar16", name: "AR16 Rifle", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_AR16.webp", rank: 12,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "bluearp", name: "Blue ARP", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_BLUEARP.webp", rank: 13,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "cbren", name: "Cobra Bren", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_CBREN.webp", rank: 14,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "dviper", name: "Desert Viper", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_DVIPER.webp", rank: 15,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "dracoz", name: "Draco Z", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Rifle", icon: "WEAPON_DRACOZ.webp", rank: 16,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 27, magazine: 30, fireRate: 380, dps: 171, ttk: 1.11 } },
  { id: "mcx", name: "MCX", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Rifle", icon: "WEAPON_MCX.webp", rank: 17,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 20-round magazine is empty in about 2.7 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 20, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "mkalash", name: "Mini Kalash", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_MKALASH.webp", rank: 18,
    desc: "Rifle chambered in 7.62.",
    tags: ["7.62"],
    stats: null },
  { id: "raven7k", name: "Raven-7 Knight", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_RAVEN7K.webp", rank: 19,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "stklance", name: "STK Lance", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_STKLANCE.webp", rank: 20,
    desc: "Rifle chambered in 5.56.",
    tags: ["5.56"],
    stats: null },
  { id: "tmk47", name: "Tactical MK47", cat: "Firearms", class: "Epic",
    kind: "Rifle", icon: "WEAPON_TMK47.webp", rank: 21,
    desc: "Rifle chambered in 7.62.",
    tags: ["7.62"],
    stats: null },
  { id: "mpa30", name: "MPA-30", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "SMG", icon: "WEAPON_MPA30.webp", rank: 22,
    desc: "Full-auto 9mm SMG running 600 RPM. Hold the trigger and the 16-round magazine is empty in about 1.6 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 16, fireRate: 600, dps: 240, ttk: 0.8 } },
  { id: "tec9", name: "TEC-9", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "SMG", icon: "WEAPON_TEC9.webp", rank: 23,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 20-round magazine is empty in about 2.4 seconds.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 24, magazine: 20, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "19switch", name: "19 Switch", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19SWITCH.webp", rank: 24,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "19xswitchblack", name: "19X Switch Black", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19XSWITCHBLACK.webp", rank: 25,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "19xswitchred", name: "19X Switch Red", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_19XSWITCHRED.webp", rank: 26,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "fngflex", name: "FN G-Flex", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_FNGFLEX.webp", rank: 27,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 40, magazine: 18, fireRate: 143, dps: 95, ttk: 1.68 } },
  { id: "g18c", name: "G18C", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_G18C.webp", rank: 28,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 33, fireRate: 600, dps: 240, ttk: 0.8 } },
  { id: "incswitch", name: "INC Switch", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_INCSWITCH.webp", rank: 29,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 18-round magazine is empty in about 1.8 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 28, magazine: 18, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "mp9", name: "MP9", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_MP9.webp", rank: 30,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27.5, fireRate: 162, dps: 74, ttk: 2.59 } },
  { id: "switchgold", name: "Switch Gold", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_SWITCHGOLD.webp", rank: 31,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "switchpurple", name: "Switch Purple", cat: "Firearms", tier: "Tier 2", class: "Epic",
    kind: "Pistol", icon: "WEAPON_SWITCHPURPLE.webp", rank: 32,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "300b", name: "ARP 300 Blackout", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_300B.webp", rank: 33,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "5.56", "Penetrating"],
    stats: { damage: 31, magazine: 30, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "aprd", name: "ARP D", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_APRD.webp", rank: 34,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 35-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 35, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "arpsh", name: "ARP SH", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_ARPSH.webp", rank: 35,
    desc: "Full-auto 5.56 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "5.56", "Wide spread", "Penetrating"],
    stats: { damage: 31, magazine: 30, fireRate: 444, dps: 230, ttk: 0.81 } },
  { id: "bdraco", name: "Black Draco", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_BDRACO.webp", rank: 36,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Penetrating"],
    stats: { damage: 45, magazine: 30, fireRate: 380, dps: 285, ttk: 0.63 } },
  { id: "draco2", name: "Draco 2", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Rifle", icon: "WEAPON_DRACO2.webp", rank: 37,
    desc: "Full-auto 7.62 rifle running 380 RPM. Hold the trigger and the 30-round magazine is empty in about 4.7 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 380, dps: 190, ttk: 0.95 } },
  { id: "kvec", name: "K-Vec", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "SMG", icon: "WEAPON_KVEC.webp", rank: 38,
    desc: "Full-auto .45 ACP SMG running 508 RPM. Hold the trigger and the 17-round magazine is empty in about 2.0 seconds.",
    tags: ["Full auto", ".45 ACP", "Wide spread"],
    stats: { damage: 26, magazine: 17, fireRate: 508, dps: 220, ttk: 0.83 } },
  { id: "ksub2000", name: "Kodiak SUB2000", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_KSUB2000.webp", rank: 39,
    desc: "9mm long gun with a stock, built for close to mid range.",
    tags: ["9mm"],
    stats: null },
  { id: "mac10", name: "MAC-10", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "SMG", icon: "WEAPON_MAC10.webp", rank: 40,
    desc: "Full-auto .45 ACP SMG running 600 RPM. Hold the trigger and the 20-round magazine is empty in about 2.0 seconds.",
    tags: ["Full auto", ".45 ACP", "Wide spread"],
    stats: { damage: 26, magazine: 20, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "mayo41", name: "Mayo 41", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_MAYO41.webp", rank: 41,
    desc: "9mm long gun with a stock, built for close to mid range.",
    tags: ["9mm"],
    stats: null },
  { id: "mstorm", name: "Micro Storm", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_MSTORM.webp", rank: 42,
    desc: "Compact 9mm submachine gun.",
    tags: ["9mm"],
    stats: null },
  { id: "peix9", name: "Peix Gen 9", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_PEIX9.webp", rank: 43,
    desc: "9mm long gun with a stock, built for close to mid range.",
    tags: ["9mm"],
    stats: null },
  { id: "raven9d", name: "Raven-9 Desert", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_RAVEN9D.webp", rank: 44,
    desc: "9mm long gun with a stock, built for close to mid range.",
    tags: ["9mm"],
    stats: null },
  { id: "rapex", name: "Red Apex Burst", cat: "Firearms", class: "Rare",
    kind: "SMG", icon: "WEAPON_RAPEX.webp", rank: 45,
    desc: "9mm long gun with a stock, built for close to mid range.",
    tags: ["9mm"],
    stats: null },
  { id: "bh1301", name: "Blackhawk 1301", cat: "Firearms", class: "Rare",
    kind: "Shotgun", icon: "WEAPON_BH1301.webp", rank: 46,
    desc: "12 gauge shotgun. Best up close.",
    tags: ["12 gauge"],
    stats: null },
  { id: "minishotgun", name: "Mini Shotty", cat: "Firearms", class: "Rare",
    kind: "Shotgun", icon: "WEAPON_MINISHOTGUN.webp", rank: 47,
    desc: "12 gauge shotgun. Best up close.",
    tags: ["12 gauge"],
    stats: null },
  { id: "312sawnoff", name: "Sawed-Off Shotgun", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Shotgun", icon: "WEAPON_312SAWNOFF.webp", rank: 48,
    desc: "Pump-style 12 gauge holding 8 shells. Slow between shots, so make the first one count.",
    tags: ["Pump", "12 gauge"],
    stats: { damage: 128, magazine: 8, fireRate: 67, dps: 142, ttk: 0.9 } },
  { id: "43mos", name: "43MOS", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_43MOS.webp", rank: 49,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "45mos", name: "45MOS", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_45MOS.webp", rank: 50,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "ap3", name: "AP3", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_AP3.webp", rank: 51,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 27, fireRate: 600, dps: 270, ttk: 0.7 } },
  { id: "fn", name: "FN", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FN.webp", rank: 52,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "fnx45", name: "FNX45", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FNX45.webp", rank: 53,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 24, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "fnx45camo", name: "FNX45 Camo", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_FNX45CAMO.webp", rank: 54,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 65, magazine: 18, fireRate: 143, dps: 155, ttk: 1.26 } },
  { id: "g17b", name: "G17 Binary", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G17B.webp", rank: 55,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 33, magazine: 18, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "g205", name: "G205", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G205.webp", rank: 56,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "g26b", name: "G26 Binary", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G26B.webp", rank: 57,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 30-round magazine is empty in about 3.0 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 34, magazine: 30, fireRate: 600, dps: 340, ttk: 0.5 } },
  { id: "g26s", name: "G26S", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_G26S.webp", rank: 58,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm", "Wide spread"],
    stats: { damage: 28, fireRate: 600, dps: 280, ttk: 0.7 } },
  { id: "gh", name: "GH", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_GH.webp", rank: 59,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 40 rounds.",
    tags: ["Semi auto", "9mm", "Large magazine", "High accuracy"],
    stats: { damage: 27, magazine: 40, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "heavy312", name: "Heavy Pistol 312", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_HEAVY312.webp", rank: 60,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 40, magazine: 18, fireRate: 143, dps: 95, ttk: 1.68 } },
  { id: "illtitan19x", name: "Illegal T19X Switch", cat: "Firearms", class: "Rare",
    kind: "Pistol", icon: "WEAPON_ILLTITAN19X.webp", rank: 61,
    desc: "9mm pistol with a switch.",
    tags: ["9mm", "Switch"],
    stats: null },
  { id: "312mp9l", name: "M&P9L Performance Center", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_312MP9L.webp", rank: 62,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 17, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "switch3b", name: "Switch 3B", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCH3B.webp", rank: 63,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, magazine: 33, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "switchblue", name: "Switch Blue", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCHBLUE.webp", rank: 64,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "switchred", name: "Switch Red", cat: "Firearms", tier: "Tier 2", class: "Rare",
    kind: "Pistol", icon: "WEAPON_SWITCHRED.webp", rank: 65,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, magazine: 33, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "titan20s", name: "Titan 20 Switch", cat: "Firearms", class: "Rare",
    kind: "Pistol", icon: "WEAPON_TITAN20S.webp", rank: 66,
    desc: "10mm pistol with a switch.",
    tags: ["10mm", "Switch"],
    stats: null },
  { id: "titan22s", name: "Titan 22 Switch", cat: "Firearms", class: "Rare",
    kind: "Pistol", icon: "WEAPON_TITAN22S.webp", rank: 67,
    desc: "9mm pistol with a switch.",
    tags: ["9mm", "Switch"],
    stats: null },
  { id: "mini762", name: "Mini 762 ARP", cat: "Firearms", class: "Uncommon",
    kind: "Rifle", icon: "WEAPON_MINI762.webp", rank: 68,
    desc: "Full-auto 7.62 rifle running 444 RPM. Hold the trigger and the 30-round magazine is empty in about 4.1 seconds.",
    tags: ["Full auto", "7.62", "Wide spread", "Penetrating"],
    stats: { damage: 30, magazine: 30, fireRate: 444, dps: 222, ttk: 0.81 } },
  { id: "infaredtec", name: "Infrared TEC", cat: "Firearms", class: "Uncommon",
    kind: "SMG", icon: "WEAPON_INFAREDTEC.webp", rank: 69,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "reddiatec", name: "Red Diamond TEC", cat: "Firearms", class: "Uncommon",
    kind: "SMG", icon: "WEAPON_REDDIATEC.webp", rank: 70,
    desc: "Full-auto 9mm SMG running 508 RPM. Hold the trigger and the 28-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 24, magazine: 28, fireRate: 508, dps: 203, ttk: 0.94 } },
  { id: "ctp9sf", name: "Centurion TP9SF", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_CTP9SF.webp", rank: 71,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "g17bt", name: "G17B Desert Storm", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G17BT.webp", rank: 72,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 35, magazine: 12, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g18", name: "G18 Purple", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G18.webp", rank: 73,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 36, magazine: 15, fireRate: 162, dps: 97, ttk: 1.85 } },
  { id: "g19my", name: "G19 Mystery", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G19MY.webp", rank: 74,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 35, magazine: 33, fireRate: 600, dps: 350, ttk: 0.5 } },
  { id: "g17g", name: "Ghost G17", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G17G.webp", rank: 75,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 17, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "g19xg", name: "Ghost G19X", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_G19XG.webp", rank: 76,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, magazine: 15, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "p9a3", name: "Grey P9A3", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_P9A3.webp", rank: 77,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "ggx4", name: "Guardian GX4", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_GGX4.webp", rank: 78,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "p80", name: "P80 PFS9", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_P80.webp", rank: 79,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 17 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 20, magazine: 17, fireRate: 162, dps: 54, ttk: 3.33 } },
  { id: "rsr9", name: "Ranger SR9", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_RSR9.webp", rank: 80,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "ruger57", name: "Ruger 5.7", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_RUGER57.webp", rank: 81,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 20 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 20, fireRate: 143, dps: 57, ttk: 3.36 } },
  { id: "switcht", name: "Switch Blackout", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_SWITCHT.webp", rank: 82,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 33-round magazine is empty in about 3.3 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 33, magazine: 33, fireRate: 600, dps: 330, ttk: 0.6 } },
  { id: "switchluxe", name: "Switch Luxe", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_SWITCHLUXE.webp", rank: 83,
    desc: "Full-auto 9mm pistol running 600 RPM. Burns through a magazine fast, so watch your trigger discipline.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 26, fireRate: 600, dps: 260, ttk: 0.7 } },
  { id: "t19xd", name: "T19X Desert", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_T19XD.webp", rank: 84,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "ttitan45", name: "Tan Titan 45", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_TTITAN45.webp", rank: 85,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "t17b", name: "Titan 17 Blackout", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_T17B.webp", rank: 86,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "titan18", name: "Titan 18", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_TITAN18.webp", rank: 87,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "titan22", name: "Titan 22", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_TITAN22.webp", rank: 88,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "titan45", name: "Titan 45", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_TITAN45.webp", rank: 89,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "titandemon", name: "Titan Demon", cat: "Firearms", class: "Uncommon",
    kind: "Pistol", icon: "WEAPON_TITANDEMON.webp", rank: 90,
    desc: "9mm pistol.",
    tags: ["9mm"],
    stats: null },
  { id: "17g5", name: "17 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_17G5.webp", rank: 91,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "3121911", name: "1911", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_3121911.webp", rank: 92,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 8 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 24, magazine: 8, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "callous", name: "Callous", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CALLOUS.webp", rank: 93,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 143, dps: 64, ttk: 2.94 } },
  { id: "canik", name: "Canik", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CANIK.webp", rank: 94,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 22, magazine: 12, fireRate: 162, dps: 59, ttk: 3.33 } },
  { id: "cpt", name: "CPT", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_CPT.webp", rank: 95,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "dcomb", name: "DCOMB", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_DCOMB.webp", rank: 96,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "ffn", name: "FFN", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_FFN.webp", rank: 97,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 18, fireRate: 143, dps: 57, ttk: 3.36 } },
  { id: "fn509", name: "FN-509", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_FN509.webp", rank: 98,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 10 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 40, magazine: 10, fireRate: 162, dps: 108, ttk: 1.48 } },
  { id: "g17g5", name: "G17 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G17G5.webp", rank: 99,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 12, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "g19flex", name: "G19 G-Flex", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19FLEX.webp", rank: 100,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g19g5", name: "G19 Gen 5", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19G5.webp", rank: 101,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g19g", name: "G19G", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G19G.webp", rank: 102,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g20", name: "G20", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G20.webp", rank: 103,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 20, magazine: 18, fireRate: 162, dps: 54, ttk: 3.33 } },
  { id: "g22", name: "G22", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G22.webp", rank: 104,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 35, magazine: 15, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g23", name: "G23", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G23.webp", rank: 105,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 21, magazine: 12, fireRate: 162, dps: 57, ttk: 3.33 } },
  { id: "g233", name: "G233", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G233.webp", rank: 106,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g23b", name: "G23B", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G23B.webp", rank: 107,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm"],
    stats: { damage: 31, fireRate: 162, dps: 84, ttk: 2.22 } },
  { id: "g26", name: "G26", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G26.webp", rank: 108,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g26v2", name: "G26 V2", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G26V2.webp", rank: 109,
    desc: "Full-auto 9mm pistol running 600 RPM. Hold the trigger and the 30-round magazine is empty in about 3.0 seconds.",
    tags: ["Full auto", "9mm"],
    stats: { damage: 34, magazine: 30, fireRate: 600, dps: 340, ttk: 0.5 } },
  { id: "g2c", name: "G2C", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G2C.webp", rank: 110,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 22, magazine: 12, fireRate: 162, dps: 59, ttk: 3.33 } },
  { id: "g30", name: "G30", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G30.webp", rank: 111,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 35, magazine: 12, fireRate: 162, dps: 95, ttk: 1.85 } },
  { id: "g40", name: "G40", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G40.webp", rank: 112,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 32, magazine: 18, fireRate: 143, dps: 76, ttk: 2.52 } },
  { id: "g41", name: "G41", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G41.webp", rank: 113,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 26, magazine: 13, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "g43g", name: "G43G", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G43G.webp", rank: 114,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g45", name: "G45", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G45.webp", rank: 115,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 143 RPM.",
    tags: ["Semi auto", "9mm", "Wide spread"],
    stats: { damage: 27, fireRate: 143, dps: 64, ttk: 2.94 } },
  { id: "g45s", name: "G45S", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G45S.webp", rank: 116,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "g48", name: "G48", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_G48.webp", rank: 117,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 6 rounds.",
    tags: ["Semi auto", "9mm"],
    stats: { damage: 33, magazine: 6, fireRate: 162, dps: 89, ttk: 2.22 } },
  { id: "hellcat", name: "Hellcat", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_HELLCAT.webp", rank: 118,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 23, magazine: 15, fireRate: 162, dps: 62, ttk: 2.96 } },
  { id: "312hipoint", name: "Hi-Power", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312HIPOINT.webp", rank: 119,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 13, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "312hk45", name: "HK45 (312)", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312HK45.webp", rank: 120,
    desc: "Semi-auto .45 ACP pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", ".45 ACP", "High accuracy"],
    stats: { damage: 23, magazine: 12, fireRate: 162, dps: 62, ttk: 2.96 } },
  { id: "mglock19", name: "M G19", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_MGLOCK19.webp", rank: 121,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 26, magazine: 12, fireRate: 162, dps: 70, ttk: 2.59 } },
  { id: "m9", name: "M9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_M9.webp", rank: 122,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 18 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 24, magazine: 18, fireRate: 162, dps: 65, ttk: 2.96 } },
  { id: "olive17", name: "Olive 17", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_OLIVE17.webp", rank: 123,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "oliveg19", name: "Olive G19", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_OLIVEG19.webp", rank: 124,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "p88p", name: "P88P", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_P88P.webp", rank: 125,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 12, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "p320", name: "SIG P320", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_P320.webp", rank: 126,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 25, magazine: 15, fireRate: 162, dps: 68, ttk: 2.59 } },
  { id: "sigcb", name: "SIGCB", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_SIGCB.webp", rank: 127,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 12, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "312snub", name: "Snubnose Revolver", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_312SNUB.webp", rank: 128,
    desc: "Compact .44 Magnum revolver. Six rounds in the cylinder, firing at up to 120 RPM.",
    tags: ["Revolver", ".44 Magnum", "High accuracy"],
    stats: { damage: 24, magazine: 6, fireRate: 120, dps: 48, ttk: 4 } },
  { id: "taurus", name: "Taurus", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_TAURUS.webp", rank: 129,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 13 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 13, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "tp9", name: "TP9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_TP9.webp", rank: 130,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 15 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 27, magazine: 15, fireRate: 162, dps: 73, ttk: 2.59 } },
  { id: "xd9", name: "XD9", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_XD9.webp", rank: 131,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 19, magazine: 12, fireRate: 162, dps: 51, ttk: 3.7 } },
  { id: "xdm", name: "XDM", cat: "Firearms", tier: "Tier 1", class: "Common",
    kind: "Pistol", icon: "WEAPON_XDM.webp", rank: 132,
    desc: "Semi-auto 9mm pistol, one round per trigger pull at up to 162 RPM. Holds 12 rounds.",
    tags: ["Semi auto", "9mm", "High accuracy"],
    stats: { damage: 33, magazine: 12, fireRate: 162, dps: 89, ttk: 2.22 } },

  /* ---------------- DRUGS — pulled from drugs.json ---------------- */
  { id: "xanax3mg", name: "Xanax 3mg", cat: "Drugs", class: "Legendary",
    icon: "DRUG_XANAX3MG.png", rank: 101,
    desc: "The green bar. 100 health regenerated across a full minute with nothing attached to pay for it — the strongest clean heal on the street.",
    tags: ["Health regen", "No downside", "Long duration"],
    stats: { consume: "Pill", duration: "60s", effect: "+100 health regen over 60s", downside: "None" } },
  { id: "xanax2mg", name: "Xanax 2mg", cat: "Drugs", class: "Epic",
    icon: "DRUG_XANAX2MG.png", rank: 102,
    desc: "Half the bar, half the heal. 50 health back over thirty seconds with no stagger and no vision hit — the one you pop mid-fight.",
    tags: ["Health regen", "No downside"],
    stats: { consume: "Pill", duration: "30s", effect: "+50 health regen over 30s", downside: "None" } },
  { id: "grenades", name: "Grenades", cat: "Drugs", class: "Epic",
    icon: "DRUG_GRENADES.png", rank: 103,
    desc: "Flat 30 armor the second it lands, no timer and nothing owed. The biggest single armor hit in the pack and the cleanest pre-fight pop there is.",
    tags: ["Armor", "Instant", "No downside"],
    stats: { consume: "Pill", duration: "Instant", effect: "+30 armor", downside: "None" } },
  { id: "tpil", name: "Tessie Pill", cat: "Drugs", class: "Epic",
    icon: "DRUG_TPIL.png", rank: 104,
    desc: "20 armor up front plus 10% run speed for thirty seconds. Armor and legs out of one pill, which is why it rarely sits in stock long.",
    tags: ["Armor", "Run speed", "No downside"],
    stats: { consume: "Pill", duration: "30s", effect: "+20 armor, +10 run speed for 30s", downside: "None" } },
  { id: "twocb", name: "2CB", cat: "Drugs", class: "Rare",
    icon: "DRUG_2CB.png", rank: 105,
    desc: "25 armor instantly, nothing else attached. Five points behind Grenades and does effectively the same job for a lot less.",
    tags: ["Armor", "Instant", "No downside"],
    stats: { consume: "Pill", duration: "Instant", effect: "+25 armor", downside: "None" } },
  { id: "adderall", name: "Adderall", cat: "Drugs", class: "Rare",
    icon: "DRUG_ADDERALL.png", rank: 106,
    desc: "Kills all screenshake until you restart — the closest thing to a scope on a switch. Costs 10 health and blurs your vision for the first thirty seconds.",
    tags: ["No screenshake", "Aim aid", "Blurred vision"],
    stats: { consume: "Snort", duration: "Until restart", effect: "Removes all screenshake", downside: "-10 health, blurred vision for 30s" } },
  { id: "perc", name: "Percocet", cat: "Drugs", class: "Rare",
    icon: "DRUG_PERC.png", rank: 107,
    desc: "Reactive 8 armor that holds for five full minutes — far and away the longest cover window on the list. You pay 30 health and walk with a heavy stagger while it settles.",
    tags: ["Reactive armor", "Long duration", "Heavy stagger"],
    stats: { consume: "Pill", duration: "300s", effect: "+8 reactive armor for 300s", downside: "-30 health, heavy stagger for 30s" } },
  { id: "xanax1mg", name: "Xanax 1mg", cat: "Drugs", class: "Rare",
    icon: "DRUG_XANAX1MG.png", rank: 108,
    desc: "The white oval. 25 health over fifteen seconds — a quick top-off between fights, nothing more than that.",
    tags: ["Health regen", "No downside", "Quick"],
    stats: { consume: "Pill", duration: "15s", effect: "+25 health regen over 15s", downside: "None" } },
  { id: "hydrocodone", name: "HydroCodone", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_HYDROCODONE.png", rank: 109,
    desc: "Reactive 8 armor for fifteen seconds, bought with 30 health and 25 thirst. The trade only pays if you're already in the fight when you take it.",
    tags: ["Reactive armor", "Short duration", "Health cost"],
    stats: { consume: "Pill", duration: "15s", effect: "+8 reactive armor for 15s", downside: "-30 health, -25 thirst" } },
  { id: "oxy", name: "Oxy", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_OXY.png", rank: 110,
    desc: "Same numbers as Hydro down to the decimal — 8 reactive armor for fifteen seconds against 30 health and 25 thirst. Different label, identical trade.",
    tags: ["Reactive armor", "Short duration", "Health cost"],
    stats: { consume: "Pill", duration: "15s", effect: "+8 reactive armor for 15s", downside: "-30 health, -25 thirst" } },
  { id: "dmt", name: "DMT", cat: "Drugs", class: "Uncommon",
    icon: "DRUG_DMT.png", rank: 111,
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
    id: `solargas${key}`, name, cat: "Drugs", class: "Common", icon, rank: 112 + i,
    desc: "Huffed straight from the can — a 5% speed burst for two full minutes, paid for with 20% slower stamina regen across the same window. Colour is cosmetic; every can hits the same.",
    tags: ["Speed burst", "Long duration", "Stamina cost", "Cosmetic variant"],
    stats: { consume: "Inhale", duration: "120s", effect: "+5% speed burst for 120s", downside: "-20% stamina regen for 120s" },
  })),
];

/* ------------------------------------------------------------------ */
/*  SKILL TREES — mirrors Config.RoleSkills on the server.            */
/*  `max` is the PRE-SELECT limit at registration, not a lifetime cap. */
/*  Server re-validates level and SP on every purchase.                */
/* ------------------------------------------------------------------ */
const SKILLS = {
  Faction: {
    key: "faction",
    max: 3,
    note: "Faction progression track. You pre-select up to 3 of these at registration — the rest are bought later with skill points, and the server re-checks your level and SP on every purchase.",
    items: [
      { id: "nametags",      name: "Nametags",             level: 3,  sp: 1, tag: "Vision utility",       desc: "Enables viewing nametags above players. Must be in a faction for /mark." },
      { id: "improvement",   name: "Improvement",          level: 5,  sp: 2, tag: "Vehicle upgrade",      desc: "Allows Faction Members to add an additional slot to their vehicles." },
      { id: "tazerres",      name: "Tazer Resistance",     level: 7,  sp: 3, tag: "Combat defense",       desc: "No effect by tasers once per 30 seconds." },
      { id: "takecover",     name: "Take Cover",           level: 7,  sp: 1, tag: "Peek access",          desc: "Allows the user to have access to Q Peak." },
      { id: "masked",        name: "Masked Identity",      level: 8,  sp: 1, tag: "Identity concealment", desc: "When a user has a mask on, it toggles their tognames from the character name to 'MASKED'." },
      { id: "swifthands",    name: "Swift Hands",          level: 10, sp: 2, tag: "Animation access",     desc: "Gives access to Stomach Pull animation." },
      { id: "spotem",        name: "Spot 'Em Got 'Em",     level: 10, sp: 2, tag: "Mark radius",          desc: "Increases the radius of tognames for marked players." },
      { id: "adrenaline",    name: "Adrenaline Rush",      level: 12, sp: 3, tag: "Movement boost",       desc: "When you drop below 40 HP when being hit by a weapon, you'll get a run speed boost." },
      { id: "fortitude",     name: "Fortitude",            level: 12, sp: 3, tag: "Combat defense",       desc: "Allows the user to not have the limping animation while getting shot." },
      { id: "toughskin",     name: "Tough Skin",           level: 12, sp: 3, tag: "Combat defense",       desc: "Take 10% less damage from weapons." },
      { id: "hotdriver",     name: "Hot Driver",           level: 13, sp: 3, tag: "Chase skill",          desc: "Allows Users to Improve The Cars Vehicle Meta during a Chase." },
      { id: "rapiddeploy",   name: "Rapid Deployment",     level: 15, sp: 3, tag: "Entry speed",          desc: "Allows the user to maneuver in and out of vehicles slightly faster." },
      { id: "brawler",       name: "Brawler",              level: 15, sp: 3, tag: "Melee bonus",          desc: "Deal 25% more melee damage." },
      { id: "fpshooter",     name: "First Person Shooter", level: 18, sp: 4, tag: "Aim control",          desc: "Allows No Screenshake or recoil in first person." },
      { id: "headshotkings", name: "Headshot Kings",       level: 20, sp: 5, tag: "Firearm bonus",        desc: "Deal additional 3 damage to the head with a firearm." },
      { id: "sharpshooter",  name: "Sharpshooter",         level: 20, sp: 5, tag: "Aim control",          desc: "Takes out 2 of the worst screenshakes while shooting." },
    ],
  },

  Illegal: {
    key: "illegal",
    max: 7,
    note: "Illegal track. You pre-select up to 7 at registration — the widest opening hand of the three, and the only track with Street Dealer for selling product to NPCs.",
    items: [
      { id: "nametags",      name: "Nametags",             level: 3,  sp: 1, tag: "Vision utility",       desc: "Enables viewing nametags above players. Must be in a faction for /mark." },
      { id: "streetdealer",  name: "Street Dealer",        level: 3,  sp: 1, tag: "Drug sales",           desc: "Allows drugs to be sold to NPC's for cash." },
      { id: "takecover",     name: "Take Cover",           level: 7,  sp: 1, tag: "Peek access",          desc: "Allows the user to have access to Q Peak." },
      { id: "masked",        name: "Masked Identity",      level: 8,  sp: 1, tag: "Identity concealment", desc: "When a user has a mask on, it toggles their tognames from the character name to 'MASKED'." },
      { id: "spotem",        name: "Spot 'Em Got 'Em",     level: 10, sp: 2, tag: "Mark radius",          desc: "Increases the radius of tognames for marked players." },
      { id: "reducedfall",   name: "Reduced Fall Damage",  level: 10, sp: 2, tag: "Safety",               desc: "Cannot slip or fall over from jumping too often." },
      { id: "calmbreathing", name: "Calm Breathing",       level: 10, sp: 2, tag: "Stamina",              desc: "Restores stamina faster." },
      { id: "adrenaline",    name: "Adrenaline Rush",      level: 12, sp: 3, tag: "Movement boost",       desc: "When you drop below 40 HP when being hit by a weapon, you'll get a run speed boost." },
      { id: "fortitude",     name: "Fortitude",            level: 12, sp: 3, tag: "Combat defense",       desc: "Allows the user to not have the limping animation while getting shot." },
      { id: "fleetfooted",   name: "Fleet Footed",         level: 12, sp: 3, tag: "Movement boost",       desc: "Move 5% faster on foot." },
      { id: "hotdriver",     name: "Hot Driver",           level: 13, sp: 3, tag: "Chase skill",          desc: "Allows users to improve the cars performance during a chase." },
      { id: "rapiddeploy",   name: "Rapid Deployment",     level: 15, sp: 3, tag: "Entry speed",          desc: "Allows the user to maneuver in and out of vehicles slightly faster." },
      { id: "killswitch",    name: "Killswitch",           level: 17, sp: 4, tag: "Vehicle control",      desc: "Sit in a vehicle you own and use /killswitch to cut its engine as an anti-theft lock — it stays dead until you use /killswitch2 from anywhere." },
      { id: "fpshooter",     name: "First Person Shooter", level: 18, sp: 4, tag: "Aim control",          desc: "Allows No Screenshake or recoil in first person." },
      { id: "headshotkings", name: "Headshot Kings",       level: 20, sp: 5, tag: "Firearm bonus",        desc: "Deal additional 3 damage to the head with a firearm." },
      { id: "sharpshooter",  name: "Sharpshooter",         level: 20, sp: 5, tag: "Aim control",          desc: "Takes out 2 of the worst screenshakes while shooting." },
    ],
  },

  Civilian: {
    key: "civilian",
    max: 10,
    note: "Civilian track. You pre-select up to 10 at registration and it leans into economy and survival — Fuel Saver, Healthy Diet, XP Boost — rather than gunplay.",
    items: [
      { id: "nametags",      name: "Nametags",             level: 3,  sp: 1, tag: "Vision utility",       desc: "Enables viewing nametags above players. Must be in a faction for /mark." },
      { id: "merchselling",  name: "Merch Selling",        level: 3,  sp: 1, tag: "Merch sales",          desc: "Allows merch to be sold to NPC's for cash." },
      { id: "healthydiet",   name: "Healthy Diet",         level: 5,  sp: 2, tag: "Survival",             desc: "Decreases hunger & thirst decay rate." },
      { id: "takecover",     name: "Take Cover",           level: 7,  sp: 1, tag: "Peek access",          desc: "Allows the user to have access to Q Peak." },
      { id: "fuelsaver",     name: "Fuel Saver",           level: 8,  sp: 2, tag: "Vehicle economy",      desc: "50% Reduced Fuel Consumption." },
      { id: "calmbreathing", name: "Calm Breathing",       level: 10, sp: 2, tag: "Stamina",              desc: "Restores stamina faster." },
      { id: "reducedfall",   name: "Reduced Fall Damage",  level: 10, sp: 2, tag: "Safety",               desc: "Cannot slip or fall over from jumping too often." },
      { id: "strongswimmer", name: "Strong Swimmer",       level: 10, sp: 2, tag: "Survival",             desc: "Swim 15% faster." },
      { id: "toughskin",     name: "Tough Skin",           level: 12, sp: 3, tag: "Combat defense",       desc: "Take 10% less damage from weapons." },
      { id: "hotdriver",     name: "Hot Driver",           level: 13, sp: 3, tag: "Chase skill",          desc: "Allows users to improve the cars performance during a chase." },
      { id: "xpboost",       name: "XP Boost",             level: 15, sp: 3, tag: "XP",                   desc: "Raises your hourly RP XP cap, so you earn for longer each hour." },
      { id: "quickrecovery", name: "Quick Recovery",       level: 15, sp: 3, tag: "Survival",             desc: "Slowly regenerate health when out of combat." },
      { id: "killswitch",    name: "Killswitch",           level: 17, sp: 4, tag: "Vehicle control",      desc: "Sit in a vehicle you own and use /killswitch to cut its engine as an anti-theft lock — it stays dead until you use /killswitch2 from anywhere." },
      { id: "reputation",    name: "Reputation",           level: 30, sp: 6, tag: "Verification",         desc: "Verified on Birdy with the current account accessed." },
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
const CLASS_ORDER = ["Mythic", "Legendary", "Epic", "Rare", "Uncommon", "Common"];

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

function EvidenceTag({ item, spinning, onClick, large }) {
  return (
    <button
      onClick={() => onClick(item)}
      className={`relative flex h-full w-full flex-col items-stretch rounded-md border border-[#2A2F37] bg-[#14171C] overflow-hidden transition-transform duration-150 text-left ${spinning ? "scale-[0.97]" : "hover:border-[#454b55]"}`}
    >
      {item.tier && (
        <div className={`absolute z-10 font-mono tracking-wider rounded-sm bg-black/60 border border-[#3a3f47] text-[#5B8FC7] rotate-3 ${large ? "top-2.5 right-2.5 text-[11px] px-2 py-1" : "top-1.5 right-1.5 text-[9px] px-1.5 py-0.5"}`}>
          {item.tier.replace("Tier ", "T")}
        </div>
      )}
      <div className={`flex items-center justify-center bg-[#0E1013] border-b border-[#2A2F37] overflow-hidden ${large ? "h-36" : "h-20"}`}>
        <div className={spinning ? "opacity-70 animate-pulse" : ""}>
          <ItemArt
            item={item}
            fallbackSize={large ? 44 : 26}
            fallbackClass="text-[#5b6472]"
            className={large ? "w-32 h-32" : "w-[72px] h-[72px]"}
          />
        </div>
      </div>
      <div className={large ? "p-3.5" : "p-2"}>
        <div className={`font-semibold text-[#EDEEF0] leading-tight truncate ${large ? "text-[16px]" : "text-[12px]"}`}>{item.name}</div>
        <div className={`font-mono mt-0.5 ${large ? "text-[12px]" : "text-[10px]"} ${CLASS_COLOR[item.class].split(" ")[0]}`}>{item.class}</div>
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
        className="w-full max-w-sm rounded-lg border border-[#5B8FC7]/50 bg-[#0E1013] overflow-hidden shadow-[0_0_40px_-8px_rgba(91,143,199,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-40 flex items-center justify-center bg-[#14171C] border-b border-[#5B8FC7]/30">
          <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 rounded-md border border-[#2A2F37] bg-[#0B0D10]/70 flex items-center justify-center text-[#8B92A0] hover:text-[#EDEEF0] transition-colors">
            <X size={14} />
          </button>
          <div className="absolute top-3 left-3 text-[10px] font-mono tracking-[0.15em] uppercase px-1.5 py-0.5 rounded bg-black/60 border border-[#5B8FC7]/40 text-[#5B8FC7]">
            Drop Result
          </div>
          <ItemArt item={item} fallbackSize={44} fallbackClass="text-[#5B8FC7]" className="w-28 h-28 rounded-lg" />
        </div>
        <div className="p-5 text-center">
          <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#5B8FC7] mb-1.5">You won</div>
          <h3 className="text-[22px] font-bold text-[#EDEEF0] mb-1" style={{ fontFamily: "'Oswald', sans-serif" }}>{item.name}</h3>
          <span className={`inline-block text-[11px] font-mono px-2 py-0.5 rounded border ${CLASS_COLOR[item.class]} mb-4`}>{item.class}</span>
          <p className="text-[13px] text-[#8B92A0] leading-relaxed mb-5">{item.desc}</p>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-md bg-[#5B8FC7] text-[#0B0D10] font-semibold text-[13px] hover:bg-[#78A5D6] transition-colors"
          >
            Nice
          </button>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ eyebrow, title, desc, right }) {
  return (
    <div className="flex items-start justify-between gap-6 flex-wrap mb-6">
      <div>
        <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#5B8FC7] mb-2">{eyebrow}</div>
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
        <span className="text-[11px] font-mono uppercase tracking-wide text-[#8B92A0]">{label}</span>
        <span className="text-[11px] font-mono text-[#EDEEF0]">{value}{sc.unit}</span>
      </div>
      <div className="h-1.5 rounded-full bg-[#1E2126] overflow-hidden">
        <div className="h-full rounded-full bg-[#5B8FC7]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function DetailModal({ item, onClose }) {
  if (!item) return null;
  const pillBase = "text-[11px] font-mono px-2.5 py-1 rounded-md border";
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
            <div className="flex gap-1.5 flex-wrap">
              <span className={`${pillBase} ${CLASS_COLOR[item.class]}`}>{item.class}</span>
              <span className={`${pillBase} text-[#8B92A0] border-[#2A2F37] bg-[#14171C]`}>
                {CAT_NOUN[item.cat] ?? item.cat}
              </span>
              {item.tier && (
                <span className={`${pillBase} text-[#8B92A0] border-[#2A2F37] bg-[#14171C]`}>{item.tier}</span>
              )}
              {item.cat === "Firearms" && item.ranked && (
                <span className={`${pillBase} text-[#8B92A0] border-[#2A2F37] bg-[#14171C]`}>#{item.rank} of {COUNTS.Firearms}</span>
              )}
            </div>
            <button onClick={onClose} className="w-7 h-7 shrink-0 rounded-md border border-[#2A2F37] bg-[#14171C] flex items-center justify-center text-[#8B92A0] hover:text-[#EDEEF0] transition-colors">
              <X size={14} />
            </button>
          </div>

          {item.icon && (
            <div className="flex justify-center mb-4">
              <ItemArt item={item} className="w-32 h-32 rounded-lg" />
            </div>
          )}

          <h3 className="text-[22px] font-bold text-[#EDEEF0] mb-1" style={{ fontFamily: "'Oswald', sans-serif" }}>{item.name}</h3>
          {item.kind && <div className="text-[12px] font-mono text-[#5B8FC7] mb-3">{item.kind}</div>}
          <p className="text-[13px] text-[#8B92A0] leading-relaxed mb-5">{item.desc}</p>

          {item.stats && (
            <>
              <div className="text-[11px] font-mono tracking-[0.2em] uppercase text-[#5B8FC7] mb-3">
                {item.cat === "Firearms" ? "Combat Stats" : "Effects"}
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
                      <div className="text-[10px] font-mono tracking-[0.15em] uppercase text-[#8B92A0] mb-1">
                        {STAT_LABELS[key] ?? key}
                      </div>
                      <div className="text-[13.5px] font-medium text-[#EDEEF0] leading-relaxed">{value}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          <div className="flex gap-1.5 flex-wrap">
            {item.tags.map((t) => (
              <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#2A2F37] text-[#8B92A0]">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MAIN                                                                */
/* ------------------------------------------------------------------ */
export default function IllegalHelperSite() {
  const [rollCat, setRollCat] = useState("Firearms");
  const [rollTier, setRollTier] = useState("Tier 1");
  const [rollSlots, setRollSlots] = useState(() => Array(8).fill(CATALOG[0]));
  const [spinning, setSpinning] = useState(false);
  const [wonItem, setWonItem] = useState(null);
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
  useEffect(() => () => clearInterval(spinTimer.current), []);

  const trackSummary = useMemo(() => {
    const items = SKILLS[skillTab].items;
    const levels = items.map((s) => s.level);
    return {
      totalSp: items.reduce((n, s) => n + s.sp, 0),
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

  function rollRandom() {
    if (rollPool.length === 0 || spinning) return;
    setSpinning(true);
    setWonItem(null);
    let ticks = 0;
    clearInterval(spinTimer.current);
    spinTimer.current = setInterval(() => {
      ticks++;
      setRollSlots((prev) =>
        prev.map(() => rollPool[Math.floor(Math.random() * rollPool.length)])
      );
      if (ticks > 12) {
        clearInterval(spinTimer.current);
        setSpinning(false);
        setRollSlots((prev) => {
          const finalPrize = prev[Math.floor(Math.random() * prev.length)];
          setWonItem(finalPrize);
          return prev;
        });
      }
    }, 70);
  }

  return (
    <div className="min-h-screen bg-[#0B0D10] text-[#EDEEF0]" style={{ fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
      `}</style>

      <DetailModal item={activeItem} onClose={() => setActiveItem(null)} />
      <WinModal item={wonItem} onClose={() => setWonItem(null)} />

      {/* NAV */}
      <div className="sticky top-0 z-30 backdrop-blur bg-[#0B0D10]/85 border-b border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={`${ASSET_BASE}assets/watermark.png`} alt="The 312 RP" className="w-7 h-7 rounded object-cover" />
            <span className="font-semibold tracking-tight text-[14px]" style={{ fontFamily: "'Oswald', sans-serif" }}>
              THE&nbsp;312&nbsp;<span className="text-[#5B8FC7]">RP</span>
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
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{ backgroundImage: `url('${ASSET_BASE}assets/banner.png')` }}
        />
        {/* fade to bg color so text stays readable, heaviest on the left where copy sits */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10] via-[#0B0D10]/85 to-[#0B0D10]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-transparent to-[#0B0D10]/40" />

        <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-14">
          <h1 className="text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight max-w-2xl" style={{ fontFamily: "'Oswald', sans-serif" }}>
            The 312 Illegal Wiki
          </h1>
          <p className="text-[#8B92A0] mt-5 max-w-lg text-[15px] leading-relaxed">
            Browse the supply drop, check what each skill route unlocks, and look up
            all {COUNTS.Firearms} weapons and {COUNTS.Drugs} products the streets have to offer — before you commit to a run.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <a href="#drop" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#5B8FC7] text-[#0B0D10] text-[13px] font-semibold hover:bg-[#78A5D6] transition-colors">
              <Dice5 size={15} /> Open supply drop
            </a>
            <a href="#catalog" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#2A2F37] text-[13px] font-medium hover:border-[#454b55] transition-colors">
              <Crosshair size={15} /> View catalog
            </a>
            <a href="#skills" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#2A2F37] text-[13px] font-medium hover:border-[#454b55] transition-colors">
              <ChevronRight size={15} /> Skill tree
            </a>
          </div>
        </div>
      </div>

      {/* SUPPLY DROP / ROLL */}
      <div id="drop" className="border-t border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            eyebrow="Random Draw"
            title="Supply Drop"
            desc="Roll against the current tier's pool. Odds are shown by classification — Common through Mythic. Tap any tag for full stats."
            right={
              <div className="flex flex-col items-end gap-2">
                <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                  {CATEGORIES.map((c) => (
                    <button key={c} onClick={() => setRollCat(c)}
                      className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${rollCat === c ? "bg-[#5B8FC7] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                      {c}
                    </button>
                  ))}
                </div>
                {rollCat === "Firearms" && (
                  <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                    {TIERS.map((t) => (
                      <button key={t} onClick={() => setRollTier(t)}
                        className={`px-3 py-1.5 rounded text-[12px] font-medium transition-colors ${rollTier === t ? "bg-[#2A2F37] text-[#EDEEF0]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            }
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-4">
            {rollSlots.map((item, idx) =>
              item ? (
                <EvidenceTag key={idx} item={item} spinning={spinning} onClick={setActiveItem} />
              ) : (
                <div key={idx} className="rounded-md border border-dashed border-[#2A2F37] h-[152px]" />
              )
            )}
          </div>

          <button
            onClick={rollRandom}
            disabled={rollPool.length === 0}
            className="w-full flex items-center justify-center gap-2 py-4 rounded-md bg-[#EDEEF0] text-[#0B0D10] font-semibold text-[14px] tracking-wide hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Dice5 size={17} className={spinning ? "animate-spin" : ""} />
            {rollPool.length === 0 ? "No items in this tier yet" : "ROLL RANDOM"}
          </button>
        </div>
      </div>

      {/* SKILLS */}
      <div id="skills" className="border-t border-[#1E2126]">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            eyebrow="New Roleplayer Helper"
            title="Skill Information"
            desc="Every unlock on all three routes, straight from the server config — the level it opens at, what it costs in skill points, and how many you get to pre-select when you register."
            right={
              <div className="text-[11px] font-mono px-2.5 py-1 rounded border border-[#2A2F37] text-[#8B92A0] flex items-center gap-1.5 h-fit">
                <Shield size={12} /> {Object.keys(SKILLS).length} character paths
              </div>
            }
          />

          <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1 w-fit mb-6">
            {Object.keys(SKILLS).map((tab) => (
              <button key={tab} onClick={() => setSkillTab(tab)}
                className={`px-3.5 py-1.5 rounded text-[12.5px] font-medium transition-colors ${skillTab === tab ? "bg-[#5B8FC7] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                {tab}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-[1fr_280px] gap-5 items-start">
            <div className="rounded-md border border-[#2A2F37] bg-[#0E1013]">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#2A2F37]">
                <span className="text-[13px] font-semibold text-[#EDEEF0]">{skillTab} skill tree</span>
                <span className="text-[11px] font-mono text-[#8B92A0]">{SKILLS[skillTab].items.length} skills · {trackSummary.totalSp} SP total</span>
              </div>
              <div className="divide-y divide-[#1E2126]">
                {SKILLS[skillTab].items.map((s) => (
                  <div key={s.id} className="flex gap-4 px-4 py-4">
                    <div className="shrink-0 w-14 text-center">
                      <div className="text-[9px] font-mono tracking-widest text-[#8B92A0] uppercase">Level</div>
                      <div className="text-2xl font-bold text-[#5B8FC7] leading-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>{s.level}</div>
                      <div className="text-[10px] font-mono text-[#5b6472] mt-0.5">{s.sp} SP</div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-[#EDEEF0]">{s.name}</div>
                      <div className="text-[13px] text-[#8B92A0] mt-0.5 leading-relaxed">{s.desc}</div>
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#2A2F37] text-[#8B92A0]">{s.tag}</span>
                        {SKILL_TRACK_COUNT[s.id] > 1 && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#5B8FC7]/40 text-[#5B8FC7]">
                            On {SKILL_TRACK_COUNT[s.id]} tracks
                          </span>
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
                  ["Pre-select at registration", `${SKILLS[skillTab].max} skills`],
                  ["Skills on this track", `${SKILLS[skillTab].items.length}`],
                  ["Level range", `${trackSummary.minLevel} – ${trackSummary.maxLevel}`],
                  ["SP for the full tree", `${trackSummary.totalSp}`],
                  ["Exclusive to this track", `${trackSummary.exclusive}`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-3 border-b border-[#1E2126] pb-1.5 last:border-0">
                    <span className="text-[11.5px] text-[#8B92A0]">{label}</span>
                    <span className="text-[12px] font-mono text-[#EDEEF0] shrink-0">{value}</span>
                  </div>
                ))}
              </div>
              <div className="rounded border border-[#5B8FC7]/30 bg-[#5B8FC7]/[0.06] p-3">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#5B8FC7] mb-1">Guide note</div>
                <p className="text-[12.5px] text-[#a8adb8] leading-relaxed">{SKILLS[skillTab].note}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CATALOG */}
      <div id="catalog" className="relative border-t border-[#1E2126] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-[position:center_20%] opacity-[0.12]"
          style={{ backgroundImage: `url('${ASSET_BASE}assets/icg_collage_1920x1080.png')` }}
        />
        <div className="absolute inset-0 bg-[#0B0D10]/70" />

        <div className="relative max-w-6xl mx-auto px-6 py-14">
          <SectionLabel
            eyebrow="All Items + Descriptions"
            title="Weapon & Product Catalog"
            desc="Every weapon in the city, with damage, magazine, fire rate, DPS and time to kill where confirmed, plus every product and exactly what it does to you, pulled straight from the server files. Click a card for the full breakdown."
          />

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                {["All", ...CATEGORIES].map((c) => (
                  <button key={c} onClick={() => setCatFilter(c)}
                    className={`px-3.5 py-1.5 rounded text-[12.5px] font-medium transition-colors ${catFilter === c ? "bg-[#5B8FC7] text-[#0B0D10]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex gap-1 bg-[#14171C] border border-[#2A2F37] rounded-md p-1">
                {["All", ...KINDS].map((k) => (
                  <button key={k} onClick={() => setKindFilter(k)}
                    className={`px-3 py-1.5 rounded text-[12.5px] font-medium transition-colors ${kindFilter === k ? "bg-[#2A2F37] text-[#EDEEF0]" : "text-[#8B92A0] hover:text-[#EDEEF0]"}`}>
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
                placeholder="Search items..."
                className="bg-transparent outline-none text-[13px] text-[#EDEEF0] placeholder:text-[#5b6472] w-full"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-6">
            {["All", ...CLASS_ORDER].map((c) => (
              <button key={c} onClick={() => setClassFilter(c)}
                className={`text-[11px] font-mono px-2.5 py-1 rounded border transition-colors ${
                  classFilter === c
                    ? (c === "All" ? "border-[#5B8FC7] text-[#5B8FC7] bg-[#5B8FC7]/10" : `${CLASS_COLOR[c]} bg-white/[0.06]`)
                    : "border-[#2A2F37] text-[#5b6472] hover:text-[#8B92A0]"
                }`}>
                {c === "All" ? "All rarities" : c}
                {c !== "All" && (
                  <span className="ml-1.5 opacity-60">{CATALOG.filter((i) => i.class === c).length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="text-[12px] font-mono text-[#5b6472] mb-4">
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
                <div className="h-28 shrink-0 flex items-center justify-center bg-[#14171C] border-b border-[#2A2F37] overflow-hidden">
                  <ItemArt item={item} fallbackSize={28} className="w-24 h-24" />
                </div>
                <div className="p-4 flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="text-[14px] font-semibold text-[#EDEEF0] leading-tight">{item.name}</span>
                    <span className={`shrink-0 text-[10px] font-mono px-1.5 py-0.5 rounded border ${CLASS_COLOR[item.class]}`}>{item.class}</span>
                  </div>
                  <div className="text-[11px] font-mono text-[#5b6472] mb-2">
                    {item.kind ? [item.kind, item.ranked ? `#${item.rank} overall` : item.tier].filter(Boolean).join(" · ") : `${item.stats?.consume ?? "Product"} · ${item.stats?.duration ?? ""}`}
                  </div>
                  <p className="text-[12.5px] text-[#8B92A0] leading-relaxed mb-3">{item.desc}</p>
                  {/* mt-auto pins the tag row to the bottom so cards in a row line up */}
                  <div className="mt-auto flex gap-1.5 flex-wrap">
                    {item.tags.map((t) => (
                      <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-[#2A2F37] text-[#8B92A0]">{t}</span>
                    ))}
                  </div>
                </div>
              </button>
            ))}
            {filteredCatalog.length === 0 && (
              <div className="col-span-full text-center py-12 text-[#5b6472] text-[13px]">No items match that search.</div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E2126] py-8">
        <div className="max-w-6xl mx-auto px-6 text-[11px] font-mono text-[#5b6472] text-center">
          THE 312 RP — internal helper, not affiliated with Rockstar Games or Take-Two Interactive.
        </div>
      </div>
    </div>
  );
}
