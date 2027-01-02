// ============================================================================
// Dragoncrown World Engine (DimForestRPG): Maps, NPCs, Quests & World Combat
// ============================================================================

(function() {
    const makeSvgArt = (bg,accent,inner) =>
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150">` +
      `<rect width="150" height="150" rx="10" fill="${bg}"/>` +
      `<rect x="4" y="4" width="142" height="142" rx="8" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/>` +
      inner + `</svg>`
    );
    const ART = {
      forest: makeSvgArt("#0f2a17","#3fa35b",
        `<circle cx="48" cy="64" r="24" fill="#1a8a3b"/><circle cx="102" cy="58" r="28" fill="#157030"/><circle cx="75" cy="48" r="26" fill="#23a349"/>` +
        `<rect x="43" y="84" width="10" height="38" fill="#4b3626"/><rect x="70" y="72" width="10" height="50" fill="#593f2b"/><rect x="97" y="82" width="10" height="40" fill="#4b3626"/>` +
        `<rect x="12" y="118" width="126" height="16" rx="4" fill="#0a3818"/>`),
      darkForest: makeSvgArt("#091a0e","#2d6e40",
        `<circle cx="44" cy="62" r="26" fill="#0f5223"/><circle cx="108" cy="64" r="26" fill="#0a3818"/><circle cx="76" cy="46" r="28" fill="#124722"/>` +
        `<rect x="40" y="84" width="9" height="38" fill="#2d2017"/><rect x="71" y="72" width="10" height="50" fill="#241912"/><rect x="103" y="84" width="9" height="38" fill="#2d2017"/>` +
        `<rect x="12" y="118" width="126" height="16" rx="4" fill="#06140a"/>`),
      autumn: makeSvgArt("#2a160a","#ff7f27",
        `<circle cx="45" cy="62" r="24" fill="#ad561b"/><circle cx="105" cy="60" r="26" fill="#d96c1f"/><circle cx="75" cy="46" r="26" fill="#ff7f27"/>` +
        `<rect x="41" y="84" width="9" height="38" fill="#442514"/><rect x="70" y="72" width="10" height="50" fill="#3a1e10"/><rect x="100" y="82" width="10" height="40" fill="#442514"/>` +
        `<rect x="12" y="118" width="126" height="16" rx="4" fill="#592c0e"/>`),
      path: makeSvgArt("#1d1612","#a47153",
        `<path d="M58 18 L92 18 L112 138 L38 138 Z" fill="#784f38"/><path d="M62 24 L88 24 L103 132 L47 132 Z" fill="#8b5e43"/>` +
        `<path d="M10 112 Q30 104 44 112 L44 140 L10 140 Z" fill="#00a2e8"/>`),
      shallowWater: makeSvgArt("#08293b","#00a2e8",
        `<rect x="8" y="80" width="134" height="62" rx="6" fill="#007ab0"/>` +
        `<path d="M16 96 Q40 86 64 96 T112 96 T136 96" fill="none" stroke="#85d7ff" stroke-width="3"/>` +
        `<path d="M22 114 Q48 106 74 114 T128 114" fill="none" stroke="#b8e9ff" stroke-width="2.5"/>` +
        `<circle cx="52" cy="56" r="10" fill="none" stroke="#85d7ff" stroke-width="2.5"/>` +
        `<circle cx="88" cy="40" r="15" fill="none" stroke="#b8e9ff" stroke-width="2.5"/>` +
        `<circle cx="106" cy="64" r="7" fill="none" stroke="#85d7ff" stroke-width="2"/>`),
      chestFallback: makeSvgArt("#2a1c11","#c9a24b",
        `<rect x="28" y="54" width="94" height="60" rx="6" fill="#6b4423" stroke="#c9a24b" stroke-width="4"/>` +
        `<path d="M28 74 L122 74" stroke="#c9a24b" stroke-width="5"/>` +
        `<rect x="65" y="68" width="20" height="22" rx="3" fill="#c9a24b"/>` +
        `<circle cx="75" cy="79" r="3.5" fill="#171a21"/>`),
      beetle: makeSvgArt("#0b1d12","#47a35f",
        `<ellipse cx="75" cy="82" rx="28" ry="34" fill="#1d2b20" stroke="#7ec98f" stroke-width="3"/>` +
        `<circle cx="75" cy="44" r="14" fill="#17231a" stroke="#7ec98f" stroke-width="2.5"/>` +
        `<path d="M47 68 L28 56 M45 84 L24 84 M48 100 L30 112 M103 68 L122 56 M105 84 L126 84 M102 100 L120 112" stroke="#7ec98f" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M66 33 L56 18 M84 33 L94 18" stroke="#c9a24b" stroke-width="3" stroke-linecap="round"/>`),
      moose: makeSvgArt("#111e14","#b58559",
        `<path d="M52 54 L26 24 M38 38 L22 42 M44 45 L38 24 M98 54 L124 24 M112 38 L128 42 M106 45 L112 24" stroke="#d4b48a" stroke-width="5" stroke-linecap="round"/>` +
        `<ellipse cx="75" cy="82" rx="26" ry="34" fill="#6d4a2f" stroke="#b58559" stroke-width="2.5"/>` +
        `<ellipse cx="75" cy="108" rx="18" ry="13" fill="#523620"/>` +
        `<circle cx="65" cy="70" r="3.5" fill="#fff"/><circle cx="85" cy="70" r="3.5" fill="#fff"/>`),
      goblin: makeSvgArt("#24150c","#74c25d",
        `<polygon points="48,68 18,52 44,86" fill="#508c3e"/><polygon points="102,68 132,52 106,86" fill="#508c3e"/>` +
        `<circle cx="75" cy="76" r="30" fill="#62a84c" stroke="#2c4f20" stroke-width="3"/>` +
        `<circle cx="63" cy="72" r="5" fill="#ffcf40"/><circle cx="87" cy="72" r="5" fill="#ffcf40"/>` +
        `<path d="M60 94 L75 88 L90 94" fill="none" stroke="#1b2b14" stroke-width="3.5" stroke-linecap="round"/>` +
        `<polygon points="62,93 66,102 70,91" fill="#fff"/><polygon points="88,93 84,102 80,91" fill="#fff"/>`),
      frostyMongrel: makeSvgArt("#071c2e","#38bdf8",
        `<circle cx="75" cy="76" r="46" fill="none" stroke="#38bdf8" stroke-width="3.5" opacity="0.45"/>` +
        `<polygon points="47,68 15,50 43,87" fill="#c7e6f7" stroke="#38bdf8" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<polygon points="103,68 135,50 107,87" fill="#c7e6f7" stroke="#38bdf8" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<circle cx="75" cy="76" r="30" fill="#e2f3ff" stroke="#38bdf8" stroke-width="3.5"/>` +
        `<path d="M54 58 Q75 48 96 58" fill="none" stroke="#93d5f6" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="63" cy="72" r="5.5" fill="#0ea5e9"/><circle cx="87" cy="72" r="5.5" fill="#0ea5e9"/>` +
        `<circle cx="63" cy="72" r="2.2" fill="#e0f7ff"/><circle cx="87" cy="72" r="2.2" fill="#e0f7ff"/>` +
        `<path d="M59 94 L75 88 L91 94" fill="none" stroke="#1e3a5f" stroke-width="3.5" stroke-linecap="round"/>` +
        `<polygon points="61,93 65,103 69,91" fill="#ffffff" stroke="#38bdf8" stroke-width="1"/><polygon points="89,93 85,103 81,91" fill="#ffffff" stroke="#38bdf8" stroke-width="1"/>`),
      bubbleDragon: makeSvgArt("#072236","#56ccf2",
        `<path d="M36 90 Q24 52 54 44 L66 64 Z" fill="#1e88c7"/><path d="M114 90 Q126 52 96 44 L84 64 Z" fill="#1e88c7"/>` +
        `<ellipse cx="75" cy="88" rx="28" ry="26" fill="#2aa8e0" stroke="#a6ebff" stroke-width="2.5"/>` +
        `<circle cx="75" cy="54" r="18" fill="#32baf5" stroke="#a6ebff" stroke-width="2.5"/>` +
        `<circle cx="68" cy="52" r="3" fill="#fff"/><circle cx="82" cy="52" r="3" fill="#fff"/>` +
        `<circle cx="110" cy="30" r="9" fill="none" stroke="#c8f2ff" stroke-width="2.5"/>` +
        `<circle cx="42" cy="28" r="6" fill="none" stroke="#c8f2ff" stroke-width="2"/>`),
      wildDragon: makeSvgArt("#2b0d0a","#ff5733",
        `<path d="M18 92 L46 34 L66 66 Z" fill="#8f1e14"/><path d="M132 92 L104 34 L84 66 Z" fill="#8f1e14"/>` +
        `<ellipse cx="75" cy="92" rx="28" ry="28" fill="#c0392b" stroke="#ff9966" stroke-width="2.5"/>` +
        `<polygon points="56,64 75,32 94,64" fill="#d9452e" stroke="#ffb38a" stroke-width="2"/>` +
        `<circle cx="67" cy="54" r="3.5" fill="#ffe066"/><circle cx="83" cy="54" r="3.5" fill="#ffe066"/>`),
      frostArmor: makeSvgArt("#072236","#56ccf2",
        `<path d="M45 34 L62 24 L88 24 L105 34 L120 56 L102 70 L96 58 L96 122 L54 122 L54 58 L48 70 L30 56 Z" fill="#1e88c7" stroke="#a6ebff" stroke-width="3"/>` +
        `<path d="M75 34 L75 112 M56 64 L94 64" stroke="#c8f2ff" stroke-width="2.5"/>` +
        `<circle cx="75" cy="64" r="6" fill="#e0f7ff"/>`),
      frostShield: makeSvgArt("#072236","#56ccf2",
        `<path d="M75 22 L116 38 L112 86 C108 108 92 122 75 130 C58 122 42 108 38 86 L34 38 Z" fill="#1e88c7" stroke="#a6ebff" stroke-width="3"/>` +
        `<path d="M75 34 L75 116 M48 70 L102 70" stroke="#c8f2ff" stroke-width="3"/>` +
        `<circle cx="75" cy="70" r="8" fill="#56ccf2" stroke="#e0f7ff" stroke-width="2"/>`),
      leader: makeSvgArt("#121a28","#c9a24b",
        `<circle cx="75" cy="50" r="22" fill="#2c3e5e" stroke="#c9a24b" stroke-width="3"/>` +
        `<path d="M40 124 C40 88 110 88 110 124 Z" fill="#26354f" stroke="#c9a24b" stroke-width="3"/>`),
      smallWolf: makeSvgArt("#16231a","#9aa5b1",
        `<polygon points="48,54 38,24 62,44" fill="#6b7280"/><polygon points="102,54 112,24 88,44" fill="#6b7280"/>` +
        `<ellipse cx="75" cy="76" rx="30" ry="26" fill="#7c8594" stroke="#cbd5e1" stroke-width="2.5"/>` +
        `<polygon points="62,84 88,84 75,108" fill="#4b5563"/><circle cx="75" cy="105" r="4" fill="#111"/>` +
        `<circle cx="62" cy="70" r="4" fill="#ffd166"/><circle cx="88" cy="70" r="4" fill="#ffd166"/>` +
        `<polygon points="67,96 71,104 75,96" fill="#fff"/><polygon points="83,96 79,104 75,96" fill="#fff"/>`),
      thornedVine: makeSvgArt("#211226","#c084fc",
        `<path d="M30 130 Q48 80 75 75 T120 26" fill="none" stroke="#4c8c4a" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M118 128 Q86 88 75 75 T32 30" fill="none" stroke="#366e35" stroke-width="8" stroke-linecap="round"/>` +
        `<polygon points="56,64 42,56 52,74" fill="#d8b4fe"/><polygon points="94,54 108,46 98,64" fill="#d8b4fe"/>` +
        `<polygon points="64,102 48,108 60,114" fill="#d8b4fe"/><polygon points="90,94 106,102 92,106" fill="#d8b4fe"/>` +
        `<circle cx="75" cy="75" r="11" fill="#7e22ce" stroke="#e9d5ff" stroke-width="2.5"/>`),
      longthornPlant: makeSvgArt("#1b0b21","#e879f9",
        `<path d="M26 132 Q42 86 75 84 T124 30" fill="none" stroke="#3f6212" stroke-width="10" stroke-linecap="round"/>` +
        `<path d="M124 132 Q108 86 75 84 T26 30" fill="none" stroke="#365314" stroke-width="10" stroke-linecap="round"/>` +
        `<circle cx="75" cy="68" r="30" fill="#581c87" stroke="#f0abfc" stroke-width="3.5"/>` +
        `<polygon points="75,20 84,42 66,42" fill="#f0abfc"/><polygon points="32,68 50,58 50,78" fill="#f0abfc"/><polygon points="118,68 100,58 100,78" fill="#f0abfc"/>` +
        `<circle cx="64" cy="64" r="5" fill="#fde047"/><circle cx="86" cy="64" r="5" fill="#fde047"/>` +
        `<path d="M60 82 Q75 94 90 82" fill="none" stroke="#f5d0fe" stroke-width="3.5"/>`),
      tcCrossway: makeSvgArt("#24142b","#a362b0",
        `<rect x="58" y="14" width="34" height="122" fill="#6b3d75"/><rect x="14" y="58" width="122" height="34" fill="#6b3d75"/>` +
        `<circle cx="42" cy="42" r="10" fill="#441f45"/><circle cx="108" cy="108" r="12" fill="#441f45"/>`),
      tcRidge: makeSvgArt("#2e1516","#b36667",
        `<polygon points="14,132 54,48 92,132" fill="#7a3e40"/><polygon points="62,132 102,38 138,132" fill="#994f51"/>` +
        `<rect x="12" y="120" width="126" height="16" fill="#4d2224"/>`),
      tcPortalBlue: makeSvgArt("#072236","#00a2e8",
        `<circle cx="75" cy="75" r="42" fill="#005b82" stroke="#56ccf2" stroke-width="4"/>` +
        `<circle cx="75" cy="75" r="24" fill="#00a2e8" stroke="#c8f2ff" stroke-width="3"/>`),
      tcPortalDunes: makeSvgArt("#2b1c11","#b97a57",
        `<path d="M12 104 Q48 70 86 98 T138 90 L138 138 L12 138 Z" fill="#b97a57"/>` +
        `<circle cx="104" cy="44" r="18" fill="#f4b96b"/>`),
      tcPortalRm: makeSvgArt("#2b0d0e","#883234",
        `<polygon points="18,130 62,36 106,130" fill="#6b2325"/><polygon points="68,130 104,50 136,130" fill="#883234"/>` +
        `<circle cx="75" cy="88" r="16" fill="#ff5733" opacity="0.75"/>`),
      rmPortalSwamp: makeSvgArt("#0d231b","#34d399",
        `<rect x="12" y="106" width="126" height="32" rx="6" fill="#133829"/>` +
        `<ellipse cx="75" cy="116" rx="46" ry="12" fill="#1d5940"/>` +
        `<path d="M36 112 Q32 68 50 44 Q58 58 52 112 Z" fill="#234d36"/><path d="M114 112 Q118 64 98 40 Q92 56 98 112 Z" fill="#1e4230"/>` +
        `<ellipse cx="75" cy="76" rx="22" ry="30" fill="#10b981" opacity="0.32"/><ellipse cx="75" cy="76" rx="13" ry="20" fill="#6ee7b7" opacity="0.68"/>` +
        `<circle cx="62" cy="56" r="3" fill="#a7f3d0"/><circle cx="90" cy="64" r="2.5" fill="#a7f3d0"/>`),
      rmPortalSpiked: makeSvgArt("#1b1721","#a1a1aa",
        `<polygon points="6,138 36,68 62,138" fill="#3f3f46"/><polygon points="88,138 116,58 144,138" fill="#3f3f46"/>` +
        `<polygon points="28,138 56,28 84,138" fill="#52525b"/><polygon points="64,138 96,18 128,138" fill="#27272a"/>` +
        `<polygon points="56,28 49,54 63,54" fill="#d4d4d8"/><polygon points="96,18 89,48 103,48" fill="#e4e4e7"/>` +
        `<polygon points="20,138 26,96 32,138" fill="#991b1b"/><polygon points="118,138 124,92 130,138" fill="#991b1b"/>` +
        `<polygon points="69,138 75,88 81,138" fill="#b91c1c"/>` +
        `<ellipse cx="75" cy="108" rx="18" ry="22" fill="#f87171" opacity="0.30"/>` +
        `<ellipse cx="75" cy="108" rx="10" ry="14" fill="#fca5a5" opacity="0.58"/>`),
      dunesOlive: makeSvgArt("#2b2616","#b9ab75",
        `<path d="M8 106 Q46 76 86 98 T142 92 L142 142 L8 142 Z" fill="#9c8f5e"/>` +
        `<path d="M8 122 Q52 104 96 118 T142 114 L142 142 L8 142 Z" fill="#786c43"/>` +
        `<circle cx="110" cy="40" r="16" fill="#fde68a" opacity="0.85"/>`),
      dunesOrange: makeSvgArt("#331c0d","#ee8a43",
        `<path d="M8 102 Q48 64 92 94 T142 84 L142 142 L8 142 Z" fill="#d97732"/>` +
        `<path d="M8 122 Q56 96 102 116 T142 112 L142 142 L8 142 Z" fill="#a8531b"/>` +
        `<circle cx="42" cy="40" r="18" fill="#fbbf24" opacity="0.9"/>`),
      dunesBrown: makeSvgArt("#24150b","#a66335",
        `<polygon points="10,136 42,58 76,136" fill="#7a4522"/><polygon points="64,136 104,44 142,136" fill="#96562b"/>` +
        `<rect x="8" y="122" width="134" height="20" fill="#542e16"/>`),
      dunesPeach: makeSvgArt("#2e2118","#ebc6ae",
        `<path d="M8 104 Q54 88 98 102 T142 96 L142 142 L8 142 Z" fill="#cfa68c"/>` +
        `<path d="M8 122 Q50 112 96 122 T142 118 L142 142 L8 142 Z" fill="#ab8268"/>` +
        `<circle cx="112" cy="36" r="14" fill="#fef3c7"/>`),
      scorpion: makeSvgArt("#2b170b","#f59e0b",
        `<path d="M98 92 C122 86 128 52 106 38 C98 33 90 38 94 46" fill="none" stroke="#d97706" stroke-width="9" stroke-linecap="round"/>` +
        `<polygon points="90,42 78,44 88,52" fill="#a3e635"/>` +
        `<ellipse cx="72" cy="92" rx="26" ry="18" fill="#92400e" stroke="#f59e0b" stroke-width="2.5"/>` +
        `<path d="M50 86 C30 78 24 62 34 52 M34 52 L24 44 M34 52 L44 46" fill="none" stroke="#d97706" stroke-width="5" stroke-linecap="round"/>` +
        `<path d="M52 96 C34 104 28 116 38 124 M38 124 L28 128 M38 124 L46 130" fill="none" stroke="#b45309" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="56" cy="88" r="2.8" fill="#fde047"/><circle cx="56" cy="96" r="2.8" fill="#fde047"/>`),
      vulture: makeSvgArt("#231914","#d6c7ad",
        `<path d="M16 58 Q46 30 74 68 Q104 30 134 58 L114 84 L75 78 L36 84 Z" fill="#3f3f46" stroke="#71717a" stroke-width="2.5"/>` +
        `<ellipse cx="75" cy="88" rx="20" ry="26" fill="#27272a" stroke="#d6c7ad" stroke-width="2"/>` +
        `<path d="M66 64 Q75 46 84 64" fill="#fca5a5" stroke="#991b1b" stroke-width="2"/>` +
        `<circle cx="75" cy="54" r="11" fill="#e29587" stroke="#7f1d1d" stroke-width="2"/>` +
        `<path d="M75 56 L88 62 L74 64 Z" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>` +
        `<circle cx="72" cy="52" r="2.5" fill="#111"/>`),
      sandGoblin: makeSvgArt("#29160a","#c27c44",
        `<polygon points="46,68 18,52 44,86" fill="#8a7339"/><polygon points="104,68 132,52 106,86" fill="#8a7339"/>` +
        `<circle cx="75" cy="76" r="29" fill="#a38743" stroke="#4a3b18" stroke-width="3"/>` +
        `<path d="M46 58 Q75 42 104 58 L100 68 Q75 58 50 68 Z" fill="#b45309" stroke="#451a03" stroke-width="2"/>` +
        `<circle cx="63" cy="74" r="4.5" fill="#ef4444"/><circle cx="87" cy="74" r="4.5" fill="#ef4444"/>` +
        `<path d="M61 95 L75 89 L89 95" fill="none" stroke="#291d0a" stroke-width="3.5" stroke-linecap="round"/>` +
        `<polygon points="64,94 67,102 71,92" fill="#fff"/><polygon points="86,94 83,102 79,92" fill="#fff"/>`),
      centaur: makeSvgArt("#261b12","#c89d66",
        `<ellipse cx="76" cy="104" rx="34" ry="18" fill="#7c4a26" stroke="#452611" stroke-width="2.5"/>` +
        `<rect x="50" y="114" width="7" height="24" fill="#5c351a"/><rect x="94" y="114" width="7" height="24" fill="#5c351a"/>` +
        `<path d="M58 92 L58 60 L82 60 L82 92 Z" fill="#c89666" stroke="#452611" stroke-width="2"/>` +
        `<circle cx="70" cy="44" r="14" fill="#d9aa7c" stroke="#452611" stroke-width="2"/>` +
        `<path d="M56 42 Q70 24 84 42 L86 58 L78 52 L62 52 L54 58 Z" fill="#3f2616"/>` +
        `<path d="M86 30 L122 108" stroke="#d4a359" stroke-width="4" stroke-linecap="round"/><polygon points="82,22 92,28 84,36" fill="#cbd5e1"/>`),
      hyena: makeSvgArt("#261c12","#d6b888",
        `<circle cx="52" cy="44" r="12" fill="#9c7c54" stroke="#4a3720" stroke-width="2.5"/>` +
        `<circle cx="98" cy="44" r="12" fill="#9c7c54" stroke="#4a3720" stroke-width="2.5"/>` +
        `<ellipse cx="75" cy="76" rx="30" ry="28" fill="#b89566" stroke="#4a3720" stroke-width="2.5"/>` +
        `<circle cx="58" cy="62" r="4" fill="#5c4326"/><circle cx="92" cy="64" r="4.5" fill="#5c4326"/>` +
        `<ellipse cx="75" cy="94" rx="16" ry="12" fill="#3b2b1a"/>` +
        `<circle cx="63" cy="70" r="4" fill="#fde047"/><circle cx="87" cy="70" r="4" fill="#fde047"/>` +
        `<polygon points="66,98 70,108 74,98" fill="#fff"/><polygon points="84,98 80,108 76,98" fill="#fff"/>`),
      thief: makeSvgArt("#1f1512","#e07a5f",
        `<path d="M42 132 C44 96 106 96 108 132 Z" fill="#3b2d2a" stroke="#111" stroke-width="2.5"/>` +
        `<circle cx="75" cy="62" r="24" fill="#d4a373" stroke="#291d14" stroke-width="2.5"/>` +
        `<path d="M48 64 Q75 56 102 64 L100 84 Q75 94 50 84 Z" fill="#7c2d12" stroke="#291108" stroke-width="2"/>` +
        `<path d="M48 52 Q75 30 102 52 L98 40 Q75 24 52 40 Z" fill="#451a03"/>` +
        `<circle cx="65" cy="58" r="3.2" fill="#111"/><circle cx="85" cy="58" r="3.2" fill="#111"/>` +
        `<path d="M104 98 L128 62" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>`),
      rmAsh: makeSvgArt("#22191c","#8c3b36",
        `<polygon points="10,124 46,56 84,124" fill="#4a373a"/><polygon points="56,124 102,42 142,124" fill="#3a292d"/>` +
        `<rect x="10" y="120" width="130" height="16" rx="4" fill="#2b1e21"/>`),
      rmLava: makeSvgArt("#2e0f0a","#f97316",
        `<polygon points="12,122 50,48 92,122" fill="#451a1a"/><polygon points="72,122 114,42 142,122" fill="#5c211a"/>` +
        `<path d="M12 118 Q48 106 80 118 T138 116 L138 136 L12 136 Z" fill="#ea580c"/><path d="M24 124 Q70 116 126 124" stroke="#fde047" stroke-width="3" fill="none"/>`),
      ashHound: makeSvgArt("#241517","#ef4444",
        `<ellipse cx="76" cy="92" rx="34" ry="20" fill="#473c40"/><circle cx="102" cy="70" r="16" fill="#574a4f"/>` +
        `<polygon points="94,56 98,42 106,56" fill="#3b3135"/><circle cx="108" cy="68" r="3" fill="#f97316"/>` +
        `<path d="M44 86 Q28 74 22 92" stroke="#f97316" stroke-width="4" fill="none"/>`),
      basaltImp: makeSvgArt("#241214","#fb923c",
        `<circle cx="75" cy="62" r="22" fill="#7c2d12"/><polygon points="58,46 50,26 68,42" fill="#334155"/><polygon points="92,46 100,26 82,42" fill="#334155"/>` +
        `<circle cx="67" cy="60" r="3.5" fill="#fde047"/><circle cx="83" cy="60" r="3.5" fill="#fde047"/>` +
        `<rect x="56" y="84" width="38" height="36" rx="10" fill="#5c2214"/>`),
      magmaBeetle: makeSvgArt("#29100c","#f97316",
        `<ellipse cx="75" cy="84" rx="38" ry="28" fill="#3f2422" stroke="#f97316" stroke-width="3"/>` +
        `<path d="M48 76 Q75 64 102 76 M52 94 Q75 84 98 94" stroke="#fb923c" stroke-width="3" fill="none"/>` +
        `<circle cx="64" cy="64" r="3" fill="#fde047"/><circle cx="86" cy="64" r="3" fill="#fde047"/>`),
      cinderCultist: makeSvgArt("#1d0e17","#c084fc",
        `<path d="M75 24 L42 126 L108 126 Z" fill="#451a2b" stroke="#f97316" stroke-width="2"/>` +
        `<circle cx="75" cy="58" r="14" fill="#170b12"/><circle cx="70" cy="57" r="2.5" fill="#f97316"/><circle cx="80" cy="57" r="2.5" fill="#f97316"/>`),
      obsidianSentinel: makeSvgArt("#14121c","#a855f7",
        `<rect x="46" y="42" width="58" height="78" rx="8" fill="#1e1b2e" stroke="#c084fc" stroke-width="3"/>` +
        `<rect x="58" y="56" width="34" height="10" rx="3" fill="#f97316"/><polygon points="75,76 86,92 75,108 64,92" fill="#ef4444"/>`),
      rmNpcKael: makeSvgArt("#1e1b24","#c9a24b",
        `<circle cx="75" cy="56" r="18" fill="#e5c3a3"/><path d="M52 50 Q75 30 98 50" fill="#52525b"/>` +
        `<rect x="52" y="76" width="46" height="46" rx="8" fill="#7c2d12"/>`),
      rmNpcHungerer: makeSvgArt("#16070b","#dc2626",
        `<circle cx="75" cy="76" r="56" fill="#991b1b" opacity="0.22"/><circle cx="75" cy="76" r="44" fill="#dc2626" opacity="0.24"/>` +
        `<path d="M36 126 Q42 74 54 68 L96 68 Q108 74 114 126 Q95 118 75 126 Q55 118 36 126 Z" fill="#1f1b24" stroke="#7f1d1d" stroke-width="2"/>` +
        `<path d="M58 72 L75 104 L92 72" fill="#450a0a"/>` +
        `<path d="M49 74 Q46 32 75 26 Q104 32 101 74 L95 92 Q89 74 87 62 L63 62 Q61 74 55 92 Z" fill="#eab308"/>` +
        `<circle cx="75" cy="54" r="16" fill="#f3dfc8"/>` +
        `<path d="M56 50 Q62 32 75 34 Q88 32 94 50 Q84 40 75 43 Q66 40 56 50 Z" fill="#fde047"/>` +
        `<ellipse cx="69" cy="54" rx="3.2" ry="1.8" fill="#ff1e38"/><ellipse cx="81" cy="54" rx="3.2" ry="1.8" fill="#ff1e38"/>` +
        `<circle cx="69" cy="54" r="1" fill="#ffd6dc"/><circle cx="81" cy="54" r="1" fill="#ffd6dc"/>` +
        `<path d="M69 62 Q75 66 81 62" fill="none" stroke="#991b1b" stroke-width="1.6"/>` +
        `<path d="M32 52 Q36 38 42 48 M118 52 Q114 38 108 48 M28 84 Q34 72 38 82 M122 84 Q116 72 112 82" fill="none" stroke="#ef4444" stroke-width="2.2" opacity="0.75"/>`),
      rmNpcVexa: makeSvgArt("#211126","#f97316",
        `<circle cx="75" cy="56" r="17" fill="#ebd2be"/><path d="M50 56 Q75 24 100 56" fill="#7e22ce"/>` +
        `<rect x="52" y="76" width="46" height="46" rx="8" fill="#581c87"/><circle cx="104" cy="68" r="9" fill="#f97316"/>`),
      rmNpcDorin: makeSvgArt("#241914","#eab308",
        `<circle cx="75" cy="56" r="18" fill="#d9b292"/><rect x="58" y="64" width="34" height="18" rx="6" fill="#78350f"/>` +
        `<rect x="50" y="78" width="50" height="44" rx="6" fill="#3f3f46"/>`),
      serpentOfSands: makeSvgArt("#1c1a0a","#a3e635",
        `<path d="M24 128 C26 98 62 114 76 92 C90 70 52 54 74 34 C94 18 120 34 114 58" fill="none" stroke="#4d7c0f" stroke-width="16" stroke-linecap="round"/>` +
        `<path d="M24 128 C26 98 62 114 76 92 C90 70 52 54 74 34 C94 18 120 34 114 58" fill="none" stroke="#a3e635" stroke-width="6" stroke-dasharray="6 8" stroke-linecap="round"/>` +
        `<ellipse cx="108" cy="58" rx="18" ry="13" fill="#3f6212" stroke="#bef264" stroke-width="2.5"/>` +
        `<circle cx="104" cy="54" r="3.5" fill="#fde047"/><circle cx="116" cy="54" r="3.5" fill="#fde047"/>` +
        `<path d="M122 64 L136 70 M131 68 L138 64 M131 68 L135 76" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round"/>`),
      ruulMummy: makeSvgArt("#21170e","#e5c07b",
        `<rect x="48" y="36" width="54" height="92" rx="18" fill="#d6c7ad" stroke="#4a3f2d" stroke-width="2.5"/>` +
        `<path d="M48 54 L102 48 M48 68 L102 74 M48 86 L102 82 M48 102 L102 108 M48 118 L102 114" stroke="#8c7a5b" stroke-width="3"/>` +
        `<rect x="56" y="52" width="38" height="14" rx="4" fill="#1a1410"/>` +
        `<circle cx="66" cy="59" r="4" fill="#22c55e"/><circle cx="84" cy="59" r="4" fill="#22c55e"/>` +
        `<path d="M52 34 L75 18 L98 34 Z" fill="#ca8a04" stroke="#713f12" stroke-width="2"/>`),
      mosshideTroll: makeSvgArt("#122114","#65a30d",
        `<ellipse cx="75" cy="88" rx="38" ry="36" fill="#3f6212" stroke="#a3e635" stroke-width="2.5"/>` +
        `<circle cx="75" cy="52" r="22" fill="#4d7c0f" stroke="#a3e635" stroke-width="2.5"/>` +
        `<circle cx="66" cy="48" r="3.5" fill="#fde047"/><circle cx="84" cy="48" r="3.5" fill="#fde047"/>` +
        `<polygon points="63,62 67,54 71,62" fill="#f5f5f4"/><polygon points="87,62 83,54 79,62" fill="#f5f5f4"/>`),
      swampMire: makeSvgArt("#1b1624","#7e6896",
        `<ellipse cx="75" cy="112" rx="58" ry="18" fill="#2e2438"/><ellipse cx="75" cy="108" rx="42" ry="11" fill="#4d3d5e" opacity="0.7"/>` +
        `<path d="M36 108 Q30 62 46 38 Q56 58 50 108 Z" fill="#2f4a39"/><path d="M112 108 Q118 64 100 40 Q92 60 98 108 Z" fill="#263c2e"/>` +
        `<circle cx="52" cy="74" r="14" fill="#6b5e7a" opacity="0.35"/><circle cx="96" cy="70" r="18" fill="#7c6f8c" opacity="0.3"/>`),
      swampEmber: makeSvgArt("#241318","#f97316",
        `<ellipse cx="75" cy="114" rx="58" ry="18" fill="#3a1c22"/><ellipse cx="75" cy="110" rx="40" ry="10" fill="#ea580c" opacity="0.45"/>` +
        `<circle cx="62" cy="86" r="6" fill="#fb923c" opacity="0.8"/><circle cx="88" cy="76" r="5" fill="#fde047" opacity="0.75"/><circle cx="75" cy="64" r="14" fill="#f97316" opacity="0.22"/>`),
      giantBeetle: makeSvgArt("#18231c","#84cc16",
        `<ellipse cx="75" cy="88" rx="40" ry="26" fill="#365314" stroke="#a3e635" stroke-width="2.5"/>` +
        `<ellipse cx="75" cy="60" rx="22" ry="16" fill="#1a2e05" stroke="#84cc16" stroke-width="2"/>` +
        `<path d="M56 48 L44 30 M94 48 L106 30" stroke="#bef264" stroke-width="3.5" stroke-linecap="round"/>` +
        `<circle cx="67" cy="58" r="3" fill="#fde047"/><circle cx="83" cy="58" r="3" fill="#fde047"/>`),
      zombieSoldier: makeSvgArt("#1a1824","#a78bfa",
        `<rect x="52" y="68" width="46" height="52" rx="8" fill="#4b5563" stroke="#9ca3af" stroke-width="2"/>` +
        `<circle cx="75" cy="48" r="20" fill="#6d8a64" stroke="#1f2937" stroke-width="2"/>` +
        `<circle cx="68" cy="46" r="3" fill="#e879f9"/><circle cx="82" cy="46" r="3" fill="#e879f9"/>` +
        `<path d="M104 42 L116 96" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>`),
      fieryOoze: makeSvgArt("#291418","#fb923c",
        `<path d="M34 112 C32 76 48 48 75 46 C102 48 118 76 116 112 Q75 124 34 112 Z" fill="#ea580c" stroke="#fde047" stroke-width="2.5"/>` +
        `<path d="M46 106 C48 80 58 62 75 60 C92 62 102 80 104 106 Z" fill="#f97316"/>` +
        `<circle cx="63" cy="82" r="4.5" fill="#fef08a"/><circle cx="87" cy="82" r="4.5" fill="#fef08a"/>`),
      npcLucina: makeSvgArt("#15241c","#86efac",
        `<path d="M46 124 C48 86 58 72 75 72 C92 72 102 86 104 124 Z" fill="#2d6a3e"/>` +
        `<circle cx="75" cy="52" r="19" fill="#d9f99d" stroke="#15803d" stroke-width="2"/>` +
        `<path d="M54 44 Q75 24 96 44" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round"/>` +
        `<circle cx="69" cy="52" r="2.5" fill="#14532d"/><circle cx="81" cy="52" r="2.5" fill="#14532d"/>`),
      npcArod: makeSvgArt("#181924","#cbd5e1",
        `<path d="M44 124 L56 72 L94 72 L106 124 Z" fill="#475569" stroke="#94a3b8" stroke-width="2"/>` +
        `<circle cx="75" cy="50" r="18" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>` +
        `<path d="M52 44 L75 18 L98 44 Z" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>` +
        `<circle cx="69" cy="50" r="2.5" fill="#38bdf8"/><circle cx="81" cy="50" r="2.5" fill="#38bdf8"/>`),
      sirGrumdor: makeSvgArt("#2b0f0a","#fb923c",
        `<circle cx="75" cy="72" r="44" fill="#ea580c" opacity="0.28"/>` +
        `<path d="M42 122 L52 62 L75 34 L98 62 L108 122 Z" fill="#9a3412" stroke="#fb923c" stroke-width="2.5"/>` +
        `<path d="M56 116 L63 68 L75 48 L87 68 L94 116 Z" fill="#f97316"/>` +
        `<circle cx="66" cy="70" r="4" fill="#fef08a"/><circle cx="84" cy="70" r="4" fill="#fef08a"/>`)
    };
    const ASSETS = {
      chest: "watermarked_img_5463665770696121016.jpg",
      frostDagger: "watermarked_img_15204473082659440721.jpg"
    };
    const ITEMS = {
      wooden_sword: {id: "wooden_sword",name: "Wooden Sword",icon: "🗡️",slot: "mainHand",offhandEligible: false,rarity: "common",sellPrice: 20,atk: 1,frostAtk: 0,def: 0,hp: 0 },
      frost_dagger: {id: "frost_dagger",name: "Frost Dagger",icon: "❄️",slot: "weapon",offhandEligible: true,rarity: "rare",sellPrice: 95,atk: 3,frostAtk: 2,def: 0,hp: 0,img: ASSETS.frostDagger },
      buckler_shield: {id: "buckler_shield",name: "Timber Shield",icon: "🛡️",slot: "offHand",offhandEligible: true,rarity: "common",sellPrice: 25,atk: 0,frostAtk: 0,def: 1,hp: 3 },
      leather_helm: {id: "leather_helm",name: "Leather Helm",icon: "🪖",slot: "head",offhandEligible: false,rarity: "uncommon",sellPrice: 35,atk: 0,frostAtk: 0,def: 1,hp: 2 },
      leather_tunic: {id: "leather_tunic",name: "Leather Tunic",icon: "🧥",slot: "chest",offhandEligible: false,rarity: "uncommon",sellPrice: 35,atk: 0,frostAtk: 0,def: 1,hp: 4 },
      leather_shoes: {id: "leather_shoes",name: "Leather Shoes",icon: "👢",slot: "feet",offhandEligible: false,rarity: "uncommon",sellPrice: 30,atk: 0,frostAtk: 0,def: 1,hp: 2 },
      frost_armor: {id: "frost_armor",name: "Frost Armor",icon: "🧊",slot: "chest",offhandEligible: false,rarity: "rare",sellPrice: 110,atk: 0,frostAtk: 0,def: 4,hp: 8,img: ART.frostArmor },
      frost_shield: {id: "frost_shield",name: "Frost Shield",icon: "💠",slot: "offHand",offhandEligible: true,rarity: "rare",sellPrice: 100,atk: 0,frostAtk: 0,def: 3,hp: 6,img: ART.frostShield },
      dragon_whip: {id: "dragon_whip",name: "Dragon Whip",icon: "🐉",slot: "mainHand",offhandEligible: false,rarity: "rare",sellPrice: 120,atk: 3,frostAtk: 0,def: 0,hp: 0,dragonSlayer: true,bonusNote: "(2x dmg vs dragons)" },
      mossweave_hood: {id: "mossweave_hood",name: "Mossweave Hood",icon: "🌿",slot: "head",offhandEligible: false,rarity: "rare",sellPrice: 90,atk: 0,frostAtk: 0,def: 2,hp: 5 },
      chest_of_dim_courage: {id: "chest_of_dim_courage",name: "Chest of Dim Courage",icon: "🦺",slot: "chest",offhandEligible: false,rarity: "rare",sellPrice: 85,atk: 0,frostAtk: 0,def: 4,hp: 10 },
      boots_of_evergreen: {id: "boots_of_evergreen",name: "Boots of Evergreen",icon: "🥾",slot: "feet",offhandEligible: false,rarity: "rare",sellPrice: 80,atk: 0,frostAtk: 0,def: 2,hp: 5 },
      mossgrip_gloves: {id: "mossgrip_gloves",name: "Mossgrip Gloves",icon: "🧤",slot: "gloves",offhandEligible: false,rarity: "rare",sellPrice: 85,atk: 0,frostAtk: 0,def: 1,hp: 2,critChance: 0.01,bonusNote: "(1% crit chance)" },
      bramblehide_helm: {id: "bramblehide_helm",name: "Bramblehide Helm",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 5,rarity: "rare",sellPrice: 95,atk: 0,frostAtk: 0,def: 2,hp: 5 },
      vineweave_jerkin: {id: "vineweave_jerkin",name: "Vineweave Jerkin",icon: "🧥",slot: "chest",offhandEligible: false,reqLevel: 5,rarity: "rare",sellPrice: 105,atk: 0,frostAtk: 0,def: 4,hp: 10 },
      goblin_lords_helm: {id: "goblin_lords_helm",name: "The Goblin Lord's Helm",icon: "👑",slot: "head",offhandEligible: false,reqLevel: 5,rarity: "rare",sellPrice: 240,atk: 0,frostAtk: 0,def: 3,hp: 7,dodgeChance: 0.01,bonusNote: "(1% chance to dodge)" },
      goblin_lords_boots: {id: "goblin_lords_boots",name: "The Goblin Lord's Boots",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 5,rarity: "rare",sellPrice: 220,atk: 0,frostAtk: 0,def: 3,hp: 7,crownGainPct: 2,bonusNote: "(+2% crown gain)" },
      thornbarks_sword: {id: "thornbarks_sword",name: "Thornbark's Sword",icon: "🗡️",slot: "mainHand",offhandEligible: false,reqLevel: 5,rarity: "rare",sellPrice: 280,atk: 5,frostAtk: 0,def: 1,hp: 4,doubleAttackChance: 0.02,bonusNote: "(2% chance of double attack)" },
      thornbarks_shield: {id: "thornbarks_shield",name: "Thornbark's Shield",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 5,rarity: "rare",sellPrice: 270,atk: 0,frostAtk: 0,def: 4,hp: 10,fullBlockChance: 0.01,bonusNote: "(1% Phys block)" },
      the_dune_burden: {id: "the_dune_burden",name: "The Dune Burden",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 15,rarity: "rare",sellPrice: 130,atk: 0,frostAtk: 0,def: 2,hp: 5,dodgeChance: 0.01,bonusNote: "(1% chance to dodge)" },
      sandfire: {id: "sandfire",name: "Sandfire",icon: "🔥",slot: "necklace",offhandEligible: false,reqLevel: 15,rarity: "rare",sellPrice: 145,atk: 2,frostAtk: 0,fireAtk: 2,def: 0,hp: 0 },
      vulture_chestplate: {id: "vulture_chestplate",name: "Vulture Chestplate",icon: "🦺",slot: "chest",offhandEligible: false,reqLevel: 15,rarity: "rare",sellPrice: 100,atk: 0,frostAtk: 0,def: 8,hp: 20,lifestealChance: 0.05,lifestealAmt: 10,bonusNote: "(5% chance to steal 10 HP)" },
      skull_of_bones: {id: "skull_of_bones",name: "Skull of Bones",icon: "💀",slot: "head",offhandEligible: false,reqLevel: 15,rarity: "rare",sellPrice: 100,atk: 0,frostAtk: 0,def: 4,hp: 10,stunChance: 0.01,bonusNote: "(1% chance to stun 1 turn)" },
      glaives_of_ahrmatus: {id: "glaives_of_ahrmatus",name: "The Glaives of Ahrmatus",icon: "⚔️",slot: "mainHand",offhandEligible: false,twoHanded: true,reqLevel: 25,rarity: "mythic",sellPrice: 1800,atk: 56,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 0,adaptiveAtk: 24,def: 0,hp: 0,dodgeChance: 0.10,fullBlockChance: 0.02,doubleAttackChance: 0.12,bonusNote: "(2H · +24 Adaptive Elem · 12% double · 2% Phys block · 10% dodge)" },
      frostfang_sovereign: {id: "frostfang_sovereign",name: "Frostfang, Blade of the Sovereign",icon: "❄️",slot: "mainHand",offhandEligible: false,reqLevel: 15,rarity: "epic",sellPrice: 1000,atk: 18,frostAtk: 7,fireAtk: 0,holyAtk: 0,poisonAtk: 0,def: 0,hp: 4,doubleAttackChance: 0.08,bonusNote: "(8% chance of double attack)" },
      aegis_of_the_dawn: {id: "aegis_of_the_dawn",name: "Aegis of the Dawn",icon: "☀️",slot: "offHand",offhandEligible: true,reqLevel: 15,rarity: "epic",sellPrice: 1000,atk: 0,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 0,def: 11,hp: 28,fullBlockChance: 0.02,bonusNote: "(2% Phys block)" },
      emberheart_cuirass: {id: "emberheart_cuirass",name: "Emberheart Cuirass",icon: "🔥",slot: "chest",offhandEligible: false,reqLevel: 15,rarity: "epic",sellPrice: 1000,atk: 0,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 0,def: 16,hp: 40,lifestealChance: 0.08,lifestealAmt: 15,bonusNote: "(8% chance to steal 15 HP)" },
      venomfang_medallion: {id: "venomfang_medallion",name: "Medallion of the Pale Viper",icon: "☠️",slot: "necklace",offhandEligible: false,reqLevel: 15,rarity: "epic",sellPrice: 1000,atk: 6,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 8,def: 6,hp: 20,stunChance: 0.06,bonusNote: "(6% chance to stun 1 turn)" },
      serpent_helm: {id: "serpent_helm",name: "Serpent Helm",icon: "🐍",slot: "head",offhandEligible: false,reqLevel: 15,rarity: "uncommon",sellPrice: 60,atk: 0,frostAtk: 0,def: 3,hp: 8,poisonResistPct: 10,bonusNote: "(Reduce poison/dark dmg 10%)" },
      serpent_chest: {id: "serpent_chest",name: "Serpent Chestguard",icon: "🐍",slot: "chest",offhandEligible: false,reqLevel: 15,rarity: "uncommon",sellPrice: 60,atk: 0,frostAtk: 0,def: 6,hp: 16,poisonResistPct: 10,bonusNote: "(Reduce poison/dark dmg 10%)" },
      serpent_shoulder: {id: "serpent_shoulder",name: "Serpent Pauldrons",icon: "🐍",slot: "shoulder",offhandEligible: false,reqLevel: 15,rarity: "uncommon",sellPrice: 60,atk: 0,frostAtk: 0,def: 1,hp: 3,poisonResistPct: 10,bonusNote: "(Reduce poison/dark dmg 10%)" },
      serpent_boots: {id: "serpent_boots",name: "Serpent Boots",icon: "🐍",slot: "feet",offhandEligible: false,reqLevel: 15,rarity: "uncommon",sellPrice: 60,atk: 0,frostAtk: 0,def: 3,hp: 8,poisonResistPct: 10,bonusNote: "(Reduce poison/dark dmg 10%)" },
      cinder_fang_blade: {id: "cinder_fang_blade",name: "Cinder Fang Blade",icon: "🗡️",slot: "mainHand",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 220,atk: 9,frostAtk: 0,fireAtk: 4,def: 0,hp: 6 },
      basalt_bulwark: {id: "basalt_bulwark",name: "Basalt Bulwark",icon: "🛡️",slot: "offHand",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 220,atk: 0,frostAtk: 0,def: 11,hp: 28,fullBlockChance: 0.02,bonusNote: "(2% Phys block)" },
      cinderweave_gloves: {id: "cinderweave_gloves",name: "Cinderweave Gloves",icon: "🧤",slot: "gloves",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 210,atk: 0,frostAtk: 0,def: 3,hp: 8,critChance: 0.02,bonusNote: "(2% crit chance)" },
      ashen_mantle: {id: "ashen_mantle",name: "Ashen Mantle",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 360,atk: 0,frostAtk: 0,fireAtk: 0,def: 3,hp: 8 },
      volcanic_greaves: {id: "volcanic_greaves",name: "Volcanic Greaves",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 380,atk: 0,frostAtk: 0,def: 8,hp: 20,crownGainPct: 12,bonusNote: "(+12% Crown gain)" },
      crown_of_embers: {id: "crown_of_embers",name: "Crown of Embers",icon: "👑",slot: "head",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 440,atk: 0,frostAtk: 0,fireAtk: 0,def: 8,hp: 20,stunChance: 0.05,bonusNote: "(5% chance to stun 1 turn)" },
      magmaforged_pauldrons: {id: "magmaforged_pauldrons",name: "Magmaforged Pauldrons",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 420,atk: 0,frostAtk: 0,fireAtk: 0,def: 4,hp: 11 },
      caldera_stompers: {id: "caldera_stompers",name: "Caldera Stompers",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 420,atk: 0,frostAtk: 0,def: 10,hp: 27 },
      drakewing_visor: {id: "drakewing_visor",name: "Drakewing Visor",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 420,atk: 0,frostAtk: 0,fireAtk: 0,def: 10,hp: 27,stunChance: 0.06,bonusNote: "(6% chance to stun 1 turn)" },
      ashen_scale_buckler: {id: "ashen_scale_buckler",name: "Ashen Scale Buckler",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 20,rarity: "rare",sellPrice: 420,atk: 0,frostAtk: 0,fireAtk: 0,def: 14,hp: 38,fullBlockChance: 0.02,bonusNote: "(2% Phys block)" },
      pyre_heart_amulet: {id: "pyre_heart_amulet",name: "Pyre Heart Amulet",icon: "🔥",slot: "necklace",offhandEligible: false,reqLevel: 20,rarity: "legendary",sellPrice: 1200,atk: 12,frostAtk: 0,fireAtk: 16,def: 10,hp: 46,lifestealChance: 0.12,lifestealAmt: 26,bonusNote: "(12% chance to steal 26 HP)" },
      obsidian_greatsword: {id: "obsidian_greatsword",name: "Obsidian Greatsword",icon: "⚔️",slot: "mainHand",offhandEligible: false,twoHanded: true,reqLevel: 20,rarity: "legendary",sellPrice: 1200,atk: 34,frostAtk: 0,fireAtk: 14,def: 9,hp: 36,doubleAttackChance: 0.11,bonusNote: "(2H · 11% chance to strike twice)" },
      heart_of_the_caldera: {id: "heart_of_the_caldera",name: "Heart of the Caldera",icon: "🌋",slot: "chest",offhandEligible: false,reqLevel: 20,rarity: "legendary",sellPrice: 1200,atk: 0,frostAtk: 0,fireAtk: 0,def: 25,elemBlockChance: 0.02,hp: 68,lifestealChance: 0.12,lifestealAmt: 28,bonusNote: "(12% chance to steal 28 HP · 2% Elem block)" },
      cinderclaw_blade: {id: "cinderclaw_blade",name: "Cinderclaw Blade",icon: "🗡️",slot: "mainHand",offhandEligible: false,reqLevel: 20,rarity: "legendary",sellPrice: 1200,atk: 28,frostAtk: 0,fireAtk: 15,def: 0,hp: 14,doubleAttackChance: 0.10,dodgeChance: 0.07,bonusNote: "(10% double atk · 7% dodge)" },
      cold_embrace: {id: "cold_embrace",name: "Cold Embrace",icon: "🧥",slot: "chest",offhandEligible: false,reqLevel: 15,rarity: "set",setId: "frostbound",sellPrice: 280,atk: 0,frostAtk: 0,elemBlockChance: 0.015,def: 8,hp: 22 },
      slippery_sandals: {id: "slippery_sandals",name: "Slippery Sandals",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 15,rarity: "set",setId: "frostbound",sellPrice: 240,atk: 0,frostAtk: 0,def: 4,hp: 11 },
      frostbite: {id: "frostbite",name: "Frostbite",icon: "❄️",slot: "necklace",offhandEligible: false,reqLevel: 15,rarity: "set",setId: "frostbound",sellPrice: 260,atk: 0,frostAtk: 6,elemBlockChance: 0.01,def: 4,hp: 14 },
      cinder_shroud: {id: "cinder_shroud",name: "Cinder Shroud",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "emberbrand",sellPrice: 340,atk: 0,fireAtk: 0,def: 8,hp: 20 },
      scorched_mantle: {id: "scorched_mantle",name: "Scorched Mantle",icon: "🔥",slot: "shoulder",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "emberbrand",sellPrice: 100,atk: 0,fireAtk: 0,elemBlockChance: 0.01,def: 3,hp: 8 },
      emberbrand_buckler: {id: "emberbrand_buckler",name: "Emberbrand Buckler",icon: "🛡️",slot: "offHand",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "emberbrand",sellPrice: 100,atk: 0,fireAtk: 0,elemBlockChance: 0.01,def: 11,hp: 28 },
      metal_club: {id: "metal_club",name: "Metal Club",icon: "🏏",slot: "mainHand",offhandEligible: false,twoHanded: true,rarity: "common",sellPrice: 15,atk: 2,def: 0,hp: 0 },
      tattered_robe: {id: "tattered_robe",name: "Tattered Robe",icon: "🧥",slot: "chest",offhandEligible: false,rarity: "common",sellPrice: 12,atk: 0,def: 1,hp: 2 },
      dirty_hood: {id: "dirty_hood",name: "Dirty Hood",icon: "🪖",slot: "head",offhandEligible: false,rarity: "common",sellPrice: 10,atk: 0,def: 0,hp: 1 },
      rusted_ring: {id: "rusted_ring",name: "Rusted Ring",icon: "💍",slot: "feet",offhandEligible: false,rarity: "common",sellPrice: 10,atk: 0,def: 0,hp: 1 },
      club_of_blood_hunger: {id: "club_of_blood_hunger",name: "Club of Blood Hunger",icon: "🏏",slot: "mainHand",offhandEligible: false,twoHanded: true,reqLevel: 20,rarity: "set",setId: "blood_hunger",sellPrice: 900,atk: 34,def: 2,hp: 12,hpRegen: 3,lifestealChance: 0.14,lifestealAmt: 16,bonusNote: "(+3 HP regen/turn · 14% steal 16 HP · 2H)" },
      robe_of_blood_hunger: {id: "robe_of_blood_hunger",name: "Robe of Blood Hunger",icon: "🧥",slot: "chest",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "blood_hunger",sellPrice: 750,atk: 0,def: 20,hp: 50,hpRegen: 4,lifestealChance: 0.08,lifestealAmt: 12,bonusNote: "(+4 HP regen/turn · 8% steal 12 HP)" },
      hood_of_blood_hunger: {id: "hood_of_blood_hunger",name: "Hood of Blood Hunger",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "blood_hunger",sellPrice: 650,atk: 0,def: 10,hp: 25,hpRegen: 2,lifestealChance: 0.06,lifestealAmt: 10,bonusNote: "(+2 HP regen/turn · 6% steal 10 HP)" },
      toe_ring_of_blood_hunger: {id: "toe_ring_of_blood_hunger",name: "Toe Ring of Blood Hunger",icon: "💍",slot: "feet",offhandEligible: false,reqLevel: 20,rarity: "set",setId: "blood_hunger",sellPrice: 650,atk: 0,def: 10,hp: 25,hpRegen: 2,lifestealChance: 0.06,lifestealAmt: 10,bonusNote: "(+2 HP regen/turn · 6% steal 10 HP)" },
      briarfang_stiletto: {id: "briarfang_stiletto",name: "Briarfang Stiletto",icon: "🗡️",slot: "weapon",offhandEligible: true,reqLevel: 5,rarity: "rare",sellPrice: 240,atk: 5,frostAtk: 0,fireAtk: 0,def: 0,hp: 0,critChance: 0.04,bonusNote: "(4% crit chance · 1.75x)" },
      rimebranch_guard: {id: "rimebranch_guard",name: "Rimebranch Guard",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 10,rarity: "rare",sellPrice: 260,atk: 0,frostAtk: 0,fireAtk: 0,def: 2,hp: 6,fullBlockChance: 0.02,bonusNote: "(2% Phys block)" },
      heartwood_bastion: {id: "heartwood_bastion",name: "Heartwood Bastion",icon: "🛡️",slot: "chest",offhandEligible: false,reqLevel: 5,rarity: "epic",sellPrice: 650,atk: 0,frostAtk: 0,fireAtk: 0,def: 11,hp: 28,fullBlockChance: 0.02,critChance: 0.03,bonusNote: "(2% Phys block · 3% crit)" },
      thornfrost_cleaver: {id: "thornfrost_cleaver",name: "Thornfrost Cleaver",icon: "🪓",slot: "mainHand",offhandEligible: false,reqLevel: 5,rarity: "epic",sellPrice: 680,atk: 12,frostAtk: 4,fireAtk: 4,def: 0,hp: 8,critChance: 0.06,bonusNote: "(6% crit chance · 1.75x)" },
      glacier_cinder_treads: {id: "glacier_cinder_treads",name: "Glacier-Cinder Treads",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 400,atk: 0,frostAtk: 0,fireAtk: 0,def: 9,hp: 22,critChance: 0.04,bonusNote: "(4% crit chance · 1.75x)" },
      obsidian_bulwark_helm: {id: "obsidian_bulwark_helm",name: "Obsidian Bulwark Helm",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 20,rarity: "rare",sellPrice: 420,atk: 0,frostAtk: 0,fireAtk: 0,def: 9,hp: 24 },
      shatterflame_pendant: {id: "shatterflame_pendant",name: "Shatterflame Pendant",icon: "🔥",slot: "necklace",offhandEligible: false,reqLevel: 20,rarity: "epic",sellPrice: 920,atk: 7,frostAtk: 6,fireAtk: 6,def: 7,hp: 26,critChance: 0.08,bonusNote: "(8% crit chance · 1.75x)" },
      aegis_of_frozen_magma: {id: "aegis_of_frozen_magma",name: "Aegis of Frozen Magma",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 20,rarity: "epic",sellPrice: 960,atk: 0,frostAtk: 0,fireAtk: 0,def: 14,elemBlockChance: 0.02,hp: 38,fullBlockChance: 0.02,bonusNote: "(2% Phys & Elem block)" },
      mireglass_dirk: {id: "mireglass_dirk",name: "Mireglass Dirk",icon: "🗡️",slot: "weapon",offhandEligible: true,reqLevel: 25,rarity: "epic",sellPrice: 520,atk: 13,frostAtk: 5,fireAtk: 5,def: 0,hp: 0,critChance: 0.06,bonusNote: "(6% crit chance · 1.75x)" },
      bog_iron_pauldrons: {id: "bog_iron_pauldrons",name: "Bog-Iron Pauldrons",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 540,atk: 0,frostAtk: 0,fireAtk: 0,def: 4,elemBlockChance: 0.02,hp: 10,fullBlockChance: 0.02,bonusNote: "(2% Phys & Elem block)" },
      frostfire_executioner: {id: "frostfire_executioner",name: "Frostfire Executioner",icon: "🪓",slot: "mainHand",offhandEligible: false,twoHanded: true,reqLevel: 25,rarity: "epic",sellPrice: 1150,atk: 24,frostAtk: 9,fireAtk: 9,def: 0,hp: 20,critChance: 0.12,bonusNote: "(2H · 12% crit chance · 1.75x)" },
      sunken_sovereigns_plate: {id: "sunken_sovereigns_plate",name: "Sunken Sovereign's Plate",icon: "🦺",slot: "chest",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 1150,atk: 0,frostAtk: 0,fireAtk: 0,def: 22,elemBlockChance: 0.02,hp: 52,fullBlockChance: 0.02,critChance: 0.05,bonusNote: "(2% Phys & Elem block · 5% crit)" },
      kuraka_chest: {id: "kuraka_chest",name: "Kuraka Warplate",icon: "🦺",slot: "chest",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 1200,atk: 0,frostAtk: 0,fireAtk: 0,def: 12,hp: 50,hpRegen: 5,fullBlockChance: 0.02,elemBlockChance: 0.02,bonusNote: "(+5 HP regen/turn · 2% Phys & Elem block)" },
      kuraka_helm: {id: "kuraka_helm",name: "Kuraka Greathelm",icon: "🪖",slot: "head",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 900,atk: 0,frostAtk: 0,fireAtk: 0,def: 6,hp: 25,hpRegen: 3,bonusNote: "(+3 HP regen/turn)" },
      kuraka_boots: {id: "kuraka_boots",name: "Kuraka Treads",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 900,atk: 0,frostAtk: 0,fireAtk: 0,def: 6,hp: 25,hpRegen: 2,bonusNote: "(+2 HP regen/turn)" },
      kuraka_shoulders: {id: "kuraka_shoulders",name: "Kuraka Pauldrons",icon: "🦺",slot: "shoulder",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 800,atk: 0,frostAtk: 0,fireAtk: 0,def: 3,hp: 10,hpRegen: 1,fullBlockChance: 0.02,bonusNote: "(+1 HP regen/turn · 2% Phys block)" },
      kuraka_gloves: {id: "kuraka_gloves",name: "Kuraka Gauntlets",icon: "🧤",slot: "gloves",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 800,atk: 0,frostAtk: 0,fireAtk: 0,def: 3,hp: 10,hpRegen: 1,critChance: 0.02,bonusNote: "(+1 HP regen/turn · 2% crit)" },
      sandfang_sabre: {id: "sandfang_sabre",name: "Sandfang Sabre",icon: "🗡️",slot: "mainHand",offhandEligible: false,reqLevel: 25,rarity: "epic",sellPrice: 650,atk: 26,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 10,def: 0,hp: 12,critChance: 0.07,dodgeChance: 0.06,bonusNote: "(7% crit · 6% dodge)" },
      chitinous_carapace_shield: {id: "chitinous_carapace_shield",name: "Chitinous Carapace Shield",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 25,rarity: "epic",sellPrice: 680,atk: 0,def: 22,hp: 58,poisonResistPct: 12,fullBlockChance: 0.02,elemBlockChance: 0.02,bonusNote: "(-12% Poison/Dark resist · 2% Phys & Elem block)" },
      groffins_blightfang_cleaver: {id: "groffins_blightfang_cleaver",name: "Groffin's Blightfang Cleaver",icon: "🪓",slot: "mainHand",offhandEligible: false,reqLevel: 25,rarity: "legendary",sellPrice: 1250,atk: 30,frostAtk: 0,fireAtk: 0,holyAtk: 0,poisonAtk: 18,def: 0,hp: 24,critChance: 0.10,poisonResistPct: 16,bonusNote: "(10% crit · -16% Poison/Dark resist)" },
      polarifs_radiant_aegis: {id: "polarifs_radiant_aegis",name: "Polarif's Radiant Aegis",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 25,rarity: "legendary",sellPrice: 1250,atk: 0,holyAtk: 14,def: 26,hp: 72,hpRegen: 4,fullBlockChance: 0.02,elemBlockChance: 0.02,bonusNote: "(+14 Holy ATK · +4 HP regen/turn · 2% Phys & Elem block)" },
      scepter_of_buried_bahalo: {id: "scepter_of_buried_bahalo",name: "Scepter of the Buried Bahalo",icon: "☀️",slot: "mainHand",offhandEligible: false,reqLevel: 25,rarity: "mythic",sellPrice: 1600,atk: 38,frostAtk: 0,fireAtk: 0,holyAtk: 20,poisonAtk: 0,def: 0,hp: 24,doubleAttackChance: 0.10,lifestealChance: 0.10,lifestealAmt: 26,bonusNote: "(10% double atk · 10% steal 26 HP · Bring to Gonada!)" },
      bulwark_of_sunless_tomb: {id: "bulwark_of_sunless_tomb",name: "Bulwark of the Sunless Tomb",icon: "🛡️",slot: "offHand",offhandEligible: true,reqLevel: 25,rarity: "mythic",sellPrice: 1600,atk: 0,def: 34,hp: 90,hpRegen: 5,stunChance: 0.10,fullBlockChance: 0.02,elemBlockChance: 0.02,bonusNote: "(+5 HP regen/turn · 10% counter stun · 2% Phys & Elem block)" },
      godlike_crown_dragoncrown: {id: "godlike_crown_dragoncrown",name: "Godlike Crown of Dragoncrown",icon: "👑",slot: "head",offhandEligible: false,reqLevel: 1,rarity: "godlike",sellPrice: 5000,atk: 0,frostAtk: 0,fireAtk: 0,def: 22,hp: 55,hpRegen: 5,stunChance: 0.12,dodgeChance: 0.04,bonusNote: "(Golden-White Mythic · +5 HP regen/turn · 12% stun · 4% dodge)" },
      godlike_aegis_dragoncrown: {id: "godlike_aegis_dragoncrown",name: "Godlike Aegis of Dragoncrown",icon: "🛡️",slot: "chest",offhandEligible: false,reqLevel: 1,rarity: "godlike",sellPrice: 5000,atk: 0,frostAtk: 0,fireAtk: 0,def: 44,elemBlockChance: 0.02,hp: 110,hpRegen: 10,critChance: 0.10,lifestealChance: 0.20,lifestealAmt: 44,fullBlockChance: 0.02,bonusNote: "(Golden-White Mythic · +10 HP regen/turn · 20% steal 44 HP · 10% crit · 2% Phys & Elem block)" },
      godlike_greaves_dragoncrown: {id: "godlike_greaves_dragoncrown",name: "Godlike Greaves of Dragoncrown",icon: "🥾",slot: "feet",offhandEligible: false,reqLevel: 1,rarity: "godlike",sellPrice: 5000,atk: 0,frostAtk: 0,fireAtk: 0,def: 22,hp: 55,hpRegen: 5,critChance: 0.08,crownGainPct: 24,bonusNote: "(Golden-White Mythic · +5 HP regen/turn · +24% Crowns · 8% crit)" },
    };
    const ENEMY_TABLE = {
      beetle: {name: "Forest Beetle",level: 4,hp: 4,atk: 1,def: 0,xp: 10,art: ART.beetle },
      moose: {name: "Dim Forest Moose",level: 6,hp: 10,atk: 2,def: 0,xp: 20,art: ART.moose },
      goblin: {name: "Autumn Goblin",level: 7,hp: 11,atk: 2,def: 1,xp: 18,art: ART.goblin },
      bubble_dragon: {name: "Bubble Dragon",level: 8,hero: true,hp: 25,atk: 3,def: 2,xp: 55,frost: true,art: ART.bubbleDragon },
      guardian_dim_forest: {name: "Ironclad Stone Construct",level: 9,hero: true,portalGuardian: true,hp: 40,atk: 5,def: 3,xp: 95,art: ART.obsidianSentinel },
      dugal: {name: "Dugal",level: 8,hero: true,hp: 25,atk: 3,def: 2,xp: 55,art: ART.goblin },
      small_wolf: {name: "Small Wolf",level: 8,hp: 26,atk: 4,def: 2,xp: 50,art: ART.smallWolf },
      thorned_vine: {name: "Thorned Vine",level: 9,hp: 34,atk: 4,def: 3,xp: 70,art: ART.thornedVine },
      longthorn_plant: {name: "Longthorn Plant",level: 13,hero: true,hp: 95,atk: 8,def: 5,xp: 180,respawnMs: 15 * 60 * 1000,art: ART.longthornPlant },
      guardian_crossway_dunes: {name: "Tempest Wind Construct",level: 14,hero: true,portalGuardian: true,hp: 115,atk: 10,def: 6,xp: 220,art: ART.obsidianSentinel },
      centaur: {name: "Dune Centaur",level: 10,hp: 48,atk: 5,def: 3,xp: 90,humanoid: true,art: ART.centaur },
      scorpion: {name: "Desert Scorpion",level: 11,hp: 56,atk: 6,def: 4,xp: 110,poison: true,art: ART.scorpion },
      vulture: {name: "Carrion Vulture",level: 11,hp: 54,atk: 7,def: 3,xp: 115,art: ART.vulture },
      hyena: {name: "Sand Hyena",level: 12,hp: 64,atk: 7,def: 4,xp: 130,fanged: true,art: ART.hyena },
      thief: {name: "Desert Thief",level: 13,hp: 74,atk: 9,def: 5,xp: 155,humanoid: true,art: ART.thief },
      sand_goblin: {name: "Sand Goblin",level: 14,hp: 84,atk: 10,def: 6,xp: 180,humanoid: true,art: ART.sandGoblin },
      serpent_of_sands:{name: "Serpent of the Sands",level: 16,hero: true,hp: 145,atk: 13,def: 7,xp: 280,poison: true,art: ART.serpentOfSands },
      guardian_crossway_rm: {name: "Ashen Gatekeeper",level: 17,hero: true,portalGuardian: true,hp: 175,atk: 15,def: 8,xp: 340,fire: true,art: ART.obsidianSentinel },
      ash_hound: {name: "Ash Hound",level: 17,hp: 135,atk: 14,def: 7,xp: 210,fire: true,firePct: 0.25,art: ART.ashHound },
      basalt_imp: {name: "Basalt Imp",level: 18,hp: 155,atk: 16,def: 8,xp: 245,fire: true,firePct: 0.30,art: ART.basaltImp },
      magma_beetle: {name: "Magma Beetle",level: 19,hp: 180,atk: 17,def: 10,xp: 285,fire: true,firePct: 0.25,art: ART.magmaBeetle },
      cinder_cultist: {name: "Cinder Cultist",level: 20,hp: 200,atk: 20,def: 9,xp: 330,fire: true,firePct: 0.35,dark: true,art: ART.cinderCultist },
      obsidian_sentinel:{name: "Obsidian Sentinel",level: 22,hp: 260,atk: 23,def: 13,xp: 420,fire: true,firePct: 0.30,art: ART.obsidianSentinel },
      frosty_mongrel: {name: "Frosty Mongrel",level: 12,hero: true,hp: 74,atk: 8,def: 4,xp: 155,frost: true,pureElement: "frost",frostImmune: true,art: ART.frostyMongrel },
      branded: {name: "Branded",level: 19,hero: true,hp: 192,atk: 18,def: 10,xp: 310,fire: true,pureElement: "fire",fireImmune: true,art: ART.cinderCultist },
      guardian_rm_swamp: {name: "Bogrot, Mire Warden",level: 23,hero: true,portalGuardian: true,hp: 310,atk: 26,def: 14,xp: 520,poison: true,dark: true,art: ART.swampMire },
      giant_beetle: {name: "Giant Beetle",level: 24,hp: 100,atk: 27,def: 15,xp: 490,art: ART.giantBeetle },
      zombie_soldier: {name: "Zombie Soldier",level: 26,hp: 390,atk: 31,def: 17,xp: 580,undead: true,dark: true,art: ART.zombieSoldier },
      fiery_ooze: {name: "Fiery Ooze",level: 28,hp: 460,atk: 36,def: 18,xp: 680,fire: true,firePct: 0.45,weakToFrost: true,art: ART.fieryOoze },
      tunnel_ghoul: {name: "Tunnel Ghoul",level: 31,hp: 560,atk: 42,def: 22,xp: 820,undead: true,dark: true,art: ART.zombieSoldier },
      dune_worm: {name: "Dune Worm",level: 35,hp: 690,atk: 48,def: 26,xp: 980,poison: true,art: ART.serpentOfSands },
      tunnel_mummy: {name: "Ancient Tunnel Mummy",level: 39,hp: 840,atk: 55,def: 31,xp: 1200,undead: true,dark: true,art: ART.ruulMummy }
    };
    const state = {
      race: "human",
      portrait: "human_1",
      level: 1,
      xp: 0,
      xpToNext: 25,
      baseHp: 10,
      hp: 10,
      baseAtk: 1,
      baseDef: 1,
      equipped: {head: null,shoulder: null,necklace: null,chest: null,gloves: null,feet: null,mainHand: null,offHand: null },
      gearUpgrades: {},
      blockCharges: 0,
      enemyStunnedTurns: 0,
      zone: "dim_forest",
      playerClass: null,
      talents: {},
      worldRageStacks: 0,
      worldRageUntil: 0,
      inventory: {
        tome_of_new_beginnings: 0,
        beetle_leg: 0,
        fried_beetle_leg: 0,
        giant_beetle_leg: 0,
        fried_giant_beetle_leg: 0,
        beetle_legs_quest: 0,
        moose_antler: 0,
        moose_skin: 0,
        mysterious_key: 0,
        bubble_blood: 0,
        snake_blood: 0,
        thorned_seed: 0,
        wolf_pelt: 0,
        jagged_teeth: 0,
        vulture_heart: 0,
        hyena_pelt: 0,
        white_gem: 0,
        black_orb: 0,
        blue_crystal: 0,
        turn_potion: 0,
        full_health_potion: 0,
        block_potion: 0,
        antidote_potion: 0,
        blood_turn_potion: 0,
        small_potion: 0,
        medium_potion: 0,
        ash_core: 0,
        ember_tome: 0,
        obsidian_plate_shard: 0,
        pvp_blood: 0,
        charred_claw: 0,
        slag_chunk: 0,
        ruined_boots: 0,
        ruined_sword: 0,
        empty_skull: 0,
        ooze_droplets: 0,
        steel_scrap: 0,
        relic_hydra_fang_totem: 0,
        relic_mirebound_crest: 0,
        relic_spectral_eye: 0,
        relic_sunken_vein_crystal: 0,
        relic_cursed_war_ankh: 0,
        relic_pharaoh_aegis_seal: 0,
        relic_sandglass_relic: 0,
        relic_gilded_scarab_key: 0,
        relic_molten_warcore: 0,
        relic_cinderplate_heart: 0,
        relic_emberseer_prism: 0,
        relic_magma_forge_ingot: 0,
        relic_venomcrown_signet: 0,
        relic_gilded_halo_crest: 0,
        relic_volcanic_sovereign_seal: 0,
        relic_pyre_dominion_core: 0,
        scorpion_venom: 0,
        childrens_doll: 0,
        childrens_tool: 0,
        water_pouch: 0,
        scorpion_spice: 0,
        vulture_meat: 0,
        home_scroll: 0,
        ghoul_leather: 0,
        worm_innards: 0,
        linen_shirt: 0,
        cultist_robe: 0,
        animal_leather: 0,
        thief_metal: 0,
        dragon_wing_piece: 0,
        mossback_hair: 0,
        pouch_of_crowns: 0,
        cracked_chitin: 0,
        cracked_teeth: 0,
        crooked_antler: 0,
        torn_hide_scrap: 0,
        possibly_edible_leaves: 0,
        hyena_teeth: 0,
        probably_meat: 0,
        torn_armor: 0,
        animal_bones: 0,
        earth_core: 0,
        air_core: 0
      },
      ownedGear: [],
      discoveredGear: [],
      biggerBagOwned: false,
      keyDroppedOnce: false,
      chestOpened: false,
      bubbleFirstKillDone: false,
      bubbleBloodDroppedOnce: false,
      snakeBloodDroppedOnce: false,
      defeatedBosses: {dim_forest: false,crossway: false },
      defeatedGuardians: {},
      discoveredRaids: {},
      discoveredTiles: {},
      respawnDurations: {},
      raidKills: {},
      scryUnits: 0,
      scryerModalOpen: false,
      seenScryerHints: {},
      playerId: null,
      turns: 10,
      lastTurnRegenAt: Date.now(),
      quests: {glenn: "not_started",glennDelivery: "not_started",glennHelm: "not_started",parisin: "not_started",jom: "not_started",marf: "not_started",maata: "not_started",parisinDunes: "not_started",fardar1: "not_started",fardar2: "not_started",kael: "not_started",vexa: "not_started",dorin: "not_started",lucina: "not_started",arod: "not_started",bh_club: "not_started",bh_robe: "not_started",bh_hood: "not_started",bh_ring: "not_started",mondaWater: "not_started",mondaFeed: "not_started",mondaScroll: "not_started",mondaGhouls: "not_started",gonadaIntro: "not_started",kurakaBoots: "not_started",kurakaGloves: "not_started",kurakaShoulders: "not_started",kurakaHelm: "not_started",kurakaChest: "not_started",arolar: "not_started",dugal: "not_started",tifiri1: "not_started",tifiri2: "not_started" },
      maataDefeated: false,
      arolarOpenedPortal: false,
      tifiriOpenedPortal: false,
      dugalGoblinKills: 0,
      dugalFate: "",
      fardarSeenIntro: false,
      fardarFreeUpgrade: false,
      parisinDunesSeenIntro: false,
      parisinDunesCompleted: false,
      serpentSummoned: false,
      frostyMongrelSummoned: false,
      brandedSummoned: false,
      grumdorSummoned: false,
      swampKills: 0,
      tunnelGhoulKills: 0,
      duneTunnelsOpen: false,
      gonadaBahaloClaimed: false,
      mondaDancing: false,
      fardarFreeCrownPaid: false,
      glennSeenIntro: false,
      glennAskedWho: true,
      glennAskedFeed: true,
      jomSeenIntro: false,
      jomAskedWho: true,
      jomAskedFarm: true,
      jomGaveLegs: false,
      marfAskedWhy: true,
      marfUnlocked: false,
      lastNpc: "glenn",
      parisinVanishedUntil: 0,
      parisinCompletedCount: 0,
      parisinRepeatIntroSeen: false,
      px: 0,
      py: 0,
      notice: "",
      glennGuideDone: false,
      gearOpen: false,
      activeDialogue: null,
      enemy: null,
      enemyTileKey: null,
      combatLog: [],
      combatOutcome: null,
      respawnTimers: {},
      tileEnemies: {},
      tileEnemyQueues: {},
      prevPx: 0,
      prevPy: 0,
      prevZone: "dim_forest",
      fleeLocked: false,
      bubbleDragonSummoned: false,
      autoBattleTimer: null,
      combatTurn: "player",
      combatFx: {playerCls: "",enemyCls: "",playerPop: "",enemyPop: "",healPop: "",frostTag: "",frostMega: false,seq: 0 }
    };
    const RESPAWN_MS = 15000;
    const DF_MAP = {};
    const GRID_ROWS = [
      ["lg","lg","lg","lg","df","df","df","df","au","au"],
      ["lg","lg","lg","lg","lg","df","df","en","au","au"],
      ["lg","lg","lg","lg","df","df","df","df","au","au"],
      ["lg","lg","lg","lg","df","df","df","df","au","au"],
      ["df","lg","df","df","df","df","df","df","wa","wa"],
      ["df","df","df","df","df","df","df","df","lg","lg"],
      ["df","df","df","sw","df","pa","df","df","lg","lg"],
      ["dw","dw","dw","dw","dw","pa","df","mf","mf","df"],
      ["dw","dw","dw","dw","dw","pa","df","mf","mf","mf"],
      ["dw","dw","dw","dw","dw","pa","df","df","mf","mf"]
    ];
    const TYPE_META = {
      lg: {cls: "light-forest",name: "Sunlit Forest",desc: "Soft light filters through the leaves. The path ahead feels relatively calm.",walkable: true,art: ART.forest },
      df: {cls: "dark-forest",name: "Dark Forest",desc: "Thick shadows gather between old trunks. Stay alert as you press deeper.",walkable: true,art: ART.darkForest },
      mf: {cls: "deep-forest",name: "Deep Woodland",desc: "Dense mossy pines crowd the southern edge of the Dim Forest.",walkable: true,art: ART.darkForest },
      au: {cls: "autumn",name: "Autumn Section",desc: "Crisp orange leaves blanket the ground. Strange voices echo from here at night.",walkable: true,art: ART.autumn },
      en: {cls: "entrance",name: "Autumn Entrance",desc: "A lone bright passage leading east into the Autumn section.",walkable: true,art: ART.autumn },
      wa: {cls: "wall",name: "Rock Wall",desc: "Sheer grey stone blocks the way.",walkable: false,art: ART.darkForest },
      dw: {cls: "deep-water",name: "Deep Water",desc: "Dark blue water too deep to wade through.",walkable: false,art: ART.shallowWater },
      sw: {cls: "shallow-water",name: "Shallow Water",desc: "Crystal-shallow water ripples near the shoreline.",walkable: true,art: ART.shallowWater },
      pa: {cls: "path",name: "Brown Trail",desc: "A packed earth trail running north to south beside the water.",walkable: true,art: ART.path }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const code = GRID_ROWS[y][x];
        const m = TYPE_META[code];
        DF_MAP[`${x},${y}`] = {
          x,y,
          type: m.cls,
          name: m.name,
          desc: m.desc,
          walkable: m.walkable,
          art: m.art,
          barrierRight: false
        };
      }
    }
    const BARRIER_EDGES = new Set(["7,0|8,0","7,2|8,2","7,3|8,3"]);
    ["7,0","7,2","7,3"].forEach(k => {DF_MAP[k].barrierRight = true;});
    function isBlockedByBarrier(x1,y1,x2,y2) {
      return BARRIER_EDGES.has(`${x1},${y1}|${x2},${y2}`) || BARRIER_EDGES.has(`${x2},${y2}|${x1},${y1}`);
    }
    Object.assign(DF_MAP["0,0"],{
        name: "The Dim Forest",
        desc: "As you're about to enter The Dim Forest, You see an old man resting on a tree trunk, he waves you over as get closer.",
        npc: "glenn",
        art: null
    });
    ["6,1","6,2","4,3","5,3","6,3","3,4","4,4"].forEach(k => {
        Object.assign(DF_MAP[k],{
            name: "Beetle Ground",
            desc: "Forest Beetles skitter beneath the roots and fallen bark.",
            encounter: "beetle",
            art: ART.beetle
        });
    });
    Object.assign(DF_MAP["5,6"],{
        name: "Stone Maze Entrance — Arolar",
        desc: "The forest pulls back and a maze of stones opens before you. At the entrance to it, an elf with crystal-blue goggles smiles at you.",
        npc: "arolar",
        art: null
    });
    Object.assign(DF_MAP["7,1"],{
        name: "Autumn Entrance — Dugal",
        desc: "A dark green goblin paces nervously beside the only open gap leading east into the Autumn section.",
        npc: "dugal",
        art: ART.autumn
    });
    ["8,0","9,0","8,1","9,1"].forEach(k => {
        Object.assign(DF_MAP[k],{
            name: "Autumn Goblin Camp",
            desc: "Aggressive goblins prowl among the orange leaves. Bring a Beetle Leg to heal if you are unequipped.",
            encounter: "goblin",
            art: ART.goblin
        });
    });
    Object.assign(DF_MAP["9,3"],{
        name: "Wild Dragon Lair",
        desc: "The Wild Dragon rests along the eastern cliff of the Autumn section. Open a raid party to challenge it.",
        raidBoss: "wild_dragon",
        art: ART.wildDragon
    });
    Object.assign(DF_MAP["9,5"],{
        name: "Treasure Chest",
        desc: "An ironbound chest sits tucked against the sunlit forest clearing beneath the rock wall.",
        chest: true,
        art: ASSETS.chest,
        fallbackArt: ART.chestFallback
    });
    Object.assign(DF_MAP["2,6"],{
        name: "Parisin's Spot",
        desc: "A clever goblin crouches by the water's edge, glancing east toward the shallows.",
        npc: "parisin",
        art: null
    });
    Object.assign(DF_MAP["3,6"],{
        name: "Shallow Water — Bubble Dragon",
        desc: "Clear shallow water shimmers here. A Bubble Dragon lurks beneath the ripples.",
        encounter: "bubble_dragon",
        art: ART.bubbleDragon
    });
    Object.assign(DF_MAP["5,9"],{
        name: "Southern Path — Thorned Crossway",
        desc: "The worn brown trail leads south toward the Thorned Crossway.",
        portalTo: {zone: "thorned_crossway",x: 8,y: 5,label: "Travel to Thorned Crossway" },
        portalGuardian: "guardian_dim_forest",
        art: ART.path
    });
    ["7,7","8,7","7,8","8,8","9,8","8,9","9,9"].forEach(k => {
        Object.assign(DF_MAP[k],{
            name: "Moose Clearing",
            desc: "Large moose graze quietly along the dark south-eastern edge of the forest.",
            encounter: "moose",
            art: ART.moose
        });
    });
    const TC_MAP = {};
    const TC_ROWS = [
      ["vv","vv","vv","vv","vv","pm","vv","vv","vv","vv"],
      ["vv","vv","vv","rd","rd","rd","vv","gr","gr","gr"],
      ["vv","vv","vv","pu","vv","vv","vv","vv","gr","gr"],
      ["vv","vv","vv","pu","vv","vv","gr","gr","gr","gr"],
      ["lp","dp","dp","pu","pu","gr","gr","gr","gr","gr"],
      ["vv","vv","vv","pu","vv","vv","vv","vv","pf","vv"],
      ["vv","vv","vv","pd","vv","vv","vv","vv","vv","vv"],
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"],
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"],
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"]
    ];
    const TC_META = {
      vv: {cls: "tc-void",name: "Impassable",desc: "Thick impassable briars.",walkable: false,art: ART.darkForest },
      gr: {cls: "tc-green",name: "Crossway Meadow",desc: "Open green farmland bordering the Thorned Crossway.",walkable: true,art: ART.forest },
      pu: {cls: "tc-purple",name: "Thorned Crossway",desc: "Purple-tinged vines creep across the dirt crossroad.",walkable: true,art: ART.tcCrossway },
      dp: {cls: "tc-deep-purple",name: "Deep Thorn Path",desc: "Tangled purple thorns grow thicker to the west.",walkable: true,art: ART.tcCrossway },
      lp: {cls: "tc-lair",name: "Longthorn Lair",desc: "Massive thorny roots coil across the dark purple earth.",walkable: true,art: ART.longthornPlant },
      rd: {cls: "tc-ridge",name: "Red Mountain Road",desc: "A steep crimson road leading north toward the Red Mountains.",walkable: true,art: ART.tcRidge },
      pf: {cls: "tc-portal-df",name: "Portal to Dim Forest",desc: "A shimmering blue passage leading back to the Dim Forest.",walkable: true,art: ART.tcPortalBlue },
      pd: {cls: "tc-portal-dunes",name: "Portal to The Dunes",desc: "Warm desert wind drifts up from the vast golden sands to the south.",walkable: true,art: ART.tcPortalDunes },
      pm: {cls: "tc-portal-rm",name: "Portal to Red Mountains",desc: "Jagged red peaks loom ahead. The path to the Red Mountains is not open yet.",walkable: true,art: ART.tcPortalRm }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const code = TC_ROWS[y][x];
        const m = TC_META[code];
        TC_MAP[`${x},${y}`] = {
          x,y,
          type: m.cls,
          name: m.name,
          desc: m.desc,
          walkable: m.walkable,
          art: m.art,
          barrierRight: false
        };
      }
    }
    Object.assign(TC_MAP["8,5"],{
        portalTo: {zone: "dim_forest",x: 5,y: 9,label: "Travel to Dim Forest" }
    });
    Object.assign(TC_MAP["3,5"],{
        name: "Tifiri's Lookout",
        desc: "An elf wearing crystal-blue goggles studies the weathered stones shielding the southern portal.",
        npc: "tifiri",
        art: null
    });
    Object.assign(TC_MAP["3,6"],{
        portalTo: {zone: "dunes",x: 0,y: 4,label: "Travel to The Dunes" },
        portalGuardian: "guardian_crossway_dunes"
    });
    Object.assign(TC_MAP["5,0"],{
        name: "Portal to Red Mountains",
        desc: "Scorching ash drifts down from the crimson peaks. Step through to enter the Red Mountains.",
        portalTo: {zone: "red_mountains",x: 5,y: 9,label: "Travel to Red Mountains" }
    });
    Object.assign(TC_MAP["8,2"],{
        name: "Jom's Farm",
        desc: "You encounter a man tending his farm, he seems nice and happy.",
        npc: "jom",
        art: null
    });
    Object.assign(TC_MAP["7,1"],{
        name: "Jom's Wheat Field",
        desc: "A field of wheat, Jom's crop seems to be doing just fine, you can smell fresh grass in the air.",
        art: ART.forest
    });
    Object.assign(TC_MAP["8,1"],{
        name: "Jom's Pasture",
        desc: "You see a woman tending to some livestock, probably Jom's wife.",
        art: ART.forest
    });
    Object.assign(TC_MAP["9,1"],{
        name: "Farmyard Trees",
        desc: "A couple of children are rummaging around some tree trunks, probably Jom's kids and Glenn's grandkids.",
        art: ART.forest
    });
    Object.assign(TC_MAP["3,2"],{
        name: "Guard Marf's Post",
        desc: "A guard stands in your way, but he seems tired.",
        npc: "marf",
        art: null
    });
    ["6,3","5,4","6,4"].forEach(k => {
        Object.assign(TC_MAP[k],{
            name: "Wolf Trail",
            desc: "Small wolves prowl near the edge of the crossway.",
            encounter: "small_wolf",
            art: ART.smallWolf
        });
    });
    ["3,3","2,4","3,4","4,4"].forEach(k => {
        Object.assign(TC_MAP[k],{
            name: "Thorned Vines",
            desc: "Barbed purple vines lash out from the road.",
            encounter: "thorned_vine",
            art: ART.thornedVine
        });
    });
    Object.assign(TC_MAP["0,4"],{
        name: "Mire Wraith's Hollow",
        desc: "Spectral mist coils around withered thorns. The Mire Wraith haunts this western hollow — open a raid party to challenge it.",
        raidBoss: "mire_wraith",
        raidLabel: "Mire Wraith",
        art: ART.tcCrossway
    });
    const DUNES_MAP = {};
    const DUNES_ROWS = [
      ["vv","vv","ol","vv","vv","vv","vv","br","vv","vv"],
      ["vv","ol","ol","ol","ol","or","or","br","br","vv"],
      ["ol","ol","ol","ol","ol","or","or","br","br","br"],
      ["vv","vv","ol","ol","ol","or","or","br","br","br"],
      ["ol","ol","ol","or","or","or","or","or","or","vv"],
      ["vv","vv","tn","or","or","or","or","or","vv","vv"],
      ["tn","tn","tn","or","or","or","or","vv","vv","or"],
      ["tn","tn","pe","pe","pe","pe","or","or","or","or"],
      ["vv","pe","pe","pe","vv","vv","or","or","or","vv"],
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"]
    ];
    const DUNES_META = {
      vv: {cls: "dn-void",name: "Impassable Cliffs",desc: "Steep shifting cliffs block the way.",walkable: false,art: ART.dunesBrown },
      ol: {cls: "dn-olive",name: "Sun-Bleached Sands",desc: "Pale desert dunes baked under a relentless sun.",walkable: true,art: ART.dunesOlive },
      tn: {cls: "dn-tan",name: "Dusty Canyon",desc: "Hard-packed tan earth borders the western dunes.",walkable: true,art: ART.dunesOlive },
      pe: {cls: "dn-peach",name: "Soft Sand Flats",desc: "Fine pale sand stretches quietly across the southern basin.",walkable: true,art: ART.dunesPeach },
      or: {cls: "dn-orange",name: "Burning Dunes",desc: "Deep orange desert sands roll across the heart of the Dunes.",walkable: true,art: ART.dunesOrange },
      br: {cls: "dn-brown",name: "Scorched Redrock",desc: "Craggy red-brown cliffs rise along the eastern canyon.",walkable: true,art: ART.dunesBrown }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const code = DUNES_ROWS[y][x];
        const m = DUNES_META[code];
        DUNES_MAP[`${x},${y}`] = {
          x,y,
          type: m.cls,
          name: m.name,
          desc: m.desc,
          walkable: m.walkable,
          art: m.art,
          barrierRight: false
        };
      }
    }
    Object.assign(DUNES_MAP["0,4"],{
        name: "Dunes Entrance — Thorned Crossway",
        desc: "A sandy pass leads back west toward the Thorned Crossway.",
        portalTo: {zone: "thorned_crossway",x: 3,y: 6,label: "Travel to Thorned Crossway" },
        art: ART.tcPortalDunes
    });
    Object.assign(DUNES_MAP["2,0"],{
        name: "Mosshide Troll Lair",
        desc: "A hulking Mosshide Troll guards the northern hollow. Open a raid party to challenge it.",
        raidBoss: "mossback_troll",
        raidLabel: "Mosshide Troll",
        art: ART.mosshideTroll
    });
    Object.assign(DUNES_MAP["9,6"],{
        name: "Tomb of Ruul the Mummy",
        desc: "Ancient linen-wrapped menace radiates from the sunken eastern tomb. Challenge Ruul the Mummy!",
        raidBoss: "ruul_the_mummy",
        raidLabel: "Ruul the Mummy",
        art: ART.ruulMummy
    });
    Object.assign(DUNES_MAP["4,1"],{
        name: "Khan Maata's Encampment",
        desc: "A sheikh sits high on his horse, a sabred blade pointed at you as he shrieks commands.",
        npc: "maata",
        art: null
    });
    Object.assign(DUNES_MAP["7,3"],{
        name: "Smith Fardar's Forge",
        desc: "A large brute with a gentle soul, long red beard, and bright blue eyes stands in smith attire beside his anvil.",
        npc: "fardar",
        art: null
    });
    Object.assign(DUNES_MAP["1,7"],{
        name: "Parisin's Desert Hideout",
        desc: "Parisin crouches near the canyon edge, peering eagerly toward the pale sand flats to the east.",
        npc: "parisin_dunes",
        art: null
    });
    Object.assign(DUNES_MAP["1,1"],{
        name: "Frosty Mongrel's Hollow",
        desc: "Unnatural frost rimes the north-western dunes. A Frosty Mongrel prowls here, radiating biting cold!",
        encounter: "frosty_mongrel",
        art: ART.frostyMongrel
    });
    Object.assign(DUNES_MAP["2,7"],{
        name: "Sand Flats — Serpent Lair",
        desc: "The pale sand shifts violently beneath a coiled Serpent of the Sands!",
        encounter: "serpent_of_sands",
        art: ART.serpentOfSands
    });
    ["0,6","1,6","0,7"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Centaur Grounds",
            desc: "Hoofprints scar the dusty ground. Dune Centaurs patrol this stretch.",
            encounter: "centaur",
            art: ART.centaur
        });
    });
    ["3,4","4,4","3,5","4,5","5,5"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Scorpion Dunes",
            desc: "Venomous Desert Scorpions skitter across the hot orange sands.",
            encounter: "scorpion",
            art: ART.scorpion
        });
    });
    ["2,2","3,2","4,2","5,2","6,2"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Vulture Perch",
            desc: "Carrion Vultures circle low overhead, waiting for the unwary.",
            encounter: "vulture",
            art: ART.vulture
        });
    });
    ["3,7","4,7","5,7","5,6","6,6"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Hyena Prowl",
            desc: "A cackling pack of Sand Hyenas stalks the open desert floor.",
            encounter: "hyena",
            art: ART.hyena
        });
    });
    ["6,7","7,7","6,8","7,8"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Thieves' Ambush",
            desc: "Desert Thieves lurk among the southern ridges with stolen blades.",
            encounter: "thief",
            art: ART.thief
        });
    });
    ["7,0","7,1","8,1","7,2","8,2"].forEach(k => {
        Object.assign(DUNES_MAP[k],{
            name: "Sand Goblin Canyon",
            desc: "Raiding Sand Goblins swarm the eastern redrock cliffs.",
            encounter: "sand_goblin",
            art: ART.sandGoblin
        });
    });

    Object.assign(DUNES_MAP["2,1"],{
        name: "Sun-Baked Hollow — Stranger",
        desc: "An orc with a wild mohawk lies parched in the desert sand.",
        npc: "monda",
        art: null
    });
    Object.assign(DUNES_MAP["0,2"],{
        name: "Western Rockface",
        desc: "A jagged sandstone wall on the western edge of the Dunes. Faint Kuraka clan markings are carved into the stone.",
        art: ART.dunesBrown
    });
    const DT_MAP = {};
    const DT_ROWS = [
      ["vv","vv","vv","tn","tn","tn","vv","vv","vv","vv"],
      ["vv","vv","tn","tn","tn","tn","tn","tn","tn","vv"],
      ["vv","vv","tn","vv","vv","tn","vv","vv","vv","vv"],
      ["vv","vv","tn","vv","vv","tn","vv","vv","vv","vv"],
      ["vv","vv","tn","tn","tn","tn","tn","tn","vv","vv"],
      ["gr","gr","vv","tn","vv","vv","vv","tn","tn","vv"],
      ["gr","wa","wa","tn","tn","tn","tn","tn","vv","vv"],
      ["gr","wa","wa","tn","vv","vv","vv","vv","vv","vv"],
      ["gr","vv","tn","tn","vv","vv","vv","vv","vv","vv"],
      ["vv","vv","tn","tn","vv","vv","vv","vv","vv","vv"]
    ];
    const DT_META = {
      vv: {cls: "dt-void",name: "Solid Cavern Rock",desc: "Impassable subterranean stone blocks the way.",walkable: false,art: ART.dunesBrown },
      tn: {cls: "dt-tunnel",name: "Dune Tunnels",desc: "Cool, echoing caverns carved deep beneath the desert.",walkable: true,art: ART.dunesBrown },
      gr: {cls: "dt-moss",name: "Subterranean Moss Ledge",desc: "Damp emerald moss clings to the inaccessible cavern wall across the underground river.",walkable: false,art: ART.dunesBrown },
      wa: {cls: "dt-water",name: "Underground River",desc: "Dark subterranean water rushes swiftly through the tunnels. Impassable.",walkable: false,art: ART.dunesBrown }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const code = DT_ROWS[y][x];
        const m = DT_META[code];
        DT_MAP[`${x},${y}`] = {x,y,type: m.cls,name: m.name,desc: m.desc,walkable: m.walkable,art: m.art,barrierRight: false };
      }
    }
    Object.assign(DT_MAP["2,9"],{
        type: "dt-portal",
        name: "Dune Tunnels Entrance",
        desc: "Sunlight spills down the carved steps leading back out to The Dunes.",
        portalTo: {zone: "dunes",x: 0,y: 2,label: "Exit to The Dunes" },
        art: ART.tcPortalDunes
    });
    Object.assign(DT_MAP["2,8"],{
        name: "Monda's Watchpost",
        desc: "Monda stands guard just north of the tunnel entrance, gripping her axe.",
        npc: "monda_tunnels",
        art: null
    });
    Object.assign(DT_MAP["8,1"],{
        name: "Eastern Cavern Alcove",
        desc: "A quiet alcove deep in the eastern wing of the Dune Tunnels.",
        art: ART.dunesBrown
    });
    Object.assign(DT_MAP["4,0"],{
        name: "Gonada's Sanctuary",
        desc: "An elder orc in grey robes sits calmly with a small ceremonial knife, watching over the Kuraka cavern.",
        npc: "gonada",
        art: null
    });
    Object.assign(DT_MAP["5,0"],{
        name: "Nailo's Tailoring Bench",
        desc: "Nailo, master tailor of the Kuraka Clan, stitches thick hides and steel plates beside a glowing brazier.",
        npc: "nailo",
        art: null
    });
    ["3,9","3,8","3,7","3,6"].forEach(k => {
        Object.assign(DT_MAP[k],{
            name: "Ghoul Warren",
            desc: "Rotting Tunnel Ghouls lurch out from the shadows near the entrance!",
            encounter: "tunnel_ghoul",
            art: ART.zombieSoldier
        });
    });
    ["2,3","2,2","5,3","5,2","5,6"].forEach(k => {
        Object.assign(DT_MAP[k],{
            name: "Worm Burrow",
            desc: "The cavern floor quakes as massive Dune Worms burst from the tunnels!",
            encounter: "dune_worm",
            art: ART.serpentOfSands
        });
    });
    ["6,4","8,5","6,1"].forEach(k => {
        Object.assign(DT_MAP[k],{
            name: "Sunken Crypt",
            desc: "Ancient Tunnel Mummies stalk the forgotten alcoves of the grotto!",
            encounter: "tunnel_mummy",
            art: ART.ruulMummy
        });
    });
    function refreshPatch04DynamicTiles() {
      if (state.dugalFate === "killed") {
        delete DF_MAP["7,1"].npc;
        DF_MAP["7,1"].name = "Dugal's Grave";
        DF_MAP["7,1"].desc = "Here lies Dugal, a greedy goblin.";
        DF_MAP["7,1"].art = ART.autumn;
      } else if (state.dugalFate === "spared") {
        delete DF_MAP["7,1"].npc;
        DF_MAP["7,1"].name = "Autumn Entrance";
        DF_MAP["7,1"].desc = "The only open gap passing east into the orange Autumn section. Red barriers seal the cliffs north and south of here.";
        DF_MAP["7,1"].art = ART.autumn;
        ["8,0","9,0","8,1","9,1"].forEach(k => {
            delete DF_MAP[k].encounter;
            DF_MAP[k].name = "Quiet Autumn Clearing";
            DF_MAP[k].desc = "Crisp orange leaves blanket the empty clearing where the goblins used to camp.";
            DF_MAP[k].art = ART.autumn;
        });
        DF_MAP["8,1"].npc = "dugal_loot";
        DF_MAP["8,1"].name = "Dugal's Stash";
        DF_MAP["8,1"].desc = "Dugal rummages gleefully through piles of abandoned goblin loot.";
      } else {
        DF_MAP["7,1"].npc = "dugal";
        DF_MAP["7,1"].name = "Autumn Entrance — Dugal";
        DF_MAP["7,1"].desc = "A dark green goblin paces nervously beside the only open gap leading east into the Autumn section.";
        delete DF_MAP["8,1"].npc;
        ["8,0","9,0","8,1","9,1"].forEach(k => {
            DF_MAP[k].name = "Autumn Goblin Camp";
            DF_MAP[k].desc = "Aggressive goblins prowl among the orange leaves. Bring a Beetle Leg to heal if you are unequipped.";
            DF_MAP[k].encounter = "goblin";
            DF_MAP[k].art = ART.goblin;
        });
      }
    }
    function refreshDuneTunnelsDynamicTiles() {
      if (state.quests.mondaWater === "completed") {
        DUNES_MAP["2,1"].name = "Monda's Rest";
        DUNES_MAP["2,1"].desc = "Monda stands tall in the desert sun, her mohawk swaying in the breeze.";
      } else {
        DUNES_MAP["2,1"].name = "Sun-Baked Hollow — Stranger";
        DUNES_MAP["2,1"].desc = "An orc with a wild mohawk lies parched in the desert sand.";
      }
      if (state.duneTunnelsOpen) {
        Object.assign(DUNES_MAP["0,2"],{
            name: "Dune Tunnels Entrance",
            desc: "A newly opened archway carved by Kuraka ritual magic descends into the Dune Tunnels!",
            portalTo: {zone: "dune_tunnels",x: 2,y: 9,label: "Enter Dune Tunnels" },
            art: ART.tcPortalDunes
        });
      } else {
        delete DUNES_MAP["0,2"].portalTo;
      }
      if (state.quests.mondaGhouls === "active" && (state.tunnelGhoulKills || 0) >= 10) {
        delete DT_MAP["2,8"].npc;
        DT_MAP["2,8"].name = "Dune Tunnels";
        DT_MAP["2,8"].desc = "Monda has moved deeper into the eastern cavern alcove (8,1).";
        DT_MAP["8,1"].npc = "monda_tunnels";
        DT_MAP["8,1"].name = "Monda's Eastern Camp";
        DT_MAP["8,1"].desc = "Monda waits proudly in the eastern wing, ready to reward you.";
      } else if (state.quests.mondaGhouls === "completed") {
        delete DT_MAP["2,8"].npc;
        DT_MAP["8,1"].npc = "monda_tunnels";
        DT_MAP["8,1"].name = "Monda's Eastern Camp";
        DT_MAP["8,1"].desc = "Monda rests in the eastern alcove, smiling at your progress.";
      } else {
        DT_MAP["2,8"].npc = "monda_tunnels";
        delete DT_MAP["8,1"].npc;
      }
    }

    const RM_MAP = {};
    const RM_ROWS = [
      ["vv","cr","cr","la","vv","vv","vv","rg","cr","vv"],
      ["vv","la","rg","rg","bs","bs","rg","rg","cr","vv"],
      ["rg","rg","bs","as","as","bs","rg","la","rg","vv"],
      ["rg","cr","bs","as","as","as","bs","rg","rg","vv"],
      ["ps","bs","as","as","bs","as","as","bs","rg","pk"],
      ["vv","bs","as","bs","bs","as","as","bs","vv","vv"],
      ["vv","vv","as","as","as","as","bs","vv","vv","vv"],
      ["vv","vv","vv","as","as","as","as","vv","vv","vv"],
      ["vv","vv","vv","vv","as","as","as","vv","vv","vv"],
      ["vv","vv","vv","vv","vv","pt","vv","vv","vv","vv"]
    ];
    const RM_META = {
      vv: {cls: "rm-void",name: "Volcanic Chasm",desc: "Sheer obsidian cliffs drop into bottomless magma.",walkable: false,art: ART.rmAsh },
      as: {cls: "rm-ash",name: "Ashen Foothills",desc: "Warm gray ash coats the mountain trail.",walkable: true,art: ART.rmAsh },
      bs: {cls: "rm-basalt",name: "Basalt Slope",desc: "Jagged volcanic rock cuts upward toward the caldera.",walkable: true,art: ART.rmAsh },
      rg: {cls: "rm-ridge",name: "Crimson Ridge",desc: "Heat shimmers across glowing fissures in the red stone.",walkable: true,art: ART.rmLava },
      la: {cls: "rm-lava",name: "Lava Shelf",desc: "Rivers of molten rock hiss beside the narrow ledge.",walkable: true,art: ART.rmLava },
      cr: {cls: "rm-crater",name: "Caldera Rim",desc: "A blackened volcanic crater pulsing with primordial heat.",walkable: true,art: ART.rmLava },
      pt: {cls: "rm-portal-tc",name: "Pass to Thorned Crossway",desc: "A steep mountain pass descending back to Thorned Crossway.",walkable: true,art: ART.tcPortalRm },
      ps: {cls: "rm-portal-swamp",name: "Portal to the Swamps",desc: "A misty, moss-choked descent winds westward into the shadowed Swamps. Two Hard Raid Bosses stir in the mire beyond, but the path is not open yet.",walkable: true,art: ART.rmPortalSwamp },
      pk: {cls: "rm-portal-spiked",name: "Trail to The Spiked Slopes",desc: "In the east of the Red Mountains, a further trail winds upwards — who knows where it might lead? Jagged mountainous peaks nest small areas together, spikes protruding everywhere.",walkable: true,art: ART.rmPortalSpiked }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const m = RM_META[RM_ROWS[y][x]];
        RM_MAP[`${x},${y}`] = {x,y,type: m.cls,name: m.name,desc: m.desc,walkable: m.walkable,art: m.art,barrierRight: false };
      }
    }
    Object.assign(RM_MAP["5,9"],{portalTo: {zone: "thorned_crossway",x: 5,y: 0,label: "Return to Thorned Crossway" } });
    Object.assign(RM_MAP["0,4"],{name: "Portal to The Swamplands",desc: "A misty, moss-choked descent winds westward into the murky Swamplands.",portalTo: {zone: "swamplands",x: 9,y: 4,label: "Travel to The Swamplands" },portalGuardian: "guardian_rm_swamp",art: ART.rmPortalSwamp });
    Object.assign(RM_MAP["9,4"],{name: "Portal to The Spiked Slopes",desc: "In the east of the Red Mountains, a further trail climbs upwards into mountainous terrain where many small areas nest together and spikes protrude everywhere. Who knows where it might lead?",placeholderPortal: "🔒 Trail Sealed — The Spiked Slopes (Coming Soon)",art: ART.rmPortalSpiked });
    Object.assign(RM_MAP["4,8"],{name: "Scout Kael's Outpost",desc: "Scout Kael keeps watch over the Ashen Foothills, sword drawn against prowling hounds.",npc: "kael",art: ART.rmNpcKael });
    Object.assign(RM_MAP["4,7"],{name: "Kael the Hungerer",desc: "A robed, blonde-haired figure moves like a ghost through the ash. As she gets closer, you notice blood-red eyes and an aura of violence emanating around her.",npc: "hungerer",art: ART.rmNpcHungerer });
    Object.assign(RM_MAP["2,5"],{name: "Vexa's Pyre",desc: "Pyromancer Vexa studies flickering runes beside a floating brazier.",npc: "vexa",art: ART.rmNpcVexa });
    Object.assign(RM_MAP["7,4"],{name: "Dorin's Obsidian Forge",desc: "Forgemaster Dorin hammers glowing volcanic ore over a lava vent.",npc: "dorin",art: ART.rmNpcDorin });
    [["6,7"],["6,8"],["3,6"],["4,6"]].forEach(([k]) => {
        Object.assign(RM_MAP[k],{name: "Ash Hound Pack",desc: "Smoldering Ash Hounds prowl through the cinders.",encounter: "ash_hound",art: ART.ashHound });
    });
    [["2,6"],["3,5"],["6,5"]].forEach(([k]) => {
        Object.assign(RM_MAP[k],{name: "Basalt Imp Nest",desc: "Cackling Basalt Imps hurl glowing stones from the rocks.",encounter: "basalt_imp",art: ART.basaltImp });
    });
    [["5,4"],["3,4"]].forEach(([k]) => {
        Object.assign(RM_MAP[k],{name: "Magma Beetle Burrow",desc: "Armored Magma Beetles scuttle over superheated basalt.",encounter: "magma_beetle",art: ART.magmaBeetle });
    });
    [["2,3"],["3,3"],["4,2"],["5,2"]].forEach(([k]) => {
        Object.assign(RM_MAP[k],{name: "Cinder Cultist Shrine",desc: "Hooded Cinder Cultists chant dark fire rituals.",encounter: "cinder_cultist",art: ART.cinderCultist });
    });
    [["4,1"],["5,1"],["6,1"],["7,2"],["2,1"]].forEach(([k]) => {
        Object.assign(RM_MAP[k],{name: "Obsidian Sentinel Gate",desc: "Towering Obsidian Sentinels guard the upper caldera.",encounter: "obsidian_sentinel",art: ART.obsidianSentinel });
    });
    Object.assign(RM_MAP["1,3"],{name: "Ashen Warlord's Bastion",desc: "Medium Raid Boss: The Ashen Warlord commands the volcanic vanguard here.",raidBoss: "ashen_warlord",raidLabel: "Ashen Warlord",art: ART.obsidianSentinel });
    Object.assign(RM_MAP["8,1"],{name: "Magma Golem's Caldera",desc: "Hard Raid Boss: A colossal Magma Golem slumbers inside the molten core.",raidBoss: "magma_golem",raidLabel: "Magma Golem",art: ART.rmLava });
    Object.assign(RM_MAP["8,0"],{
        name: "The Branded's Pyre",
        desc: "Blistering flames lick the north-eastern caldera rim. The Branded stands wreathed in pure fire!",
        encounter: "branded",
        art: ART.cinderCultist
    });
    Object.assign(RM_MAP["2,0"],{name: "Cinder Drake's Aerie",desc: "Hard Raid Boss: The Cinder Drake circles the blazing volcanic peak.",raidBoss: "cinder_drake",raidLabel: "Cinder Drake",art: ART.rmLava });
    /* FUTURE ROADMAP (Post-Beta Zones — not active yet):
   - swamps: The Swamps (enters from Red Mountains rm-portal-swamp)
   - crownlands: The Crownlands (final zone leading to The King of Crownland)
*/
    const SWAMP_MAP = {};
    const SWAMP_ROWS = [
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"],
      ["vv","em","em","em","vv","vv","mo","mo","vv","vv"],
      ["vv","em","em","em","mi","mi","pa","mo","mo","vv"],
      ["vv","vv","em","em","mi","pa","pa","mo","mo","vv"],
      ["vv","vv","em","mi","mi","pa","pa","pa","mo","pr"],
      ["vv","vv","vv","mi","mi","mi","pa","mo","mo","vv"],
      ["vv","vv","bo","bo","mi","mi","pa","mo","vv","vv"],
      ["vv","bo","bo","bo","mi","pa","pa","vv","vv","vv"],
      ["vv","vv","bo","bo","bo","vv","vv","vv","vv","vv"],
      ["vv","vv","vv","vv","vv","vv","vv","vv","vv","vv"]
    ];
    const SWAMP_META = {
      vv: {cls: "sw-void",name: "Impassable Fen",desc: "Bottomless black peat and twisted roots block passage.",walkable: false,art: ART.swampMire },
      mi: {cls: "sw-mire",name: "Murky Purple Mire",desc: "Violet fog hangs low over squelching dark mud.",walkable: true,art: ART.swampMire },
      pa: {cls: "sw-pale",name: "Pale Marsh",desc: "Ghostly pale reeds whisper in the stagnant breeze.",walkable: true,art: ART.swampMire },
      mo: {cls: "sw-moss",name: "Mossy Thicket",desc: "Damp emerald moss and gnarled cypress roots carpet the ground.",walkable: true,art: ART.swampMire },
      bo: {cls: "sw-bog",name: "Deep Bog",desc: "Bubbling dark-green water pools around sunken stones.",walkable: true,art: ART.swampMire },
      em: {cls: "sw-ember",name: "Smoldering Peat",desc: "Unnatural heat boils up through purple ash and burning ooze.",walkable: true,art: ART.swampEmber },
      pr: {cls: "sw-portal-rm",name: "Pass to Red Mountains",desc: "A rocky climb leads back east toward the Red Mountains.",walkable: true,art: ART.tcPortalRm }
    };
    for (let y = 0;y < 10;y++) {
      for (let x = 0;x < 10;x++) {
        const m = SWAMP_META[SWAMP_ROWS[y][x]];
        SWAMP_MAP[`${x},${y}`] = {x,y,type: m.cls,name: m.name,desc: m.desc,walkable: m.walkable,art: m.art,barrierRight: false };
      }
    }
    Object.assign(SWAMP_MAP["9,4"],{portalTo: {zone: "red_mountains",x: 0,y: 4,label: "Return to Red Mountains" } });
    Object.assign(SWAMP_MAP["7,4"],{name: "Lucina's Grove",desc: "Lucina the Dryad tends to a glowing pale willow amidst the encroaching mire.",npc: "lucina",art: ART.npcLucina });
    Object.assign(SWAMP_MAP["3,5"],{name: "Arod's Watch",desc: "Arod the Grey leans upon a rune-carved staff, gazing north toward the smoldering peat.",npc: "arod",art: ART.npcArod });
    [["8,3"],["7,2"],["8,5"],["6,3"],["7,6"]].forEach(([k]) => {
        Object.assign(SWAMP_MAP[k],{name: "Giant Beetle Nest",desc: "Massive armored Giant Beetles lumber through the mossy roots.",encounter: "giant_beetle",art: ART.giantBeetle });
    });
    [["5,2"],["5,3"],["5,5"],["5,6"],["4,7"],["6,7"]].forEach(([k]) => {
        Object.assign(SWAMP_MAP[k],{name: "Sunken Battlefield",desc: "Rotting Zombie Soldiers drag rusted blades through the pale mist.",encounter: "zombie_soldier",art: ART.zombieSoldier });
    });
    [["3,2"],["2,3"],["3,3"],["2,4"],["1,2"],["2,2"]].forEach(([k]) => {
        Object.assign(SWAMP_MAP[k],{name: "Boiling Mire",desc: "Blistering Fiery Oozes bubble across the scorched peat. Frost bites deep against them.",encounter: "fiery_ooze",art: ART.fieryOoze });
    });
    Object.assign(SWAMP_MAP["2,8"],{name: "Bog Hydra's Fen",desc: "Medium Raid Boss: The Bog Hydra coils beneath the deep green bog.",raidBoss: "bog_hydra",raidLabel: "Bog Hydra",art: ART.swampMire });
    Object.assign(SWAMP_MAP["1,7"],{name: "Groffin the Poisonous",desc: "A bulge in the mire explodes and releases a deluge of rot across the fields. Some of it hits your armor and it fizzles. As the smoke rises, you observe a mountain's shadow exit the water, and you consider your next options carefully...",raidBoss: "groffin_the_poisonous",raidLabel: "Groffin the Poisonous",art: ART.swampMire });
    Object.assign(SWAMP_MAP["6,1"],{name: "Polarif the Golden",desc: "On top of a colosseum stands a giant statue of a man-like lion, his mane golden and shield held up toward the sun. The sunrays reflected off the shield start to burn your eyes; you cover yourself with the palm of your hand. A moment later a sudden shadow covers the entire area, and somehow the statue has gotten closer...",raidBoss: "polarif_the_golden",raidLabel: "Polarif the Golden",art: ART.swampMire });
    Object.assign(SWAMP_MAP["1,1"],{name: "Altar of the Everflame",desc: "Extreme Raid Boss: Sir Grumdor the Everflame blazes atop the scorched swamp altar!",raidBoss: "sir_grumdor",raidLabel: "Sir Grumdor the Everflame",requiresGrumdorSummon: true,art: ART.sirGrumdor });
    const ZONE_MAPS = {
      dim_forest: {title: "Dim Forest",map: DF_MAP },
      thorned_crossway: {title: "Thorned Crossway",map: TC_MAP },
      dunes: {title: "The Dunes",map: DUNES_MAP },
      red_mountains: {title: "Red Mountains",map: RM_MAP },
      swamplands: {title: "The Swamplands",map: SWAMP_MAP },
      dune_tunnels: {title: "Dune Tunnels",map: DT_MAP }
    };
    function getCurrentMap() {
      return (ZONE_MAPS[state.zone] || ZONE_MAPS.dim_forest).map;
    }
    function getTileKey(x,y,zone = state.zone) {
      return `${zone}:${x},${y}`;
    }
    function getEffectiveItem(id) {
      const base = ITEMS[id];
      if (!base) return null;
      const upg = state.gearUpgrades[id] || 0;
      if (upg <= 0) return base;
      const clone = {...base,upgradeLevel: upg,name: `${base.name} +${upg}` };
      ["atk","frostAtk","fireAtk","holyAtk","poisonAtk","adaptiveAtk","def","hp"].forEach(stat => {
          if ((clone[stat] || 0) > 0) clone[stat] += upg * 2;
      });
      ["dodgeChance","doubleAttackChance","critChance","lifestealChance","stunChance"].forEach(stat => {
          if ((clone[stat] || 0) > 0) clone[stat] = Math.round((clone[stat] + 0.01 * upg) * 1000) / 1000;
      });
      ["fullBlockChance","elemBlockChance"].forEach(stat => {
          if ((clone[stat] || 0) > 0) clone[stat] = Math.min(0.02,Math.round((clone[stat] + 0.005 * upg) * 1000) / 1000);
      });
      if (clone.crownGainPct > 0) clone.crownGainPct += upg * 2;
      if (clone.poisonResistPct > 0) clone.poisonResistPct += upg * 2;
      return clone;
    }
    function getAllEffectiveItems() {
      const out = {};
      Object.keys(ITEMS).forEach(id => {out[id] = getEffectiveItem(id);});
      return out;
    }
    function getDiscoveryKey() {
      return "pr_discovered_raids_" + (state.playerId || window.currentPlayerId || "guest");
    }
    function loadDiscoveredRaids() {
      try {
        const raw = localStorage.getItem(getDiscoveryKey());
        if (raw) state.discoveredRaids = Object.assign({},state.discoveredRaids,JSON.parse(raw));
      } catch (_) {}
    }
    function saveDiscoveredRaids() {
      try {localStorage.setItem(getDiscoveryKey(),JSON.stringify(state.discoveredRaids));} catch (_) {}
    }
    function discoverRaid(bossId) {
      if (!bossId || state.discoveredRaids[bossId]) return;
      state.discoveredRaids[bossId] = true;
      saveDiscoveredRaids();
    }
    function isRaidDiscovered(bossId) {
      loadDiscoveredRaids();
      return !!state.discoveredRaids[bossId];
    }
    const PX_PALETTE = {"K": "#121014","W": "#f8fafc","I": "#dff3ff","C": "#f5e6c8","S": "#cbd5e1","D": "#64748b","G": "#4ade80","E": "#16a34a","L": "#bef264","R": "#ef4444","M": "#991b1b","O": "#f97316","Y": "#fde047","A": "#f59e0b","B": "#38bdf8","U": "#2563eb","P": "#c084fc","V": "#e879f9","T": "#d6b485","N": "#9a5b32","H": "#5c341d"};
    const PX_WORLD_SPRITES = window.PX_WORLD_SPRITES || {};
    const PX_SVG_CACHE = {};
    function renderPixelTileSvg(spriteId) {
      if (!spriteId || !PX_WORLD_SPRITES[spriteId]) return "";
      if (PX_SVG_CACHE[spriteId]) return PX_SVG_CACHE[spriteId];
      const rows = PX_WORLD_SPRITES[spriteId];
      let rects = "";
      for (let y = 0;y < rows.length;y++) {
        const row = rows[y];
        let x = 0;
        while (x < row.length) {
          const ch = row[x];
          if (ch === "." || !PX_PALETTE[ch]) {x++;continue;}
          let run = 1;
          while (x + run < row.length && row[x + run] === ch) run++;
          rects += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${PX_PALETTE[ch]}"/>`;
          x += run;
        }
      }
      const svg = `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
      PX_SVG_CACHE[spriteId] = svg;
      return svg;
    }
    function getTileDiscoveryStorageKey() {
      return "pr_discovered_tiles_" + (state.playerId || window.currentPlayerId || "guest");
    }
    function loadDiscoveredTiles() {
      try {
        const raw = localStorage.getItem(getTileDiscoveryStorageKey());
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            state.discoveredTiles = Object.assign({},parsed);
          }
        }
      } catch (_) {}
    }
    function saveDiscoveredTiles() {
      try {
        localStorage.setItem(getTileDiscoveryStorageKey(),JSON.stringify(state.discoveredTiles));
      } catch (_) {}
    }
    function isTileDiscovered(zone,x,y) {
      return !!state.discoveredTiles[`${zone}:${x},${y}`];
    }
    function discoverAround(zone,cx,cy,radius = 1) {
      let changed = false;
      for (let dy = -radius;dy <= radius;dy++) {
        for (let dx = -radius;dx <= radius;dx++) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || nx > 9 || ny < 0 || ny > 9) continue;
          const k = `${zone}:${nx},${ny}`;
          if (!state.discoveredTiles[k]) {
            state.discoveredTiles[k] = true;
            changed = true;
          }
        }
      }
      if (changed) saveDiscoveredTiles();
      return changed;
    }
    function getTileSpriteInfo(t,zone) {
      if (!t) return null;
      const tileKey = `${zone}:${t.x},${t.y}`;
      if (t.npc) {
        const npcSpriteMap = {
          glenn: "npc_glenn",
          parisin: "npc_parisin",
          parisin_dunes: "npc_parisin",
          jom: "npc_jom",
          marf: "npc_marf",
          maata: "npc_maata",
          fardar: "npc_fardar",
          kael: "npc_kael",
          hungerer: "npc_hungerer",
          vexa: "npc_vexa",
          dorin: "npc_dorin",
          lucina: "npc_lucina",
          arod: "npc_arod",
          monda: (state.quests.mondaWater === "completed" ? "npc_monda" : "npc_monda_lying"),
          monda_tunnels: "npc_monda",
          gonada: "npc_gonada",
          nailo: "npc_nailo",
          arolar: "npc_arolar",
          dugal: "npc_dugal",
          dugal_loot: "npc_dugal",
          tifiri: "npc_tifiri"
        };
        if (t.npc === "maata" && state.maataDefeated) return null;
        const sid = npcSpriteMap[t.npc];
        if (!sid) return null;
        let respawnUntil = 0,respawnDur = 0;
        if ((t.npc === "parisin" || t.npc === "parisin_dunes") && Date.now() < state.parisinVanishedUntil) {
          respawnUntil = state.parisinVanishedUntil;
          respawnDur = 10000;
        }
        return {spriteId: sid,tileKey,respawnUntil,respawnDur };
      }
      if (t.raidBoss) {
        if (t.requiresGrumdorSummon && !state.grumdorSummoned) return null;
        if (PX_WORLD_SPRITES[t.raidBoss]) {
          return {spriteId: t.raidBoss,tileKey,respawnUntil: 0,respawnDur: 0,isUnique: (t.raidBoss === "sir_grumdor" || t.raidBoss === "groffin_the_poisonous" || t.raidBoss === "polarif_the_golden") };
        }
      }
      if (t.encounter) {
        if (t.encounter === "bubble_dragon" && !state.bubbleDragonSummoned) return null;
        if (t.encounter === "serpent_of_sands" && !state.serpentSummoned) return null;
        if (t.encounter === "frosty_mongrel" && !state.frostyMongrelSummoned) return null;
        if (t.encounter === "branded" && !state.brandedSummoned) return null;
        const spriteId = t.encounter === "branded" ? "cinder_cultist" : t.encounter;
        if (!PX_WORLD_SPRITES[spriteId]) return null;
        const until = state.respawnTimers[tileKey] || 0;
        const tpl = ENEMY_TABLE[t.encounter];
        const dur = state.respawnDurations[tileKey] || (tpl && tpl.respawnMs) || RESPAWN_MS;
        const isRespawning = until > Date.now();
        return {
          spriteId,
          tileKey,
          respawnUntil: isRespawning ? until : 0,
          respawnDur: dur,
          isUnique: !isRespawning && isTileUniqueActive(t,zone),
          isFrostOutline: !isRespawning && t.encounter === "frosty_mongrel"
        };
      }
      if (t.chest) {
        return {spriteId: state.chestOpened ? "chest_open" : "chest_closed",tileKey,respawnUntil: 0,respawnDur: 0 };
      }
      if (t.portalTo || t.placeholderPortal) {
        const _gActive = !t.portalGuardian
        ? false
        : (t.portalGuardian === "guardian_dim_forest"
          ? (state.quests.arolar === "active" && !state.arolarOpenedPortal && !state.defeatedGuardians.guardian_dim_forest)
          : (t.portalGuardian === "guardian_crossway_dunes"
            ? (state.quests.tifiri2 === "active" && !state.tifiriOpenedPortal && !state.defeatedGuardians.guardian_crossway_dunes)
            : !state.defeatedGuardians[t.portalGuardian]));
        if (_gActive && PX_WORLD_SPRITES[t.portalGuardian]) {
          return {spriteId: t.portalGuardian,tileKey,respawnUntil: 0,respawnDur: 0,isUnique: true };
        }
        return {spriteId: "portal",tileKey,respawnUntil: 0,respawnDur: 0 };
      }
      return null;
    }
    function calcRespawnVisualStyle(until,dur) {
      if (!until || until <= Date.now()) return {filter: "",opacity: "" };
      const total = Math.max(1000,dur || RESPAWN_MS);
      const rem = Math.max(0,until - Date.now());
      const progress = Math.max(0,Math.min(1,1 - rem / total));
      const grayPct = Math.round((1 - progress) * 100);
      const satPct = Math.round(progress * 100);
      const bright = (0.72 + 0.28 * progress).toFixed(2);
      const opac = (0.62 + 0.38 * progress).toFixed(2);
      return {
        filter: `grayscale(${grayPct}%) saturate(${satPct}%) brightness(${bright})`,
        opacity: opac
      };
    }
    const QUEST_ZONE_CROWNS = {
      dim_forest: 200,
      crossway_jom: 300,
      crossway_marf: 500,
      thorned_crossway: 500,
      dunes: 600,
      red_mountains: 650,
      swamplands: 2500,
      dune_tunnels: 3000
    };
    const QUEST_ZONE_XP = {
      dim_forest: 150,
      crossway_jom: 250,
      crossway_marf: 400,
      thorned_crossway: 400,
      dunes: 350,
      red_mountains: 500,
      swamplands: 1500,
      dune_tunnels: 2000
    };
    function awardQuestRewards(zoneKey,questLabel) {
      const crowns = QUEST_ZONE_CROWNS[zoneKey] || 200;
      const xp = QUEST_ZONE_XP[zoneKey] || 0;
      if (window.awardPlayerCrowns && crowns > 0) window.awardPlayerCrowns(crowns,{isMarket: false });
      if (xp > 0) gainXp(xp);
      setNotice(`Quest complete! +${xp.toLocaleString()} XP · +${crowns.toLocaleString()} ♛${questLabel ? ` (${questLabel})` : ""}`);
      return {xp,crowns };
    }
    function awardQuestCrowns(zoneKey,questLabel) {
      return awardQuestRewards(zoneKey,questLabel);
    }
    function recordRaidVictory(bossId) {
      if (!bossId) return;
      state.raidKills[bossId] = (state.raidKills[bossId] || 0) + 1;
      if (bossId === "mossback_troll" && state.inventory.mossback_hair <= 0) {
        state.inventory.mossback_hair = 1;
      }
      if (bossId === "wild_dragon" && state.inventory.dragon_wing_piece <= 0) {
        state.inventory.dragon_wing_piece = 1;
      }
      if (bossId === "mire_wraith" && !state.defeatedBosses.crossway) {
        state.defeatedBosses.crossway = true;
      }
      if (bossId === "sir_grumdor") {
        state.grumdorSummoned = false;
      }
      if (bossId === "mossback_troll" || bossId === "wild_dragon") bumpTrackedQuest("marf");
      if (bossId === "mossback_troll" || bossId === "ruul_the_mummy") bumpTrackedQuest("maata");
      if (bossId === "magma_golem" || bossId === "cinder_drake") bumpTrackedQuest("arod");
      if (bossId === "ashen_warlord" && state.quests.mondaScroll === "active" && (state.inventory.home_scroll || 0) < 1) {
        state.inventory.home_scroll = 1;
        bumpTrackedQuest("mondaScroll");
        saveRpgStateLocally(true);
        setNotice("📜 Ashen Warlord dropped Monda's Kuraka Home Scroll!");
      }
      render();
    }
    function getLeaderStats() {
      let bonusHp = 0,bonusAtk = 0,bonusFrost = 0,bonusFire = 0,bonusHoly = 0,bonusPoison = 0,bonusAdaptive = 0,bonusDef = 0,bonusFrostDef = 0,bonusFireDef = 0;
      let dodgeChance = 0,doubleAttackChance = 0,fullBlockChance = 0,elemBlockChance = 0,critChance = 0,crownGainPct = 0;
      let lifestealChance = 0,lifestealAmt = 0,stunChance = 0,poisonResistPct = 0,hpRegen = 0;
      Object.values(state.equipped).forEach(id => {
          if (!id || !ITEMS[id]) return;
          const it = getEffectiveItem(id);
          bonusHp += it.hp || 0;
          bonusAtk += it.atk || 0;
          bonusFrost += it.frostAtk || 0;
          bonusFire += it.fireAtk || 0;
          bonusHoly += it.holyAtk || 0;
          bonusPoison += it.poisonAtk || 0;
          bonusAdaptive += it.adaptiveAtk || 0;
          bonusDef += it.def || 0;
          bonusFrostDef += it.frostDef || 0;
          bonusFireDef += it.fireDef || 0;
          dodgeChance += it.dodgeChance || 0;
          doubleAttackChance += it.doubleAttackChance || 0;
          fullBlockChance += Math.min(0.02,it.fullBlockChance || 0);
          elemBlockChance += Math.min(0.02,it.elemBlockChance || (((it.frostDef || 0) + (it.fireDef || 0)) * 0.005));
          critChance += it.critChance || 0;
          crownGainPct += it.crownGainPct || 0;
          if (it.lifestealChance) {
            lifestealChance += it.lifestealChance;
            lifestealAmt = Math.max(lifestealAmt,it.lifestealAmt || 10);
          }
          stunChance += it.stunChance || 0;
          poisonResistPct += it.poisonResistPct || 0;
          hpRegen += it.hpRegen || 0;
      });
      if (state.race === "orc") fullBlockChance += 0.01;
      const frostSetCount = window.countEquippedSetPieces ? window.countEquippedSetPieces("frostbound",state.equipped) : 0;
      const fireSetCount = window.countEquippedSetPieces ? window.countEquippedSetPieces("emberbrand",state.equipped) : 0;
      const frostSetActive = frostSetCount >= 3;
      const fireSetActive = fireSetCount >= 3;
      const bloodHungerSetCount = window.countEquippedSetPieces ? window.countEquippedSetPieces("blood_hunger",state.equipped) : 0;
      const bloodHunger2Active = bloodHungerSetCount >= 2;
      const bloodHunger4Active = bloodHungerSetCount >= 4;
      const pvpDmgMult = bloodHunger2Active ? 1.10 : 1.0;
      const pvpCrownsMult = bloodHunger4Active ? 1.20 : 1.0;
      const pvpXpMult = bloodHunger4Active ? 2.0 : 1.0;
      if (frostSetActive && bonusFrost > 0) bonusFrost = Math.round(bonusFrost * 1.20);
      if (fireSetActive && bonusFire > 0) bonusFire = Math.round(bonusFire * 1.20);
      const wPts = key => (state.playerClass === "world" ? Math.max(0,Math.min(5,Number((state.talents && state.talents[key]) || 0))) : 0);
      const ghostPts = wPts("world_ghost");
      const solidPts = wPts("world_solid");
      const ragePts = wPts("world_rage");
      const rageActive = ragePts > 0 && state.worldRageStacks > 0 && (state.worldRageUntil || 0) > Date.now();
      const rageStacks = rageActive ? Math.min(3,state.worldRageStacks) : 0;
      const ragePct = rageStacks * ragePts;
      if (ghostPts > 0) dodgeChance += ghostPts * 0.01;
      if (ragePct > 0) crownGainPct += ragePct;
      const masteryPts = Math.max(0,Math.min(10,Number((state.talents && state.talents.mastery_stats) || 0)));
      const rawMaxHp = state.baseHp + bonusHp + (masteryPts * 5);
      const solidMult = 1 + solidPts * 0.05;
      const rageMult = 1 + ragePct * 0.01;
      const maxHp = Math.max(10,Math.round(rawMaxHp * solidMult * rageMult));
      const totalAtk = Math.max(1,Math.round((state.baseAtk + bonusAtk + masteryPts) * rageMult));
      const totalDef = Math.max(0,Math.round((state.baseDef + bonusDef + masteryPts) * rageMult));
      return {
        maxHp,
        hp: Math.min(state.hp,maxHp),
        atk: totalAtk,
        frostAtk: bonusFrost,
        fireAtk: bonusFire,
        holyAtk: bonusHoly,
        poisonAtk: bonusPoison,
        adaptiveAtk: bonusAdaptive,
        def: totalDef,
        frostDef: bonusFrostDef,
        fireDef: bonusFireDef,
        elemBlockChance: Math.min(0.65,Math.round(elemBlockChance * 10000) / 10000),
        frostSetCount,
        fireSetCount,
        frostSetActive,
        fireSetActive,
        bloodHungerSetCount,
        bloodHunger2Active,
        bloodHunger4Active,
        pvpDmgMult,
        pvpCrownsMult,
        pvpXpMult,
        dodgeChance,
        doubleAttackChance,
        fullBlockChance: Math.min(0.65,Math.round(fullBlockChance * 10000) / 10000),
        critChance,
        crownGainPct,
        lifestealChance,
        lifestealAmt,
        stunChance,
        poisonResistPct,
        hpRegen,
        masteryPts
      };
    }
    function getTileRespawnRem(key) {
      const until = state.respawnTimers[key] || 0;
      const rem = Math.ceil((until - Date.now()) / 1000);
      return rem > 0 ? rem : 0;
    }
    const UNIQUE_SPAWN_CHANCE = 0.10;
    const UNIQUE_MIN_LEVEL = 5;
    const UNIQUE_DROP_MULT = 1.35;
    function canSpawnUniqueEnemies() {
      return (state.level || 1) >= UNIQUE_MIN_LEVEL;
    }
    function rollEnemyCount(encounterType) {
      const tpl = ENEMY_TABLE[encounterType];
      if (tpl && tpl.hero) return 1;
      return Math.floor(Math.random() * 3) + 1;
    }
    function rollEnemyQueue(encounterType) {
      const count = rollEnemyCount(encounterType);
      const allowUnique = canSpawnUniqueEnemies();
      const q = [];
      for (let i = 0;i < count;i++) {
        q.push({unique: allowUnique && Math.random() < UNIQUE_SPAWN_CHANCE });
      }
      q.sort((a,b) => (b.unique ? 1 : 0) - (a.unique ? 1 : 0));
      return q;
    }
    function getTileEnemyQueue(cur,zone = state.zone) {
      if (!cur || !cur.encounter) return [];
      const key = getTileKey(cur.x,cur.y,zone);
      if (cur.encounter === "bubble_dragon") {
        if (!state.bubbleDragonSummoned) return [];
        if (!Array.isArray(state.tileEnemyQueues[key]) || !state.tileEnemyQueues[key].length) {
          state.tileEnemyQueues[key] = rollEnemyQueue(cur.encounter);
          state.tileEnemies[key] = state.tileEnemyQueues[key].length;
        }
        return state.tileEnemyQueues[key];
      }
      if (cur.encounter === "serpent_of_sands") {
        if (!state.serpentSummoned) return [];
        if (!Array.isArray(state.tileEnemyQueues[key]) || !state.tileEnemyQueues[key].length) {
          state.tileEnemyQueues[key] = rollEnemyQueue(cur.encounter);
          state.tileEnemies[key] = state.tileEnemyQueues[key].length;
        }
        return state.tileEnemyQueues[key];
      }
      if (cur.encounter === "frosty_mongrel") {
        if (!state.frostyMongrelSummoned) return [];
        if (!Array.isArray(state.tileEnemyQueues[key]) || !state.tileEnemyQueues[key].length) {
          state.tileEnemyQueues[key] = [{unique: false }];
          state.tileEnemies[key] = 1;
        }
        return state.tileEnemyQueues[key];
      }
      if (cur.encounter === "branded") {
        if (!state.brandedSummoned) return [];
        if (!Array.isArray(state.tileEnemyQueues[key]) || !state.tileEnemyQueues[key].length) {
          state.tileEnemyQueues[key] = [{unique: false }];
          state.tileEnemies[key] = 1;
        }
        return state.tileEnemyQueues[key];
      }
      const until = state.respawnTimers[key] || 0;
      if (until > 0) {
        if (Date.now() >= until) {
          delete state.respawnTimers[key];
          state.tileEnemyQueues[key] = rollEnemyQueue(cur.encounter);
          state.tileEnemies[key] = state.tileEnemyQueues[key].length;
        } else {
          return [];
        }
      }
      if (!Array.isArray(state.tileEnemyQueues[key])) {
        state.tileEnemyQueues[key] = rollEnemyQueue(cur.encounter);
        state.tileEnemies[key] = state.tileEnemyQueues[key].length;
      } else if (!canSpawnUniqueEnemies() && state.tileEnemyQueues[key].some(inst => inst.unique)) {
        state.tileEnemyQueues[key] = state.tileEnemyQueues[key].map(inst => ({...inst,unique: false }));
      }
      return state.tileEnemyQueues[key];
    }
    function getTileEnemyCount(cur,zone = state.zone) {
      return getTileEnemyQueue(cur,zone).length;
    }
    function isTileUniqueActive(cur,zone = state.zone) {
      if (!canSpawnUniqueEnemies()) return false;
      const q = getTileEnemyQueue(cur,zone);
      return q.length > 0 && q.some(inst => inst.unique);
    }
    function setNotice(msg) {
      state.notice = msg;
      const el = document.getElementById("df-notice");
      if (el) el.textContent = msg;
    }
    function getActiveScryerHints() {
      const scryCount = state.scryUnits || 0;
      if (scryCount < 1) return [];
      const meta = window.getScryerMeta ? window.getScryerMeta(state.race) : {singular: "Scryer",plural: "Scryers" };
      const hints = [];
      if (state.zone === "dim_forest" && !state.keyDroppedOnce && !state.chestOpened && (state.inventory.mysterious_key || 0) <= 0) {
        hints.push({
            id: "df_goblin_key",
            text: `Your ${meta.singular} tells you that the goblins to the north-east hold a key.`
        });
      }
      return hints;
    }
    function openScryerMessage() {
      const hints = getActiveScryerHints();
      if (!hints.length) return;
      hints.forEach(h => {state.seenScryerHints[h.id] = true;});
      state.scryerModalOpen = true;
      renderHudAndDrawer();
    }
    function closeScryerMessage() {
      state.scryerModalOpen = false;
      renderHudAndDrawer();
    }
    function setScryUnits(count) {
      state.scryUnits = Math.max(0,parseInt(count,10) || 0);
      renderHudAndDrawer();
    }
    function consumeWorldItem(key,qty) {
      const cur = state.inventory[key] || 0;
      const take = Math.min(cur,Math.max(1,parseInt(qty,10) || 1));
      if (take <= 0) return 0;
      state.inventory[key] = cur - take;
      if (key === "beetle_leg" && state.inventory.beetle_legs_quest > state.inventory.beetle_leg) {
        state.inventory.beetle_legs_quest = state.inventory.beetle_leg;
      }
      render();
      return take;
    }
    function removeOwnedGear(id) {
      const idx = state.ownedGear.indexOf(id);
      if (idx === -1) return false;
      const equippedIds = new Set(Object.values(state.equipped).filter(Boolean));
      if (equippedIds.has(id)) return false;
      state.ownedGear.splice(idx,1);
      render();
      return true;
    }
    const TURN_REGEN_MS = 2 * 60 * 1000;
    function getMaxTurns(lv = state.level) {
      const cappedLv = Math.min(40,Math.max(1,lv || 1));
      const quickPts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_quick || 0))) : 0;
      return 10 + Math.max(0,cappedLv - 1) * 4 + quickPts * 10;
    }
    function getEnemyTurnCost(type) {
      const tpl = ENEMY_TABLE[type];
      if (!tpl) return 1;
      if (tpl.gatekeeper) return 5;
      if (tpl.hero) return 2;
      return 1;
    }
    function getTurnStorageKey() {
      return "pr_world_turns_" + (state.playerId || window.currentPlayerId || "guest");
    }
    function saveTurnsLocally() {
      try {
        localStorage.setItem(getTurnStorageKey(),JSON.stringify({
              turns: state.turns,
              lastTurnRegenAt: state.lastTurnRegenAt,
              level: state.level
        }));
      } catch (_) {}
    }
    function loadTurnsLocally() {
      try {
        const raw = localStorage.getItem(getTurnStorageKey());
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (typeof parsed.turns === "number") state.turns = Math.max(0,parsed.turns);
        if (typeof parsed.lastTurnRegenAt === "number" && parsed.lastTurnRegenAt > 0) {
          state.lastTurnRegenAt = parsed.lastTurnRegenAt;
        }
        return true;
      } catch (_) {return false;}
    }
    async function syncTurnsToSupabase() {
      if (!window.sb || !window.currentPlayerId) return;
      try {
        await window.sb.rpc("sync_player_turns",{
            p_player_id: window.currentPlayerId,
            p_turns: state.turns,
            p_last_regen_at: new Date(state.lastTurnRegenAt).toISOString()
        });
      } catch (_) {}
    }
    function applyTurnRegen(persist = true) {
      const maxT = getMaxTurns();
      const now = Date.now();
      if (state.turns >= maxT) {
        state.lastTurnRegenAt = now;
        if (persist) saveTurnsLocally();
        return false;
      }
      if (!state.lastTurnRegenAt || state.lastTurnRegenAt > now) {
        state.lastTurnRegenAt = now;
      }
      const elapsed = now - state.lastTurnRegenAt;
      const gained = Math.floor(elapsed / TURN_REGEN_MS);
      if (gained > 0) {
        state.turns = Math.min(maxT,state.turns + gained);
        state.lastTurnRegenAt = state.turns >= maxT ? now : (state.lastTurnRegenAt + gained * TURN_REGEN_MS);
        if (persist) {
          saveTurnsLocally();
          syncTurnsToSupabase();
        }
        return true;
      }
      return false;
    }
    function getTurnInfo() {
      applyTurnRegen(false);
      const maxTurns = getMaxTurns();
      const remMs = state.turns >= maxTurns ? 0 : Math.max(0,TURN_REGEN_MS - (Date.now() - state.lastTurnRegenAt));
      return {turns: state.turns,maxTurns,remMs };
    }
    function spendTurns(cost,forceFloor = false) {
      applyTurnRegen(false);
      const amt = Math.max(0,parseInt(cost,10) || 0);
      if (amt <= 0) return true;
      if (!forceFloor && state.turns < amt) return false;
      const wasFull = state.turns >= getMaxTurns();
      state.turns = Math.max(0,state.turns - amt);
      if (wasFull) state.lastTurnRegenAt = Date.now();
      saveTurnsLocally();
      syncTurnsToSupabase();
      renderTurnsHud();
      return true;
    }
    function applyGlobalTurnRefill(refilledAtMs = Date.now(),isSelfTrigger = false) {
      const maxT = getMaxTurns();
      state.turns = Math.max(state.turns || 0,maxT);
      state.lastTurnRegenAt = refilledAtMs || Date.now();
      saveTurnsLocally();
      renderTurnsHud();
      if (!isSelfTrigger) {
        setNotice(`⚡ The Realm Master refilled everyone's turns! (${state.turns}/${maxT})`);
      }
      render();
    }
    let _rpgLoadedForPlayer = null;
    let _rpgCloudHydratedForPlayer = null;
    let _rpgCloudSaveTimer = null;
    function countSpentTalentsInObj(s) {
      if (!s || !s.talents || typeof s.talents !== "object") return 0;
      return Object.values(s.talents).reduce((a,b) => a + Math.max(0,Number(b) || 0),0);
    }
    function rpgProgressScore(s) {
      if (!s || typeof s !== "object") return 0;
      const lv = Number(s.level || 1);
      const xp = Number(s.xp || 0);
      const gear = Array.isArray(s.ownedGear) ? s.ownedGear.length : 0;
      const invSum = s.inventory && typeof s.inventory === "object"
      ? Object.values(s.inventory).reduce((a,b) => a + (Number(b) || 0),0)
      : 0;
      const talentSum = countSpentTalentsInObj(s);
      return (lv - 1) * 10000 + xp * 10 + gear * 500 + talentSum * 250 + invSum;
    }
    function getRpgStateStorageKey() {
      return "pr_rpg_state_" + (state.playerId || window.currentPlayerId || "guest");
    }
    function serializeRpgState() {
      return {
        level: state.level,
        xp: state.xp,
        playerClass: state.playerClass || null,
        talents: {...(state.talents || {}) },
        xpToNext: state.xpToNext,
        baseHp: state.baseHp,
        hp: (state.combatOutcome === "dying" || state.combatOutcome === "lost") ? getLeaderStats().maxHp : state.hp,
        baseAtk: state.baseAtk,
        baseDef: state.baseDef,
        equipped: {...state.equipped },
        gearUpgrades: {...state.gearUpgrades },
        blockCharges: state.blockCharges || 0,
        zone: state.zone,
        px: state.px,
        py: state.py,
        inventory: {...state.inventory },
        ownedGear: Array.isArray(state.ownedGear) ? [...state.ownedGear] : [],
        discoveredGear: Array.isArray(state.discoveredGear) ? [...state.discoveredGear] : [],
        biggerBagOwned: !!state.biggerBagOwned,
        keyDroppedOnce: !!state.keyDroppedOnce,
        chestOpened: !!state.chestOpened,
        bubbleFirstKillDone: !!state.bubbleFirstKillDone,
        bubbleBloodDroppedOnce: !!state.bubbleBloodDroppedOnce,
        snakeBloodDroppedOnce: !!state.snakeBloodDroppedOnce,
        defeatedBosses: {...state.defeatedBosses },
        defeatedGuardians: {...state.defeatedGuardians },
        dodgeChance: getLeaderStats().dodgeChance || 0,
        fullBlockChance: getLeaderStats().fullBlockChance || 0,
        critChance: getLeaderStats().critChance || 0,
        raidKills: {...state.raidKills },
        seenScryerHints: {...state.seenScryerHints },
        quests: {...state.quests },
        maataDefeated: !!state.maataDefeated,
        arolarOpenedPortal: !!state.arolarOpenedPortal,
        tifiriOpenedPortal: !!state.tifiriOpenedPortal,
        dugalGoblinKills: Math.max(0,Number(state.dugalGoblinKills || 0)),
        dugalFate: state.dugalFate || "",
        tunnelGhoulKills: state.tunnelGhoulKills || 0,
        duneTunnelsOpen: !!state.duneTunnelsOpen,
        gonadaBahaloClaimed: !!state.gonadaBahaloClaimed,
        fardarFreeCrownPaid: !!state.fardarFreeCrownPaid,
        fardarSeenIntro: !!state.fardarSeenIntro,
        fardarFreeUpgrade: !!state.fardarFreeUpgrade,
        parisinDunesSeenIntro: !!state.parisinDunesSeenIntro,
        parisinDunesCompleted: !!state.parisinDunesCompleted,
        serpentSummoned: !!state.serpentSummoned,
        bubbleDragonSummoned: !!state.bubbleDragonSummoned,
        frostyMongrelSummoned: !!state.frostyMongrelSummoned,
        brandedSummoned: !!state.brandedSummoned,
        grumdorSummoned: !!state.grumdorSummoned,
        swampKills: Math.max(0,Number(state.swampKills || 0)),
        glennSeenIntro: !!state.glennSeenIntro,
        glennAskedWho: !!state.glennAskedWho,
        glennAskedFeed: !!state.glennAskedFeed,
        jomSeenIntro: !!state.jomSeenIntro,
        jomAskedWho: !!state.jomAskedWho,
        jomAskedFarm: !!state.jomAskedFarm,
        jomGaveLegs: !!state.jomGaveLegs,
        marfAskedWhy: !!state.marfAskedWhy,
        marfUnlocked: !!state.marfUnlocked,
        lastNpc: state.lastNpc || "glenn",
        parisinVanishedUntil: state.parisinVanishedUntil || 0,
        parisinCompletedCount: state.parisinCompletedCount || 0,
        parisinRepeatIntroSeen: !!state.parisinRepeatIntroSeen,
        glennGuideDone: !!state.glennGuideDone,
        discoveredTiles: {...(state.discoveredTiles || {}) },
        discoveredRaids: {...(state.discoveredRaids || {}) },
        statsAtk: getLeaderStats().atk,
        statsDef: getLeaderStats().def,
        statsMaxHp: getLeaderStats().maxHp,
        statsFrostAtk: getLeaderStats().frostAtk || 0,
        statsFireAtk: getLeaderStats().fireAtk || 0,
        statsHolyAtk: getLeaderStats().holyAtk || 0,
        statsPoisonAtk: getLeaderStats().poisonAtk || 0,
        statsAdaptiveAtk: getLeaderStats().adaptiveAtk || 0,
        statsFrostDef: getLeaderStats().frostDef || 0,
        statsFireDef: getLeaderStats().fireDef || 0,
        elemBlockChance: getLeaderStats().elemBlockChance || 0,
        poisonResistPct: getLeaderStats().poisonResistPct || 0,
        pvpDmgMult: getLeaderStats().pvpDmgMult || 1,
        pvpCrownsMult: getLeaderStats().pvpCrownsMult || 1,
        pvpXpMult: getLeaderStats().pvpXpMult || 1,
        bloodHunger2Active: !!getLeaderStats().bloodHunger2Active,
        bloodTurns: (window.getBloodTurnState ? (() => {const b = window.getBloodTurnState();return {turns: b.turns,lastRegenMs: b.lastRegenMs,pvpPotionUntil: b.pvpPotionUntil || 0,hideyPotionUntil: b.hideyPotionUntil || 0 };})() : null),
        dailyMerc: (window.getDailyMercState ? window.getDailyMercState() : null),
        rpg_rev: _lastCloudRev || 0,
        savedAt: Date.now()
      };
    }
    function resetRpgFieldsToDefault() {
      state.level = 1;
      state.xp = 0;
      state.xpToNext = 25;
      state.baseHp = 10;
      state.hp = 10;
      state.baseAtk = 1;
      state.baseDef = 1;
      state.equipped = {head: null,shoulder: null,necklace: null,chest: null,gloves: null,feet: null,mainHand: null,offHand: null };
      state.gearUpgrades = {};
      state.blockCharges = 0;
      state.zone = "dim_forest";
      state.playerClass = null;
      state.talents = {};
      state.worldRageStacks = 0;
      state.worldRageUntil = 0;
      state.px = 0;
      state.py = 0;
      state.prevZone = "dim_forest";
      state.prevPx = 0;
      state.prevPy = 0;
      Object.keys(state.inventory).forEach(k => {state.inventory[k] = 0;});
      state.ownedGear = [];
      state.discoveredGear = [];
      state.biggerBagOwned = false;
      if (window.setBackpackExtraSlots) window.setBackpackExtraSlots(0);
      state.keyDroppedOnce = false;
      state.chestOpened = false;
      state.bubbleFirstKillDone = false;
      state.bubbleBloodDroppedOnce = false;
      state.snakeBloodDroppedOnce = false;
      state.defeatedBosses = {dim_forest: false,crossway: false };
      state.defeatedGuardians = {};
      state.raidKills = {};
      state.seenScryerHints = {};
      state.quests = {glenn: "not_started",glennDelivery: "not_started",glennHelm: "not_started",parisin: "not_started",jom: "not_started",marf: "not_started",maata: "not_started",parisinDunes: "not_started",fardar1: "not_started",fardar2: "not_started",kael: "not_started",vexa: "not_started",dorin: "not_started",lucina: "not_started",arod: "not_started",bh_club: "not_started",bh_robe: "not_started",bh_hood: "not_started",bh_ring: "not_started",mondaWater: "not_started",mondaFeed: "not_started",mondaScroll: "not_started",mondaGhouls: "not_started",gonadaIntro: "not_started",kurakaBoots: "not_started",kurakaGloves: "not_started",kurakaShoulders: "not_started",kurakaHelm: "not_started",kurakaChest: "not_started",arolar: "not_started",dugal: "not_started",tifiri1: "not_started",tifiri2: "not_started" };
      state.maataDefeated = false;
      state.arolarOpenedPortal = false;
      state.tifiriOpenedPortal = false;
      state.dugalGoblinKills = 0;
      state.dugalFate = "";
      state.fardarSeenIntro = false;
      state.fardarFreeUpgrade = false;
      state.parisinDunesSeenIntro = false;
      state.parisinDunesCompleted = false;
      state.serpentSummoned = false;
      state.bubbleDragonSummoned = false;
      state.frostyMongrelSummoned = false;
      state.brandedSummoned = false;
      state.grumdorSummoned = false;
      state.swampKills = 0;
      state.tunnelGhoulKills = 0;
      state.duneTunnelsOpen = false;
      state.gonadaBahaloClaimed = false;
      state.mondaDancing = false;
      state.fardarFreeCrownPaid = false;
      state.glennSeenIntro = false;
      state.glennAskedWho = true;
      state.glennAskedFeed = true;
      state.jomSeenIntro = false;
      state.jomAskedWho = true;
      state.jomAskedFarm = true;
      state.jomGaveLegs = false;
      state.marfAskedWhy = true;
      state.marfUnlocked = false;
      state.lastNpc = "glenn";
      state.parisinVanishedUntil = 0;
      state.parisinCompletedCount = 0;
      state.parisinRepeatIntroSeen = false;
      state.glennGuideDone = false;
    }
    function applySavedRpgState(saved) {
      if (!saved || typeof saved !== "object") return false;
      if (typeof saved.level === "number" && saved.level >= 1) state.level = Math.min(40,Math.floor(saved.level));
      if (saved.playerClass && ["raid","world","pvp"].includes(saved.playerClass)) state.playerClass = saved.playerClass;
      else state.playerClass = null;
      if (saved.talents && typeof saved.talents === "object") state.talents = {...saved.talents };
      else state.talents = {};
      if (typeof saved.xp === "number" && saved.xp >= 0) state.xp = Math.floor(saved.xp);
      if (typeof saved.xpToNext === "number" && saved.xpToNext >= 1) state.xpToNext = Math.floor(saved.xpToNext);
      if (state.level >= 10 && state.level < 20) state.xpToNext = getXpToNextForLevel(state.level);
      if (typeof saved.baseHp === "number" && saved.baseHp >= 10) state.baseHp = Math.floor(saved.baseHp);
      if (typeof saved.baseAtk === "number" && saved.baseAtk >= 1) state.baseAtk = Math.floor(saved.baseAtk);
      if (typeof saved.baseDef === "number" && saved.baseDef >= 1) state.baseDef = Math.floor(saved.baseDef);
      if (saved.equipped && typeof saved.equipped === "object") {
        Object.keys(state.equipped).forEach(sl => {
            const id = saved.equipped[sl];
            state.equipped[sl] = (id && ITEMS[id]) ? id : null;
        });
      }
      if (typeof saved.tunnelGhoulKills === "number") state.tunnelGhoulKills = Math.max(0,Math.floor(saved.tunnelGhoulKills));
      if (typeof saved.duneTunnelsOpen === "boolean") state.duneTunnelsOpen = saved.duneTunnelsOpen;
      if (typeof saved.gonadaBahaloClaimed === "boolean") state.gonadaBahaloClaimed = saved.gonadaBahaloClaimed;
      if (typeof saved.fardarFreeCrownPaid === "boolean") state.fardarFreeCrownPaid = saved.fardarFreeCrownPaid;
      if (saved.gearUpgrades && typeof saved.gearUpgrades === "object") {
        state.gearUpgrades = {...saved.gearUpgrades };
      }
      if (typeof saved.blockCharges === "number") state.blockCharges = Math.max(0,Math.floor(saved.blockCharges));
      state.biggerBagOwned = !!saved.biggerBagOwned;
      if (saved.defeatedGuardians && typeof saved.defeatedGuardians === "object") state.defeatedGuardians = {...saved.defeatedGuardians };
      if (typeof saved.arolarOpenedPortal === "boolean") state.arolarOpenedPortal = saved.arolarOpenedPortal;
      if (typeof saved.tifiriOpenedPortal === "boolean") state.tifiriOpenedPortal = saved.tifiriOpenedPortal;
      if (typeof saved.dugalGoblinKills === "number") state.dugalGoblinKills = Math.max(0,Math.floor(saved.dugalGoblinKills));
      if (typeof saved.dugalFate === "string") state.dugalFate = saved.dugalFate;
      if (window.setBackpackExtraSlots) window.setBackpackExtraSlots(state.biggerBagOwned ? 15 : 0);
      if (saved.zone && ZONE_MAPS[saved.zone]) state.zone = saved.zone;
      if (typeof saved.px === "number" && typeof saved.py === "number") {
        const tile = (ZONE_MAPS[state.zone] && ZONE_MAPS[state.zone].map[`${saved.px},${saved.py}`]);
        if (tile && tile.walkable) {
          state.px = saved.px;
          state.py = saved.py;
          state.prevZone = state.zone;
          state.prevPx = saved.px;
          state.prevPy = saved.py;
        }
      }
      if (saved.inventory && typeof saved.inventory === "object") {
        Object.keys(state.inventory).forEach(k => {
            if (typeof saved.inventory[k] === "number" && saved.inventory[k] >= 0) {
              state.inventory[k] = saved.inventory[k];
            }
        });
      }
      if (Array.isArray(saved.ownedGear)) {
        state.ownedGear = saved.ownedGear.filter(id => !!ITEMS[id]);
      }
      if (Array.isArray(saved.discoveredGear)) {
        state.discoveredGear = Array.from(new Set(saved.discoveredGear.filter(id => !!ITEMS[id])));
      }
      syncDiscoveredGearBackfill();
      if (saved.defeatedBosses && typeof saved.defeatedBosses === "object") {
        state.defeatedBosses = {...state.defeatedBosses,...saved.defeatedBosses };
      }
      if (saved.raidKills && typeof saved.raidKills === "object") state.raidKills = {...saved.raidKills };
      if (saved.seenScryerHints && typeof saved.seenScryerHints === "object") state.seenScryerHints = {...saved.seenScryerHints };
      if (saved.quests && typeof saved.quests === "object") {
        Object.keys(saved.quests).forEach(k => {
            if (typeof saved.quests[k] === "string" && saved.quests[k]) state.quests[k] = saved.quests[k];
        });
      }
      [
        "keyDroppedOnce","chestOpened","bubbleFirstKillDone","bubbleBloodDroppedOnce","snakeBloodDroppedOnce","maataDefeated",
        "fardarSeenIntro","fardarFreeUpgrade","parisinDunesSeenIntro","parisinDunesCompleted",
        "serpentSummoned","bubbleDragonSummoned","frostyMongrelSummoned","brandedSummoned","glennSeenIntro",
        "glennAskedWho","glennAskedFeed","jomSeenIntro","jomAskedWho",
        "jomAskedFarm","jomGaveLegs","marfAskedWhy","marfUnlocked",
        "parisinRepeatIntroSeen","glennGuideDone"
      ].forEach(flag => {
          if (typeof saved[flag] === "boolean") state[flag] = saved[flag];
      });
      if (typeof saved.lastNpc === "string") state.lastNpc = saved.lastNpc;
      if (typeof saved.parisinVanishedUntil === "number") state.parisinVanishedUntil = saved.parisinVanishedUntil;
      if (typeof saved.parisinCompletedCount === "number") state.parisinCompletedCount = saved.parisinCompletedCount;
      if (saved.discoveredTiles && typeof saved.discoveredTiles === "object") {
        state.discoveredTiles = {...(state.discoveredTiles || {}),...saved.discoveredTiles };
        saveDiscoveredTiles();
      }
      if (saved.discoveredRaids && typeof saved.discoveredRaids === "object") {
        state.discoveredRaids = {...(state.discoveredRaids || {}),...saved.discoveredRaids };
        saveDiscoveredRaids();
      }
      if (saved.bloodTurns && typeof saved.bloodTurns === "object" && window.saveBloodTurnState) {
        window.saveBloodTurnState(saved.bloodTurns,true);
      }
      if (saved.dailyMerc && typeof saved.dailyMerc === "object" && window.saveDailyMercState) {
        window.saveDailyMercState(saved.dailyMerc,true);
      }
      if (state.quests.arolar === "active" && !state.arolarOpenedPortal && (state.inventory.earth_core || 0) === 0 && state.defeatedGuardians && state.defeatedGuardians.guardian_dim_forest) {
        delete state.defeatedGuardians.guardian_dim_forest;
      } else if (state.defeatedGuardians && state.defeatedGuardians.guardian_dim_forest && state.quests.arolar === "not_started" && (state.inventory.earth_core || 0) === 0) {
        state.quests.arolar = "completed";
        state.arolarOpenedPortal = true;
      }
      if (state.quests.tifiri2 === "active" && !state.tifiriOpenedPortal && (state.inventory.air_core || 0) === 0 && state.defeatedGuardians && state.defeatedGuardians.guardian_crossway_dunes) {
        delete state.defeatedGuardians.guardian_crossway_dunes;
      } else if (state.defeatedGuardians && state.defeatedGuardians.guardian_crossway_dunes && state.quests.tifiri1 === "not_started" && state.quests.tifiri2 === "not_started" && (state.inventory.air_core || 0) === 0) {
        state.quests.tifiri1 = "completed";
        state.quests.tifiri2 = "completed";
        state.tifiriOpenedPortal = true;
      }
      refreshDuneTunnelsDynamicTiles();
      refreshPatch04DynamicTiles();
      state.grumdorSummoned = !!saved.grumdorSummoned;
      state.swampKills = typeof saved.swampKills === "number" ? Math.max(0,Math.floor(saved.swampKills)) : 0;
      const maxHp = getLeaderStats().maxHp;
      if (typeof saved.hp === "number" && saved.hp >= 1) state.hp = Math.min(maxHp,Math.floor(saved.hp));
      else state.hp = maxHp;
      return true;
    }
    function readLocalRpgState() {
      try {
        const raw = localStorage.getItem(getRpgStateStorageKey());
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === "object") ? parsed : null;
      } catch (_) {return null;}
    }
    let _lastRpgFingerprint = "";
    let _rpgDirty = false;
    let _lastCloudTs = 0;
    let _lastCloudRev = 0;
    let _rpgPushInFlight = false;
    let _rpgRetryTimer = null;
    let _cloudSyncState = "synced";
    function setCloudSyncUi(status,detailText = "") {
      _cloudSyncState = status;
      const badge = document.getElementById("settings-sync-badge");
      const det = document.getElementById("settings-sync-detail");
      if (badge) {
        if (status === "synced") {
          badge.className = "badge on";
          badge.textContent = _lastCloudRev > 0 ? `Synced · Rev #${_lastCloudRev}` : "Synced";
        } else if (status === "syncing") {
          badge.className = "badge set";
          badge.textContent = "Syncing…";
        } else {
          badge.className = "badge off";
          badge.textContent = "Retrying Sync…";
        }
      }
      if (det && detailText) det.textContent = detailText;
    }
    function getRpgFingerprint(obj) {
      const copy = {...obj };
      delete copy.savedAt;
      delete copy.rpg_rev;
      delete copy.forceReset;
      return JSON.stringify(copy);
    }
    function shouldCloudWinOverLocal(cloud,local) {
      if (!cloud || typeof cloud !== "object" || Object.keys(cloud).length === 0) return false;
      if (!local || typeof local !== "object" || Object.keys(local).length === 0) return true;
      const cLv = Number(cloud.level || 1);
      const lLv = Number(local.level || 1);
      if (cLv !== lLv) return cLv > lLv;
      const cRev = Number(cloud.rpg_rev || 0);
      const lRev = Number(local.rpg_rev || 0);
      if (cRev > 0 && lRev > 0 && cRev !== lRev) return cRev > lRev;
      const cScore = rpgProgressScore(cloud);
      const lScore = rpgProgressScore(local);
      if (cScore !== lScore) return cScore > lScore;
      const cTs = Number(cloud.savedAt || 0);
      const lTs = Number(local.savedAt || 0);
      return cTs >= lTs;
    }
    function scheduleCloudRetry() {
      if (_rpgRetryTimer) return;
      _rpgRetryTimer = setTimeout(() => {
          _rpgRetryTimer = null;
          if (_rpgDirty) pushRpgStateToSupabase(false);
        },5000);
    }
    function pushRpgStateKeepalive() {
      const pid = state.playerId || window.currentPlayerId;
      if (!pid || _rpgLoadedForPlayer !== pid || _rpgCloudHydratedForPlayer !== pid) return;
      if (!_rpgDirty) return;
      const payload = serializeRpgState();
      try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(payload));} catch (_) {}
      try {
        if (typeof SUPABASE_URL === "string" && SUPABASE_URL.startsWith("http") && !SUPABASE_URL.includes("YOUR-PROJECT")) {
          fetch(`${SUPABASE_URL.replace(/\/$/,"")}/rest/v1/rpc/save_rpg_state`,{
              method: "POST",
              keepalive: true,
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`
              },
              body: JSON.stringify({p_player_id: pid,p_rpg_state: payload })
          }).catch(() => {});
        }
      } catch (_) {}
    }
    async function pushRpgStateToSupabase(forceReset = false) {
      const pid = state.playerId || window.currentPlayerId;
      if (!window.sb || !pid || _rpgLoadedForPlayer !== pid || _rpgCloudHydratedForPlayer !== pid) return false;
      if (!forceReset && !_rpgDirty) return true;
      if (_rpgPushInFlight && !forceReset) {scheduleCloudRetry();return false;}
      _rpgPushInFlight = true;
      const payload = serializeRpgState();
      if (forceReset) payload.forceReset = true;
      const fp = getRpgFingerprint(payload);
      _rpgDirty = false;
      setCloudSyncUi("syncing");
      try {
        const {data,error } = await window.sb.rpc("save_rpg_state",{
            p_player_id: pid,
            p_rpg_state: payload
        });
        if (error || (data && data.error)) {
          _rpgDirty = true;
          setCloudSyncUi("retrying",`Last cloud save failed (${(error && error.message) || (data && data.error) || "network"}) — retrying automatically.`);
          scheduleCloudRetry();
          return false;
        }
        if (data && data.stale && data.rpg_state && typeof data.rpg_state === "object") {
          const srvState = data.rpg_state;
          const srvRev = Number(data.rpg_rev || srvState.rpg_rev || _lastCloudRev || 0);
          const localTalents = countSpentTalentsInObj(payload);
          const srvTalents = countSpentTalentsInObj(srvState);
          if (Number(srvState.level || 1) === state.level && localTalents > srvTalents) {
            // Preserve newly spent local talents (e.g. Paragon Mastery) and re-sync with fresh rev!
            _lastCloudRev = Math.max(_lastCloudRev,srvRev);
            _rpgDirty = true;
            scheduleCloudRetry();
            return false;
          }
          applySavedRpgState(srvState);
          _lastCloudRev = srvRev;
          _lastCloudTs = Number(srvState.savedAt || Date.now());
          const synced = serializeRpgState();
          synced.rpg_rev = _lastCloudRev;
          synced.savedAt = _lastCloudTs;
          _lastRpgFingerprint = getRpgFingerprint(synced);
          _rpgDirty = false;
          try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(synced));} catch (_) {}
          if (window.updateCachedDashboardRpgState) window.updateCachedDashboardRpgState(synced);
          setCloudSyncUi("synced",`Pulled newer cloud save (Lv.${state.level}, Rev #${_lastCloudRev}).`);
          render();
          if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
          return true;
        }
        if (data && typeof data.rpg_rev === "number") _lastCloudRev = data.rpg_rev;
        _lastCloudTs = Number((data && data.savedAt) || payload.savedAt || Date.now());
        _lastRpgFingerprint = fp;
        const confirmed = serializeRpgState();
        confirmed.rpg_rev = _lastCloudRev;
        confirmed.savedAt = _lastCloudTs;
        try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(confirmed));} catch (_) {}
        if (window.updateCachedDashboardRpgState) window.updateCachedDashboardRpgState(confirmed);
        setCloudSyncUi("synced",`Last synced at ${new Date().toLocaleTimeString()} (Lv.${state.level}).`);
        if (_rpgDirty) scheduleCloudRetry();
        return true;
      } catch (_) {
        _rpgDirty = true;
        setCloudSyncUi("retrying","Offline or connection interrupted — retrying automatically.");
        scheduleCloudRetry();
        return false;
      } finally {
        _rpgPushInFlight = false;
      }
    }
    function saveRpgStateLocally(immediateCloud = false,forceReset = false) {
      const pid = state.playerId || window.currentPlayerId;
      if (!pid || _rpgLoadedForPlayer !== pid) return;
      const payload = serializeRpgState();
      const fp = getRpgFingerprint(payload);
      if (!forceReset && fp === _lastRpgFingerprint) {
        if (immediateCloud && _rpgDirty && _rpgCloudHydratedForPlayer === pid) {
          if (_rpgCloudSaveTimer) {clearTimeout(_rpgCloudSaveTimer);_rpgCloudSaveTimer = null;}
          pushRpgStateToSupabase(false);
        }
        return;
      }
      _lastRpgFingerprint = fp;
      _rpgDirty = true;
      try {
        localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(payload));
      } catch (_) {}
      if (window.updateCachedDashboardRpgState) window.updateCachedDashboardRpgState(payload);
      if (_rpgCloudHydratedForPlayer !== pid) {
        loadRpgStateFromSupabase(pid).then(ok => {
            if (ok && state.playerId === pid) {
              _rpgCloudHydratedForPlayer = pid;
              if (_rpgDirty) pushRpgStateToSupabase(false);
            }
        });
        return;
      }
      if (immediateCloud || forceReset) {
        if (_rpgCloudSaveTimer) {clearTimeout(_rpgCloudSaveTimer);_rpgCloudSaveTimer = null;}
        pushRpgStateToSupabase(forceReset);
      } else {
        if (_rpgCloudSaveTimer) clearTimeout(_rpgCloudSaveTimer);
        _rpgCloudSaveTimer = setTimeout(() => {
            _rpgCloudSaveTimer = null;
            pushRpgStateToSupabase(false);
          },2500);
      }
    }
    async function loadRpgStateFromSupabase(pid) {
      if (!window.sb || !pid) return false;
      try {
        const {data,error } = await window.sb.rpc("load_rpg_state",{p_player_id: pid });
        if (error) return false;
        if (data && typeof data === "object" && Object.keys(data).length > 0) {
          const local = readLocalRpgState();
          const cloudRev = Number(data.rpg_rev || 0);
          const cloudTs = Number(data.savedAt || 0);
          if (shouldCloudWinOverLocal(data,local)) {
            applySavedRpgState(data);
            _lastCloudRev = cloudRev;
            _lastCloudTs = cloudTs;
            const synced = serializeRpgState();
            synced.rpg_rev = cloudRev;
            synced.savedAt = cloudTs || Date.now();
            _lastRpgFingerprint = getRpgFingerprint(synced);
            _rpgDirty = false;
            try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(synced));} catch (_) {}
            setCloudSyncUi("synced",`Loaded cloud save (Lv.${state.level}${cloudRev ? `, Rev #${cloudRev}` : ""}).`);
            render();
            if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
          } else if (local) {
            _lastCloudRev = Math.max(_lastCloudRev,cloudRev);
            _rpgDirty = true;
          }
        }
        return true;
      } catch (_) {
        return false;
      }
    }
    function applyServerTurnsIfNewer(serverTurns,serverLastRegenIso,preferServer = false) {
      const srvTs = serverLastRegenIso ? new Date(serverLastRegenIso).getTime() : 0;
      let localTs = 0;
      try {
        const raw = localStorage.getItem(getTurnStorageKey());
        if (raw) localTs = Number(JSON.parse(raw).lastTurnRegenAt || 0);
      } catch (_) {}
      const hadLocal = loadTurnsLocally();
      if (typeof serverTurns === "number" && (!hadLocal || preferServer || (srvTs > 0 && srvTs > localTs))) {
        state.turns = Math.max(0,serverTurns);
        state.lastTurnRegenAt = srvTs > 0 ? srvTs : Date.now();
        saveTurnsLocally();
      } else if (!hadLocal) {
        state.turns = getMaxTurns();
        state.lastTurnRegenAt = Date.now();
        saveTurnsLocally();
      }
    }
    function setPlayerContext(playerId,serverTurns,serverLastRegenIso,serverRpgState = null,serverHeroLevel = null) {
      const changed = playerId && state.playerId !== playerId;
      if (playerId) state.playerId = playerId;
      const hasCloud = serverRpgState && typeof serverRpgState === "object" && Object.keys(serverRpgState).length > 0;
      if (changed) {
        _rpgLoadedForPlayer = null;
        _rpgCloudHydratedForPlayer = null;
        _lastRpgFingerprint = "";
        _rpgDirty = false;
        _lastCloudTs = 0;
        _lastCloudRev = 0;
        resetRpgFieldsToDefault();
        const localSaved = readLocalRpgState();
        let chosen = localSaved;
        let cloudWon = false;
        if (hasCloud) {
          const cloudRev = Number(serverRpgState.rpg_rev || 0);
          const cloudTs = Number(serverRpgState.savedAt || 0);
          _lastCloudRev = cloudRev;
          _lastCloudTs = Math.max(_lastCloudTs,cloudTs);
          if (shouldCloudWinOverLocal(serverRpgState,localSaved)) {
            chosen = serverRpgState;
            cloudWon = true;
          }
        }
        state.discoveredTiles = {};
        loadDiscoveredTiles();
        loadDiscoveredRaids();
        if (chosen) {
          applySavedRpgState(chosen);
        } else if (typeof serverHeroLevel === "number" && serverHeroLevel > 1) {
          state.level = Math.floor(serverHeroLevel);
          state.baseAtk = state.level;
          state.baseDef = state.level;
          state.baseHp = 10 + (state.level - 1) * 3;
          state.hp = getLeaderStats().maxHp;
          state.xpToNext = getXpToNextForLevel(state.level);
        }
        _rpgLoadedForPlayer = state.playerId;
        applyServerTurnsIfNewer(serverTurns,serverLastRegenIso,cloudWon);
        discoverAround(state.zone,state.px,state.py,1);
        const snapPayload = serializeRpgState();
        snapPayload.rpg_rev = _lastCloudRev;
        if (cloudWon && _lastCloudTs > 0) snapPayload.savedAt = _lastCloudTs;
        _lastRpgFingerprint = getRpgFingerprint(snapPayload);
        _rpgDirty = !cloudWon && (hasCloud || rpgProgressScore(snapPayload) > 0);
        try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(snapPayload));} catch (_) {}
        render();
        if (hasCloud) {
          _rpgCloudHydratedForPlayer = state.playerId;
          setCloudSyncUi(_rpgDirty ? "syncing" : "synced");
          if (_rpgDirty) pushRpgStateToSupabase(false);
        } else {
          const targetPid = state.playerId;
          loadRpgStateFromSupabase(targetPid).then((ok) => {
              if (state.playerId !== targetPid) return;
              if (ok) {
                _rpgCloudHydratedForPlayer = targetPid;
                if (_rpgDirty || (rpgProgressScore(serializeRpgState()) > 0 && !_lastCloudTs)) {
                  _rpgDirty = true;
                  pushRpgStateToSupabase(false);
                } else {
                  setCloudSyncUi("synced");
                }
              } else {
                setCloudSyncUi("retrying","Could not reach cloud on startup — will retry automatically.");
                setTimeout(() => {
                    if (state.playerId === targetPid && _rpgCloudHydratedForPlayer !== targetPid) {
                      loadRpgStateFromSupabase(targetPid).then(ok2 => {
                          if (ok2 && state.playerId === targetPid) {
                            _rpgCloudHydratedForPlayer = targetPid;
                            if (_rpgDirty) pushRpgStateToSupabase(false);
                          }
                      });
                    }
                  },4000);
              }
          });
        }
      } else if (hasCloud && !state.enemy && !_rpgPushInFlight) {
        const cloudRev = Number(serverRpgState.rpg_rev || 0);
        const cloudTs = Number(serverRpgState.savedAt || 0);
        const curSnap = serializeRpgState();
        const cloudLv = Number(serverRpgState.level || 1);
        const sameOrLowerLvWithFewerTalents = (cloudLv <= state.level) && (countSpentTalentsInObj(serverRpgState) < countSpentTalentsInObj(curSnap));
        const cloudIsNewer = !sameOrLowerLvWithFewerTalents && ((cloudRev > 0 && cloudRev > _lastCloudRev) || (cloudTs > _lastCloudTs && shouldCloudWinOverLocal(serverRpgState,curSnap)));
        if (cloudIsNewer && (!_rpgDirty || cloudLv > state.level)) {
          applySavedRpgState(serverRpgState);
          _lastCloudRev = Math.max(_lastCloudRev,cloudRev);
          _lastCloudTs = cloudTs;
          const synced = serializeRpgState();
          synced.rpg_rev = _lastCloudRev;
          synced.savedAt = cloudTs;
          _lastRpgFingerprint = getRpgFingerprint(synced);
          _rpgDirty = false;
          try {localStorage.setItem(getRpgStateStorageKey(),JSON.stringify(synced));} catch (_) {}
          applyServerTurnsIfNewer(serverTurns,serverLastRegenIso,true);
          setCloudSyncUi("synced",`Synced newer progress from another device (Lv.${state.level}).`);
          render();
        } else {
          applyServerTurnsIfNewer(serverTurns,serverLastRegenIso,false);
        }
      }
      applyTurnRegen(true);
      renderTurnsHud();
    }
    window.addEventListener("pagehide",() => {
        if (_rpgDirty) pushRpgStateKeepalive();
    });
    let _lastResumeSyncMs = 0;
    document.addEventListener("visibilitychange",() => {
        if (document.body) document.body.classList.toggle("tab-hidden",document.hidden);
        if (document.visibilityState === "hidden") {
          if (_rpgDirty) pushRpgStateKeepalive();
        } else if (document.visibilityState === "visible" && currentPlayerId && !appView.classList.contains("hidden")) {
          const now = Date.now();
          if (now - _lastResumeSyncMs > 15000) {
            _lastResumeSyncMs = now;
            if (!state.enemy && window.refreshDashboardLightweight) {
              window.refreshDashboardLightweight();
            }
            checkGlobalTurnRefill();
            checkPendingPvpXp();
            pollInvites();
          }
        }
    });
    window.__PR_DEBUG__ = {
      enabled: _prDebugEnabled,
      getState: () => ({
          playerId: currentPlayerId,
          realName: currentRealName,
          tab: currentTab,
          activePartyId,
          cachedOtherPlayersCount: (_cachedOtherPlayers || []).length,
          rpg: window.DimForestRPG && window.DimForestRPG.getStateSnapshot ? window.DimForestRPG.getStateSnapshot() : null,
          recentRpcLogs: _prRpcLogs.slice(0,30)
      }),
      toggle: () => {
        const d = document.getElementById("pr-debug-drawer");
        if (d) d.classList.toggle("hidden");
      },
      flushSave: () => {
        if (window.DimForestRPG && window.DimForestRPG.saveRpgStateNow) window.DimForestRPG.saveRpgStateNow();
        prLogDebug("ok","debug.flushSave","flushed");
      },
      syncNow: () => loadDashboard(),
      clearLog: () => {
        _prRpcLogs.length = 0;
        const el = document.getElementById("pr-debug-log");
        if (el) el.innerHTML = "";
      },
      copyDiag: async () => {
        const txt = JSON.stringify(window.__PR_DEBUG__.getState(),null,2);
        try {await navigator.clipboard.writeText(txt);showDashMsg("Diagnostics copied to clipboard.","success");}
        catch (_) {console.log(txt);}
      }
    };
    if (_prDebugEnabled) {
      const d = document.getElementById("pr-debug-drawer");
      if (d) d.classList.remove("hidden");
    }
    function renderWorldRageHud() {
      const el = document.getElementById("df-world-rage-hud");
      if (!el) return;
      const pts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_rage || 0))) : 0;
      const remMs = (state.worldRageUntil || 0) - Date.now();
      if (pts > 0 && state.worldRageStacks > 0 && remMs > 0) {
        const pct = state.worldRageStacks * pts;
        el.textContent = `🔥 Rage ${state.worldRageStacks}/3 (+${pct}%) · ${Math.ceil(remMs / 1000)}s`;
        el.classList.remove("hidden");
      } else {
        if (state.worldRageStacks > 0 && remMs <= 0) {
          state.worldRageStacks = 0;
          state.worldRageUntil = 0;
        }
        el.classList.add("hidden");
      }
    }
    function renderTurnsHud() {
      renderWorldRageHud();
      const wrap = document.getElementById("df-turns-hud");
      const valEl = document.getElementById("df-turns-val");
      const timerEl = document.getElementById("df-turns-timer");
      if (!wrap || !valEl) return;
      const info = getTurnInfo();
      valEl.textContent = `Turns: ${info.turns} / ${info.maxTurns}`;
      const ratio = info.turns / Math.max(1,info.maxTurns);
      wrap.classList.remove("turns-high","turns-low","turns-crit");
      if (info.turns <= 2 || ratio <= 0.20) wrap.classList.add("turns-crit");
      else if (ratio <= 0.40) wrap.classList.add("turns-low");
      else wrap.classList.add("turns-high");
      if (timerEl) {
        if (info.turns >= info.maxTurns) {
          timerEl.textContent = "FULL";
        } else {
          const sec = Math.ceil(info.remMs / 1000);
          const m = String(Math.floor(sec / 60)).padStart(2,"0");
          const s = String(sec % 60).padStart(2,"0");
          timerEl.textContent = `+1 in ${m}:${s}`;
        }
      }
    }
    function getTopOwnedHealKey() {
      const s = getLeaderStats();
      const order = window.getEffectiveHealOrder ? window.getEffectiveHealOrder(s.maxHp) : ["full_health_potion","fried_giant_beetle_leg","medium_potion","giant_beetle_leg","fried_beetle_leg","small_potion","beetle_leg"];
      return order.find(k => (state.inventory[k] || 0) > 0) || null;
    }
    const WORLD_HEAL_SPECS = {
      small_potion:           {label: "Small Potion",           plural: "Small Potions",           verb: "Drank", consumesTurn: false, calc: m => Math.max(2,Math.round(m * 0.25)) },
      medium_potion:          {label: "Medium Potion",          plural: "Medium Potions",          verb: "Drank", consumesTurn: false, calc: m => Math.max(1,Math.round(m * 0.50)) },
      full_health_potion:     {label: "Full Health Potion",     plural: "Full Health Potions",     verb: "Drank", consumesTurn: false, full: true },
      beetle_leg:             {label: "Beetle Leg",             plural: "Beetle Legs",             verb: "Ate",   consumesTurn: true,  calc: () => 7 },
      fried_beetle_leg:       {label: "Fried Beetle Leg",       plural: "Fried Beetle Legs",       verb: "Ate",   consumesTurn: true,  calc: () => 30 },
      giant_beetle_leg:       {label: "Giant Beetle Leg",       plural: "Giant Beetle Legs",       verb: "Ate",   consumesTurn: true,  calc: () => 45 },
      fried_giant_beetle_leg: {label: "Fried Giant Beetle Leg", plural: "Fried Giant Beetle Legs", verb: "Ate",   consumesTurn: true,  full: true }
    };
    function useHealItem(key,inCombat = false) {
      const spec = WORLD_HEAL_SPECS[key];
      if (!spec) return;
      if (state.enemy && state.combatOutcome) return;
      if ((state.inventory[key] || 0) <= 0) {
        if (spec.consumesTurn) {log(`No ${spec.plural} in inventory to eat.`);render();}
        return;
      }
      const s = getLeaderStats();
      if (state.hp >= s.maxHp) {
        log("Already at full HP.");
        if (!inCombat && window.showDashMsg) window.showDashMsg("Already at full HP.","error");
        if (!inCombat && window.triggerItemIconShake) window.triggerItemIconShake("bag:" + key);
        return;
      }
      state.inventory[key] -= 1;
      const before = state.hp;
      state.hp = spec.full ? s.maxHp : Math.min(s.maxHp,state.hp + spec.calc(s.maxHp));
      const healed = state.hp - before;
      const popAmt = (!spec.full && spec.consumesTurn) ? spec.calc(s.maxHp) : healed;
      log(`${spec.verb} ${spec.label}! Restored +${healed} HP (${state.hp}/${s.maxHp}).`);
      if (window.showDashMsg && !inCombat) window.showDashMsg(`${spec.label} restored +${healed} HP${spec.full ? " (100% HP)" : ""}!`,"success");
      if (inCombat && state.enemy) {
        state.combatFx = {playerCls: "",enemyCls: "",playerPop: "",enemyPop: "",elemPop: "",poisonPop: "",enemyPoisonPop: "",healPop: `+${popAmt} HP`,frostTag: "",frostMega: false,seq: state.combatFx.seq + 1 };
        if (spec.consumesTurn && !state.awaitingPoisonTick) {
          clearAutoBattle();
          state.combatTurn = "enemy";
          render();
          scheduleNextTurn(620);
          return;
        }
      }
      render();
    }
    function useHealKey(key,inCombat = false) {
      return useHealItem(key,inCombat);
    }
    function useTopHeal(inCombat = false) {
      const key = getTopOwnedHealKey();
      if (!key) {
        setNotice("No healing food or potions in your inventory.");
        render();
        return;
      }
      useHealKey(key,inCombat);
    }
    function renderWorldBottomActionBar() {
      const bar = document.getElementById("df-bottom-action-bar");
      if (!bar) return;
      if (state.enemy) {
        bar.classList.add("hidden");
        return;
      }
      bar.classList.remove("hidden");
      const s = getLeaderStats();
      const prefs = window.getCombatPrefs ? window.getCombatPrefs() : {healMode: "highest",hotkeySwap: false,spaceHeal: false};
      const order = window.getEffectiveHealOrder ? window.getEffectiveHealOrder(s.maxHp) : Object.keys(window.HEAL_ITEM_META || {});
      const topKey = getTopOwnedHealKey();
      const atFull = state.hp >= s.maxHp;
      const healKeyNum = prefs.hotkeySwap ? "2" : "1";
      const blkKeyNum = prefs.hotkeySwap ? "1" : "2";
      const healChips = order.map((k,idx) => {
          const hm = window.HEAL_ITEM_META && window.HEAL_ITEM_META[k];
          if (!hm) return "";
          const qty = state.inventory[k] || 0;
          const isPrimary = k === topKey;
          const canUse = qty > 0 && !atFull;
          return `<div class="df-ab-slot ${isPrimary ? "is-primary" : ""} ${qty <= 0 ? "empty-qty" : ""}" draggable="true" data-ab-key="${k}" ondragstart="window._abDragKey='${k}';if(event.dataTransfer)event.dataTransfer.setData('text/plain','${k}')" ondragover="event.preventDefault();this.classList.add('drag-over')" ondragleave="this.classList.remove('drag-over')" ondrop="event.preventDefault();this.classList.remove('drag-over');if(window._abDragKey&&window.reorderHealItemDrag)window.reorderHealItemDrag(window._abDragKey,'${k}')">
  ${isPrimary ? `<span class="df-ab-badge-1" title="Active Heal Hotkey (${healKeyNum}${prefs.spaceHeal ? ' / Space' : ''})">KEY ${healKeyNum}</span>` : ""}
  <button type="button" class="df-ab-slot-use" onclick="DimForestRPG.useHealKey('${k}', false)" ${canUse ? "" : "disabled"} title="Click to heal (${hm.desc}) · Drag or use arrows to change priority">${hm.icon} ${hm.short} <span class="muted">×${qty}</span></button>
  <button type="button" class="df-ab-mv" onclick="window.moveHealOrderItem&&window.moveHealOrderItem('${k}',-1)" ${idx === 0 ? "disabled" : ""} title="Move higher priority">◀</button>
  <button type="button" class="df-ab-mv" onclick="window.moveHealOrderItem&&window.moveHealOrderItem('${k}',1)" ${idx === order.length - 1 ? "disabled" : ""} title="Move lower priority">▶</button>
</div>`;
      }).join("");
      const bpQty = state.inventory.block_potion || 0;
      const apQty = state.inventory.antidote_potion || 0;
      const tpQty = state.inventory.turn_potion || 0;
      const utilChips = `
  <div class="df-ab-util-sep"></div>
  <div class="df-ab-slot ${bpQty <= 0 && (state.blockCharges || 0) <= 0 ? "empty-qty" : ""}">
    <span class="df-hotkey" style="margin-right:2px">${blkKeyNum}</span>
    <button type="button" class="df-ab-slot-use" onclick="DimForestRPG.useBlockPotion(false)" ${bpQty <= 0 ? "disabled" : ""} title="Drink Block Potion (halves next 2 hits)">🛡️ Block ${state.blockCharges > 0 ? `(${state.blockCharges})` : ""} <span class="muted">×${bpQty}</span></button>
  </div>
  <div class="df-ab-slot ${apQty <= 0 ? "empty-qty" : ""}" style="${(state.playerPoison || 0) > 0 ? "border-color:#22c55e" : ""}">
    <span class="df-hotkey" style="margin-right:2px">3</span>
    <button type="button" class="df-ab-slot-use" onclick="DimForestRPG.useAntidotePotion(false)" ${apQty <= 0 || (state.playerPoison || 0) <= 0 ? "disabled" : ""} title="Thick goo, cures poison">🧪 Antidote <span class="muted">×${apQty}</span></button>
  </div>
  <div class="df-ab-slot ${tpQty <= 0 ? "empty-qty" : ""}">
    <button type="button" class="df-ab-slot-use" onclick="DimForestRPG.useTurnPotion()" ${tpQty <= 0 ? "disabled" : ""} title="Drink Turn Potion (+20 Turns)">⏳ Turns <span class="muted">×${tpQty}</span></button>
  </div>
`;
      bar.innerHTML = `
  <div class="df-action-bar-head">
    <span>⚡ <strong style="color:var(--accent)">Action Bar</strong> <span class="muted">(Drag or ◀/▶ to sort Heal priority${prefs.spaceHeal ? " · Space = Heal" : ""})</span></span>
    <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap">
      <button type="button" class="df-btn ${prefs.healMode === "highest" ? "primary" : ""}" style="padding:3px 8px;font-size:0.72rem" onclick="onChangeCombatSetting('healMode','highest')">Highest ↑</button>
      <button type="button" class="df-btn ${prefs.healMode === "lowest" ? "primary" : ""}" style="padding:3px 8px;font-size:0.72rem" onclick="onChangeCombatSetting('healMode','lowest')">Lowest ↓</button>
    </div>
  </div>
  <div class="df-action-bar-list">${healChips}${utilChips}</div>
`;
    }
    const ITEM_TO_QUEST_KEYS = {
      beetle_legs_quest: ["glenn"],
      moose_skin: ["glennHelm"],
      earth_core: ["arolar"],
      wolf_pelt: ["tifiri1","parisinDunes"],
      medium_potion: ["tifiri1"],
      air_core: ["tifiri2"],
      moose_antler: ["parisin"],
      thorned_seed: ["jom"],
      dragon_wing_piece: ["marf"],
      mossback_hair: ["marf"],
      scorpion_venom: ["maata"],
      hyena_pelt: ["parisinDunes"],
      jagged_teeth: ["parisinDunes"],
      vulture_heart: ["parisinDunes"],
      childrens_doll: ["fardar1"],
      childrens_tool: ["fardar1"],
      thief_metal: ["fardar2"],
      water_pouch: ["mondaWater"],
      scorpion_spice: ["mondaFeed"],
      vulture_meat: ["mondaFeed"],
      home_scroll: ["mondaScroll"],
      ghoul_leather: ["kurakaBoots","kurakaGloves","kurakaShoulders","kurakaHelm","kurakaChest"],
      worm_innards: ["kurakaBoots","kurakaGloves","kurakaShoulders","kurakaHelm","kurakaChest"],
      linen_shirt: ["kurakaBoots","kurakaChest"],
      cultist_robe: ["kurakaGloves"],
      animal_leather: ["kurakaShoulders"],
      steel_scrap: ["kurakaHelm"],
      ash_core: ["kael"],
      pvp_blood: ["bh_club","bh_robe","bh_hood","bh_ring"],
      black_orb: ["bh_club","bh_robe","bh_hood","bh_ring"],
      ember_tome: ["vexa"],
      obsidian_plate_shard: ["dorin"]
    };
    let _qtLoadedForPid = null;
    let _qtOrder = [];
    let _qtCollapsed = false;
    let _qtLastBumpedKey = "";
    let _qtLastBumpedAt = 0;
    function getQuestTrackerStorageKey() {
      return "pr_quest_tracker_" + (state.playerId || window.currentPlayerId || "guest");
    }
    function ensureQuestTrackerLoaded() {
      const pid = state.playerId || window.currentPlayerId || "guest";
      if (_qtLoadedForPid === pid) return;
      _qtLoadedForPid = pid;
      _qtOrder = [];
      _qtCollapsed = false;
      try {
        const raw = JSON.parse(localStorage.getItem(getQuestTrackerStorageKey()) || "null");
        if (raw && typeof raw === "object") {
          if (Array.isArray(raw.order)) _qtOrder = raw.order.filter(k => typeof k === "string");
          _qtCollapsed = !!raw.collapsed;
        }
      } catch (_) {}
    }
    function saveQuestTrackerPrefs() {
      try {
        localStorage.setItem(getQuestTrackerStorageKey(),JSON.stringify({
          order: _qtOrder.slice(0,30),
          collapsed: !!_qtCollapsed
        }));
      } catch (_) {}
    }
    function isQuestKeyActive(qKey) {
      if (!qKey || !state.quests) return false;
      const st = state.quests[qKey];
      return st === "active" || st === "delivered" || st === "summoned";
    }
    function bumpTrackedQuest(qKey) {
      if (!qKey || !isQuestKeyActive(qKey)) return;
      ensureQuestTrackerLoaded();
      _qtOrder = [qKey,..._qtOrder.filter(k => k !== qKey)];
      _qtLastBumpedKey = qKey;
      _qtLastBumpedAt = Date.now();
      saveQuestTrackerPrefs();
    }
    function bumpQuestsForDrop(itemKey) {
      const candidates = ITEM_TO_QUEST_KEYS[itemKey];
      if (!candidates || !candidates.length) return;
      const active = candidates.filter(isQuestKeyActive);
      if (!active.length) return;
      ensureQuestTrackerLoaded();
      const ordered = [...active].sort((a,b) => {
        const ia = _qtOrder.indexOf(a);
        const ib = _qtOrder.indexOf(b);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      });
      for (let i = ordered.length - 1; i >= 0; i--) {
        bumpTrackedQuest(ordered[i]);
      }
    }
    function toggleQuestTracker() {
      ensureQuestTrackerLoaded();
      _qtCollapsed = !_qtCollapsed;
      saveQuestTrackerPrefs();
      renderWorldQuestTracker();
    }
    function renderWorldQuestTracker() {
      const box = document.getElementById("df-quest-tracker");
      const row = document.getElementById("df-world-bottom-row");
      if (!box) return;
      ensureQuestTrackerLoaded();
      const allActive = getWorldQuestsSummary().filter(q => q.status === "active");
      const inCombat = !!state.enemy;
      if (!allActive.length) {
        box.classList.add("hidden");
        box.innerHTML = "";
        if (row) {
          row.classList.add("no-quests");
          row.classList.toggle("combat-only",inCombat);
          row.classList.toggle("hidden",inCombat);
        }
        return;
      }
      if (row) {
        row.classList.remove("hidden");
        row.classList.remove("no-quests");
        row.classList.toggle("combat-only",inCombat);
      }
      box.classList.remove("hidden");
      const activeKeys = new Set(allActive.map(q => q.key));
      _qtOrder = _qtOrder.filter(k => activeKeys.has(k));
      const sorted = allActive.map((q,idx) => ({q,idx})).sort((a,b) => {
        const oa = _qtOrder.indexOf(a.q.key);
        const ob = _qtOrder.indexOf(b.q.key);
        if (oa !== -1 || ob !== -1) {
          return (oa === -1 ? 9999 : oa) - (ob === -1 ? 9999 : ob);
        }
        const za = a.q.zoneId === state.zone ? 0 : 1;
        const zb = b.q.zoneId === state.zone ? 0 : 1;
        if (za !== zb) return za - zb;
        return a.idx - b.idx;
      }).map(x => x.q);
      const topThree = sorted.slice(0,3);
      const extraCount = Math.max(0,sorted.length - topThree.length);
      const recentlyBumped = _qtLastBumpedKey && (Date.now() - _qtLastBumpedAt) < 2500 ? _qtLastBumpedKey : "";
      box.innerHTML = `
 <div class="df-qt-head">
 <span>📜 Quests</span>
 <span class="df-qt-head-right">
 <span class="df-qt-count">${extraCount > 0 ? `Top 3 of ${sorted.length}` : `${sorted.length} active`}</span>
 <button type="button" class="df-qt-toggle" onclick="DimForestRPG.toggleQuestTracker()" title="${_qtCollapsed ? "Show Quest Tracker" : "Collapse Quest Tracker"}">${_qtCollapsed ? "▸" : "▾"}</button>
 </span>
 </div>
 ${_qtCollapsed ? "" : `<div class="df-qt-list">${topThree.map(q => {
          const isBumped = recentlyBumped && q.key === recentlyBumped;
          return `<div class="df-qt-item ${q.ready ? "is-ready" : ""} ${isBumped ? "is-bumped" : ""}" title="${q.desc}">
 <div class="df-qt-title-row">
 <span class="df-qt-title">${q.title}</span>
 ${q.ready ? `<span class="df-qt-ready-pill">✓ Ready</span>` : ""}
 </div>
 ${q.progress ? `<div class="df-qt-prog">${q.progress}</div>` : `<div class="df-qt-prog">${q.zone}</div>`}
 </div>`;
      }).join("")}</div>`}`;
    }
    function renderHudAndDrawer() {
      const s = getLeaderStats();
      const heading = document.getElementById("df-zone-heading");
      if (heading) heading.textContent = (ZONE_MAPS[state.zone] || ZONE_MAPS.dim_forest).title;
      renderTurnsHud();
      const hpHud = document.getElementById("df-hero-hp-hud");
      const hpTrack = document.getElementById("df-hero-hp-track");
      const hpFill = document.getElementById("df-hero-hp-fill");
      const hpTxt = document.getElementById("df-hero-hp-txt");
      const hpPsnLbl = document.getElementById("df-hero-hp-poison-lbl");
      const isPsnHud = (state.playerPoison || 0) > 0 && state.hp > 0;
      if (hpFill && hpTxt) {
        const pct = Math.max(0,Math.min(100,Math.round((Math.max(0,state.hp) / Math.max(1,s.maxHp)) * 100)));
        hpFill.style.width = pct + "%";
        hpFill.classList.toggle("poisoned",isPsnHud);
        hpFill.style.background = isPsnHud ? "" : (pct > 55 ? "#98c379" : (pct > 25 ? "#e5c07b" : "#e06c75"));
        if (hpTrack) hpTrack.classList.toggle("poisoned",isPsnHud);
        if (hpHud) hpHud.classList.toggle("poisoned",isPsnHud);
        if (hpPsnLbl) hpPsnLbl.classList.toggle("hidden",!isPsnHud);
        hpTxt.textContent = `${Math.max(0,state.hp)} / ${s.maxHp} HP`;
      }
      const topHealBtn = document.getElementById("df-btn-top-heal");
      if (topHealBtn) {
        const tk = getTopOwnedHealKey();
        const hm = tk && window.HEAL_ITEM_META && window.HEAL_ITEM_META[tk];
        if (hm) {
          const qty = state.inventory[tk] || 0;
          topHealBtn.textContent = `${hm.icon} Heal (${hm.short} · ${qty})`;
          topHealBtn.disabled = state.hp >= s.maxHp || qty <= 0;
        } else {
          topHealBtn.textContent = `❤️ Heal (0)`;
          topHealBtn.disabled = true;
        }
      }
      const topAntiBtn = document.getElementById("df-btn-top-antidote");
      if (topAntiBtn) {
        const aq = state.inventory.antidote_potion || 0;
        topAntiBtn.classList.toggle("hidden",!isPsnHud && aq <= 0);
        topAntiBtn.textContent = `🧪 Antidote (${aq})`;
        topAntiBtn.disabled = !isPsnHud || aq <= 0;
      }
      renderWorldBottomActionBar();
      const popup = document.getElementById("df-scryer-popup");
      const popupText = document.getElementById("df-scryer-popup-text");
      const modal = document.getElementById("df-scryer-modal");
      const modalTitle = document.getElementById("df-scryer-modal-title");
      const modalBody = document.getElementById("df-scryer-modal-body");
      const hints = getActiveScryerHints();
      const unread = hints.filter(h => !state.seenScryerHints[h.id]);
      const meta = window.getScryerMeta ? window.getScryerMeta(state.race) : {singular: "Scryer",plural: "Scryers" };
      if (popup && popupText) {
        const showPopup = !state.enemy && !state.scryerModalOpen && unread.length > 0;
        popup.classList.toggle("hidden",!showPopup);
        popupText.textContent = `✨ The ${meta.plural} have a message for you`;
      }
      if (modal && modalTitle && modalBody) {
        const showModal = !state.enemy && state.scryerModalOpen && hints.length > 0;
        modal.classList.toggle("hidden",!showModal);
        if (showModal) {
          modalTitle.textContent = `✨ Message from your ${meta.plural}`;
          modalBody.innerHTML = hints.map(h => `<div class="df-scryer-msg-item">${h.text}</div>`).join("");
        }
      }
    }
    const QUEST_MARK_SVG = {
      available: '<svg viewBox="0 0 14 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M5.1 2.2 H8.9 L8.3 10.6 H5.7 Z" fill="#fde047" stroke="#111317" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke"/><circle cx="7" cy="14.7" r="2.1" fill="#fde047" stroke="#111317" stroke-width="2.2" paint-order="stroke"/></svg>',
      ready: '<svg viewBox="0 0 16 18" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M4.2 5.4 C4.2 3.1 6.0 1.8 8.3 1.8 C10.7 1.8 12.2 3.1 12.2 5.1 C12.2 6.8 11.1 7.7 9.6 8.6 C8.7 9.1 8.5 9.6 8.5 10.6" fill="none" stroke="#111317" stroke-width="4.4" stroke-linecap="round"/><path d="M4.2 5.4 C4.2 3.1 6.0 1.8 8.3 1.8 C10.7 1.8 12.2 3.1 12.2 5.1 C12.2 6.8 11.1 7.7 9.6 8.6 C8.7 9.1 8.5 9.6 8.5 10.6" fill="none" stroke="#fde047" stroke-width="2.3" stroke-linecap="round"/><circle cx="8.5" cy="14.8" r="2.1" fill="#fde047" stroke="#111317" stroke-width="2.2" paint-order="stroke"/></svg>'
    };
    function getNpcQuestMarker(npcId) {
      if (!npcId) return null;
      const inv = state.inventory || {};
      const q = state.quests || {};
      if (npcId === "glenn") {
        if ((q.glenn === "active" && (inv.beetle_legs_quest || 0) >= 13) || q.glennDelivery === "delivered" || (q.glennHelm === "active" && (inv.moose_skin || 0) >= 10)) return "ready";
        if (q.glenn === "not_started" || q.glennDelivery === "declined" || (q.glenn === "completed" && q.glennDelivery === "not_started" && q.glennHelm === "not_started")) return "available";
        return null;
      }
      if (npcId === "parisin") {
        if (Date.now() < state.parisinVanishedUntil) return null;
        if (q.parisin === "active" && (inv.moose_antler || 0) >= 10) return "ready";
        if (q.parisin === "not_started") return "available";
        return null;
      }
      if (npcId === "jom") {
        if (q.glennDelivery === "active" || (q.jom === "active" && (inv.thorned_seed || 0) >= 40)) return "ready";
        if (q.jom === "not_started" || q.jom === "declined") return "available";
        return null;
      }
      if (npcId === "marf") {
        if (state.marfUnlocked || q.marf === "completed") return null;
        if (q.marf === "active" && hasMarfProof()) return "ready";
        if (q.marf === "not_started") return "available";
        return null;
      }
      if (npcId === "maata") {
        if (state.maataDefeated || q.maata === "completed") return null;
        if (q.maata === "active" && (state.raidKills.mossback_troll || 0) > 0 && (state.raidKills.ruul_the_mummy || 0) > 0 && (inv.scorpion_venom || 0) >= 5) return "ready";
        if (q.maata === "not_started") return "available";
        return null;
      }
      if (npcId === "parisin_dunes") {
        if (Date.now() < state.parisinVanishedUntil) return null;
        if (q.parisinDunes === "completed" || state.parisinDunesCompleted) return null;
        if (q.parisinDunes === "active" && !state.serpentSummoned && getAnimalPeltCount() >= 2 && (inv.jagged_teeth || 0) >= 2 && (inv.vulture_heart || 0) >= 2) return "ready";
        if (q.parisinDunes === "not_started" || q.parisinDunes === "declined") return "available";
        return null;
      }
      if (npcId === "fardar") {
        if ((q.fardar1 === "active" && (inv.childrens_doll || 0) >= 5 && (inv.childrens_tool || 0) >= 3) || (q.fardar2 === "active" && (inv.thief_metal || 0) >= 20)) return "ready";
        if (q.fardar1 === "not_started" || (q.fardar1 === "completed" && (q.fardar2 === "not_started" || q.fardar2 === "declined"))) return "available";
        return null;
      }
      if (npcId === "kael") {
        if (q.kael === "active" && (inv.ash_core || 0) >= 6) return "ready";
        if (q.kael === "not_started") return "available";
        return null;
      }
      if (npcId === "hungerer") {
        const hasActive = BLOOD_HUNGER_PIECES.some(p => q[p.questKey] === "active");
        if (hasActive && (inv.pvp_blood || 0) >= 100 && (inv.black_orb || 0) >= 1) return "ready";
        if (!hasActive && BLOOD_HUNGER_PIECES.some(p => (q[p.questKey] || "not_started") !== "completed" && hasGearOwnedOrEquipped(p.baseId))) return "available";
        return null;
      }
      if (npcId === "vexa") {
        if (q.vexa === "active" && (inv.ember_tome || 0) >= 5) return "ready";
        if (q.vexa === "not_started") return "available";
        return null;
      }
      if (npcId === "dorin") {
        if (q.dorin === "active" && (inv.obsidian_plate_shard || 0) >= 6) return "ready";
        if (q.dorin === "not_started") return "available";
        return null;
      }
      if (npcId === "lucina") {
        if (q.lucina === "active" && (state.swampKills || 0) >= 100) return "ready";
        if (q.lucina === "not_started") return "available";
        return null;
      }
      if (npcId === "monda") {
        if (q.mondaWater === "active" && (inv.water_pouch || 0) >= 1) return "ready";
        if (q.mondaFeed === "active" && (inv.scorpion_spice || 0) >= 5 && (inv.vulture_meat || 0) >= 5) return "ready";
        if (q.mondaScroll === "active" && (inv.home_scroll || 0) >= 1) return "ready";
        if (q.mondaWater === "not_started" || (q.mondaWater === "completed" && q.mondaFeed === "not_started") || (q.mondaFeed === "completed" && q.mondaScroll === "not_started") || (q.mondaScroll === "completed" && !state.duneTunnelsOpen)) return "available";
        return null;
      }
      if (npcId === "monda_tunnels") {
        if (q.mondaGhouls === "active" && (state.tunnelGhoulKills || 0) >= 10) return "ready";
        if (q.mondaGhouls === "not_started") return "available";
        return null;
      }
      if (npcId === "gonada") {
        if (q.gonadaIntro === "active") return "ready";
        if (q.mondaGhouls === "completed" && q.gonadaIntro === "not_started") return "available";
        return null;
      }
      if (npcId === "nailo") {
        if (q.gonadaIntro !== "completed") return null;
        const gl = inv.ghoul_leather || 0, wi = inv.worm_innards || 0, ls = inv.linen_shirt || 0, cr = inv.cultist_robe || 0, al = inv.animal_leather || 0, ss = inv.steel_scrap || 0;
        if ((q.kurakaBoots === "active" && gl >= 10 && wi >= 10 && ls >= 5) || (q.kurakaGloves === "active" && gl >= 10 && wi >= 10 && cr >= 5) || (q.kurakaShoulders === "active" && gl >= 10 && wi >= 10 && al >= 5) || (q.kurakaHelm === "active" && gl >= 10 && wi >= 10 && ss >= 5) || (q.kurakaChest === "active" && gl >= 10 && wi >= 10 && ls >= 5)) return "ready";
        if (q.kurakaBoots === "not_started" || q.kurakaGloves === "not_started" || q.kurakaShoulders === "not_started" || q.kurakaHelm === "not_started" || q.kurakaChest === "not_started") return "available";
        return null;
      }
      if (npcId === "arolar") {
        if (!state.arolarOpenedPortal && q.arolar !== "completed" && (inv.earth_core || 0) >= 1) return "ready";
        if (q.arolar === "not_started" || q.arolar === "declined") return "available";
        return null;
      }
      if (npcId === "dugal") {
        if (state.dugalFate) return null;
        if (q.dugal === "active" && (state.dugalGoblinKills || 0) >= 20) return "ready";
        if (q.dugal === "not_started" || q.dugal === "declined") return "available";
        return null;
      }
      if (npcId === "tifiri") {
        if (q.tifiri1 === "active" && (inv.wolf_pelt || 0) >= 10 && (inv.medium_potion || 0) >= 2) return "ready";
        if (q.tifiri2 === "active" && (inv.air_core || 0) >= 1) return "ready";
        if (q.tifiri1 === "not_started" || q.tifiri1 === "declined" || (q.tifiri1 === "completed" && (q.tifiri2 === "not_started" || q.tifiri2 === "declined"))) return "available";
        return null;
      }
      if (npcId === "arod") {
        const killedHard = (state.raidKills.magma_golem || 0) > 0 && (state.raidKills.cinder_drake || 0) > 0;
        if (q.arod === "active" && killedHard) return "ready";
        if (q.arod === "not_started") return "available";
        if (q.arod === "completed" && !state.grumdorSummoned && (inv.relic_spectral_eye || 0) > 0) return "ready";
        return null;
      }
      return null;
    }
    let _lastRenderedMapHtml = "";
    function renderMap10() {
      const grid = document.getElementById("df-map-10");
      if (!grid) return;
      discoverAround(state.zone,state.px,state.py,1);
      let html = "";
      const curMap = getCurrentMap();
      for (let y = 0;y < 10;y++) {
        for (let x = 0;x < 10;x++) {
          const t = curMap[`${x},${y}`];
          const isHere = state.px === x && state.py === y;
          const discovered = isTileDiscovered(state.zone,x,y);
          const fogCls = discovered ? "" : "df-fog";
          const barrierCls = t.barrierRight ? "barrier-right" : "";
          let spriteHtml = "";
          let questMarkHtml = "";
          let hasSprite = false;
          let titleAttr = "";
          if (discovered) {
            const qMark = t.npc ? getNpcQuestMarker(t.npc) : null;
            const qTitleSuffix = qMark === "ready" ? " (Quest Ready!)" : (qMark === "available" ? " (Quest Available)" : "");
            titleAttr = t.name ? ` title="${String(t.name).replace(/"/g,"&quot;")}${qTitleSuffix}"` : "";
            const sInfo = getTileSpriteInfo(t,state.zone);
            if (sInfo) {
              const svg = renderPixelTileSvg(sInfo.spriteId);
              if (svg) {
                hasSprite = true;
                if (sInfo.isUnique && t.name) {
                  titleAttr = ` title="Unique ${String(t.name).replace(/"/g,"&quot;")}"`;
                }
                const st = calcRespawnVisualStyle(sInfo.respawnUntil,sInfo.respawnDur);
                const inlineStyle = st.filter ? ` style="filter:${st.filter};opacity:${st.opacity}"` : "";
                const rAttr = sInfo.respawnUntil ? ` data-respawn-key="${sInfo.tileKey}" data-respawn-until="${sInfo.respawnUntil}" data-respawn-dur="${sInfo.respawnDur}"` : "";
                const uniqueCls = sInfo.isFrostOutline ? " df-frost-sprite" : (sInfo.isUnique ? " df-unique-sprite" : "");
                const qShiftCls = qMark ? " has-quest-mark" : "";
                const mondaDanceCls = (t.npc === "monda" && state.mondaDancing) ? " df-monda-dancing" : "";
                spriteHtml = `<span class="df-tile-sprite${uniqueCls}${qShiftCls}${mondaDanceCls}"${rAttr}${inlineStyle}>${svg}</span>`;
              }
            }
            if (qMark) {
              questMarkHtml = `<span class="df-quest-mark ${qMark}" aria-label="${qMark === "ready" ? "Quest Ready" : "Quest Available"}">${QUEST_MARK_SVG[qMark]}</span>`;
            }
          }
          const dotCls = hasSprite ? `df-player-dot df-dot-${state.race} corner` : `df-player-dot df-dot-${state.race}`;
          const dot = isHere ? `<span class="${dotCls}"></span>` : "";
          html += `<div class="df-cell ${t.type} ${barrierCls} ${fogCls}"${titleAttr} onclick="DimForestRPG.moveTo(${x},${y})">${spriteHtml}${questMarkHtml}${dot}</div>`;
        }
      }
      if (html !== _lastRenderedMapHtml) {
        _lastRenderedMapHtml = html;
        grid.innerHTML = html;
      }
    }
    function imgWithFallback(src,alt,fallbackSrc) {
      const safeFb = fallbackSrc ? ` onerror="this.onerror=null;this.src='${fallbackSrc}';"` : "";
      return `<img class="df-portrait-150" src="${src}" alt="${alt}"${safeFb} />`;
    }
    function isGlennIntroGuideActive() {
      return !state.glennGuideDone && state.quests.glenn === "not_started";
    }
    function renderInteractionPane() {
      const pane = document.getElementById("df-interaction-pane");
      if (!pane) return;
      if (state.activeDialogue) {
        const d = state.activeDialogue;
        const fb = d.fallbackImg || "";
        const mediaHtml = d.img ? `<div class="df-media-wrap">${imgWithFallback(d.img,d.name,fb)}</div>` : "";
        pane.innerHTML = `
 <div class="df-interact-head">
 <h3>${d.name}</h3>
 <button type="button" class="df-btn" style="padding:4px 10px;font-size:0.72rem" onclick="DimForestRPG.closeDialogue()">Back</button>
 </div>
 ${mediaHtml}
 <p class="df-interact-desc">${d.text}</p>
 <div class="df-choices df-dialogue-choices" id="df-choice-btns"></div>
 <div id="df-notice" class="df-notice">${state.notice || ""}</div>
 `;
        const wrap = document.getElementById("df-choice-btns");
        const sortedChoices = [...d.choices].sort((a,b) => (b.quest ? 1 : 0) - (a.quest ? 1 : 0));
        sortedChoices.forEach(c => {
            const b = document.createElement("button");
            b.type = "button";
            const guideCls = (c.guide && isGlennIntroGuideActive()) ? " glenn-quest-guide" : "";
            b.className = "df-btn" + (c.primary ? " primary" : "") + (c.danger ? " danger" : "") + (c.quest ? " is-quest" : "") + guideCls;
            if (c.quest) {
              const bang = document.createElement("span");
              bang.className = "df-quest-bang";
              bang.title = "Quest";
              bang.setAttribute("aria-label","Quest");
              bang.textContent = "!";
              b.appendChild(bang);
            }
            if (c.html) {
              b.classList.add("fardar-upg-btn");
              b.innerHTML = c.html;
            } else {
              const lbl = document.createElement("span");
              lbl.className = "df-choice-label";
              lbl.textContent = c.label;
              b.appendChild(lbl);
            }
            b.onclick = c.action;
            wrap.appendChild(b);
        });
        return;
      }
      const cur = getCurrentMap()[`${state.px},${state.py}`];
      const curKey = getTileKey(cur.x,cur.y);
      let artSrc = cur.art !== undefined ? cur.art : ART.forest;
      let fbSrc = cur.fallbackArt || "";
      let tileName = cur.name;
      let tileDesc = cur.desc;
      if (cur.npc === "glenn") {
        if (!state.glennSeenIntro || state.quests.glenn === "not_started") {
          tileName = state.glennSeenIntro ? "Starting Glade — Glenn" : "The Dim Forest";
          tileDesc = "As you're about to enter The Dim Forest, You see an old man resting on a tree trunk, he waves you over as get closer.";
        } else {
          tileName = "Starting Glade — Glenn";
          tileDesc = "Glenn rests on a tree trunk beside the trailhead. Safe ground to begin your journey.";
        }
      }
      if (cur.chest && state.chestOpened) {
        artSrc = cur.art;
      }
      if ((cur.npc === "parisin" || cur.npc === "parisin_dunes") && Date.now() < state.parisinVanishedUntil) {
        artSrc = null;
        tileDesc = "Parisin vanished! Wait a moment for him to return.";
      }
      if (cur.npc === "maata" && state.maataDefeated) {
        tileName = "Abandoned Encampment";
        tileDesc = "Only hoofprints and a spilled teacup remain where Khan Maata once commanded his men.";
        artSrc = ART.dunesOlive;
      }
      const btns = [];
      if (cur.npc === "glenn") {
        const glennGuideCls = isGlennIntroGuideActive() ? " glenn-quest-guide" : "";
        const glennBtnText = state.glennSeenIntro ? "Talk to Glenn" : "Walk over to the old man";
        btns.push(`<button type="button" class="df-btn primary${glennGuideCls}" onclick="DimForestRPG.openNpc('glenn')">${glennBtnText}</button>`);
      }
      if (cur.npc === "parisin") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('parisin')">Talk to Parisin</button>`);
      }
      if (cur.npc === "jom") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('jom')">Talk to Jom</button>`);
      }
      if (cur.npc === "marf") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('marf')">Talk to Guard Marf</button>`);
      }
      if (cur.npc === "maata" && !state.maataDefeated) {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('maata')">Talk to Khan Maata</button>`);
      }
      if (cur.npc === "fardar") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('fardar')">Talk to Smith Fardar</button>`);
      }
      if (cur.npc === "parisin_dunes") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('parisin_dunes')">Talk to Parisin</button>`);
      }
      if (cur.npc === "kael") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('kael')">Talk to Scout Kael</button>`);
      }
      if (cur.npc === "hungerer") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('hungerer')">Talk to Kael the ${window.formatItemNameHtml ? window.formatItemNameHtml("Hungerer") : "Hungerer"}</button>`);
      }
      if (cur.npc === "vexa") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('vexa')">Talk to Pyromancer Vexa</button>`);
      }
      if (cur.npc === "dorin") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('dorin')">Talk to Forgemaster Dorin</button>`);
      }
      if (cur.npc === "lucina") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('lucina')">Talk to Lucina the Dryad</button>`);
      }
      if (cur.npc === "arod") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('arod')">Talk to Arod the Grey</button>`);
      }
      if (cur.npc === "monda") {
        const mondaBtnTxt = state.quests.mondaWater === "completed" ? "Talk to Monda" : "Approach the parched orc";
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('monda')">${mondaBtnTxt}</button>`);
      }
      if (cur.npc === "monda_tunnels") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('monda_tunnels')">Talk to Monda</button>`);
      }
      if (cur.npc === "gonada") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('gonada')">Talk to Gonada</button>`);
      }
      if (cur.npc === "nailo") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('nailo')">Talk to Nailo</button>`);
      }
      if (cur.npc === "arolar") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('arolar')">Talk to Arolar</button>`);
      }
      if (cur.npc === "dugal") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('dugal')">Talk to Dugal</button>`);
      }
      if (cur.npc === "dugal_loot") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('dugal_loot')">Talk to Dugal</button>`);
      }
      if (cur.npc === "tifiri") {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openNpc('tifiri')">Talk to Tifiri</button>`);
      }
      if (cur.portalTo) {
        if (cur.portalGuardian === "guardian_dim_forest") {
          if (state.arolarOpenedPortal || state.quests.arolar === "completed") {
            btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.travelToZone('${cur.portalTo.zone}', ${cur.portalTo.x}, ${cur.portalTo.y})">${cur.portalTo.label}</button>`);
          } else if (state.quests.arolar === "active" && !state.defeatedGuardians.guardian_dim_forest) {
            const gTpl = ENEMY_TABLE.guardian_dim_forest;
            tileDesc = "A towering mechanical stone giant blocks the southern portal. Defeat it to claim its Earth Core for Arolar at (5,6).";
            btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('guardian_dim_forest')">⚔️ Challenge ${gTpl.name} (Lv.${gTpl.level} · 2× Hits/Turn)</button>`);
            btns.push(`<button type="button" class="df-btn" disabled>🔒 ${cur.portalTo.label}</button>`);
          } else if (state.defeatedGuardians.guardian_dim_forest) {
            tileDesc = "The Ironclad Stone Construct lies shattered. Bring the Earth Core back to Arolar at (5,6) to open this portal.";
            btns.push(`<button type="button" class="df-btn" disabled>🔒 Return Earth Core to Arolar (5,6)</button>`);
          } else {
            tileDesc = "The southern portal sleeps behind ancient stone seals. Speak with Arolar to the north at (5,6) to learn how to awaken the guardian and open it.";
            btns.push(`<button type="button" class="df-btn" disabled>🔒 Speak to Arolar (5,6) First</button>`);
          }
        } else if (cur.portalGuardian === "guardian_crossway_dunes") {
          if (state.tifiriOpenedPortal || state.quests.tifiri2 === "completed") {
            btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.travelToZone('${cur.portalTo.zone}', ${cur.portalTo.x}, ${cur.portalTo.y})">${cur.portalTo.label}</button>`);
          } else if (state.quests.tifiri2 === "active" && !state.defeatedGuardians.guardian_crossway_dunes) {
            const gTpl = ENEMY_TABLE.guardian_crossway_dunes;
            btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('guardian_crossway_dunes')">⚔️ Challenge ${gTpl.name} (Lv.${gTpl.level} · 2× Hits/Turn)</button>`);
            btns.push(`<button type="button" class="df-btn" disabled>🔒 ${cur.portalTo.label}</button>`);
          } else if (state.defeatedGuardians.guardian_crossway_dunes) {
            tileDesc = "The Tempest Wind Construct has fallen. Bring the Air Core back to Tifiri at (3,5) to open the Dunes portal.";
            btns.push(`<button type="button" class="df-btn" disabled>🔒 Return Air Core to Tifiri (3,5)</button>`);
          } else {
            tileDesc = "The Dunes portal sleeps behind cold stone seals. Speak with Tifiri just north at (3,5) to begin the awakening ritual.";
            btns.push(`<button type="button" class="df-btn" disabled>🔒 Speak to Tifiri (3,5) First</button>`);
          }
        } else if (cur.portalGuardian && !state.defeatedGuardians[cur.portalGuardian]) {
          const gTpl = ENEMY_TABLE[cur.portalGuardian];
          const gName = gTpl ? gTpl.name : "Portal Guardian";
          const gLv = gTpl ? gTpl.level : "?";
          btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('${cur.portalGuardian}')">⚔️ Challenge Portal Guardian: ${gName} (Lv.${gLv} · 2× Hits/Turn)</button>`);
          btns.push(`<button type="button" class="df-btn" disabled title="Defeat ${gName} to unlock this portal">🔒 ${cur.portalTo.label}</button>`);
        } else {
          btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.travelToZone('${cur.portalTo.zone}', ${cur.portalTo.x}, ${cur.portalTo.y})">${cur.portalTo.label}</button>`);
        }
      }
      if (cur.placeholderPortal) {
        btns.push(`<button type="button" class="df-btn" disabled>${cur.placeholderPortal}</button>`);
      }
      if (cur.chest) {
        btns.push(`<button type="button" class="df-btn primary" onclick="DimForestRPG.openChest()">${state.chestOpened ? "Inspect Empty Chest" : "Inspect Treasure Chest"}</button>`);
      }
      if (cur.encounter) {
        const tpl = ENEMY_TABLE[cur.encounter];
        const label = tpl ? tpl.name : cur.encounter.replace("_"," ");
        const lvTag = tpl ? `Lv.${tpl.level}` : "";
        if (cur.encounter === "bubble_dragon" && !state.bubbleDragonSummoned) {
          tileName = "Shallow Water";
          tileDesc = "Clear shallow water ripples quietly. Nothing is here right now.";
          artSrc = ART.shallowWater;
        } else if (cur.encounter === "serpent_of_sands" && !state.serpentSummoned) {
          tileName = "Soft Sand Flats";
          tileDesc = "Fine pale sand stretches quietly. Nothing stirs beneath the surface right now.";
          artSrc = ART.dunesPeach;
        } else if (cur.encounter === "frosty_mongrel" && !state.frostyMongrelSummoned) {
          tileName = "Sun-Bleached Sands";
          tileDesc = "A faint chill lingers over the north-western dunes, though nothing prowls here right now.";
          artSrc = ART.dunesOlive;
        } else if (cur.encounter === "branded" && !state.brandedSummoned) {
          tileName = "Caldera Rim";
          tileDesc = "Scorched stone radiates quiet heat along the north-eastern rim. Nothing stirs here right now.";
          artSrc = ART.rmLava;
        } else if (cur.encounter !== "bubble_dragon" && cur.encounter !== "serpent_of_sands") {
          const count = getTileEnemyCount(cur);
          if (count <= 0) {
            if (tpl && tpl.hero) {
              const remSec = getTileRespawnRem(curKey);
              artSrc = ART.tcCrossway;
              if (remSec > 600) tileDesc = "There's still a while until it returns";
              else if (remSec > 300) tileDesc = "The roots are beginning to stir beneath the soil";
              else tileDesc = "You can feel the rumbling in the earth, it's almost back again";
            } else {
              artSrc = cur.type === "autumn" ? ART.autumn : (cur.type === "light-forest" || cur.type === "tc-green" ? ART.forest : (cur.type === "tc-purple" || cur.type === "tc-deep-purple" ? ART.tcCrossway : (cur.type === "dn-orange" ? ART.dunesOrange : (cur.type === "dn-brown" ? ART.dunesBrown : (cur.type === "dn-peach" ? ART.dunesPeach : (cur.type === "dn-olive" || cur.type === "dn-tan" ? ART.dunesOlive : ART.darkForest))))));
              tileDesc = "all the enemies here are defeated, but you have the feeling they'll return soon";
            }
          } else {
            const nextIsUnique = !!(getTileEnemyQueue(cur)[0] && getTileEnemyQueue(cur)[0].unique);
            const dispLabel = nextIsUnique ? `Unique ${label}` : label;
            if (tpl && tpl.hero) {
              tileDesc = `A formidable ${dispLabel} (${lvTag} Hero Enemy) towers over the clearing.`;
              const hc = getEnemyTurnCost(cur.encounter);
              btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('${cur.encounter}')">Defend against ${dispLabel} (${hc}T)</button>`);
            } else {
              tileDesc = count === 1
              ? `A lone ${dispLabel} (${lvTag}) is lurking here.`
              : `${count} ${label}s (${lvTag}) are prowling here.`;
              const nc = getEnemyTurnCost(cur.encounter);
              btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('${cur.encounter}')">Defend against ${dispLabel} (${count} left · ${nc}T)</button>`);
            }
          }
        } else {
          const nextIsUnique = !!(getTileEnemyQueue(cur)[0] && getTileEnemyQueue(cur)[0].unique);
          const dispLabel = nextIsUnique ? `Unique ${label}` : label;
          const bc = getEnemyTurnCost(cur.encounter);
          btns.push(`<button type="button" class="df-btn danger" onclick="DimForestRPG.startCombat('${cur.encounter}')">Defend against ${dispLabel} (${bc}T)</button>`);
        }
      }
      if (cur.raidBoss) {
        if (cur.requiresGrumdorSummon && !state.grumdorSummoned) {
          tileName = "Dormant Everflame Altar";
          tileDesc = "A scorched stone altar hums faintly beneath purple mist. Speak to Arod the Grey to summon Sir Grumdor the Everflame (requires 1 Spectral Eye after his quest).";
          artSrc = ART.swampEmber;
        } else {
          discoverRaid(cur.raidBoss);
          const rLabel = cur.raidLabel || (cur.raidBoss === "wild_dragon" ? "Wild Dragon" : cur.raidBoss.replace(/_/g," "));
          btns.push(`<button type="button" class="df-btn danger" onclick="if(window.onCreateRaid) onCreateRaid('${cur.raidBoss}')">Open ${rLabel} Raid</button>`);
        }
      }
      const tileMediaHtml = artSrc ? `<div class="df-media-wrap">${imgWithFallback(artSrc,tileName,fbSrc)}</div>` : "";
      pane.innerHTML = `
 <div class="df-interact-head">
 <h3>${tileName}</h3>
 </div>
 ${tileMediaHtml}
 <p class="df-interact-desc">${tileDesc}</p>
 <div class="df-choices">${btns.join("") || '<span class="muted">Nothing to interact with here.</span>'}</div>
 <div id="df-notice" class="df-notice">${state.notice || ""}</div>
 `;
    }
    function renderCombatView() {
      const topBar = document.getElementById("df-top-bar");
      const split = document.getElementById("df-world-split");
      const cv = document.getElementById("df-combat-view");
      if (!cv || !split || !topBar) return;
      if (!state.enemy) {
        cv.classList.add("hidden");
        split.classList.remove("hidden");
        topBar.classList.remove("hidden");
        return;
      }
      topBar.classList.add("hidden");
      split.classList.add("hidden");
      cv.classList.remove("hidden");
      const s = getLeaderStats();
      const e = state.enemy;
      const pPct = Math.max(0,Math.min(100,Math.round((Math.max(0,state.hp) / Math.max(1,s.maxHp)) * 100)));
      const ePct = Math.max(0,Math.min(100,Math.round((Math.max(0,e.hp) / Math.max(1,e.maxHp)) * 100)));
      const barColor = pct => pct > 55 ? "#98c379" : (pct > 25 ? "#e5c07b" : "#e06c75");
      let badgeText = "IN COMBAT";
      let badgeCls = "badge set";
      const isDying = state.combatOutcome === "dying";
      if (state.combatOutcome === "won") {badgeText = "VICTORY";badgeCls = "badge on";}
      else if (state.combatOutcome === "lost" || isDying) {badgeText = "DEFEATED";badgeCls = "badge off";}
      else if (state.combatOutcome === "fled") {badgeText = "FLED";badgeCls = "badge";}
      const finished = !!state.combatOutcome && !isDying;
      const _slashSvg = window.DOUBLE_SLASH_SVG || '<svg class="df-double-slashes" viewBox="0 0 20 18" aria-hidden="true"><path d="M9.5 1.5 L3.2 16.5 L6.3 16.5 L12.4 1.5 Z" fill="#fb923c"/><path d="M15.8 1.5 L9.5 16.5 L12.6 16.5 L18.7 1.5 Z" fill="#fdba74"/></svg>';
      const _boldYou = html => String(html || "").replace(/(<[^>]+>)|\b(You)\b/g,(m,tag,w) => tag ? tag : `<strong class="df-log-you">${w}</strong>`);
      const renderCombatLogRow = (line) => {
        const raw = String(line);
        let out = raw;
        const isCrit = /CRITICAL HIT!|CRIT!/i.test(raw);
        const isDouble = /^(?:Double Attack!|⚡\s*Swift Strike!)/i.test(raw);
        const isDodge = /\bdodged?\b/i.test(raw);
        const isEnemyHit = /hits you for/i.test(raw) || /^☠️\s*Poison deals .* to you/i.test(raw) || /ambushes you!/i.test(raw) || /is stunned and cannot attack/i.test(raw);
        const isPlayerAct = !isEnemyHit && (
          isDouble || isDodge || /You strike/i.test(raw) || /^☠️\s*Poison ticks on/i.test(raw)
          || /^Counter Stun!/i.test(raw) || /steals \d+ HP/i.test(raw) || /^You (?:successfully )?(?:fled|tried to flee)/i.test(raw)
          || /^(?:Drank|Ate|🧪|💚)/i.test(raw)
        );
        const sideCls = isEnemyHit ? "df-log-enemy" : (isPlayerAct ? "df-log-player" : "df-log-sys");
        const extraCls = [isCrit ? "is-crit" : "",isDouble ? "is-double" : "",isDodge ? "is-dodge" : ""].filter(Boolean).join(" ");
        if (/^☠️ Poison/i.test(raw)) {
          out = out.replace(/(\d+\s+Poison)/gi,'<span class="df-dmg-poison">$1</span>');
        } else if (isDouble) {
          if (isCrit) {
            out = out.replace(/(💥\s*(?:CRITICAL HIT!|CRIT!))/gi,'<span class="df-crit-tag">$1</span>');
            out = out.replace(/(\d+)(\s+damage)/i,'<span class="df-dmg-crit">$1</span>$2');
          } else {
            out = out.replace(/(\d+)(\s+damage)/i,`<span class="df-dmg-double">$1${_slashSvg}</span>$2`);
            out = out.replace(/(double damage \()(\d+)(\))/i,`$1<span class="df-dmg-double">$2${_slashSvg}</span>$3`);
          }
          out = out.replace(/^(Double Attack!|⚡\s*Swift Strike!)/i,`<span class="df-double-tag">$1${_slashSvg}</span>`);
          out = out.replace(/(\+\d+\s+Poison)/gi,'<span class="df-dmg-poison">$1</span>');
          out = _boldYou(out);
        } else if (/You strike/i.test(raw)) {
          if (isCrit) {
            out = out.replace(/(💥\s*CRITICAL HIT!)/gi,'<span class="df-crit-tag">$1</span>');
            out = out.replace(/(\d+)(\s+damage)/i,'<span class="df-dmg-crit">$1</span>$2');
          } else {
            out = out.replace(/(\d+)(\s+damage)/i,'<span class="df-dmg-player">$1</span>$2');
          }
          out = out.replace(/(\d+)(\s+Frost)/i,'<span class="df-dmg-frost">$1</span>$2');
          out = out.replace(/(\d+)(\s+Fire)/i,'<span class="df-dmg-fire">$1</span>$2');
          out = out.replace(/(\d+)(\s+Holy)/i,'<span class="df-dmg-holy">$1</span>$2');
          out = out.replace(/(\+?\d+)(\s+Poison)/i,'<span class="df-dmg-poison">$1</span>$2');
          out = _boldYou(out);
        } else if (/hits you for/i.test(raw)) {
          out = out.replace(/(\d+)(\s+damage)/i,'<span class="df-dmg-enemy">$1</span>$2');
          out = out.replace(/(\+?\d+\s+Poison)/gi,'<span class="df-dmg-poison">$1</span>');
        } else if (isDodge) {
          out = `<span class="df-log-dodge">${_boldYou(out)}</span>`;
        } else if (/^You attain level/i.test(raw)) {
          out = `<span class="df-lvlup-line">${out}</span>`;
        } else if (/blocked/i.test(raw)) {
          out = `<span class="df-heal-num">${out}</span>`;
        } else if (/dropped (?:Cold Embrace|Slippery Sandals|Frostbite|Cinder Shroud|Scorched Mantle|Emberbrand Buckler|Club of Blood Hunger|Robe of Blood Hunger|Hood of Blood Hunger|Toe Ring of Blood Hunger)/i.test(raw)) {
          out = `<span class="df-drop-set">${out}</span>`;
        } else if (/dropped (?:The Glaives of Ahrmatus|Scepter of the Buried Bahalo|Bulwark of the Sunless Tomb)/i.test(raw)) {
          out = `<span class="df-drop-mythic">${out}</span>`;
        } else if (/dropped (?:Obsidian Greatsword|Heart of the Caldera|Pyre Heart Amulet|Cinderclaw Blade|Groffin's Blightfang Cleaver|Polarif's Radiant Aegis)/i.test(raw)) {
          out = `<span class="df-drop-legendary">${out}</span>`;
        } else if (/dropped (?:Frostfang, Blade of the Sovereign|Aegis of the Dawn|Emberheart Cuirass|Medallion of the Pale Viper|Heartwood Bastion|Thornfrost Cleaver|Shatterflame Pendant|Aegis of Frozen Magma|Frostfire Executioner|Sunken Sovereign's Plate|Mireglass Dirk|Bog-Iron Pauldrons|Sandfang Sabre|Chitinous Carapace Shield)/i.test(raw)) {
          out = `<span class="df-drop-rare">${out}</span>`;
        } else if (/dropped (?:The Goblin Lord's Helm|The Goblin Lord's Boots|Thornbark's Sword|Thornbark's Shield|Vulture Chestplate|Skull of Bones|Magmaforged Pauldrons|Caldera Stompers|Drakewing Visor|Ashen Scale Buckler|Briarfang Stiletto|Rimebranch Guard|Glacier-Cinder Treads|Obsidian Bulwark Helm|Chest of Dim Courage|Boots of Evergreen|Frost Shield|Frost Armor|Frost Dagger|Dragon Whip|Mossweave Hood|Bramblehide Helm|Vineweave Jerkin|Pouch of Crowns|Turn Potion|Block Potion|Medium Potion|Small Potion|The Dune Burden|Sandfire)/i.test(raw)) {
          out = `<span class="df-drop-med">${out}</span>`;
        } else if (/dropped/i.test(raw)) {
          out = `<span class="df-drop-item">${out}</span>`;
        } else if (/\+\d+\s+HP/i.test(raw)) {
          out = out.replace(/(\+\d+\s+HP)/i,'<span class="df-heal-num">$1</span>');
        }
        return `<div class="df-log-row ${sideCls} ${extraCls}">${out}</div>`;
      };
      const logHtml = state.combatLog.map(renderCombatLogRow).join("");
      cv.innerHTML = `
 ${(() => {
          const _spdUnlocked = (state.level || 1) >= 12;
          const _spdFast = _spdUnlocked && window.isFastCombatActive && window.isFastCombatActive();
          const _spdLbl = _spdUnlocked ? (_spdFast ? "⚡ Speed 2× ON" : "⏩ Speed Up (1×)") : "🔒 2× Speed (Lv. 12)";
          const _spdTitle = _spdUnlocked ? (_spdFast ? "Combat Speed: 2× (Click to switch back to 1×)" : "Speed up combat to 2×") : "Unlocks at Hero Level 12";
          return `<div class="df-combat-header">
 <h2>Battle: ${e.name}</h2>
 <div class="df-combat-header-right">
 <button type="button" id="df-btn-combat-speed" class="combat-speed-btn ${_spdFast ? "is-fast" : ""} ${_spdUnlocked ? "" : "is-locked"}" onclick="toggleFastCombat()" ${_spdUnlocked ? "" : "disabled"} title="${_spdTitle}">${_spdLbl}</button>
 <span class="${badgeCls}">${badgeText}</span>
 </div>
 </div>`;
      })()}

 <div class="df-combat-cards">
 <div class="df-combat-card ${state.combatFx.playerCls}" data-fx="${state.combatFx.seq}">
 ${state.combatFx.enemyPop ? `<div class="df-float-pop enemy-hit">${state.combatFx.enemyPop}</div>` : ""}
 ${state.combatFx.elemPop ? `<div class="df-float-pop elem-pop" style="top:30px">${state.combatFx.elemPop}</div>` : ""}
 ${state.combatFx.poisonPop ? `<div class="df-float-pop poison-pop">${state.combatFx.poisonPop}</div>` : ""}
 ${state.combatFx.healPop ? `<div class="df-float-pop heal-pop">${state.combatFx.healPop}</div>` : ""}
 <div class="df-combat-card-top">
 <div class="df-combat-emblem ${(state.hp <= 0 || isDying || state.combatOutcome === "lost") ? "is-ko" : ""}"><img src="${window.getPortraitSrc ? window.getPortraitSrc(state.portrait,state.race) : ART.leader}" alt="Leader" style="width:100%;height:100%;object-fit:cover;" />${(state.hp <= 0 || isDying || state.combatOutcome === "lost") ? `<div class="ko-portrait-overlay ${state.combatOutcome === "lost" ? "settled" : ""}"><svg viewBox="0 0 64 64" aria-hidden="true"><line class="ko-cross-line l1" x1="12" y1="12" x2="52" y2="52"/><line class="ko-cross-line l2" x1="52" y1="12" x2="12" y2="52"/></svg></div>` : ""}</div>
 <div style="flex:1;">
 <strong style="color:var(--accent);">Your Leader (Lv.${state.level})</strong>
 <div class="muted">ATK ${window.formatAtkRange ? window.formatAtkRange(s.atk) : s.atk}${s.frostAtk ? " (+" + s.frostAtk + " Frost)" : ""} · DEF ${s.def} (${window.calcDefPct ? window.calcDefPct(s.def) : 0}% DR)</div>
 </div>
 </div>
 <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
 <span>HP${(state.playerPoison || 0) > 0 ? ` <span style="color:#86efac;font-weight:700">(☠️ ${state.playerPoison})</span>` : ""}</span><span>${Math.max(0,state.hp)} / ${s.maxHp}</span>
 </div>
 ${window.renderHpBarHtml ? window.renderHpBarHtml(state.hp,s.maxHp,(state.playerPoison || 0) > 0) : `<div class="hp-bar-bg"><div class="hp-bar-fill" style="width:${pPct}%;background:${barColor(pPct)}"></div></div>`}
 </div>

 <div id="df-enemy-card" class="df-combat-card ${e.type === "frosty_mongrel" ? "df-frost-card " : (e.unique ? "df-unique-card " : "")}${state.combatFx.enemyCls}" data-fx="${state.combatFx.seq}">
 ${state.combatFx.playerPop ? `<div class="df-float-pop player-hit">${state.combatFx.playerPop}</div>` : ""}
 ${state.combatFx.enemyPoisonPop ? `<div class="df-float-pop poison-pop">${state.combatFx.enemyPoisonPop}</div>` : ""}
 ${state.combatFx.frostTag ? `<div class="df-frost-badge ${state.combatFx.frostMega ? "mega" : ""}">${state.combatFx.frostTag}</div>` : ""}
 <div class="df-combat-card-top">
 <div class="df-combat-emblem ${(e.hp <= 0 || state.combatOutcome === "won") ? "is-ko" : ""}"><img src="${e.art}" alt="${e.name}" style="width:100%;height:100%;object-fit:cover;" />${(e.hp <= 0 || state.combatOutcome === "won") ? `<div class="ko-portrait-overlay"><svg viewBox="0 0 64 64" aria-hidden="true"><line class="ko-cross-line l1" x1="12" y1="12" x2="52" y2="52"/><line class="ko-cross-line l2" x1="52" y1="12" x2="12" y2="52"/></svg></div>` : ""}</div>
 <div style="flex:1;">
 <strong style="color:var(--error);">${e.name} (Lv.${e.level || 1}${e.unique ? " · UNIQUE" : ""}${e.hero ? " · HERO" : ""})</strong>
 <div class="muted">ATK ${window.formatAtkRange ? window.formatAtkRange(e.atk) : e.atk} · DEF ${e.def} (${window.calcDefPct ? window.calcDefPct(e.def) : 0}% DR)</div>
 </div>
 </div>
 <div style="display:flex;justify-content:space-between;font-size:0.78rem;">
 <span>HP${(e.poisonStack || 0) > 0 ? ` <span style="color:#86efac;font-weight:700">(☠️ ${e.poisonStack})</span>` : ""}</span><span>${Math.max(0,e.hp)} / ${e.maxHp}</span>
 </div>
 ${window.renderHpBarHtml ? window.renderHpBarHtml(e.hp,e.maxHp,(e.poisonStack || 0) > 0) : `<div class="hp-bar-bg"><div class="hp-bar-fill" style="width:${ePct}%;background:${barColor(ePct)}"></div></div>`}
 </div>
 </div>

 <div id="df-combat-log" class="df-combat-log">${logHtml}</div>

 <div class="df-combat-actions">
 <div class="df-choices">
 ${(finished || isDying) ? "" : (() => {
            const _prefs = window.getCombatPrefs ? window.getCombatPrefs() : {hotkeySwap: false,spaceHeal: false};
            const _topHealKey = getTopOwnedHealKey();
            const _hm = _topHealKey && window.HEAL_ITEM_META && window.HEAL_ITEM_META[_topHealKey];
            const _healQty = _topHealKey ? (state.inventory[_topHealKey] || 0) : 0;
            const _healBtnHtml = _hm
            ? `<button type="button" class="df-btn primary" onclick="DimForestRPG.useTopHeal(true)" ${state.hp >= s.maxHp || _healQty <= 0 ? "disabled" : ""}>${_hm.icon} ${_hm.name} (${_hm.desc} · ${_healQty})${_prefs.spaceHeal ? " [Space]" : ""}</button>`
            : `<button type="button" class="df-btn" disabled>❤️ No Heals (0)</button>`;
            const _bpQty = state.inventory.block_potion || 0;
            const _blkBtnHtml = `<button type="button" class="df-btn" onclick="DimForestRPG.useBlockPotion(true)" ${_bpQty <= 0 ? "disabled" : ""}>🛡️ Block Potion (${_bpQty}${state.blockCharges > 0 ? ` · ${state.blockCharges} active` : ""})</button>`;
            const _apQty = state.inventory.antidote_potion || 0;
            const _antiBtnHtml = (_apQty > 0 || (state.playerPoison || 0) > 0)
            ? `<button type="button" class="df-btn" style="${(state.playerPoison || 0) > 0 ? "border-color:#22c55e;color:#bbf7d0" : ""}" onclick="DimForestRPG.useAntidotePotion(true)" ${_apQty <= 0 || (state.playerPoison || 0) <= 0 ? "disabled" : ""}>🧪 Antidote (${_apQty})</button>`
            : "";
            const _fleeBtnHtml = `<button type="button" class="df-btn danger" onclick="DimForestRPG.fleeCombat()" ${state.fleeLocked ? "disabled" : ""}>Flee (50%)</button>`;
            return (_prefs.hotkeySwap ? (_blkBtnHtml + _healBtnHtml) : (_healBtnHtml + _blkBtnHtml)) + _antiBtnHtml + _fleeBtnHtml;
        })()}
 </div>
 ${finished
        ? (() => {
            const remList = (state.combatOutcome === "won" && state.enemyTileKey && Array.isArray(state.tileEnemyQueues[state.enemyTileKey])) ? state.tileEnemyQueues[state.enemyTileKey] : [];
            const hasMore = state.combatOutcome === "won" && remList.length > 0;
            if (hasMore) {
              const nextBase = e.baseName || (ENEMY_TABLE[e.type] && ENEMY_TABLE[e.type].name) || e.name;
              const nextName = remList[0].unique ? `Unique ${nextBase}` : nextBase;
              const canWalkAway = isEnemyLowLevel(e.type);
              return `<div class="df-combat-finish-btns" style="display:flex;gap:8px;flex-wrap:wrap;">
 <button type="button" class="df-btn danger" onclick="DimForestRPG.attackAnotherEnemy()">Defend against another ${nextName} (${getEnemyTurnCost(e.type)}T · ${remList.length} left)</button>
 ${canWalkAway
                ? `<button type="button" class="df-btn primary" onclick="DimForestRPG.exitCombat()">← Back</button>`
                : `<button type="button" class="df-btn" onclick="DimForestRPG.fleeBetweenEnemies()">Flee (50%)</button>`}
 </div>`;
            }
            const backLbl = state.combatOutcome === "lost" && state.respawnDestName
              ? `← Respawn at ${state.respawnDestName} (Full HP)`
              : "← Back";
            return `<div class="df-combat-finish-btns" style="display:flex;gap:8px;flex-wrap:wrap;">
 <button type="button" class="df-btn primary" onclick="DimForestRPG.exitCombat()">${backLbl}</button>
 </div>`;
        })()
        : `<span class="muted" style="${isDying ? "color:var(--error);font-weight:700" : ""}">${isDying ? "💀 You have fallen! (0 HP) — Preparing retreat…" : (state.awaitingPoisonTick ? "☠️ Poison ticking… React with Heal or Antidote!" : `Auto-battle active… (${state.combatTurn === "player" ? "Your turn" : e.name + "'s turn"})`)}</span>`
      }
 </div>
 `;
      const logEl = document.getElementById("df-combat-log");
      if (logEl) logEl.scrollTop = logEl.scrollHeight;
    }
    function getActiveActionButtons() {
      if (state.enemy) {
        const cv = document.getElementById("df-combat-view");
        if (!cv || cv.classList.contains("hidden")) return [];
        const selector = state.combatOutcome
        ? ".df-combat-finish-btns button.df-btn"
        : ".df-combat-actions .df-choices button.df-btn";
        return Array.from(cv.querySelectorAll(selector));
      }
      const pane = document.getElementById("df-interaction-pane");
      if (!pane) return [];
      return Array.from(pane.querySelectorAll(".df-choices button.df-btn"));
    }
    function decorateActionHotkeys() {
      const btns = getActiveActionButtons();
      btns.forEach((btn,idx) => {
          if (idx >= 5 || btn.querySelector(".df-hotkey")) return;
          const badge = document.createElement("span");
          badge.className = "df-hotkey";
          badge.textContent = String(idx + 1);
          btn.insertBefore(badge,btn.firstChild);
      });
    }
    function render() {
      refreshPatch04DynamicTiles();
      renderHudAndDrawer();
      renderMap10();
      renderInteractionPane();
      renderCombatView();
      renderWorldQuestTracker();
      decorateActionHotkeys();
      try {saveRpgStateLocally(false);} catch (_) {}
      try {if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();} catch (_) {}
    }
    window.addEventListener("beforeunload",() => {
        if (_rpgDirty) pushRpgStateKeepalive();
    });
    function pushCombatLog(msg) {
      state.combatLog.push(msg);
    }
    function log(msg) {
      if (state.enemy) pushCombatLog(msg);
      else setNotice(msg);
    }
    function travelToZone(zoneId,x,y) {
      if (state.enemy || !ZONE_MAPS[zoneId]) return;
      if (window.isInRaidLobby && window.isInRaidLobby()) {
        setNotice("You cannot move in the World while in a raid lobby.");
        render();
        return;
      }
      state.zone = zoneId;
      state.px = x;
      state.py = y;
      state.prevZone = zoneId;
      state.prevPx = x;
      state.prevPy = y;
      discoverAround(state.zone,state.px,state.py,1);
      state.activeDialogue = null;
      state.notice = `Entered ${ZONE_MAPS[zoneId].title}.`;
      render();
    }
    function isEnemyLowLevel(type) {
      const tpl = ENEMY_TABLE[type];
      if (!tpl || typeof tpl.level !== "number") return false;
      return (state.level - tpl.level) >= 5;
    }
    function moveTo(x,y) {
      if (state.enemy) return;
      if (state.zone === "dim_forest" && state.quests.glenn === "not_started") {
        setNotice("Talk to Glenn at the trailhead first before entering the Dim Forest.");
        render();
        return;
      }
      if (window.isInRaidLobby && window.isInRaidLobby()) {
        setNotice("You cannot move in the World while in a raid lobby.");
        render();
        return;
      }
      if (x < 0 || x > 9 || y < 0 || y > 9) return;
      if (Math.abs(x - state.px) + Math.abs(y - state.py) !== 1) {
        if (state.activeDialogue) {state.activeDialogue = null;render();}
        setNotice("Move one adjacent tile at a time.");
        return;
      }
      if (state.zone === "dim_forest" && isBlockedByBarrier(state.px,state.py,x,y)) {
        if (state.activeDialogue) {state.activeDialogue = null;render();}
        setNotice("A red barrier blocks the passage into the Autumn section here. Find the entrance.");
        return;
      }
      if (state.zone === "thorned_crossway" && !state.marfUnlocked && state.px === 3 && state.py === 2 && x === 3 && y === 1) {
        state.activeDialogue = null;
        setNotice("Guard Marf stops you from heading north. Talk to him first.");
        render();
        return;
      }
      const target = getCurrentMap()[`${x},${y}`];
      if (!target || !target.walkable) {
        if (state.activeDialogue) {state.activeDialogue = null;render();}
        setNotice(`Blocked by ${target ? target.name : "an obstacle"}.`);
        return;
      }
      const hasActiveEnemy = !!(target.encounter && getTileEnemyCount(target,state.zone) > 0);
      const lowLevelEnemy = hasActiveEnemy && isEnemyLowLevel(target.encounter);
      const autoEngage = hasActiveEnemy && !lowLevelEnemy;
      if (autoEngage) {
        const turnCost = getEnemyTurnCost(target.encounter);
        const tInfo = getTurnInfo();
        if (tInfo.turns < turnCost) {
          const sec = Math.ceil(tInfo.remMs / 1000);
          const mm = String(Math.floor(sec / 60)).padStart(2,"0");
          const ss = String(sec % 60).padStart(2,"0");
          setNotice(`Not enough turns! Need ${turnCost} turn${turnCost > 1 ? "s" : ""} (you have ${tInfo.turns}/${tInfo.maxTurns}, next turn in ${mm}:${ss}).`);
          render();
          return;
        }
      }
      state.prevZone = state.zone;
      state.prevPx = state.px;
      state.prevPy = state.py;
      state.px = x;
      state.py = y;
      discoverAround(state.zone,state.px,state.py,1);
      state.activeDialogue = null;
      state.notice = "";
      if (target.raidBoss) {
        const wasKnown = isRaidDiscovered(target.raidBoss);
        discoverRaid(target.raidBoss);
        if (!wasKnown) {
          state.notice = `Discovered Raid Boss: ${target.raidLabel || target.name}!`;
        }
      }
      if (autoEngage) {
        startCombat(target.encounter);
        return;
      }
      if (lowLevelEnemy) {
        const tpl = ENEMY_TABLE[target.encounter];
        state.notice = `${tpl ? tpl.name : "Enemy"} (Lv.${tpl ? tpl.level : 1}) is 5+ levels below you and won't auto-attack. Click Defend if you want to fight.`;
      }
      render();
    }
    function moveDir(dx,dy) {moveTo(state.px + dx,state.py + dy);}
    document.addEventListener("keydown",(e) => {
        const appEl = document.getElementById("app-view");
        const worldEl = document.getElementById("tab-world");
        if (!appEl || appEl.classList.contains("hidden")) return;
        if (!worldEl || worldEl.classList.contains("hidden")) return;
        if (document.activeElement && ["INPUT","SELECT","TEXTAREA"].includes(document.activeElement.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toLowerCase();
        if (e.code === "Space" && window.getCombatPrefs && window.getCombatPrefs().spaceHeal) {
          if (state.enemy && !state.combatOutcome) {
            e.preventDefault();
            useTopHeal(true);
            return;
          } else if (!state.enemy && !state.activeDialogue) {
            const topHealBtn = document.getElementById("df-btn-top-heal");
            if (topHealBtn && !topHealBtn.disabled) {
              e.preventDefault();
              useTopHeal(false);
              return;
            }
          }
        }
        if (k >= "1" && k <= "5") {
          const btns = getActiveActionButtons();
          const target = btns[parseInt(k,10) - 1];
          if (target && !target.disabled) {
            e.preventDefault();
            target.click();
          }
          return;
        }
        if (k === "escape") {
          if (state.enemy && state.combatOutcome) {
            const remLeft = (state.combatOutcome === "won" && state.enemyTileKey) ? (state.tileEnemies[state.enemyTileKey] || 0) : 0;
            if (remLeft <= 0 || isEnemyLowLevel(state.enemy.type)) {e.preventDefault();exitCombat();}
            return;
          }
          if (state.activeDialogue) {e.preventDefault();closeDialogue();return;}
        }
        if (state.enemy) return;
        if (k === "w" || k === "arrowup") {e.preventDefault();moveDir(0,-1);}
        else if (k === "s" || k === "arrowdown") {e.preventDefault();moveDir(0,1);}
        else if (k === "a" || k === "arrowleft") {e.preventDefault();moveDir(-1,0);}
        else if (k === "d" || k === "arrowright") {e.preventDefault();moveDir(1,0);}
    });
    function getXpToNextForLevel(lv) {
      const target = Math.max(1,Math.min(40,Math.floor(lv || 1)));
      let req = 25;
      for (let i = 2;i <= target;i++) {
        req = Math.round(req * 1.35);
      }
      if (target >= 10 && target < 20) {
        req = Math.round(req * 1.20);
      }
      return req;
    }
    const BIOME_KILL_CROWN_RANGES = {
      dim_forest: [1,10],
      thorned_crossway: [1,10],
      dunes: [1,10],
      red_mountains: [10,20],
      swamplands: [10,20],
      dune_tunnels: [10,20],
      spiked_slopes: [20,30]
    };
    function rollKillCrowns(zoneId = state.zone) {
      const range = BIOME_KILL_CROWN_RANGES[zoneId] || [1,10];
      return range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
    }
    function calcAdjustedXp(baseXp,enemyLevel) {
      if (!enemyLevel) return baseXp;
      const diff = state.level - enemyLevel;
      if (diff >= 10) return 0;
      const mults = {4: 0.50,5: 0.30,6: 0.15,7: 0.08,8: 0.04,9: 0.01 };
      if (diff >= 4) return Math.max(1,Math.round(baseXp * mults[diff]));
      return baseXp;
    }
    function gainXp(amount,enemyLevel = null) {
      if (state.level >= 40) {
        state.xp = 0;
        return;
      }
      const awarded = calcAdjustedXp(amount,enemyLevel);
      if (awarded <= 0) {
        log("0 XP.");
        return;
      }
      state.xp += awarded;
      if (window.triggerTopbarXpGlow) window.triggerTopbarXpGlow();
      log(`+${awarded} XP.`);
      while (state.level < 40 && state.xp >= state.xpToNext) {
        state.xp -= state.xpToNext;
        state.level += 1;
        if (state.level >= 40) {
          state.level = 40;
          state.xp = 0;
        } else {
          state.xpToNext = getXpToNextForLevel(state.level);
        }
        state.baseAtk += 1;
        state.baseDef += 1;
        state.baseHp += 3;
        state.hp = getLeaderStats().maxHp;
        state.turns = getMaxTurns();
        state.lastTurnRegenAt = Date.now();
        saveTurnsLocally();
        syncTurnsToSupabase();
        saveRpgStateLocally(true);
        syncLeaderToSupabase();
        if (state.level === 5) {
          Object.keys(state.tileEnemyQueues).forEach(k => {
              if (!state.respawnTimers[k]) delete state.tileEnemyQueues[k];
          });
          log(`⭐ You reached Level 5! Unique enemies can now spawn in the World!`);
          if (window.showDashMsg) window.showDashMsg("⭐ Level 5 reached! Unique enemies can now appear in the World!","success");
        } else if (state.level === 7) {
          log(`⛏️ You reached Level 7! The Mines have unlocked!`);
          if (window.showDashMsg) window.showDashMsg("⛏️ Level 7 reached! The Mines tab is now unlocked!","success");
        } else if (state.level === 10) {
          log(`✨ You reached Level 10! The Talents tab has unlocked — choose your Class!`);
          if (window.showDashMsg) window.showDashMsg("✨ Level 10 reached! Click the glowing Talents tab to choose your Class!","success");
        } else if (state.level === 12) {
          log(`⏩ You reached Level 12! Speed Up Combat (2×) is now unlocked! (+1 Talent Point!)`);
          if (window.showDashMsg) window.showDashMsg("⏩ Level 12 reached! You unlocked the 2× Combat Speed toggle!","success");
        } else {
          log(`You attain level ${state.level}, hp and turns are refilled.${(state.level > 10 && state.level <= 29) || (state.level >= 31 && state.level <= 40) ? " (+1 Talent Point!)" : ""}`);
        }
      }
    }
    function grantRawXp(amount,sourceNote = "") {
      if (state.level >= 40) {
        state.xp = 0;
        return 0;
      }
      const awarded = Math.max(0,Math.round(Number(amount) || 0));
      if (awarded <= 0) return 0;
      state.xp += awarded;
      if (window.triggerTopbarXpGlow) window.triggerTopbarXpGlow();
      let leveled = false;
      while (state.level < 40 && state.xp >= state.xpToNext) {
        state.xp -= state.xpToNext;
        state.level += 1;
        if (state.level >= 40) {
          state.level = 40;
          state.xp = 0;
        } else {
          state.xpToNext = getXpToNextForLevel(state.level);
        }
        state.baseAtk += 1;
        state.baseDef += 1;
        state.baseHp += 3;
        state.hp = getLeaderStats().maxHp;
        state.turns = getMaxTurns();
        state.lastTurnRegenAt = Date.now();
        leveled = true;
        if (state.level === 5) {
          Object.keys(state.tileEnemyQueues).forEach(k => {
              if (!state.respawnTimers[k]) delete state.tileEnemyQueues[k];
          });
          if (window.showDashMsg) window.showDashMsg("⭐ Level 5 reached! Unique enemies can now appear in the World!","success");
        }
        if (state.level === 7 && window.showDashMsg) {
          window.showDashMsg("⛏️ Level 7 reached! The Mines tab is now unlocked!","success");
        }
        if (state.level === 10 && window.showDashMsg) {
          window.showDashMsg("✨ Level 10 reached! Click the glowing Talents tab to choose your Class!","success");
        }
        if (state.level === 12 && window.showDashMsg) {
          window.showDashMsg("⏩ Level 12 reached! You unlocked the 2× Combat Speed toggle!","success");
        }
      }
      if (leveled) {
        saveTurnsLocally();
        syncTurnsToSupabase();
      }
      saveRpgStateLocally(true);
      syncLeaderToSupabase();
      render();
      return awarded;
    }
    function equipItem(id,targetSlot,silent = false) {
      const it = getEffectiveItem(id);
      if (!it) return false;
      const destSlot = targetSlot || (it.slot === "weapon" ? "mainHand" : it.slot);
      const reqLv = it.reqLevel || (destSlot === "shoulder" ? 10 : (destSlot === "necklace" ? 15 : 1));
      if (state.level < reqLv) {
        const msg = it.reqLevel ? `${it.name} requires Hero Level ${reqLv}.` : `${destSlot === "shoulder" ? "Shoulder" : (destSlot === "necklace" ? "Necklace" : it.name)} slot unlocks at Level ${reqLv}.`;
        if (!silent) {
          setNotice(msg);
          if (window.showDashMsg) window.showDashMsg(msg,"error");
          if (window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
        }
        return false;
      }
      if (destSlot === "offHand") {
        if (it.slot !== "offHand" && !it.offhandEligible) {
          const msg = `${it.name} cannot be equipped in the offhand.`;
          if (!silent) {
            log(msg);
            if (window.showDashMsg) window.showDashMsg(msg,"error");
            if (window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
          }
          return false;
        }
        const curMain = state.equipped.mainHand ? ITEMS[state.equipped.mainHand] : null;
        if (curMain && curMain.twoHanded) {
          const msg = `Unequip ${curMain.name} first (two-handed weapon occupies offhand).`;
          if (!silent) {
            setNotice(msg);
            if (window.showDashMsg) window.showDashMsg(msg,"error");
            if (window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
          }
          return false;
        }
        if (state.equipped.mainHand === id) state.equipped.mainHand = null;
        state.equipped.offHand = id;
      } else if (destSlot === "mainHand" || it.slot === "weapon") {
        if (it.slot !== "mainHand" && it.slot !== "weapon") {
          if (!silent && window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
          return false;
        }
        if (it.twoHanded && state.equipped.offHand && state.equipped.offHand !== id) {
          const maxSlots = window.getMaxInventorySlots ? window.getMaxInventorySlots() : 25;
          const used = window.getInventorySlotCount ? window.getInventorySlotCount(getStateSnapshot()) : 0;
          const netChange = state.equipped.mainHand ? 1 : 0;
          if (used + netChange > maxSlots) {
            const msg = `Inventory full — free 1 slot to unequip offhand for ${it.name}.`;
            if (!silent) {
              setNotice(msg);
              if (window.showDashMsg) window.showDashMsg(msg,"error");
              if (window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
            }
            return false;
          }
          state.equipped.offHand = null;
        }
        if (state.equipped.offHand === id) state.equipped.offHand = null;
        state.equipped.mainHand = id;
      } else {
        if (destSlot !== it.slot) {
          if (!silent) {
            if (window.showDashMsg) window.showDashMsg(`${it.name} cannot be equipped in that slot.`,"error");
            if (window.triggerItemIconShake) setTimeout(() => window.triggerItemIconShake(`gear:${id}`),20);
          }
          return false;
        }
        state.equipped[destSlot] = id;
      }
      const s = getLeaderStats();
      if (state.hp > s.maxHp) state.hp = s.maxHp;
      if (!silent) log(`Equipped ${it.name}.`);
    }
    function unequipSlot(slotKey) {
      if (!state.equipped[slotKey]) return;
      const maxSlots = window.getMaxInventorySlots ? window.getMaxInventorySlots() : (window.INVENTORY_MAX_SLOTS || 25);
      const used = window.getInventorySlotCount ? window.getInventorySlotCount(getStateSnapshot()) : 0;
      if (used >= maxSlots) {
        if (window.showDashMsg) window.showDashMsg(`Inventory full (${maxSlots}/${maxSlots}).`,"error");
        setNotice(`Inventory full (${maxSlots}/${maxSlots}).`);
        if (window.triggerItemIconShake) window.triggerItemIconShake(`eq:${slotKey}`);
        return;
      }
      const prev = ITEMS[state.equipped[slotKey]];
      state.equipped[slotKey] = null;
      const s = getLeaderStats();
      if (state.hp > s.maxHp) state.hp = s.maxHp;
      setNotice(`Unequipped ${prev ? prev.name : slotKey}.`);
      render();
    }
    function equipGearById(id,targetSlot = null) {
      if (!state.ownedGear.includes(id) || !ITEMS[id]) return;
      const ok = equipItem(id,targetSlot);
      if (ok !== false) render();
    }
    function getStateSnapshot() {
      return {
        race: state.race,
        level: state.level,
        xp: state.xp,
        xpToNext: state.xpToNext,
        playerClass: state.playerClass || null,
        talents: {...(state.talents || {}) },
        worldRageStacks: (state.worldRageUntil || 0) > Date.now() ? (state.worldRageStacks || 0) : 0,
        worldRageUntil: state.worldRageUntil || 0,
        hp: state.hp,
        stats: getLeaderStats(),
        equipped: {...state.equipped },
        gearUpgrades: {...state.gearUpgrades },
        blockCharges: state.blockCharges || 0,
        ownedGear: [...state.ownedGear],
        biggerBagOwned: !!state.biggerBagOwned,
        inventory: {...state.inventory },
        bubbleFirstKillDone: !!state.bubbleFirstKillDone,
        maataDefeated: !!state.maataDefeated,
        arolarOpenedPortal: !!state.arolarOpenedPortal,
        tifiriOpenedPortal: !!state.tifiriOpenedPortal,
        dugalGoblinKills: Math.max(0,Number(state.dugalGoblinKills || 0)),
        dugalFate: state.dugalFate || "",
        defeatedBosses: {...state.defeatedBosses },
        defeatedGuardians: {...(state.defeatedGuardians || {}) },
        raidKills: {...(state.raidKills || {}) },
        items: getAllEffectiveItems()
      };
    }
    function useSmallPotion(inCombat = false) { return useHealItem("small_potion",inCombat); }
    function useMediumPotion(inCombat = false) { return useHealItem("medium_potion",inCombat); }
    function grantWorldBagItem(key,qty = 1) {
      const added = addBagDrop(key,qty,{suppressAnnounce: true });
      if (added > 0) {
        render();
        saveRpgStateLocally(true);
      }
      return added;
    }
    function useFullHealthPotion(inCombat = false) { return useHealItem("full_health_potion",inCombat); }
    function grantRaidLoot(lootList) {
      if (!Array.isArray(lootList)) return {changed: false,duplicateCrowns: 0,duplicates: [] };
      let changed = false;
      let duplicateCrowns = 0;
      const duplicates = [];
      lootList.forEach(entry => {
          const id = typeof entry === "string" ? entry : (entry && (entry.id || entry.item_id));
          if (!id) return;
          if (ITEMS[id]) {
            if (state.ownedGear.includes(id)) {
              duplicateCrowns += ITEMS[id].rarity === "godlike" ? 2500 : (ITEMS[id].rarity === "mythic" ? 400 : (ITEMS[id].rarity === "legendary" ? 300 : 150));
              duplicates.push(ITEMS[id].name || id);
            } else if (addGearDrop(id,false,{suppressAnnounce: true,allowOverflow: true })) {
              changed = true;
            }
          } else if (window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[id]) {
            if (addBagDrop(id,1,{suppressAnnounce: true,allowOverflow: true })) changed = true;
          }
      });
      if (changed) {
        render();
        saveRpgStateLocally(true);
      }
      return {changed,duplicateCrowns,duplicates };
    }
    function useTurnPotion() {
      if ((state.inventory.turn_potion || 0) <= 0) return;
      applyTurnRegen(false);
      state.inventory.turn_potion -= 1;
      state.turns += 20;
      saveTurnsLocally();
      syncTurnsToSupabase();
      renderTurnsHud();
      setNotice(`Drank Turn Potion! +20 Turns (now ${state.turns}/${getMaxTurns()}).`);
      if (window.showDashMsg) window.showDashMsg(`Drank Turn Potion! +20 Turns (now ${state.turns}).`,"success");
      render();
    }
    function useBlockPotion(inCombat = false) {
      if (state.enemy && state.combatOutcome) return;
      if ((state.inventory.block_potion || 0) <= 0) return;
      state.inventory.block_potion -= 1;
      state.blockCharges = (state.blockCharges || 0) + 2;
      log(`Drank Block Potion! Next ${state.blockCharges} incoming attacks will be blocked.`);
      if (window.showDashMsg && !inCombat) window.showDashMsg(`Block Potion active (${state.blockCharges} attacks blocked).`,"success");
      if (inCombat && state.enemy) {
        state.combatFx = {playerCls: "",enemyCls: "",playerPop: "",enemyPop: "",healPop: "BLOCK +2",frostTag: "",frostMega: false,seq: state.combatFx.seq + 1 };
      }
      render();
    }
    function consumeBlockCharge() {
      if ((state.blockCharges || 0) > 0) {
        state.blockCharges -= 1;
        return true;
      }
      return false;
    }
    function toggleFrostDaggerSlot() {
      if (!state.ownedGear.includes("frost_dagger")) return;
      if (state.equipped.offHand === "frost_dagger") {
        state.equipped.offHand = null;
        state.equipped.mainHand = "frost_dagger";
        setNotice("Moved Frost Dagger to Main Hand.");
      } else {
        if (state.equipped.mainHand === "frost_dagger") state.equipped.mainHand = state.ownedGear.includes("wooden_sword") ? "wooden_sword" : null;
        state.equipped.offHand = "frost_dagger";
        setNotice("Moved Frost Dagger to Off Hand.");
      }
      render();
    }
    function eatBeetleLeg(inCombat = false) { return useHealItem("beetle_leg",inCombat); }
    function eatFriedBeetleLeg(inCombat = false) { return useHealItem("fried_beetle_leg",inCombat); }
    function eatGiantBeetleLeg(inCombat = false) { return useHealItem("giant_beetle_leg",inCombat); }
    function eatFriedGiantBeetleLeg(inCombat = false) { return useHealItem("fried_giant_beetle_leg",inCombat); }
    function triggerPlayerDefeat() {
      clearAutoBattle();
      state.hp = 0;
      state.playerPoison = 0;
      state.combatOutcome = "dying";
      render();
      state.defeatLingerTimer = setTimeout(() => {
        state.defeatLingerTimer = null;
        if (!state.enemy || state.combatOutcome !== "dying") return;
        respawnAtLastNpc();
      },800);
    }
    function respawnAtLastNpc() {
      const spawns = {
        glenn: {zone: "dim_forest",x: 0,y: 0,name: "Glenn" },
        parisin: {zone: "dim_forest",x: 2,y: 6,name: "Parisin" },
        jom: {zone: "thorned_crossway",x: 8,y: 2,name: "Jom" },
        marf: {zone: "thorned_crossway",x: 3,y: 2,name: "Guard Marf" },
        maata: {zone: "dunes",x: 0,y: 4,name: "Dunes Entrance" },
        fardar: {zone: "dunes",x: 7,y: 3,name: "Smith Fardar" },
        parisin_dunes: {zone: "dunes",x: 1,y: 7,name: "Parisin" },
        kael: {zone: "red_mountains",x: 4,y: 8,name: "Scout Kael" },
        hungerer: {zone: "red_mountains",x: 4,y: 7,name: "Kael the Hungerer" },
        vexa: {zone: "red_mountains",x: 2,y: 5,name: "Pyromancer Vexa" },
        dorin: {zone: "red_mountains",x: 7,y: 4,name: "Forgemaster Dorin" },
        lucina: {zone: "swamplands",x: 7,y: 4,name: "Lucina the Dryad" },
        arod: {zone: "swamplands",x: 3,y: 5,name: "Arod the Grey" },
        monda: {zone: "dunes",x: 2,y: 1,name: "Monda" },
        monda_tunnels: {zone: "dune_tunnels",x: 2,y: 8,name: "Monda" },
        gonada: {zone: "dune_tunnels",x: 4,y: 0,name: "Gonada" },
        nailo: {zone: "dune_tunnels",x: 5,y: 0,name: "Nailo" }
      };
      const dest = spawns[state.lastNpc] || spawns.glenn;
      state.zone = dest.zone;
      state.px = dest.x;
      state.py = dest.y;
      state.prevZone = dest.zone;
      state.prevPx = dest.x;
      state.prevPy = dest.y;
      discoverAround(state.zone,state.px,state.py,1);
      state.hp = 0;
      state.respawnDestName = dest.name;
      state.combatOutcome = "lost";
      pushCombatLog(`💀 Defeated! Click Respawn to return to ${dest.name} with full HP.`);
      render();
    }
    function clearAutoBattle() {
      if (state.autoBattleTimer) {
        clearTimeout(state.autoBattleTimer);
        state.autoBattleTimer = null;
      }
      if (state.elemStageTimer) {
        clearTimeout(state.elemStageTimer);
        state.elemStageTimer = null;
      }
      if (state.poisonTickTimer) {
        clearTimeout(state.poisonTickTimer);
        state.poisonTickTimer = null;
      }
      if (state.defeatLingerTimer) {
        clearTimeout(state.defeatLingerTimer);
        state.defeatLingerTimer = null;
      }
      state.awaitingPoisonTick = false;
    }
    function clearCombatFx() {
      state.combatFx = {playerCls: "",enemyCls: "",playerPop: "",enemyPop: "",elemPop: "",poisonPop: "",enemyPoisonPop: "",healPop: "",frostTag: "",frostMega: false,seq: state.combatFx.seq + 1 };
    }
    function useAntidotePotion(inCombat = false) {
      if (state.enemy && state.combatOutcome) return;
      if ((state.inventory.antidote_potion || 0) <= 0) {
        log("No Antidote Potions in inventory.");
        if (!inCombat && window.showDashMsg) window.showDashMsg("No Antidote Potions left.","error");
        render();
        return;
      }
      if ((state.playerPoison || 0) <= 0) {
        log("You are not poisoned.");
        if (!inCombat && window.showDashMsg) window.showDashMsg("You are not poisoned.","error");
        if (!inCombat && window.triggerItemIconShake) window.triggerItemIconShake("bag:antidote_potion");
        render();
        return;
      }
      state.inventory.antidote_potion -= 1;
      state.playerPoison = 0;
      log("🧪 Drank Antidote Potion (Thick goo, cures poison) — Poison cured!");
      if (inCombat && state.enemy) {
        state.combatFx = {playerCls: "",enemyCls: "",playerPop: "",enemyPop: "",elemPop: "",poisonPop: "",enemyPoisonPop: "",healPop: "CURED!",frostTag: "",frostMega: false,seq: state.combatFx.seq + 1 };
        if (state.awaitingPoisonTick) {
          if (state.poisonTickTimer) {clearTimeout(state.poisonTickTimer);state.poisonTickTimer = null;}
          state.awaitingPoisonTick = false;
          state.fleeLocked = false;
          state.combatTurn = "player";
          render();
          scheduleNextTurn(520);
          return;
        }
        render();
        return;
      }
      render();
    }
    function attackAnotherEnemy() {
      if (!state.enemy || !state.enemyTileKey) return exitCombat();
      const type = state.enemy.type;
      if ((state.tileEnemies[state.enemyTileKey] || 0) <= 0) return exitCombat();
      const turnCost = getEnemyTurnCost(type);
      const tInfo = getTurnInfo();
      if (tInfo.turns < turnCost) {
        const sec = Math.ceil(tInfo.remMs / 1000);
        const mm = String(Math.floor(sec / 60)).padStart(2,"0");
        const ss = String(sec % 60).padStart(2,"0");
        pushCombatLog(`Not enough turns to engage (need ${turnCost}T, next in ${mm}:${ss}). Try Flee (50%) or wait.`);
        render();
        return;
      }
      clearAutoBattle();
      clearCombatFx();
      startCombat(type);
    }
    function scheduleNextTurn(delayMs = 680) {
      clearAutoBattle();
      if (!state.enemy || state.combatOutcome) return;
      const effDelay = window.getCombatDelay ? window.getCombatDelay(delayMs,140) : delayMs;
      state.autoBattleTimer = setTimeout(() => {
          state.autoBattleTimer = null;
          if (!state.enemy || state.combatOutcome) return;
          if (state.combatTurn === "player") playerAttack();
          else enemyTurn();
        },effDelay);
    }
    function startCombat(type,opts = {}) {
      const curKey = getTileKey(state.px,state.py);
      if (type === "bubble_dragon" && !state.bubbleDragonSummoned) {
        setNotice("The Bubble Dragon has not been summoned.");
        render();
        return;
      }
      if (type === "serpent_of_sands" && !state.serpentSummoned) {
        setNotice("The Serpent of the Sands has not been summoned.");
        render();
        return;
      }
      if (type === "frosty_mongrel" && !state.frostyMongrelSummoned) {
        setNotice("Frosty Mongrel has not appeared here yet.");
        render();
        return;
      }
      if (type === "branded" && !state.brandedSummoned) {
        setNotice("The Branded has not appeared here yet.");
        render();
        return;
      }
      const curTile = getCurrentMap()[`${state.px},${state.py}`];
      const isPortalGuardian = !!(ENEMY_TABLE[type] && ENEMY_TABLE[type].portalGuardian);
      const isSpecialFight = isPortalGuardian || type === "dugal";
      const queue = isSpecialFight ? [{type,unique: false }] : getTileEnemyQueue(curTile);
      if (type === "guardian_dim_forest" && state.quests.arolar !== "active") {
        setNotice("Speak to Arolar at (5,6) and accept his quest to summon the Ironclad Stone Construct first.");
        render();
        return;
      }
      if (type === "guardian_crossway_dunes" && state.quests.tifiri2 !== "active") {
        setNotice("Complete Tifiri's tasks at (3,5) to summon the Tempest Wind Construct first.");
        render();
        return;
      }
      if (isPortalGuardian && state.defeatedGuardians[type]) {
        setNotice("The Portal Guardian here has already been defeated. The portal is open!");
        render();
        return;
      }
      if (queue.length <= 0) {
        setNotice("all the enemies here are defeated, but you have the feeling they'll return soon");
        render();
        return;
      }
      const turnCost = getEnemyTurnCost(type);
      if (!opts.freeTurn) {
        const tInfo = getTurnInfo();
        if (tInfo.turns < turnCost) {
          const sec = Math.ceil(tInfo.remMs / 1000);
          const mm = String(Math.floor(sec / 60)).padStart(2,"0");
          const ss = String(sec % 60).padStart(2,"0");
          setNotice(`Not enough turns! Need ${turnCost} turn${turnCost > 1 ? "s" : ""} (you have ${tInfo.turns}/${tInfo.maxTurns}, next turn in ${mm}:${ss}).`);
          render();
          return;
        }
        spendTurns(turnCost);
      }
      clearAutoBattle();
      clearCombatFx();
      const tpl = ENEMY_TABLE[type] || ENEMY_TABLE.beetle;
      const isUnique = canSpawnUniqueEnemies() && !!(queue[0] && queue[0].unique);
      const statMult = isUnique ? 2 : 1;
      state.activeDialogue = null;
      state.gearOpen = false;
      state.enemy = {
        type,
        ...tpl,
        unique: isUnique,
        baseName: tpl.name,
        name: isUnique ? `Unique ${tpl.name}` : tpl.name,
        hp: tpl.hp * statMult,
        maxHp: tpl.hp * statMult,
        atk: tpl.atk * statMult,
        def: tpl.def * statMult,
        xp: tpl.xp * statMult,
        poisonStack: 0,
        holyVulnTurns: 0
      };
      state.playerPoison = 0;
      state.playerHolyVuln = 0;
      state.enemyTileKey = curKey;
      state.combatOutcome = null;
      state.enemyStunnedTurns = 0;
      state.fleeLocked = false;
      state.combatTurn = opts.ambush ? "enemy" : "player";
      state.combatLog = [
        opts.ambush
        ? `You failed to flee! ${state.enemy.name} ambushes you!`
        : `Engaged ${state.enemy.name}. Auto-battle starting…`
      ];
      render();
      scrollWorldFocus("combat");
      scheduleNextTurn(750);
    }
    function enemyTurn() {
      if (!state.enemy || state.combatOutcome) return;
      const s = getLeaderStats();
      if (state.enemyStunnedTurns > 0) {
        state.enemyStunnedTurns -= 1;
        state.combatFx = {
          playerCls: "",
          enemyCls: "",
          playerPop: "STUNNED!",
          enemyPop: "",
          healPop: "",
          seq: state.combatFx.seq + 1
        };
        pushCombatLog(`${state.enemy.name} is stunned and cannot attack!`);
      } else if (s.dodgeChance > 0 && Math.random() < s.dodgeChance) {
        state.combatFx = {
          playerCls: "",
          enemyCls: "df-lunge-left",
          playerPop: "",
          enemyPop: "",
          healPop: "DODGE!",
          seq: state.combatFx.seq + 1
        };
        pushCombatLog(`You dodged ${state.enemy.name}'s attack!`);
      } else {
        const enemyHits = state.enemy.portalGuardian ? 2 : 1;
        let totalPhysDmg = 0;
        let totalElemDmg = 0;
        let totalPsnAdd = 0;
        let elemIconLbl = "";
        let anyStun = false;
        let lastBlockPop = "";
        for (let hIdx = 1; hIdx <= enemyHits; hIdx++) {
          if (state.hp <= 0) break;
          const rawRoll = Math.max(1,state.enemy.atk * (0.75 + Math.random() * 0.50));
          const physMit = val => window.calcDefMitigation ? window.calcDefMitigation(val) : Math.min(0.75,(3 * Math.max(0,val || 0)) / (3 * Math.max(0,val || 0) + 2000));
          const potBlocked = consumeBlockCharge();
          const physBlocked = potBlocked || (s.fullBlockChance > 0 && Math.random() < Math.min(0.65,s.fullBlockChance));
          const elemBlocked = potBlocked || (s.elemBlockChance > 0 && Math.random() < Math.min(0.65,s.elemBlockChance));
          let pDmg = 0;
          let eDmg = 0;
          let psnAdd = 0;
          let usedPhysBlk = false;
          let usedElemBlk = false;
          if (state.enemy.pureElement === "frost" || state.enemy.pureElement === "fire") {
            eDmg = Math.max(1,Math.round(rawRoll));
            if (elemBlocked) { eDmg = Math.max(1,Math.round(eDmg * 0.5)); usedElemBlk = true; }
            elemIconLbl = state.enemy.pureElement === "frost" ? "❄️" : "🔥";
          } else if (state.enemy.firePct > 0) {
            const fShare = rawRoll * state.enemy.firePct;
            const pShare = rawRoll - fShare;
            pDmg = Math.max(1,Math.round(pShare * (1 - physMit(s.def))));
            eDmg = Math.max(1,Math.round(fShare));
            if (physBlocked) { pDmg = Math.max(1,Math.round(pDmg * 0.5)); usedPhysBlk = true; }
            if (elemBlocked) { eDmg = Math.max(1,Math.round(eDmg * 0.5)); usedElemBlk = true; }
            elemIconLbl = "🔥";
          } else if (state.enemy.poison) {
            psnAdd = Math.max(1,Math.round(rawRoll * 0.33));
            if (elemBlocked) { psnAdd = Math.max(1,Math.round(psnAdd * 0.5)); usedElemBlk = true; }
            pDmg = Math.max(1,Math.round((rawRoll * 0.67) * (1 - physMit(s.def))));
            if (physBlocked) { pDmg = Math.max(1,Math.round(pDmg * 0.5)); usedPhysBlk = true; }
          } else {
            pDmg = Math.max(1,Math.round(rawRoll * (1 - physMit(s.def))));
            if (physBlocked) { pDmg = Math.max(1,Math.round(pDmg * 0.5)); usedPhysBlk = true; }
          }
          if ((state.playerHolyVuln || 0) > 0) {
            if (pDmg > 0) pDmg = Math.max(1,Math.round(pDmg * 1.10));
            if (eDmg > 0) eDmg = Math.max(1,Math.round(eDmg * 1.10));
          }
          if (state.enemy.dark && !state.enemy.poison && s.poisonResistPct > 0) {
            if (pDmg > 0) pDmg = Math.max(1,Math.round(pDmg * (1 - Math.min(0.8,s.poisonResistPct / 100))));
            if (eDmg > 0) eDmg = Math.max(1,Math.round(eDmg * (1 - Math.min(0.8,s.poisonResistPct / 100))));
          }
          totalPhysDmg += pDmg;
          totalElemDmg += eDmg;
          totalPsnAdd += psnAdd;
          const anyBlock = usedPhysBlk || usedElemBlk;
          if (anyBlock) lastBlockPop = usedElemBlk && !usedPhysBlk ? "ELEM BLOCK!" : "PHYS BLOCK!";
          const blkTag = potBlocked ? `Block Potion (${state.blockCharges} left)` : (usedPhysBlk && usedElemBlk ? "Phys block & Elem block" : (usedElemBlk ? "Elem block" : "Phys block"));
          const hitTag = enemyHits > 1 ? ` [Hit ${hIdx}/${enemyHits}]` : "";
          const hitTotal = pDmg + eDmg;
          pushCombatLog(`${state.enemy.name}${hitTag} hits you for ${hitTotal} damage${eDmg > 0 ? ` (${pDmg > 0 ? `${pDmg} Phys + ` : ""}${elemIconLbl} ${eDmg} Elem)` : ""}${anyBlock ? ` (${blkTag})` : ""}${psnAdd > 0 ? ` & inflicts ☠️ +${psnAdd} Poison` : ""}.`);
          const didStun = (state.hp - totalPhysDmg - totalElemDmg) > 0 && s.stunChance > 0 && Math.random() < s.stunChance;
          if (didStun) {
            state.enemyStunnedTurns = 1;
            anyStun = true;
            pushCombatLog(`Counter Stun! ${state.enemy.name} is stunned for 1 turn!`);
            break;
          }
        }
        if (totalPhysDmg > 0) {
          state.hp = Math.max(0,state.hp - totalPhysDmg);
        }
        if (totalElemDmg === 0 && totalPsnAdd > 0) {
          state.playerPoison = (state.playerPoison || 0) + totalPsnAdd;
        }
        if (state.hp > 0 && s.hpRegen > 0 && state.hp < s.maxHp && totalElemDmg === 0) {
          const regAmt = Math.min(s.maxHp - state.hp,s.hpRegen);
          if (regAmt > 0) {
            state.hp += regAmt;
            log(`💚 Passive Regen restored +${regAmt} HP!`);
          }
        }
        state.combatFx = {
          playerCls: "df-hit-player",
          enemyCls: "df-lunge-left",
          playerPop: anyStun ? "STUN!" : "",
          enemyPop: totalPhysDmg > 0 ? (enemyHits > 1 ? `-${totalPhysDmg} (×2)` : `-${totalPhysDmg}`) : "",
          elemPop: (totalPhysDmg === 0 && totalElemDmg > 0) ? `${elemIconLbl} -${totalElemDmg}` : "",
          poisonPop: "",
          enemyPoisonPop: "",
          healPop: lastBlockPop,
          seq: state.combatFx.seq + 1
        };
        if (totalPhysDmg === 0 && totalElemDmg > 0) {
          state.hp = Math.max(0,state.hp - totalElemDmg);
          if (totalPsnAdd > 0) state.playerPoison = (state.playerPoison || 0) + totalPsnAdd;
        }
        if (state.hp <= 0) {
          triggerPlayerDefeat();
          return;
        }
        if (totalPhysDmg > 0 && totalElemDmg > 0) {
          render();
          state.elemStageTimer = setTimeout(() => {
              state.elemStageTimer = null;
              if (!state.enemy || state.combatOutcome) return;
              state.hp = Math.max(0,state.hp - totalElemDmg);
              if (totalPsnAdd > 0) state.playerPoison = (state.playerPoison || 0) + totalPsnAdd;
              if (state.hp > 0 && s.hpRegen > 0 && state.hp < s.maxHp) {
                const regAmt = Math.min(s.maxHp - state.hp,s.hpRegen);
                if (regAmt > 0) {state.hp += regAmt;log(`💚 Passive Regen restored +${regAmt} HP!`);}
              }
              state.combatFx = {
                playerCls: "df-hit-player",
                enemyCls: "",
                playerPop: "",
                enemyPop: "",
                elemPop: `${elemIconLbl} -${totalElemDmg}`,
                poisonPop: "",
                enemyPoisonPop: "",
                healPop: "",
                seq: state.combatFx.seq + 1
              };
              if (state.hp <= 0) {
                triggerPlayerDefeat();
                return;
              }
              finishEnemyTurnPoisonStage(s);
            },window.getCombatDelay ? window.getCombatDelay(280,120) : 280);
          return;
        }
      }
      finishEnemyTurnPoisonStage(s);
    }
    function finishEnemyTurnPoisonStage(s) {
      if (!state.enemy || state.combatOutcome) return;
      const hasEnemyPsn = state.enemy && state.enemy.hp > 0 && (state.enemy.poisonStack || 0) > 0;
      const hasPlayerPsn = state.hp > 0 && (state.playerPoison || 0) > 0;
      if (hasPlayerPsn) {
        state.awaitingPoisonTick = true;
        render();
        state.poisonTickTimer = setTimeout(() => {
            state.poisonTickTimer = null;
            state.awaitingPoisonTick = false;
            if (!state.enemy || state.combatOutcome) return;
            resolveWorldPoisonTicks(s);
          },window.getCombatDelay ? window.getCombatDelay(950,500) : 950);
        return;
      }
      if (hasEnemyPsn) {
        render();
        state.poisonTickTimer = setTimeout(() => {
            state.poisonTickTimer = null;
            if (!state.enemy || state.combatOutcome) return;
            resolveWorldPoisonTicks(s);
          },window.getCombatDelay ? window.getCombatDelay(450,200) : 450);
        return;
      }
      if (state.enemy && (state.enemy.holyVulnTurns || 0) > 0) state.enemy.holyVulnTurns -= 1;
      if ((state.playerHolyVuln || 0) > 0) state.playerHolyVuln -= 1;
      state.fleeLocked = false;
      state.combatTurn = "player";
      render();
      scheduleNextTurn(720);
    }
    function handleEnemyDefeated(dead,viaPoison = false) {
      clearAutoBattle();
      state.combatOutcome = "won";
      pushCombatLog(viaPoison ? `Defeated ${dead.name} via Poison!` : `Defeated ${dead.name}!`);
      const clearTileQueue = () => {
        if (state.enemyTileKey) {
          state.tileEnemyQueues[state.enemyTileKey] = [];
          state.tileEnemies[state.enemyTileKey] = 0;
        }
      };
      if (dead.portalGuardian) {
        state.defeatedGuardians[dead.type] = true;
        if (dead.type === "guardian_dim_forest") {
          if ((state.inventory.earth_core || 0) < 1) addBagDrop("earth_core",1,{allowOverflow: true });
          pushCombatLog(`🪨 ${dead.name} dropped an Earth Core! Bring it back to Arolar at (5,6) to open the portal.`);
        } else if (dead.type === "guardian_crossway_dunes") {
          if ((state.inventory.air_core || 0) < 1) addBagDrop("air_core",1,{allowOverflow: true });
          pushCombatLog(`🌀 ${dead.name} dropped an Air Core! Bring it back to Tifiri at (3,5) to open The Dunes portal.`);
        } else {
          pushCombatLog(`🌀 Portal unlocked! You may now travel through to the next area!`);
        }
        saveRpgStateLocally(true);
      } else if (dead.type === "dugal") {
        state.dugalFate = "killed";
        state.quests.dugal = "completed";
        awardQuestRewards("dim_forest","Dugal's Prank");
        if (window.awardPlayerCrowns) window.awardPlayerCrowns(200,{isMarket: false });
        pushCombatLog(`💰 Dugal dropped an extra 200 ♛! Here lies Dugal, a greedy goblin.`);
        refreshPatch04DynamicTiles();
        saveRpgStateLocally(true);
      } else if (dead.type === "bubble_dragon") {
        state.bubbleDragonSummoned = false;
        if (state.quests.parisin === "summoned" || state.quests.parisin === "active") state.quests.parisin = "completed";
        clearTileQueue();
        saveRpgStateLocally(true);
      } else if (dead.type === "serpent_of_sands") {
        state.serpentSummoned = false;
        state.parisinDunesCompleted = true;
        if (state.quests.parisinDunes === "summoned" || state.quests.parisinDunes === "active") state.quests.parisinDunes = "completed";
        clearTileQueue();
        saveRpgStateLocally(true);
      } else if (dead.type === "frosty_mongrel") {
        state.frostyMongrelSummoned = false;
        clearTileQueue();
      } else if (dead.type === "branded") {
        state.brandedSummoned = false;
        clearTileQueue();
      } else if (state.enemyTileKey) {
        const q = Array.isArray(state.tileEnemyQueues[state.enemyTileKey]) ? state.tileEnemyQueues[state.enemyTileKey] : [];
        if (q.length > 0) q.shift();
        state.tileEnemyQueues[state.enemyTileKey] = q;
        state.tileEnemies[state.enemyTileKey] = q.length;
        if (q.length <= 0) {
          const rDur = dead.respawnMs || RESPAWN_MS;
          state.respawnTimers[state.enemyTileKey] = Date.now() + rDur;
          state.respawnDurations[state.enemyTileKey] = rDur;
        }
      }
      const wRagePts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_rage || 0))) : 0;
      if (wRagePts > 0) {
        const nowMs = Date.now();
        const curStacks = (state.worldRageUntil || 0) > nowMs ? (state.worldRageStacks || 0) : 0;
        state.worldRageStacks = Math.min(3,curStacks + 1);
        state.worldRageUntil = nowMs + 20000;
        const pct = state.worldRageStacks * wRagePts;
        pushCombatLog(`🔥 World Rage (${state.worldRageStacks}/3): +${pct}% Crowns, HP, ATK & DEF for 20s!`);
      }
      const killCrowns = rollKillCrowns(state.zone);
      if (killCrowns > 0) {
        if (window.awardPlayerCrowns) window.awardPlayerCrowns(killCrowns,{isMarket: false });
        pushCombatLog(`👑 ${dead.name} dropped ${killCrowns} ♛.`);
      }
      applyDrops(dead.type,!!dead.unique);
      if (state.zone === "dunes" && dead.type !== "frosty_mongrel" && !state.frostyMongrelSummoned && Math.random() < 0.04) {
        state.frostyMongrelSummoned = true;
        delete state.tileEnemyQueues["dunes:1,1"];
        delete state.seenScryerHints.elem_frosty_mongrel;
        if ((state.scryUnits || 0) >= 2) {
          const sm = window.getScryerMeta ? window.getScryerMeta(state.race) : {plural: "Scryers" };
          pushCombatLog(`✨ Your ${sm.plural} have sensed a powerful elemental force to the north-west`);
        }
      }
      if (state.zone === "red_mountains" && dead.type !== "branded" && !state.brandedSummoned && Math.random() < 0.04) {
        state.brandedSummoned = true;
        delete state.tileEnemyQueues["red_mountains:8,0"];
        delete state.seenScryerHints.elem_branded;
        if ((state.scryUnits || 0) >= 2) {
          const sm = window.getScryerMeta ? window.getScryerMeta(state.race) : {plural: "Scryers" };
          pushCombatLog(`✨ Your ${sm.plural} have sensed a powerful elemental force to the north-east`);
        }
      }
      gainXp(dead.xp,dead.level);
      render();
    }
    function resolveWorldPoisonTicks(s) {
      if (!state.enemy || state.combatOutcome) return;
      let ePsnPop = "";
      let pPsnPop = "";
      if (state.enemy && state.enemy.hp > 0 && (state.enemy.poisonStack || 0) > 0) {
        const ePsnDmg = Math.max(1,Math.round(state.enemy.poisonStack * ((state.enemy.holyVulnTurns || 0) > 0 ? 1.10 : 1)));
        state.enemy.hp = Math.max(0,state.enemy.hp - ePsnDmg);
        state.enemy.poisonStack = Math.floor(state.enemy.poisonStack / 2);
        ePsnPop = `☠️ -${ePsnDmg}`;
        pushCombatLog(`☠️ Poison ticks on ${state.enemy.name} for ${ePsnDmg} Poison damage (Next tick: ${state.enemy.poisonStack}).`);
        if (state.enemy.hp <= 0) {
          handleEnemyDefeated(state.enemy,true);
          return;
        }
      }
      if (state.enemy && (state.enemy.holyVulnTurns || 0) > 0) state.enemy.holyVulnTurns -= 1;
      if (state.hp > 0 && (state.playerPoison || 0) > 0) {
        const pRes = Math.min(80,Math.max(0,s.poisonResistPct || 0));
        // Poison Resist reduces DAMAGE, NOT the stack!
        const pPsnDmg = Math.max(1,Math.round(state.playerPoison * (1 - pRes / 100) * ((state.playerHolyVuln || 0) > 0 ? 1.10 : 1)));
        state.hp = Math.max(0,state.hp - pPsnDmg);
        state.playerPoison = Math.floor(state.playerPoison / 2);
        pPsnPop = `☠️ -${pPsnDmg}`;
        pushCombatLog(`☠️ Poison deals ${pPsnDmg} Poison damage to you${pRes > 0 ? ` (-${pRes}% resist)` : ""} (Next stack: ${state.playerPoison}).`);
        if (state.hp <= 0) {
          triggerPlayerDefeat();
          return;
        }
      }
      if (ePsnPop || pPsnPop) {
        state.combatFx = {
          playerCls: pPsnPop ? "df-hit-player" : "",
          enemyCls: ePsnPop ? "df-hit-enemy" : "",
          playerPop: "",
          enemyPop: "",
          elemPop: "",
          poisonPop: pPsnPop,
          enemyPoisonPop: ePsnPop,
          healPop: "",
          seq: state.combatFx.seq + 1
        };
      }
      if ((state.playerHolyVuln || 0) > 0) state.playerHolyVuln -= 1;
      state.fleeLocked = false;
      state.combatTurn = "player";
      render();
      scheduleNextTurn(pPsnPop || ePsnPop ? 980 : 720);
    }
    function playerAttack() {
      if (!state.enemy || state.combatOutcome) return;
      const s = getLeaderStats();
      const rollWorldStrike = () => window.rollCombatDamage ? window.rollCombatDamage(s.atk,state.enemy.def) : Math.max(1,Math.round(s.atk * (0.75 + Math.random() * 0.50) * (1 - Math.min(0.75,(3 * state.enemy.def) / (3 * state.enemy.def + 2000)))));
      let normalDmg = rollWorldStrike();
      const isDragonEnemy = state.enemy && /dragon|drake/i.test(state.enemy.name || state.enemy.type || "");
      const isUndeadEnemy = !!(state.enemy && (state.enemy.undead || /mummy|wraith|skeleton|undead/i.test(state.enemy.name || "")));
      const isFrostEnemy = !!(state.enemy && (state.enemy.frost || /frost|ice|bubble/i.test(state.enemy.name || "")));
      const isFireEnemy = !!(state.enemy && (state.enemy.fire || state.zone === "red_mountains" || /ash|basalt|magma|cinder|obsidian|caldera|ember|lava/i.test(state.enemy.name || "")));
      const dragonWhipBonus = isDragonEnemy && state.equipped.mainHand === "dragon_whip";
      if (dragonWhipBonus) normalDmg *= 2;
      const frostImmune = !!(state.enemy && state.enemy.frostImmune);
      const fireImmune = !!(state.enemy && state.enemy.fireImmune);
      const wElemPts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_elemental || 0))) : 0;
      const wWeakPts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_weakness || 0))) : 0;
      const wSwiftPts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_swift || 0))) : 0;
      let adaptFrost = 0,adaptFire = 0,adaptHoly = 0,adaptPoison = 0;
      const totalAdaptVal = (wElemPts * 2) + (s.adaptiveAtk || 0);
      if (totalAdaptVal > 0) {
        if ((isFireEnemy || (state.enemy && state.enemy.weakToFrost)) && !frostImmune) adaptFrost = totalAdaptVal;
        else if (isFrostEnemy && !fireImmune) adaptFire = totalAdaptVal;
        else if (isUndeadEnemy) adaptHoly = totalAdaptVal;
        else adaptPoison = totalAdaptVal;
      }
      const weakFrost = !!(isFireEnemy || (state.enemy && state.enemy.weakToFrost));
      const frostDmg = frostImmune ? 0 : Math.round(((s.frostAtk || 0) + adaptFrost) * (weakFrost ? 1.5 : 1));
      const fireDmg = fireImmune ? 0 : (((s.fireAtk || 0) + adaptFire) > 0
        ? (isFireEnemy ? Math.max(1,Math.round(((s.fireAtk || 0) + adaptFire) * 0.5)) : Math.round(((s.fireAtk || 0) + adaptFire) * (isFrostEnemy ? 1.5 : 1)))
        : 0);
      const holyDmg = Math.round(((s.holyAtk || 0) + adaptHoly) * (isUndeadEnemy ? 1.5 : 1));
      const poisonDmg = (s.poisonAtk || 0) + adaptPoison;
      const totalCritChance = Math.min(0.75,(s.critChance || 0) + (wWeakPts * 0.02));
      const isCrit = totalCritChance > 0 && Math.random() < totalCritChance;
      const frenzyMult = window.calcBloodHungerFrenzyMult ? window.calcBloodHungerFrenzyMult(state.hp,s.maxHp,!!s.bloodHunger2Active) : 1.0;
      const isFrenzy = frenzyMult > 1.0;
      const baseHitDmg = normalDmg + frostDmg + fireDmg + holyDmg;
      let dmg = isCrit ? Math.max(1,Math.round(baseHitDmg * 1.75)) : baseHitDmg;
      if (isFrenzy) dmg = Math.max(1,Math.round(dmg * frenzyMult));
      if ((state.enemy.holyVulnTurns || 0) > 0) dmg = Math.max(1,Math.round(dmg * 1.10));
      if (holyDmg > 0) state.enemy.holyVulnTurns = 3;
      if (poisonDmg > 0) state.enemy.poisonStack = (state.enemy.poisonStack || 0) + poisonDmg;
      const hasFrost = frostDmg > 0;
      const isMegaFrost = hasFrost && frostDmg >= normalDmg * 0.5;
      state.enemy.hp = Math.max(0,state.enemy.hp - dmg);
      let totalPop = isCrit ? `-${dmg} CRIT!` : `-${dmg}`;
      const elemNotes = [];
      if (isFrenzy) elemNotes.push(`🩸 Frenzy +25%`);
      if (frostImmune && (s.frostAtk || 0) > 0) elemNotes.push(`Frost immune!`);
      else if (frostDmg) elemNotes.push(`${frostDmg} Frost${isFireEnemy ? " 1.5x" : ""}`);
      if (fireImmune && (s.fireAtk || 0) > 0) elemNotes.push(`Fire immune!`);
      else if (fireDmg) elemNotes.push(`${fireDmg} Fire${isFireEnemy ? " resisted" : (isFrostEnemy ? " 1.5x" : "")}`);
      if (holyDmg) elemNotes.push(`${holyDmg} Holy${isUndeadEnemy ? " 1.5x" : ""} ✨+10% Vuln 3t`);
      if (poisonDmg) elemNotes.push(`+${poisonDmg} Poison DoT (Stack: ${state.enemy.poisonStack})`);
      pushCombatLog(`${isFrenzy ? "🩸 FRENZY! " : ""}${isCrit ? "💥 CRITICAL HIT! " : ""}You strike ${state.enemy.name} for ${dmg} damage${dragonWhipBonus ? " (2x Dragon Whip!)" : ""}${elemNotes.length ? ` (${elemNotes.join(", ")})` : ""}.`);
      let healPop = "";
      if (s.lifestealChance > 0 && Math.random() < s.lifestealChance) {
        const steal = Math.min(s.lifestealAmt || 10,state.enemy.hp > 0 ? state.enemy.hp : (s.lifestealAmt || 10));
        if (state.enemy.hp > 0) state.enemy.hp = Math.max(0,state.enemy.hp - steal);
        state.hp = Math.min(s.maxHp,state.hp + steal);
        healPop = `+${steal} HP`;
        const lsSrc = (state.equipped.chest && ITEMS[state.equipped.chest]) ? ITEMS[state.equipped.chest].name : "Lifesteal";
        pushCombatLog(`${lsSrc} steals ${steal} HP from ${state.enemy.name}! (+${steal} HP)`);
      }
      if (state.enemy.hp > 0 && wSwiftPts > 0 && Math.random() < (wSwiftPts * 0.01)) {
        let normalDmg2 = rollWorldStrike();
        if (dragonWhipBonus) normalDmg2 *= 2;
        let dmg2 = (normalDmg2 + frostDmg + fireDmg + holyDmg) * 2;
        if (isFrenzy) dmg2 = Math.max(1,Math.round(dmg2 * frenzyMult));
        if ((state.enemy.holyVulnTurns || 0) > 0) dmg2 = Math.max(1,Math.round(dmg2 * 1.10));
        if (holyDmg > 0) state.enemy.holyVulnTurns = 3;
        if (poisonDmg > 0) state.enemy.poisonStack = (state.enemy.poisonStack || 0) + (poisonDmg * 2);
        state.enemy.hp = Math.max(0,state.enemy.hp - dmg2);
        totalPop = `-${dmg + dmg2} SWIFT ×2!`;
        pushCombatLog(`⚡ Swift Strike! You deal double damage (${dmg2}) on a bonus attack!${poisonDmg > 0 ? ` (+${poisonDmg * 2} Poison DoT)` : ""}`);
      } else if (state.enemy.hp > 0 && s.doubleAttackChance > 0 && Math.random() < s.doubleAttackChance) {
        let normalDmg2 = rollWorldStrike();
        if (dragonWhipBonus) normalDmg2 *= 2;
        let dmg2 = normalDmg2 + frostDmg + fireDmg + holyDmg;
        if (isFrenzy) dmg2 = Math.max(1,Math.round(dmg2 * frenzyMult));
        if ((state.enemy.holyVulnTurns || 0) > 0) dmg2 = Math.max(1,Math.round(dmg2 * 1.10));
        if (holyDmg > 0) state.enemy.holyVulnTurns = 3;
        if (poisonDmg > 0) state.enemy.poisonStack = (state.enemy.poisonStack || 0) + poisonDmg;
        state.enemy.hp = Math.max(0,state.enemy.hp - dmg2);
        totalPop = `-${dmg + dmg2} ×2`;
        pushCombatLog(`Double Attack! You strike ${state.enemy.name} again for ${dmg2} damage.${poisonDmg > 0 ? ` (+${poisonDmg} Poison DoT)` : ""}`);
      }
      state.combatFx = {
        playerCls: "df-lunge-right" + (hasFrost ? (isMegaFrost ? " df-frost-mega" : " df-frost-fx") : ""),
        enemyCls: "df-hit-enemy" + (hasFrost ? (isMegaFrost ? " df-frost-mega" : " df-frost-fx") : ""),
        playerPop: totalPop,
        enemyPop: "",
        healPop,
        frostTag: hasFrost ? `❄ -${frostDmg} Frost` : "",
        frostMega: isMegaFrost,
        seq: state.combatFx.seq + 1
      };
      if (state.enemy.hp <= 0) {
        handleEnemyDefeated(state.enemy,false);
        return;
      }
      state.combatTurn = "enemy";
      render();
      scheduleNextTurn(720);
    }
    function stepBackToPrevTile() {
      if (state.prevZone === state.zone && (state.prevPx !== state.px || state.prevPy !== state.py)) {
        const prevTile = getCurrentMap()[`${state.prevPx},${state.prevPy}`];
        if (prevTile && prevTile.walkable) {
          state.px = state.prevPx;
          state.py = state.prevPy;
        }
      }
    }
    function fleeCombat() {
      if (!state.enemy || state.combatOutcome || state.fleeLocked) return;
      clearAutoBattle();
      if (Math.random() < 0.5) {
        clearCombatFx();
        stepBackToPrevTile();
        state.combatOutcome = "fled";
        pushCombatLog(`You successfully fled from ${state.enemy.name}!`);
        render();
      } else {
        state.fleeLocked = true;
        pushCombatLog(`You tried to flee from ${state.enemy.name}, but failed!`);
        state.combatTurn = "enemy";
        render();
        scheduleNextTurn(700);
      }
    }
    function fleeBetweenEnemies() {
      if (!state.enemy || state.combatOutcome !== "won") return;
      const type = state.enemy.type;
      const rem = state.enemyTileKey ? (state.tileEnemies[state.enemyTileKey] || 0) : 0;
      if (rem <= 0) return exitCombat();
      if (Math.random() < 0.5) {
        clearCombatFx();
        stepBackToPrevTile();
        state.combatOutcome = "fled";
        pushCombatLog("You successfully fled from the remaining enemies!");
        render();
      } else {
        startCombat(type,{ambush: true,freeTurn: true });
      }
    }
    function scrollWorldFocus(targetMode) {
      requestAnimationFrame(() => {
          requestAnimationFrame(() => {
              const isCompact = window.innerWidth <= 900 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
              if (targetMode === "combat") {
                const cv = document.getElementById("df-combat-view");
                if (cv && !cv.classList.contains("hidden")) {
                  cv.scrollIntoView({behavior: "smooth",block: isCompact ? "end" : "center",inline: "nearest" });
                }
              } else if (targetMode === "map") {
                const mapEl = isCompact
                ? (document.getElementById("df-map-frame") || document.getElementById("df-world-split") || document.getElementById("df-map-10"))
                : (document.getElementById("df-world-split") || document.getElementById("df-map-frame") || document.getElementById("df-map-10"));
                if (mapEl) {
                  const rect = mapEl.getBoundingClientRect();
                  const targetY = Math.max(0,window.scrollY + rect.top - Math.max(12,(window.innerHeight - rect.height) / 2));
                  window.scrollTo({top: targetY,behavior: "smooth" });
                }
              }
          });
      });
    }
    function initMapSwipeControls() {
      const frame = document.getElementById("df-map-frame");
      if (!frame || frame.dataset.swipeBound === "1") return;
      frame.dataset.swipeBound = "1";
      let active = false;
      let anchorX = 0;
      let anchorY = 0;
      let movedDuringTouch = false;
      const STEP_PX = 34;
      const setArrowGlow = (dirName) => {
        frame.querySelectorAll(".df-border-arrow").forEach(btn => {
            btn.classList.toggle("active",!!dirName && btn.dataset.dir === dirName);
        });
      };
      frame.addEventListener("touchstart",(e) => {
          movedDuringTouch = false;
          active = false;
          setArrowGlow(null);
          if (!e.touches || e.touches.length !== 1) return;
          if (e.target && e.target.closest && e.target.closest(".df-border-arrow")) return;
          if (state.enemy) return;
          active = true;
          anchorX = e.touches[0].clientX;
          anchorY = e.touches[0].clientY;
        },{passive: true });
      frame.addEventListener("touchmove",(e) => {
          if (!active || !e.touches || e.touches.length !== 1) return;
          if (state.enemy) {
            active = false;
            setArrowGlow(null);
            return;
          }
          const t = e.touches[0];
          const dx = t.clientX - anchorX;
          const dy = t.clientY - anchorY;
          const absX = Math.abs(dx);
          const absY = Math.abs(dy);
          if (absX < 10 && absY < 10) return;
          e.preventDefault();
          const dirName = absX >= absY ? (dx > 0 ? "east" : "west") : (dy > 0 ? "south" : "north");
          setArrowGlow(dirName);
          if (Math.max(absX,absY) >= STEP_PX) {
            movedDuringTouch = true;
            if (absX >= absY) {
              moveDir(dx > 0 ? 1 : -1,0);
            } else {
              moveDir(0,dy > 0 ? 1 : -1);
            }
            anchorX = t.clientX;
            anchorY = t.clientY;
            if (state.enemy) {
              active = false;
              setArrowGlow(null);
            }
          }
        },{passive: false });
      const finishTouch = () => {
        const didMove = movedDuringTouch;
        active = false;
        movedDuringTouch = false;
        setArrowGlow(null);
        if (didMove) {
          frame.dataset.suppressClickUntil = String(Date.now() + 260);
        } else {
          frame.dataset.suppressClickUntil = "0";
        }
      };
      frame.addEventListener("touchend",finishTouch,{passive: true });
      frame.addEventListener("touchcancel",finishTouch,{passive: true });
      frame.addEventListener("click",(e) => {
          if (e.target && e.target.closest && e.target.closest(".df-border-arrow")) return;
          const until = Number(frame.dataset.suppressClickUntil || "0");
          if (Date.now() < until) {
            e.stopPropagation();
            e.preventDefault();
          }
        },true);
    }
    function unlockBiggerBag(silent = false) {
      state.biggerBagOwned = true;
      if (window.setBackpackExtraSlots) window.setBackpackExtraSlots(15);
      if (!silent) {
        saveRpgStateLocally(true);
        render();
      }
    }
    function exitCombat() {
      if (!state.enemy) return;
      const wasDefeated = state.combatOutcome === "lost" || state.combatOutcome === "dying" || state.hp <= 0;
      clearAutoBattle();
      clearCombatFx();
      if (wasDefeated) {
        state.hp = getLeaderStats().maxHp;
        state.playerPoison = 0;
      }
      state.respawnDestName = "";
      state.enemy = null;
      state.enemyTileKey = null;
      state.combatOutcome = null;
      state.combatLog = [];
      render();
      scrollWorldFocus("map");
    }
    function canAddBagItem(key) {
      if (window.isRelicBagKey && window.isRelicBagKey(key)) return true;
      if ((state.inventory[key] || 0) > 0) return true;
      if (["white_gem","blue_crystal","black_orb"].includes(key)) {
        const hasAnyGem = ["white_gem","blue_crystal","black_orb"].some(k => (state.inventory[k] || 0) > 0);
        if (hasAnyGem) return true;
      }
      if (window.isScrapBagKey && window.isScrapBagKey(key)) {
        const scrapTypesOwned = Object.keys(window.WORLD_BAG_CATALOG || {}).filter(k => window.isScrapBagKey(k) && (state.inventory[k] || 0) > 0).length;
        if (scrapTypesOwned > 0 && scrapTypesOwned < 5) return true;
      }
      const maxSlots = window.getMaxInventorySlots ? window.getMaxInventorySlots() : (window.INVENTORY_MAX_SLOTS || 25);
      const used = window.getInventorySlotCount ? window.getInventorySlotCount(getStateSnapshot()) : 0;
      return used < maxSlots;
    }
    function addBagDrop(key,qty,opts = null) {
      if (qty <= 0) return 0;
      const maxSlots = window.getMaxInventorySlots ? window.getMaxInventorySlots() : (window.INVENTORY_MAX_SLOTS || 25);
      if (!(opts && opts.allowOverflow) && !canAddBagItem(key)) {
        log(`Inventory full (${maxSlots}/${maxSlots}).`);
        return 0;
      }
      state.inventory[key] = (state.inventory[key] || 0) + qty;
      bumpQuestsForDrop(key);
      if (!(opts && opts.suppressAnnounce)) {
        const bm = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[key];
        if (bm && (bm.rarity === "legendary" || bm.rarity === "mythic" || bm.rarity === "set") && window.announceNotableDrop) {
          window.announceNotableDrop(bm.name,bm.rarity);
        }
      }
      return qty;
    }
    function addGearDrop(id,_unusedAutoEquip = false,opts = null) {
      const it = ITEMS[id];
      if (!it) return false;
      if (state.ownedGear.includes(id)) return false;
      const maxSlots = window.getMaxInventorySlots ? window.getMaxInventorySlots() : (window.INVENTORY_MAX_SLOTS || 25);
      const used = window.getInventorySlotCount ? window.getInventorySlotCount(getStateSnapshot()) : 0;
      if (!(opts && opts.allowOverflow) && used >= maxSlots) {
        log(`Inventory full (${maxSlots}/${maxSlots}).`);
        return false;
      }
      state.ownedGear.push(id);
      recordDiscoveredGear(id);
      if (window.markNewInventoryGear) window.markNewInventoryGear(id);
      if ((it.rarity === "rare" || it.rarity === "epic" || it.rarity === "legendary" || it.rarity === "mythic" || it.rarity === "godlike" || it.rarity === "set") && window.triggerFloatingDropToInventory) {
        requestAnimationFrame(() => window.triggerFloatingDropToInventory(it));
      }
      if (!(opts && opts.suppressAnnounce) && (it.rarity === "legendary" || it.rarity === "mythic" || it.rarity === "godlike" || it.rarity === "set") && window.announceNotableDrop) {
        window.announceNotableDrop(it.name,it.rarity);
      }
      return true;
    }
    function rollDimForestWorldDrops(type,isUnique = false) {
      const baseName = (ENEMY_TABLE[type] && ENEMY_TABLE[type].name) || type;
      const enemyName = isUnique ? `Unique ${baseName}` : baseName;
      const uMult = isUnique ? UNIQUE_DROP_MULT : 1.0;
      const mult = (type === "bubble_dragon" ? 2.5 : (type === "beetle" ? 0.85 : 1.0)) * uMult;
      const epicMult = (type === "bubble_dragon" ? 3.5 : (type === "goblin" ? 1.4 : 1.0)) * uMult;
      /* Patch 0.6: Pouch of Crowns drops removed — direct per-kill crowns awarded in handleEnemyDefeated() */
      if (Math.random() < Math.min(0.40,0.08 * mult)) {
        if (addBagDrop("small_potion",1)) log(`${enemyName} dropped Small Potion`);
      }
      if (!state.ownedGear.includes("dragon_whip") && Math.random() < Math.min(0.35,0.042 * mult)) {
        if (addGearDrop("dragon_whip",false)) log(`${enemyName} dropped Dragon Whip`);
      }
      if (!state.ownedGear.includes("mossweave_hood") && Math.random() < Math.min(0.35,0.048 * mult)) {
        if (addGearDrop("mossweave_hood",false)) log(`${enemyName} dropped Mossweave Hood`);
      }
      if (!state.ownedGear.includes("chest_of_dim_courage") && Math.random() < Math.min(0.35,0.040 * mult)) {
        if (addGearDrop("chest_of_dim_courage",false)) log(`${enemyName} dropped Chest of Dim Courage`);
      }
      if (!state.ownedGear.includes("boots_of_evergreen") && Math.random() < Math.min(0.35,0.040 * mult)) {
        if (addGearDrop("boots_of_evergreen",false)) log(`${enemyName} dropped Boots of Evergreen`);
      }
      if (!state.ownedGear.includes("mossgrip_gloves") && Math.random() < Math.min(0.35,0.045 * mult)) {
        if (addGearDrop("mossgrip_gloves",false)) log(`${enemyName} dropped Mossgrip Gloves`);
      }
      if (!state.ownedGear.includes("goblin_lords_helm") && Math.random() < Math.min(0.05,0.0015 * epicMult)) {
        if (addGearDrop("goblin_lords_helm",false)) log(`${enemyName} dropped The Goblin Lord's Helm`);
      }
      if (!state.ownedGear.includes("goblin_lords_boots") && Math.random() < Math.min(0.05,0.0015 * epicMult)) {
        if (addGearDrop("goblin_lords_boots",false)) log(`${enemyName} dropped The Goblin Lord's Boots`);
      }
    }
    const SCRAP_DROP_RATE = 0.45;
    const DUNES_SCRAP_RATE = 0.40;
    const DUNES_TYPES = ["centaur","scorpion","vulture","hyena","thief","sand_goblin","serpent_of_sands"];
    const SCRAP_DROP_POOLS = {
      beetle: ["cracked_chitin"],
      goblin: ["cracked_teeth","torn_hide_scrap"],
      moose: ["crooked_antler","torn_hide_scrap"],
      bubble_dragon: ["torn_hide_scrap"],
      small_wolf: ["torn_hide_scrap"],
      thorned_vine: ["possibly_edible_leaves"],
      longthorn_plant: ["possibly_edible_leaves"],
      centaur: ["probably_meat","torn_armor","animal_bones"],
      scorpion: ["probably_meat","animal_bones"],
      vulture: ["probably_meat","animal_bones"],
      hyena: ["hyena_teeth","probably_meat","animal_bones"],
      thief: ["torn_armor"],
      sand_goblin: ["torn_armor"]
    };
    function rollScrapDrop(type,isUnique = false) {
      const pool = SCRAP_DROP_POOLS[type];
      if (!pool || !pool.length) return;
      const baseRate = DUNES_TYPES.includes(type) ? DUNES_SCRAP_RATE : SCRAP_DROP_RATE;
      const rate = Math.min(0.95,baseRate * (isUnique ? UNIQUE_DROP_MULT : 1.0));
      if (Math.random() >= rate) return;
      const baseName = (ENEMY_TABLE[type] && ENEMY_TABLE[type].name) || type;
      const enemyName = isUnique ? `Unique ${baseName}` : baseName;
      const key = pool[Math.floor(Math.random() * pool.length)];
      const meta = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[key];
      const label = (meta && meta.name) || key;
      if (addBagDrop(key,1)) {
        log(`${enemyName} dropped ${label}`);
      }
    }
    function getGlaivesDropChance(uMult = 1.0) {
      const completed = typeof getWikiProgress === "function" ? (getWikiProgress().questsCompleted || 0) : 0;
      // Base 0.01% (1/10,000) + small +0.004% bonus per completed quest, scaled by Unique mult
      return Math.min(0.05,(0.0001 + completed * 0.00004) * (uMult || 1.0));
    }
    function rollGlaivesOfAhrmatusDrop(enemyName,uMult = 1.0) {
      const eqVals = Object.values(state.equipped || {});
      if (state.ownedGear.includes("glaives_of_ahrmatus") || eqVals.includes("glaives_of_ahrmatus")) return false;
      if (Math.random() < getGlaivesDropChance(uMult)) {
        if (addGearDrop("glaives_of_ahrmatus",false)) {
          log(`${enemyName} dropped The Glaives of Ahrmatus`);
          return true;
        }
      }
      return false;
    }
    function rollDunesMythicDrops(enemyName,uMult = 1.0) {
      const eqVals = Object.values(state.equipped || {});
      const rate = getGlaivesDropChance(uMult);
      if (!state.ownedGear.includes("scepter_of_buried_bahalo") && !eqVals.includes("scepter_of_buried_bahalo") && Math.random() < rate) {
        if (addGearDrop("scepter_of_buried_bahalo",false)) {
          log(`☀️ MYTHIC DROP! ${enemyName} dropped Scepter of the Buried Bahalo! Show it to Gonada in the Dune Tunnels!`);
        }
      }
      if (!state.ownedGear.includes("bulwark_of_sunless_tomb") && !eqVals.includes("bulwark_of_sunless_tomb") && Math.random() < rate) {
        if (addGearDrop("bulwark_of_sunless_tomb",false)) {
          log(`🛡️ MYTHIC DROP! ${enemyName} dropped Bulwark of the Sunless Tomb!`);
        }
      }
    }
    function rollDunesWorldDrops(type,isUnique = false) {
      const baseName = (ENEMY_TABLE[type] && ENEMY_TABLE[type].name) || type;
      const enemyName = isUnique ? `Unique ${baseName}` : baseName;
      const uMult = isUnique ? UNIQUE_DROP_MULT : 1.0;
      const rareMult = (type === "serpent_of_sands" ? 2.2 : 1.0) * uMult;
      if (Math.random() < Math.min(0.95,0.05 * uMult)) {
        const gems = ["white_gem","black_orb","blue_crystal"];
        const gKey = gems[Math.floor(Math.random() * gems.length)];
        const gMeta = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[gKey];
        if (addBagDrop(gKey,1)) log(`${enemyName} dropped ${(gMeta && gMeta.name) || gKey}`);
      }
      const unsellPool = [];
      if (type === "vulture") unsellPool.push("vulture_heart");
      if (type === "hyena") unsellPool.push("hyena_pelt");
      if (["hyena","sand_goblin","centaur","thief"].includes(type)) unsellPool.push("jagged_teeth");
      if (unsellPool.length && Math.random() < Math.min(0.95,0.20 * uMult)) {
        const uKey = unsellPool[Math.floor(Math.random() * unsellPool.length)];
        const uMeta = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[uKey];
        if (addBagDrop(uKey,1)) log(`${enemyName} dropped ${(uMeta && uMeta.name) || uKey}`);
      }
      if (Math.random() < Math.min(0.35,0.04 * rareMult)) {
        if (addBagDrop("turn_potion",1)) log(`${enemyName} dropped Turn Potion`);
      }
      if (Math.random() < Math.min(0.35,0.04 * rareMult)) {
        if (addBagDrop("block_potion",1)) log(`${enemyName} dropped Block Potion`);
      }
      if (Math.random() < Math.min(0.35,0.05 * rareMult)) {
        if (addBagDrop("medium_potion",1)) log(`${enemyName} dropped Medium Potion`);
      }
      if (!state.ownedGear.includes("the_dune_burden") && Math.random() < Math.min(0.35,0.04 * rareMult)) {
        if (addGearDrop("the_dune_burden",false)) log(`${enemyName} dropped The Dune Burden`);
      }
      if (!state.ownedGear.includes("sandfire") && Math.random() < Math.min(0.35,0.04 * rareMult)) {
        if (addGearDrop("sandfire",false)) log(`${enemyName} dropped Sandfire`);
      }
      if (!state.ownedGear.includes("vulture_chestplate") && Math.random() < 0.0001 * uMult) {
        if (addGearDrop("vulture_chestplate",false)) log(`${enemyName} dropped Vulture Chestplate`);
      }
      if (!state.ownedGear.includes("skull_of_bones") && Math.random() < 0.0001 * uMult) {
        if (addGearDrop("skull_of_bones",false)) log(`${enemyName} dropped Skull of Bones`);
      }
      rollGlaivesOfAhrmatusDrop(enemyName,uMult);
      rollDunesMythicDrops(enemyName,uMult);
    }
    function rollCrosswayWorldDrops(type,isUnique = false) {
      const baseName = (ENEMY_TABLE[type] && ENEMY_TABLE[type].name) || type;
      const enemyName = isUnique ? `Unique ${baseName}` : baseName;
      const uMult = isUnique ? UNIQUE_DROP_MULT : 1.0;
      const mult = (type === "longthorn_plant" ? 2.5 : 1.0) * uMult;
      const epicMult = (type === "longthorn_plant" ? 3.5 : 1.0) * uMult;
      if (Math.random() < Math.min(0.35,0.04 * mult)) {
        if (addBagDrop("turn_potion",1)) log(`${enemyName} dropped Turn Potion`);
      }
      if (Math.random() < Math.min(0.35,0.04 * mult)) {
        if (addBagDrop("block_potion",1)) log(`${enemyName} dropped Block Potion`);
      }
      if (Math.random() < Math.min(0.35,0.05 * mult)) {
        if (addBagDrop("medium_potion",1)) log(`${enemyName} dropped Medium Potion`);
      }
      if (!state.ownedGear.includes("bramblehide_helm") && Math.random() < Math.min(0.35,0.042 * mult)) {
        if (addGearDrop("bramblehide_helm",false)) log(`${enemyName} dropped Bramblehide Helm`);
      }
      if (!state.ownedGear.includes("vineweave_jerkin") && Math.random() < Math.min(0.35,0.042 * mult)) {
        if (addGearDrop("vineweave_jerkin",false)) log(`${enemyName} dropped Vineweave Jerkin`);
      }
      if (!state.ownedGear.includes("thornbarks_sword") && Math.random() < Math.min(0.05,0.0012 * epicMult)) {
        if (addGearDrop("thornbarks_sword",false)) log(`${enemyName} dropped Thornbark's Sword`);
      }
      if (!state.ownedGear.includes("thornbarks_shield") && Math.random() < Math.min(0.05,0.0012 * epicMult)) {
        if (addGearDrop("thornbarks_shield",false)) log(`${enemyName} dropped Thornbark's Shield`);
      }
      if (!state.ownedGear.includes("briarfang_stiletto") && Math.random() < Math.min(0.35,0.03 * mult)) {
        if (addGearDrop("briarfang_stiletto",false)) log(`${enemyName} dropped Briarfang Stiletto`);
      }
      if (!state.ownedGear.includes("rimebranch_guard") && Math.random() < Math.min(0.35,0.03 * mult)) {
        if (addGearDrop("rimebranch_guard",false)) log(`${enemyName} dropped Rimebranch Guard`);
      }
      if (!state.ownedGear.includes("heartwood_bastion") && Math.random() < Math.min(0.05,0.0035 * epicMult)) {
        if (addGearDrop("heartwood_bastion",false)) log(`${enemyName} dropped Heartwood Bastion`);
      }
      if (!state.ownedGear.includes("thornfrost_cleaver") && Math.random() < Math.min(0.05,0.0035 * epicMult)) {
        if (addGearDrop("thornfrost_cleaver",false)) log(`${enemyName} dropped Thornfrost Cleaver`);
      }
    }
    function applyDrops(type,isUnique = false) {
      const baseName = (ENEMY_TABLE[type] && ENEMY_TABLE[type].name) || type;
      const enemyName = isUnique ? `Unique ${baseName}` : baseName;
      const uMult = isUnique ? UNIQUE_DROP_MULT : 1.0;
      const chance = p => Math.min(0.95,p * uMult);
      const effectivePts = (state.playerClass === "world" && state.talents) ? Math.max(0,Math.min(5,Number(state.talents.world_effective || 0))) : 0;
      const bonusQuestQty = () => (effectivePts > 0 && Math.random() < (effectivePts * 0.10)) ? 1 : 0;
      if (type === "frosty_mongrel" || type === "branded") {
        const pool = type === "frosty_mongrel"
        ? ["cold_embrace","slippery_sandals","frostbite"]
        : ["cinder_shroud","scorched_mantle","emberbrand_buckler"];
        const equippedSet = new Set(Object.values(state.equipped || {}).filter(Boolean));
        const unowned = pool.filter(id => !state.ownedGear.includes(id) && !equippedSet.has(id));
        if (unowned.length > 0) {
          const picked = unowned[Math.floor(Math.random() * unowned.length)];
          const it = ITEMS[picked];
          if (addGearDrop(picked,false)) {
            pushCombatLog(`✨ ${enemyName} dropped ${it ? it.name : picked}!`);
          } else {
            const bonusCrowns = type === "branded" ? 120 : 75;
            if (window.awardPlayerCrowns) window.awardPlayerCrowns(bonusCrowns,{isMarket: false });
            pushCombatLog(`👑 ${enemyName} dropped ${bonusCrowns} Crowns (inventory full for set piece)!`);
          }
        } else {
          const bonusCrowns = type === "branded" ? 120 : 75;
          if (window.awardPlayerCrowns) window.awardPlayerCrowns(bonusCrowns,{isMarket: false });
          const gemKeys = ["white_gem","blue_crystal","black_orb"];
          const gemCount = 2 + (Math.random() < 0.35 ? 1 : 0);
          const gainedMap = {};
          for (let g = 0;g < gemCount;g++) {
            const gk = gemKeys[Math.floor(Math.random() * gemKeys.length)];
            if (addBagDrop(gk,1)) gainedMap[gk] = (gainedMap[gk] || 0) + 1;
          }
          const gemParts = Object.entries(gainedMap).map(([gk,qty]) => {
              const gm = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[gk];
              return `${qty}x ${gm ? gm.name : gk}`;
          });
          pushCombatLog(`👑 ${enemyName} dropped ${bonusCrowns} Crowns${gemParts.length ? ` & ${gemParts.join(", ")}` : ""}!`);
        }
        return;
      }
      if (type === "beetle") {
        const onQuest = state.quests.glenn === "active";
        if (Math.random() < chance(0.20)) {
          const qty = (onQuest ? (Math.floor(Math.random() * 3) + 1) : 1) + (onQuest ? bonusQuestQty() : 0);
          if (addBagDrop("beetle_leg",qty)) {
            if (onQuest) state.inventory.beetle_legs_quest = Math.min(13,state.inventory.beetle_legs_quest + qty);
            log(`${enemyName} dropped ${qty > 1 ? qty + " " : ""}Beetle Leg${qty > 1 ? "s" : ""}`);
          }
        }
        rollDimForestWorldDrops(type,isUnique);
      } else if (type === "moose") {
        if (Math.random() < chance(0.20)) {
          if (addBagDrop("animal_leather",1)) log(`${enemyName} dropped Animal Leather`);
        }
        if (state.quests.parisin === "active" && state.inventory.moose_antler < 10) {
          const qty = Math.floor(Math.random() * 3) + 1 + bonusQuestQty();
          if (addBagDrop("moose_antler",qty)) {
            state.inventory.moose_antler = Math.min(10,state.inventory.moose_antler);
            log(`${enemyName} dropped ${qty > 1 ? qty + " " : ""}Moose Antler${qty > 1 ? "s" : ""}`);
          }
        }
        if (state.quests.glennHelm === "active" && Math.random() < chance(0.55)) {
          const qty = Math.floor(Math.random() * 2) + 1 + bonusQuestQty();
          if (addBagDrop("moose_skin",qty)) {
            log(`${enemyName} dropped ${qty > 1 ? qty + " " : ""}Moose Skin${qty > 1 ? "s" : ""}`);
          }
        }
        rollDimForestWorldDrops(type,isUnique);
      } else if (type === "goblin") {
        if (state.quests.dugal === "active" && (state.dugalGoblinKills || 0) < 20) {
          state.dugalGoblinKills = Math.min(20,(state.dugalGoblinKills || 0) + 1);
          bumpTrackedQuest("dugal");
          pushCombatLog(`Dugal's Prank: ${state.dugalGoblinKills}/20 Autumn Goblins defeated.`);
          saveRpgStateLocally(true);
        }
        if (!state.keyDroppedOnce && Math.random() < chance(0.14)) {
          if (addBagDrop("mysterious_key",1)) {
            state.keyDroppedOnce = true;
            log(`${enemyName} dropped Mysterious Key`);
          }
        }
        if (Math.random() < chance(0.015) && !state.ownedGear.includes("leather_helm")) {
          if (addGearDrop("leather_helm",false)) log(`${enemyName} dropped Leather Helm`);
        }
        rollDimForestWorldDrops(type,isUnique);
      } else if (type === "bubble_dragon") {
        if (!state.bubbleFirstKillDone) {
          state.bubbleFirstKillDone = true;
          state.defeatedBosses.dim_forest = true;
          if (!state.ownedGear.includes("frost_shield") && addGearDrop("frost_shield",false)) {
            log(`${enemyName} dropped Frost Shield`);
          }
        }
        const pool = [
          {id: "leather_shoes",label: "Leather Shoes" },
          {id: "frost_dagger",label: "Frost Dagger" },
          {id: "frost_armor",label: "Frost Armor" }
        ];
        pool.forEach(entry => {
            if (!state.ownedGear.includes(entry.id) && Math.random() < chance(0.095)) {
              if (addGearDrop(entry.id,false)) log(`${enemyName} dropped ${entry.label}`);
            }
        });
        if (!state.bubbleBloodDroppedOnce && (state.inventory.bubble_blood || 0) < 1) {
          if (addBagDrop("bubble_blood",1)) {state.bubbleBloodDroppedOnce = true;log(`${enemyName} dropped Bubble Blood`);}
        }
        rollDimForestWorldDrops(type,isUnique);
      } else if (type === "small_wolf") {
        if (Math.random() < chance(0.20)) {
          if (addBagDrop("animal_leather",1)) log(`${enemyName} dropped Animal Leather`);
        }
        if (Math.random() < chance(0.45) && addBagDrop("wolf_pelt",1)) {
          log(`${enemyName} dropped Wolf Pelt`);
        }
        if (Math.random() < chance(0.20)) {
          if (addBagDrop("jagged_teeth",1)) log(`${enemyName} dropped Jagged Teeth`);
        }
        rollCrosswayWorldDrops(type,isUnique);
      } else if (type === "thorned_vine") {
        const qty = Math.floor(Math.random() * 4) + 3 + bonusQuestQty();
        if (addBagDrop("thorned_seed",qty)) {
          log(`${enemyName} dropped ${qty} Thorned Seeds`);
        }
        rollCrosswayWorldDrops(type,isUnique);
      } else if (type === "longthorn_plant") {
        if (!state.defeatedBosses.crossway) {
          state.defeatedBosses.crossway = true;
          log("Unlocked Living Bark in PvP.");
        }
        rollCrosswayWorldDrops(type,isUnique);
      } else if (type === "scorpion") {
        if (state.quests.mondaFeed === "active" && (state.inventory.scorpion_spice || 0) < 5 && Math.random() < chance(0.50)) {
          if (addBagDrop("scorpion_spice",1)) log(`${enemyName} dropped Scorpion Spice (${state.inventory.scorpion_spice}/5)`);
        }
        if (state.quests.maata === "active" && state.inventory.scorpion_venom < 5 && Math.random() < chance(1 / 3)) {
          const sq = Math.min(5 - state.inventory.scorpion_venom,1 + bonusQuestQty());
          if (sq > 0 && addBagDrop("scorpion_venom",sq)) log(`${enemyName} dropped ${sq > 1 ? sq + " " : ""}Scorpion Venom (${state.inventory.scorpion_venom}/5)`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (type === "sand_goblin") {
        if (state.quests.fardar1 === "active" && state.inventory.childrens_doll < 5 && Math.random() < chance(1 / 3)) {
          const dq = Math.min(5 - state.inventory.childrens_doll,1 + bonusQuestQty());
          if (dq > 0 && addBagDrop("childrens_doll",dq)) log(`${enemyName} dropped ${dq > 1 ? dq + " " : ""}Small Doll (${state.inventory.childrens_doll}/5)`);
        }
        if (state.quests.mondaWater === "active" && (state.inventory.water_pouch || 0) < 1 && Math.random() < chance(0.10)) {
          if (addBagDrop("water_pouch",1)) log(`${enemyName} dropped Water Pouch`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (type === "centaur") {
        if (state.quests.mondaWater === "active" && (state.inventory.water_pouch || 0) < 1 && Math.random() < chance(0.10)) {
          if (addBagDrop("water_pouch",1)) log(`${enemyName} dropped Water Pouch`);
        }
        if (state.quests.fardar1 === "active" && state.inventory.childrens_tool < 3 && Math.random() < chance(1 / 3)) {
          const tq = Math.min(3 - state.inventory.childrens_tool,1 + bonusQuestQty());
          if (tq > 0 && addBagDrop("childrens_tool",tq)) log(`${enemyName} dropped ${tq > 1 ? tq + " " : ""}Children's Tool (${state.inventory.childrens_tool}/3)`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (type === "thief") {
        if (state.quests.mondaWater === "active" && (state.inventory.water_pouch || 0) < 1 && Math.random() < chance(0.10)) {
          if (addBagDrop("water_pouch",1)) log(`${enemyName} dropped Water Pouch`);
        }
        if (state.quests.fardar2 === "active" && state.inventory.thief_metal < 20 && Math.random() < chance(0.50)) {
          const flavor = Math.random() < 0.5 ? "Broken Sword" : "Broken Armor";
          const mq = Math.min(20 - state.inventory.thief_metal,1 + bonusQuestQty());
          if (mq > 0 && addBagDrop("thief_metal",mq)) log(`${enemyName} dropped ${mq > 1 ? mq + "× " : ""}${flavor} (${state.inventory.thief_metal}/20 metal)`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (type === "vulture") {
        if (state.quests.mondaFeed === "active" && (state.inventory.vulture_meat || 0) < 5 && Math.random() < chance(0.50)) {
          if (addBagDrop("vulture_meat",1)) log(`${enemyName} dropped Vulture Meat (${state.inventory.vulture_meat}/5)`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (type === "hyena") {
        if (Math.random() < chance(0.20)) {
          if (addBagDrop("animal_leather",1)) log(`${enemyName} dropped Animal Leather`);
        }
        rollDunesWorldDrops(type,isUnique);
      } else if (["ash_hound","basalt_imp","magma_beetle","cinder_cultist","obsidian_sentinel"].includes(type)) {
        if ((type === "ash_hound" || type === "basalt_imp") && state.quests.kael === "active" && state.inventory.ash_core < 6 && Math.random() < chance(0.55)) {
          const aq = Math.min(6 - state.inventory.ash_core,1 + bonusQuestQty());
          if (aq > 0 && addBagDrop("ash_core",aq)) log(`${enemyName} dropped ${aq > 1 ? aq + " " : ""}Ash Core (${state.inventory.ash_core}/6)`);
        }
        if (type === "cinder_cultist" && Math.random() < chance(0.20)) {
          if (addBagDrop("cultist_robe",1)) log(`${enemyName} dropped Cultist Robe`);
        }
        if (type === "cinder_cultist" && state.quests.vexa === "active" && state.inventory.ember_tome < 5 && Math.random() < chance(0.55)) {
          const eq2 = Math.min(5 - state.inventory.ember_tome,1 + bonusQuestQty());
          if (eq2 > 0 && addBagDrop("ember_tome",eq2)) log(`${enemyName} dropped ${eq2 > 1 ? eq2 + " " : ""}Ember Tome (${state.inventory.ember_tome}/5)`);
        }
        if ((type === "magma_beetle" || type === "obsidian_sentinel") && state.quests.dorin === "active" && state.inventory.obsidian_plate_shard < 6 && Math.random() < chance(0.55)) {
          const oq = Math.min(6 - state.inventory.obsidian_plate_shard,1 + bonusQuestQty());
          if (oq > 0 && addBagDrop("obsidian_plate_shard",oq)) log(`${enemyName} dropped ${oq > 1 ? oq + " " : ""}Obsidian Plate Shard (${state.inventory.obsidian_plate_shard}/6)`);
        }
        if (Math.random() < 0.60) {
          const scrapKey = Math.random() < 0.5 ? "charred_claw" : "slag_chunk";
          if (addBagDrop(scrapKey,1)) log(`${enemyName} dropped ${window.WORLD_BAG_CATALOG[scrapKey].name}`);
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("turn_potion",1)) log(`${enemyName} dropped Turn Potion`);
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("block_potion",1)) log(`${enemyName} dropped Block Potion`);
        }
        if (Math.random() < chance(0.05)) {
          if (addBagDrop("medium_potion",1)) log(`${enemyName} dropped Medium Potion`);
        }
        if (Math.random() < chance(0.05)) {
          const pool = type === "obsidian_sentinel"
          ? ["crown_of_embers","volcanic_greaves","basalt_bulwark"]
          : (type === "cinder_cultist" ? ["ashen_mantle","cinder_fang_blade"] : ["cinder_fang_blade","basalt_bulwark"]);
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (addGearDrop(pick,false)) log(`Rare drop! ${enemyName} dropped ${ITEMS[pick].name}!`);
        }
        if (!state.ownedGear.includes("glacier_cinder_treads") && Math.random() < chance(0.03)) {
          if (addGearDrop("glacier_cinder_treads",false)) log(`${enemyName} dropped Glacier-Cinder Treads`);
        }
        if (!state.ownedGear.includes("obsidian_bulwark_helm") && Math.random() < chance(0.03)) {
          if (addGearDrop("obsidian_bulwark_helm",false)) log(`${enemyName} dropped Obsidian Bulwark Helm`);
        }
        if (!state.ownedGear.includes("cinderweave_gloves") && Math.random() < chance(0.045)) {
          if (addGearDrop("cinderweave_gloves",false)) log(`${enemyName} dropped Cinderweave Gloves`);
        }
        const rmEpicMult = (type === "obsidian_sentinel" ? 2.0 : 1.0) * uMult;
        if (!state.ownedGear.includes("shatterflame_pendant") && Math.random() < Math.min(0.05,0.0035 * rmEpicMult)) {
          if (addGearDrop("shatterflame_pendant",false)) log(`${enemyName} dropped Shatterflame Pendant`);
        }
        if (!state.ownedGear.includes("aegis_of_frozen_magma") && Math.random() < Math.min(0.05,0.0035 * rmEpicMult)) {
          if (addGearDrop("aegis_of_frozen_magma",false)) log(`${enemyName} dropped Aegis of Frozen Magma`);
        }
        rollGlaivesOfAhrmatusDrop(enemyName,uMult);
      } else if (["tunnel_ghoul","dune_worm","tunnel_mummy"].includes(type)) {
        if (type === "tunnel_ghoul") {
          if (state.quests.mondaGhouls === "active" && (state.tunnelGhoulKills || 0) < 10) {
            state.tunnelGhoulKills = Math.min(10,(state.tunnelGhoulKills || 0) + 1);
            bumpTrackedQuest("mondaGhouls");
            pushCombatLog(`🧟 Tunnel Ghoul slain (${state.tunnelGhoulKills}/10)`);
            if (state.tunnelGhoulKills >= 10) {
              refreshDuneTunnelsDynamicTiles();
              pushCombatLog(`🎉 All 10 Tunnel Ghouls slain! Report to Monda at the eastern camp (8,1).`);
            }
            saveRpgStateLocally(true);
          }
          if (Math.random() < chance(0.20)) {
            if (addBagDrop("ghoul_leather",1)) log(`${enemyName} dropped Ghoul Leather`);
          }
          if (Math.random() < chance(0.12)) {
            if (addBagDrop("steel_scrap",1)) log(`${enemyName} dropped Steel Scrap`);
          }
          if (!state.ownedGear.includes("sandfang_sabre") && Math.random() < chance(0.03)) {
            if (addGearDrop("sandfang_sabre",false)) log(`${enemyName} dropped Sandfang Sabre`);
          }
        } else if (type === "dune_worm") {
          if (Math.random() < chance(0.20)) {
            if (addBagDrop("worm_innards",1)) log(`${enemyName} dropped Worm Innards`);
          }
          if (Math.random() < chance(0.12)) {
            if (addBagDrop("steel_scrap",1)) log(`${enemyName} dropped Steel Scrap`);
          }
          if (!state.ownedGear.includes("chitinous_carapace_shield") && Math.random() < chance(0.03)) {
            if (addGearDrop("chitinous_carapace_shield",false)) log(`${enemyName} dropped Chitinous Carapace Shield`);
          }
        } else if (type === "tunnel_mummy") {
          if (Math.random() < chance(0.20)) {
            if (addBagDrop("linen_shirt",1)) log(`${enemyName} dropped Linen Shirt`);
          }
          if (Math.random() < chance(0.15)) {
            if (addBagDrop("steel_scrap",1)) log(`${enemyName} dropped Steel Scrap`);
          }
          if (Math.random() < chance(0.08)) {
            if (addBagDrop("full_health_potion",1)) log(`${enemyName} dropped Full Health Potion`);
          }
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("turn_potion",1)) log(`${enemyName} dropped Turn Potion`);
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("block_potion",1)) log(`${enemyName} dropped Block Potion`);
        }
        if (Math.random() < chance(0.05)) {
          if (addBagDrop("medium_potion",1)) log(`${enemyName} dropped Medium Potion`);
        }
        rollGlaivesOfAhrmatusDrop(enemyName,uMult);
        rollDunesMythicDrops(enemyName,uMult);
      } else if (["giant_beetle","zombie_soldier","fiery_ooze"].includes(type)) {
        if (state.quests.lucina === "active" && (state.swampKills || 0) < 100) {
          state.swampKills = Math.min(100,(state.swampKills || 0) + 1);
          bumpTrackedQuest("lucina");
          pushCombatLog(`🌿 Swamplands Invaders cleared: ${state.swampKills}/100`);
          saveRpgStateLocally(true);
        }
        if (type === "giant_beetle") {
          if (Math.random() < chance(0.30)) {
            if (addBagDrop("giant_beetle_leg",1)) log(`${enemyName} dropped Giant Beetle Leg`);
          }
        } else if (type === "zombie_soldier") {
          if (Math.random() < chance(0.20)) {
            if (addBagDrop("linen_shirt",1)) log(`${enemyName} dropped Linen Shirt`);
          }
          if (Math.random() < chance(0.60)) {
            const zPool = ["ruined_boots","ruined_sword","empty_skull"];
            const zk = zPool[Math.floor(Math.random() * zPool.length)];
            const zm = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[zk];
            if (addBagDrop(zk,1)) log(`${enemyName} dropped ${(zm && zm.name) || zk}`);
          }
        } else if (type === "fiery_ooze") {
          if (Math.random() < chance(0.55)) {
            if (addBagDrop("ooze_droplets",1)) log(`${enemyName} dropped Ooze Droplets`);
          }
          if (Math.random() < chance(0.40)) {
            if (addBagDrop("steel_scrap",1)) log(`${enemyName} dropped Steel Scrap`);
          }
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("turn_potion",1)) log(`${enemyName} dropped Turn Potion`);
        }
        if (Math.random() < chance(0.04)) {
          if (addBagDrop("block_potion",1)) log(`${enemyName} dropped Block Potion`);
        }
        if (Math.random() < chance(0.05)) {
          if (addBagDrop("medium_potion",1)) log(`${enemyName} dropped Medium Potion`);
        }
        if (!state.ownedGear.includes("mireglass_dirk") && Math.random() < chance(0.03)) {
          if (addGearDrop("mireglass_dirk",false)) log(`${enemyName} dropped Mireglass Dirk`);
        }
        if (!state.ownedGear.includes("bog_iron_pauldrons") && Math.random() < chance(0.03)) {
          if (addGearDrop("bog_iron_pauldrons",false)) log(`${enemyName} dropped Bog-Iron Pauldrons`);
        }
        const swEpicMult = (type === "fiery_ooze" ? 2.0 : 1.0) * uMult;
        if (!state.ownedGear.includes("frostfire_executioner") && Math.random() < Math.min(0.05,0.0035 * swEpicMult)) {
          if (addGearDrop("frostfire_executioner",false)) log(`${enemyName} dropped Frostfire Executioner`);
        }
        if (!state.ownedGear.includes("sunken_sovereigns_plate") && Math.random() < Math.min(0.05,0.0035 * swEpicMult)) {
          if (addGearDrop("sunken_sovereigns_plate",false)) log(`${enemyName} dropped Sunken Sovereign's Plate`);
        }
        rollGlaivesOfAhrmatusDrop(enemyName,uMult);
      } else if (type === "serpent_of_sands") {
        if (!state.snakeBloodDroppedOnce && (state.inventory.snake_blood || 0) < 1 && addBagDrop("snake_blood",1)) {state.snakeBloodDroppedOnce = true;log(`${enemyName} dropped Snake Blood`);}
        return;
      }
      rollScrapDrop(type,isUnique);
      if (window.getPlayerArmyGearCounts) {
        const _agScry = window.getPlayerArmyGearCounts();
        let _scryGemCh = (_agScry && _agScry.scryEq ? _agScry.scryEq.gemFindPct : 0) / 100;
        while (_scryGemCh > 0) {
          if (_scryGemCh >= 1 || Math.random() < _scryGemCh) {
            const _gPool = ["white_gem","blue_crystal","black_orb"];
            const _gKey = _gPool[Math.floor(Math.random() * _gPool.length)];
            const _gMeta = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[_gKey];
            if (addBagDrop(_gKey,1)) log(`🔮 Scryer Insight! Found ${(_gMeta && _gMeta.name) || _gKey}`);
          }
          _scryGemCh -= 1;
        }
      }
      if (state.race === "elf" && Math.random() < 0.01) {
        const elfPots = ["turn_potion","full_health_potion","block_potion"];
        const pKey = elfPots[Math.floor(Math.random() * elfPots.length)];
        const pMeta = window.WORLD_BAG_CATALOG && window.WORLD_BAG_CATALOG[pKey];
        if (addBagDrop(pKey,1)) log(`Elf Blessing! ${enemyName} dropped ${(pMeta && pMeta.name) || pKey}`);
      }
      if (Math.random() < (1 / 1000)) {
        if (addBagDrop("tome_of_new_beginnings",1)) log(`📘 LEGENDARY DROP! ${enemyName} dropped Tome of New Beginnings!`);
      }
    }
    function closeDialogue() {
      state.activeDialogue = null;
      render();
    }
    function setDialogue(d) {
      state.activeDialogue = d;
      render();
    }

    function renderMondaDunesStart() {
      const q = state.quests;
      const inv = state.inventory;
      if (state.mondaDancing) {
        setDialogue({
            name: "Monda",
            text: "*Monda dances wildly, chanting Kuraka words as the sandstone wall to the west begins to rumble and split open…*",
            choices: [{label: "Watch…",action: () => {} }]
        });
        return;
      }
      if (q.mondaWater === "not_started") {
        setDialogue({
            name: "Parched Orc (Monda)",
            text: "Thirsty… so thirsty…",
            choices: [
              {label: "Accept Quest: Find water for the stranger (1 Water Pouch · +350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                  q.mondaWater = "active";
                  setNotice("Quest started: Find a Water Pouch (1/10 from Centaurs, Sand Goblins, or Thieves · +350 XP, +600 ♛).");
                  saveRpgStateLocally(true);
                  closeDialogue();
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (q.mondaWater === "active") {
        if ((inv.water_pouch || 0) < 1) {
          setDialogue({
              name: "Parched Orc (Monda)",
              text: "Thirsty… so thirsty… (Water Pouch: 0/1 · Drops from Centaurs, Sand Goblins, or Thieves)",
              choices: [{label: "Leave",action: closeDialogue }]
          });
          return;
        }
        setDialogue({
            name: "Parched Orc (Monda)",
            text: "Thirsty… so thirsty…",
            choices: [
              {label: "Give Water Pouch (+350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                  inv.water_pouch = Math.max(0,(inv.water_pouch || 0) - 1);
                  q.mondaWater = "completed";
                  awardQuestRewards("dunes","Water for Monda");
                  DUNES_MAP["2,1"].name = "Monda's Rest";
                  DUNES_MAP["2,1"].desc = "Monda stands tall in the desert sun, her mohawk swaying in the breeze.";
                  saveRpgStateLocally(true);
                  setDialogue({
                      name: "Monda",
                      text: "Thank… you. *drinks from the pouch and rises to her feet*",
                      choices: [{label: "Are you alright?",primary: true,quest: true,action: renderMondaFeedOffer }]
                  });
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (q.mondaFeed === "not_started") {renderMondaFeedOffer();return;}
      if (q.mondaFeed === "active") {
        const sp = inv.scorpion_spice || 0, vm = inv.vulture_meat || 0;
        if (sp < 5 || vm < 5) {
          setDialogue({
              name: "Monda",
              text: `I could really use a proper meal to get my strength back. Bring me 5 Scorpion Spice (${sp}/5) and 5 Vulture Meat (${vm}/5).`,
              choices: [{label: "Leave",action: closeDialogue }]
          });
          return;
        }
        setDialogue({
            name: "Monda",
            text: "Is that cooked vulture meat and scorpion spice I smell?!",
            choices: [
              {label: "Give 5 Scorpion Spice & 5 Vulture Meat (+350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                  inv.scorpion_spice -= 5;
                  inv.vulture_meat -= 5;
                  q.mondaFeed = "completed";
                  awardQuestRewards("dunes","Feed Monda");
                  saveRpgStateLocally(true);
                  setDialogue({
                      name: "Monda",
                      text: "This is so tasty! Thank you so much.",
                      choices: [{label: "Glad you're feeling stronger!",primary: true,quest: true,action: renderMondaScrollOffer }]
                  });
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (q.mondaScroll === "not_started") {renderMondaScrollOffer();return;}
      if (q.mondaScroll === "active") {
        if ((inv.home_scroll || 0) < 1) {
          setDialogue({
              name: "Monda",
              text: "My scroll was taken by the Ashen Warlord (Red Mountains Medium Raid Boss). Retrieve my Kuraka Home Scroll and we'll go into the tunnels together! (0/1)",
              choices: [{label: "Leave",action: closeDialogue }]
          });
          return;
        }
        setDialogue({
            name: "Monda",
            text: "You actually defeated the Ashen Warlord and recovered my Home Scroll!",
            choices: [
              {label: "Hand over Kuraka Home Scroll (+350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                  inv.home_scroll = Math.max(0,(inv.home_scroll || 0) - 1);
                  q.mondaScroll = "completed";
                  awardQuestRewards("dunes","Getting Back Home");
                  saveRpgStateLocally(true);
                  renderMondaOpenTunnelMenu();
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (!state.duneTunnelsOpen) {renderMondaOpenTunnelMenu();return;}
      setDialogue({
          name: "Monda",
          text: "The Dune Tunnels are open on the western rockface (0,2)! Meet me inside — we need to clear out those ghouls.",
          choices: [{label: "Leave",action: closeDialogue }]
      });
    }
    function renderMondaFeedOffer() {
      setDialogue({
          name: "Monda",
          text: "Thank you for saving my life stranger, I was about to enter the other side.",
          choices: [{
              label: "Continue",primary: true,quest: true,action: () => setDialogue({
                  name: "Monda",
                  text: "I know it's a lot to ask, but could you get me something to eat so I can get my strength back? I will make it worth your while, I promise.",
                  choices: [
                    {label: "Accept Quest: Feed Monda (5 Scorpion Spice, 5 Vulture Meat · +350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                        state.quests.mondaFeed = "active";
                        setNotice("Quest started: Feed Monda — 5 Scorpion Spice & 5 Vulture Meat (+350 XP, +600 ♛).");
                        saveRpgStateLocally(true);
                        closeDialogue();
                    }},
                    {label: "Not right now",action: closeDialogue }
                  ]
              })
          }]
      });
    }
    function renderMondaScrollOffer() {
      setDialogue({
          name: "Monda",
          text: "You saved my life and took care of me, stranger.",
          choices: [{
              label: "Continue",primary: true,quest: true,action: () => setDialogue({
                  name: "Monda",
                  text: "Now I will help you in return. Did you know that there's a secret in the Dunes only the Kuraka Clan knows about? I am an orc of the Kuraka Clan.",
                  choices: [{
                      label: "Tell me more",primary: true,quest: true,action: () => setDialogue({
                          name: "Monda",
                          text: "There's a ritual to open the path to the tunnels — every Kuraka orc carries a ritual scroll so they can enter. I've lost mine, but if you help me get it back, the tunnels hold great challenge and great reward.",
                          choices: [
                            {label: "I will help! (Accept Quest: Getting Back Home · +350 XP, +600 ♛)",primary: true,quest: true,action: () => {
                                state.quests.mondaScroll = "active";
                                saveRpgStateLocally(true);
                                setNotice("Quest started: Defeat the Ashen Warlord Raid Boss for Monda's Home Scroll (+350 XP, +600 ♛).");
                                setDialogue({
                                    name: "Monda",
                                    text: "Great! My scroll was taken by the Ashen Warlord — his army left me for dead here in the Dunes. Retrieve it and we'll go in together.",
                                    choices: [{label: "I'm on it",primary: true,action: closeDialogue }]
                                });
                            }},
                            {label: "Leave",action: closeDialogue }
                          ]
                      })
                  }]
              })
          }]
      });
    }
    function renderMondaOpenTunnelMenu() {
      setDialogue({
          name: "Monda",
          text: "Simply talk to me stranger, and I will open the way.",
          choices: [
            {label: "Open it",primary: true,quest: true,action: () => {
                state.mondaDancing = true;
                setNotice("Monda performs the Kuraka ritual dance… (5s)");
                setDialogue({
                    name: "Monda",
                    text: "Here we go! *Monda breaks into a rhythmic 5-second Kuraka ritual dance as the western cliff shakes!*",
                    choices: [{label: "Watching…",action: () => {} }]
                });
                render();
                setTimeout(() => {
                    state.mondaDancing = false;
                    state.duneTunnelsOpen = true;
                    if (state.quests.mondaGhouls === "not_started") state.quests.mondaGhouls = "active";
                    refreshDuneTunnelsDynamicTiles();
                    saveRpgStateLocally(true);
                    setNotice("🕳️ The Dune Tunnels opened on the western edge of The Dunes (0,2)!");
                    setDialogue({
                        name: "Monda",
                        text: "It is open! Head to the western rockface (0,2) to enter the Dune Tunnels, and help me clear 10 Ghouls near the entrance!",
                        choices: [{label: "Let's go!",primary: true,action: closeDialogue }]
                    });
                    render();
                  },5000);
            }},
            {label: "Not yet",action: () => {
                setDialogue({name: "Monda",text: "Not yet? Come back whenever you're ready, stranger.",choices: [{label: "Leave",action: closeDialogue }] });
            }}
          ]
      });
    }
    function renderMondaTunnelsStart() {
      refreshDuneTunnelsDynamicTiles();
      const q = state.quests;
      const kills = state.tunnelGhoulKills || 0;
      if (q.mondaGhouls === "not_started") {
        setDialogue({
            name: "Monda",
            text: "The entrance is swarming with Tunnel Ghouls! Clear 10 of them and meet me deeper in the eastern wing (8,1).",
            choices: [
              {label: "Accept Quest: Clear 10 Tunnel Ghouls (+2,000 XP, +3,000 ♛)",primary: true,quest: true,action: () => {
                  q.mondaGhouls = "active";
                  setNotice("Quest started: Clear 10 Tunnel Ghouls (+2,000 XP, +3,000 ♛).");
                  saveRpgStateLocally(true);
                  closeDialogue();
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (q.mondaGhouls === "active" && kills < 10) {
        setDialogue({
            name: "Monda",
            text: `Keep pushing back the Ghouls near the entrance! (${kills}/10 Tunnel Ghouls slain). Once you clear 10, meet me in the eastern cavern (8,1).`,
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      if (q.mondaGhouls === "active" && kills >= 10) {
        setDialogue({
            name: "Monda",
            text: "Good work stranger! You're proving yourself a strong fighter. As a reward for saving my life, Gonada in the north part of the cave (4,0) can craft armor for you that's strong — tell him hi from me!",
            choices: [
              {label: "Thank you, Monda! (+2,000 XP, +3,000 ♛)",primary: true,quest: true,action: () => {
                  q.mondaGhouls = "completed";
                  q.gonadaIntro = "active";
                  awardQuestRewards("dune_tunnels","Clear the Dune Tunnels");
                  refreshDuneTunnelsDynamicTiles();
                  saveRpgStateLocally(true);
                  closeDialogue();
              }}
            ]
        });
        return;
      }
      setDialogue({
          name: "Monda",
          text: "Gonada (4,0) and Nailo (5,0) up in the northern chamber can forge Kuraka Clan armor for you. Good hunting, stranger!",
          choices: [{label: "Leave",action: closeDialogue }]
      });
    }
    function renderGonadaStart() {
      const q = state.quests;
      const eqVals = Object.values(state.equipped || {});
      const hasBahalo = state.ownedGear.includes("scepter_of_buried_bahalo") || eqVals.includes("scepter_of_buried_bahalo");
      if (hasBahalo && !state.gonadaBahaloClaimed) {
        setDialogue({
            name: "Gonada",
            text: "What do you have there stranger?... oh my, it's the scepter of our people. Praise be to Bahalo, here, take these set of gems to make the scepter shine again",
            choices: [{
                label: "Accept Gonada's Gift (+10 White Gems & +10 Blue Crystals)",
                primary: true,
                quest: true,
                action: () => {
                  state.gonadaBahaloClaimed = true;
                  addBagDrop("white_gem",10,{allowOverflow: true });
                  addBagDrop("blue_crystal",10,{allowOverflow: true });
                  saveRpgStateLocally(true);
                  setNotice("💎 Gonada gifted you 10 White Gems & 10 Blue Crystals in honor of Bahalo!");
                  if (window.showDashMsg) window.showDashMsg("💎 Gonada gifted you 10 White Gems & 10 Blue Crystals!","success");
                  closeDialogue();
                }
            },{label: "Maybe later",action: closeDialogue }]
        });
        return;
      }
      if (q.mondaGhouls !== "completed") {
        setDialogue({
            name: "Gonada",
            text: "An outsider in the Kuraka tunnels? Prove yourself to Monda by clearing the ghouls near the entrance first.",
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      if (q.gonadaIntro !== "completed") {
        setDialogue({
            name: "Gonada",
            text: 'In Orcish we say "Inom dal eke" — it means "thanks for being yourself". Without you, Monda would be dead and no one of us would know where she went.',
            choices: [{
                label: "I'm just helping out",primary: true,quest: true,action: () => setDialogue({
                    name: "Gonada",
                    text: "As a sign of goodwill, if you bring some ingredients from the tunnels, I will have Nailo, our craftsman next to me (5,0), make you a formidable set of Kuraka armor.",
                    choices: [{
                        label: "Sounds amazing, I accept! (+2,000 XP, +3,000 ♛)",primary: true,quest: true,action: () => {
                          q.gonadaIntro = "completed";
                          awardQuestRewards("dune_tunnels","Speak to Gonada");
                          saveRpgStateLocally(true);
                          setNotice("Completed Gonada's quest (+2,000 XP, +3,000 ♛)! Nailo's Kuraka Armor crafting quests are now unlocked at (5,0)!");
                          closeDialogue();
                        }
                    }]
                })
            }]
        });
        return;
      }
      setDialogue({
          name: "Gonada",
          text: 'Inom dal eke, friend. Speak to Nailo right next to me (5,0) to craft your Kuraka Armor.',
          choices: [{label: "Leave",action: closeDialogue }]
      });
    }
    const KURAKA_CRAFT_RECIPES = [
      {qKey: "kurakaBoots",    itemId: "kuraka_boots",     title: "Kuraka Armor (Boots)",     reqs: [{k: "ghoul_leather",n: 10,lbl: "Ghoul Leather"},{k: "worm_innards",n: 10,lbl: "Worm Innards"},{k: "linen_shirt",n: 5,lbl: "Linen Shirts"}] },
      {qKey: "kurakaGloves",   itemId: "kuraka_gloves",    title: "Kuraka Armor (Gloves)",    reqs: [{k: "ghoul_leather",n: 10,lbl: "Ghoul Leather"},{k: "worm_innards",n: 10,lbl: "Worm Innards"},{k: "cultist_robe",n: 5,lbl: "Cultist Robes"}] },
      {qKey: "kurakaShoulders",itemId: "kuraka_shoulders", title: "Kuraka Armor (Shoulders)", reqs: [{k: "ghoul_leather",n: 10,lbl: "Ghoul Leather"},{k: "worm_innards",n: 10,lbl: "Worm Innards"},{k: "animal_leather",n: 5,lbl: "Animal Leather"}] },
      {qKey: "kurakaHelm",     itemId: "kuraka_helm",      title: "Kuraka Armor (Helm)",      reqs: [{k: "ghoul_leather",n: 10,lbl: "Ghoul Leather"},{k: "worm_innards",n: 10,lbl: "Worm Innards"},{k: "steel_scrap",n: 5,lbl: "Steel Scrap"}] },
      {qKey: "kurakaChest",    itemId: "kuraka_chest",     title: "Kuraka Armor (Chest)",     reqs: [{k: "ghoul_leather",n: 10,lbl: "Ghoul Leather"},{k: "worm_innards",n: 10,lbl: "Worm Innards"},{k: "linen_shirt",n: 5,lbl: "Linen Shirts"}] }
    ];
    function renderNailoStart() {
      const q = state.quests;
      const inv = state.inventory;
      if (q.gonadaIntro !== "completed") {
        setDialogue({
            name: "Nailo",
            text: "I only craft Kuraka Clan armor with Gonada's blessing. Speak to Gonada right beside me (4,0) first.",
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      const choices = [];
      KURAKA_CRAFT_RECIPES.forEach(rec => {
          const st = q[rec.qKey] || "not_started";
          if (st === "completed") return;
          const hasAll = rec.reqs.every(r => (inv[r.k] || 0) >= r.n);
          const progStr = rec.reqs.map(r => `${r.lbl} ${inv[r.k] || 0}/${r.n}`).join(" · ");
          if (st === "not_started") {
            choices.push({
                label: `Accept: ${rec.title} (${rec.reqs.map(r => `${r.n} ${r.lbl}`).join(", ")} · +2,000 XP, +3,000 ♛)`,
                quest: true,
                action: () => {
                  q[rec.qKey] = "active";
                  setNotice(`Quest started: ${rec.title} (+2,000 XP, +3,000 ♛)`);
                  saveRpgStateLocally(true);
                  renderNailoStart();
                }
            });
          } else {
            choices.push({
                label: hasAll ? `Craft ${rec.title} (Ready! · +2,000 XP, +3,000 ♛)` : `${rec.title}: ${progStr} (+2,000 XP, +3,000 ♛)`,
                primary: hasAll,
                quest: true,
                action: () => {
                  if (!hasAll) {setNotice(`Still need materials: ${progStr}`);renderNailoStart();return;}
                  rec.reqs.forEach(r => {inv[r.k] = Math.max(0,(inv[r.k] || 0) - r.n);});
                  q[rec.qKey] = "completed";
                  addGearDrop(rec.itemId,false,{allowOverflow: true });
                  awardQuestRewards("dune_tunnels",rec.title);
                  saveRpgStateLocally(true);
                  setDialogue({
                      name: "Nailo",
                      text: `Magnificent craftsmanship! Take your new ${ITEMS[rec.itemId].name} (+2,000 XP, +3,000 ♛) — wear the Kuraka mark with pride.`,
                      choices: [{label: "Craft another piece",primary: true,action: renderNailoStart },{label: "Leave",action: closeDialogue }]
                  });
                }
            });
          }
      });
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Nailo — Kuraka Tailor",
          text: choices.length > 1
          ? `Bring me tunnel hides and rare cloth and I will forge the Kuraka Armor set for you. (Ghoul Leather: ${inv.ghoul_leather || 0} · Worm Innards: ${inv.worm_innards || 0} · Linen: ${inv.linen_shirt || 0} · Cultist Robes: ${inv.cultist_robe || 0} · Animal Leather: ${inv.animal_leather || 0} · Steel Scrap: ${inv.steel_scrap || 0})`
          : "You have crafted the entire Kuraka Armor set! Wear it well, champion of the clan.",
          choices
      });
    }


    function renderArolarStart() {
      if (state.arolarOpenedPortal || state.quests.arolar === "completed") {
        return setDialogue({
            name: "Arolar",
            text: "The portal to the Thorned Crossway stands open for you in perpetuity, Stranger. My compatriots at the Consortium send their regards!",
            choices: [{label: "Thanks, Arolar.",primary: true,action: closeDialogue }]
        });
      }
      if ((state.inventory.earth_core || 0) >= 1) {
        return setDialogue({
            name: "Arolar",
            text: "Oh! Is that the Earth Core?! Hand it over and I'll stabilize the portal to the Thorned Crossway for both of us permanently!",
            choices: [{
                label: "Give Earth Core to Arolar (+150 XP, +200 ♛ · Open Portal)",
                primary: true,
                quest: true,
                action: () => {
                  state.inventory.earth_core = Math.max(0,(state.inventory.earth_core || 0) - 1);
                  state.quests.arolar = "completed";
                  state.arolarOpenedPortal = true;
                  state.defeatedGuardians.guardian_dim_forest = true;
                  awardQuestRewards("dim_forest","Arolar: The Earth Core");
                  saveRpgStateLocally(true);
                  setDialogue({
                      name: "Arolar",
                      text: "Splendid work, Stranger! The Consortium now has a permanent gateway—I'll keep the portal to the Thorned Crossway open for you in perpetuity.",
                      choices: [{label: "Farewell, Arolar!",primary: true,action: closeDialogue }]
                  });
                }
              },{label: "Not yet",action: closeDialogue }]
        });
      }
      if (state.quests.arolar === "active") {
        if (!state.arolarOpenedPortal && (state.inventory.earth_core || 0) === 0 && state.defeatedGuardians.guardian_dim_forest) {
          delete state.defeatedGuardians.guardian_dim_forest;
        }
        return setDialogue({
            name: "Arolar",
            text: "Great! Make sure you've trained yourself a bit before you attack him—as I said, they are pretty strong. You'll find the Ironclad Stone Construct guarding the southern portal at (5,9).",
            choices: [{label: "I'm on it.",primary: true,action: closeDialogue }]
        });
      }
      if (state.quests.arolar === "declined") {
        return setDialogue({
            name: "Arolar",
            text: "Did you change your mind, Stranger?",
            choices: [
              {label: "Yes",primary: true,quest: true,action: () => {
                  state.quests.arolar = "active";
                  if (!state.arolarOpenedPortal && (state.inventory.earth_core || 0) === 0) delete state.defeatedGuardians.guardian_dim_forest;
                  saveRpgStateLocally(true);
                  setNotice("Quest accepted: Slay the Ironclad Stone Construct at (5,9) and bring Arolar the Earth Core.");
                  setDialogue({name: "Arolar",text: "Great! Make sure you've trained yourself a bit before you attack him—as I said, they are pretty strong.",choices: [{label: "Will do!",primary: true,action: closeDialogue }]});
              }},
              {label: "No",action: closeDialogue }
            ]
        });
      }
      return setDialogue({
          name: "Arolar",
          text: "You must be the stranger I've heard so much about!",
          choices: [{label: "You've heard about me?",primary: true,quest: true,action: () => {
                setDialogue({
                    name: "Arolar",
                    text: "*He giggles* I have! And I know your secret too—you want to usurp the dragon, don't you? Shh! Calm down, don't fret like that. I won't go running to anyone, so you don't have to try to stop me. In fact, I'll help you, and my compatriots and the Consortium will assist you too.",
                    choices: [{label: "Why would you do that, exactly?",primary: true,quest: true,action: () => {
                          setDialogue({
                              name: "Arolar",
                              text: "Because we have a common interest. We wish to travel between checkpoints unhindered… for multiple reasons. But every checkpoint portal is blocked by a guardian—a mechanical giant—and none at the Consortium are strong enough to take them on. Our magic doesn't work on it either. That's where you come in. If you kill the guardian and give me his Earth Core, I can open the portal for both of us.",
                              choices: [
                                {label: "Yes, I'll slay the guardian and bring the Earth Core",primary: true,quest: true,action: () => {
                                    state.quests.arolar = "active";
                                    if (!state.arolarOpenedPortal && (state.inventory.earth_core || 0) === 0) delete state.defeatedGuardians.guardian_dim_forest;
                                    saveRpgStateLocally(true);
                                    setNotice("Quest accepted: Slay the Ironclad Stone Construct at (5,9) and bring Arolar the Earth Core.");
                                    setDialogue({name: "Arolar",text: "Great! Make sure you've trained yourself a bit before you attack him—as I said, they are pretty strong.",choices: [{label: "On my way!",primary: true,action: closeDialogue }]});
                                }},
                                {label: "No, maybe later",action: () => {state.quests.arolar = "declined";saveRpgStateLocally(true);closeDialogue();}}
                              ]
                          });
                    }}]
                });
          }}]
      });
    }
    function renderDugalStart() {
      if (state.dugalFate === "killed") {
        return setDialogue({name: "Dugal's Grave",text: "Here lies Dugal, a greedy goblin.",choices: [{label: "Leave",action: closeDialogue }]});
      }
      if (state.dugalFate === "spared") {
        return setDialogue({name: "Dugal",text: "Teeheehee.",choices: [{label: "Leave",action: closeDialogue }]});
      }
      if (state.quests.dugal === "active") {
        const kills = state.dugalGoblinKills || 0;
        if (kills >= 20) {
          return setDialogue({
              name: "Dugal",
              text: "Did you kill them?",
              choices: [{label: "I did…",primary: true,quest: true,action: () => {
                    setDialogue({
                        name: "Dugal",
                        text: "Good, good. I'm gonna go over there and have a look at the loot.",
                        choices: [{label: "Before you go…",primary: true,quest: true,action: () => {
                              setDialogue({
                                  name: "Dugal",
                                  text: "Hmm? What is it now?",
                                  choices: [
                                    {label: "Attack Dugal (+150 XP, +200 ♛ Quest + 200 ♛ extra drop!)",danger: true,quest: true,action: () => {
                                        closeDialogue();
                                        startCombat("dugal");
                                    }},
                                    {label: "Leave Dugal to his loot (+150 XP, +200 ♛)",primary: true,quest: true,action: () => {
                                        state.quests.dugal = "completed";
                                        state.dugalFate = "spared";
                                        awardQuestRewards("dim_forest","Dugal's Prank");
                                        refreshPatch04DynamicTiles();
                                        saveRpgStateLocally(true);
                                        setDialogue({
                                            name: "Dugal",
                                            text: "Teeheehee! All mine now—thanks, Stranger!",
                                            choices: [{label: "Walk away",primary: true,action: closeDialogue }]
                                        });
                                    }}
                                  ]
                              });
                        }}]
                    });
              }}]
          });
        }
        return setDialogue({
            name: "Dugal",
            text: `Still waiting on that prank! Go knock out ${20 - kills} more Autumn Goblin${(20 - kills) === 1 ? "" : "s"} in there! (${kills}/20)`,
            choices: [{label: "Fine, fine.",primary: true,action: closeDialogue }]
        });
      }
      if (state.quests.dugal === "declined") {
        return setDialogue({
            name: "Dugal",
            text: "Changed your mind about that little prank? Go knock out 20 of the goblins in there for me!",
            choices: [
              {label: "Accept Quest (Kill 20 Autumn Goblins)",primary: true,quest: true,action: () => {state.quests.dugal = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Defeat 20 Autumn Goblins for Dugal.");closeDialogue();}},
              {label: "Still no",action: closeDialogue }
            ]
        });
      }
      return setDialogue({
          name: "Dugal",
          text: "*You see a dark green goblin wandering back and forth, talking to himself.* I can't believe them—what a bunch of idiots!",
          choices: [{label: "What's wrong?",primary: true,quest: true,action: () => {
                setDialogue({
                    name: "Dugal",
                    text: "What's wrong? I'll tell you: we just finished raiding a village and pretty much had to kill everyone there, and just as we're about to share the loot, they tied me up and kicked me out!",
                    choices: [{label: "You're not tied up now—you got loose?",primary: true,quest: true,action: () => {
                          setDialogue({
                              name: "Dugal",
                              text: "Yes, and maybe they kicked me out because I made a couple of jokes, but it's not my fault they don't have any humor. I'll show them…",
                              choices: [{label: "I'm not sure I can help you out.",primary: true,quest: true,action: () => {
                                    setDialogue({
                                        name: "Dugal",
                                        text: "It's just a fun prank, don't worry! Just go over there and kill 20 of them.",
                                        choices: [{label: "What!? Well, they should probably be stopped from pillaging…",primary: true,quest: true,action: () => {
                                              setDialogue({
                                                  name: "Dugal",
                                                  text: "Exactly!",
                                                  choices: [
                                                    {label: "Accept Quest (Kill 20 Autumn Goblins)",primary: true,quest: true,action: () => {state.quests.dugal = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Defeat 20 Autumn Goblins for Dugal.");closeDialogue();}},
                                                    {label: "Don't accept",action: () => {state.quests.dugal = "declined";saveRpgStateLocally(true);closeDialogue();}}
                                                  ]
                                              });
                                        }}]
                                    });
                              }}]
                          });
                    }}]
                });
          }}]
      });
    }
    function renderTifiriStart() {
      if (state.tifiriOpenedPortal || state.quests.tifiri2 === "completed") {
        return setDialogue({
            name: "Tifiri",
            text: "The conduit is humming nicely, Stranger. The portal to The Dunes stays open for you—safe travels across the sands!",
            choices: [{label: "Thanks, Tifiri.",primary: true,action: closeDialogue }]
        });
      }
      if (state.quests.tifiri2 === "active") {
        if ((state.inventory.air_core || 0) >= 1) {
          return setDialogue({
              name: "Tifiri",
              text: "You survived! Let me see that Air Core—just a couple of clicks into the lens…",
              choices: [{
                  label: "Give Air Core to Tifiri (+400 XP, +500 ♛ · Open Dunes Portal)",
                  primary: true,
                  quest: true,
                  action: () => {
                    state.inventory.air_core = Math.max(0,(state.inventory.air_core || 0) - 1);
                    state.quests.tifiri2 = "completed";
                    state.tifiriOpenedPortal = true;
                    state.defeatedGuardians.guardian_crossway_dunes = true;
                    awardQuestRewards("crossway_marf","Tifiri: The Air Core");
                    saveRpgStateLocally(true);
                    setDialogue({
                        name: "Tifiri",
                        text: "*Tifiri pushes her crystal-blue goggles up and laughs.* Incredible work, Stranger! With the Air Core locked into our conduit, the Dunes portal is unsealed for good. Arolar was right about you—the Consortium owes you another favor!",
                        choices: [{label: "See you around, Tifiri!",primary: true,action: closeDialogue }]
                    });
                  }
                },{label: "Not yet",action: closeDialogue }]
          });
        }
        if (!state.tifiriOpenedPortal && (state.inventory.air_core || 0) === 0 && state.defeatedGuardians.guardian_crossway_dunes) {
          delete state.defeatedGuardians.guardian_crossway_dunes;
        }
        return setDialogue({
            name: "Tifiri",
            text: "The Tempest Wind Construct is active just south at (3,6). Watch out—it strikes twice every turn! Bring me its Air Core once it falls.",
            choices: [{label: "Understood.",primary: true,action: closeDialogue }]
        });
      }
      if (state.quests.tifiri1 === "completed") {
        return setDialogue({
            name: "Tifiri",
            text: "Well done, Stranger! I will use these to activate the portal guardian for The Dunes. Go slay him now and bring me the Air Core.",
            choices: [
              {label: "Accept Quest (Slay Tempest Wind Construct & Bring Air Core)",primary: true,quest: true,action: () => {
                  state.quests.tifiri2 = "active";
                  if (!state.tifiriOpenedPortal && (state.inventory.air_core || 0) === 0) delete state.defeatedGuardians.guardian_crossway_dunes;
                  saveRpgStateLocally(true);
                  setNotice("The Tempest Wind Construct has awakened at (3,6)! Slay it and bring the Air Core to Tifiri.");
                  closeDialogue();
              }},
              {label: "Decline for now",action: () => {state.quests.tifiri2 = "declined";saveRpgStateLocally(true);closeDialogue();}}
            ]
        });
      }
      if (state.quests.tifiri1 === "active") {
        const pelts = state.inventory.wolf_pelt || 0;
        const meds = state.inventory.medium_potion || 0;
        if (pelts >= 10 && meds >= 2) {
          return setDialogue({
              name: "Tifiri",
              text: "Ah, you brought the 10 Wolf Pelts and 2 Medium Potions!",
              choices: [{
                  label: "Hand over 10 Wolf Pelts & 2 Medium Potions (+250 XP, +300 ♛)",
                  primary: true,
                  quest: true,
                  action: () => {
                    state.inventory.wolf_pelt = Math.max(0,(state.inventory.wolf_pelt || 0) - 10);
                    state.inventory.medium_potion = Math.max(0,(state.inventory.medium_potion || 0) - 2);
                    state.quests.tifiri1 = "completed";
                    awardQuestRewards("crossway_jom","Tifiri: Gathering Components");
                    saveRpgStateLocally(true);
                    renderTifiriStart();
                  }
                },{label: "Hold on",action: closeDialogue }]
          });
        }
        return setDialogue({
            name: "Tifiri",
            text: `I still need 10 Wolf Pelts (${pelts}/10) and 2 Medium Potions (${meds}/2) before I can activate the Dunes guardian.`,
            choices: [{label: "I'll gather them.",primary: true,action: closeDialogue }]
        });
      }
      if (state.quests.tifiri1 === "declined") {
        return setDialogue({
            name: "Tifiri",
            text: "Back already, Stranger? Bring me 10 Wolf Pelts and 2 Medium Potions if you want to unseal The Dunes portal.",
            choices: [
              {label: "Accept Quest",primary: true,quest: true,action: () => {state.quests.tifiri1 = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Bring 10 Wolf Pelts and 2 Medium Potions to Tifiri.");closeDialogue();}},
              {label: "Decline",action: closeDialogue }
            ]
        });
      }
      return setDialogue({
          name: "Tifiri",
          text: "Hey there, Stranger! I spoke to Arolar, and I think we have an understanding—if you want to go through the portal to The Dunes, as I do too…",
          choices: [{label: "Yes…",primary: true,quest: true,action: () => {
                setDialogue({
                    name: "Tifiri",
                    text: "Then bring me 10 Wolf Pelts and 2 Medium Potions.",
                    choices: [
                      {label: "Accept Quest (10 Wolf Pelts & 2 Medium Potions)",primary: true,quest: true,action: () => {state.quests.tifiri1 = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Bring 10 Wolf Pelts and 2 Medium Potions to Tifiri.");closeDialogue();}},
                      {label: "Decline",action: () => {state.quests.tifiri1 = "declined";saveRpgStateLocally(true);closeDialogue();}}
                    ]
                });
          }}]
      });
    }
    function openNpc(who) {
      state.lastNpc = who;
      if (who === "arolar") {
        renderArolarStart();
      } else if (who === "dugal" || who === "dugal_loot") {
        renderDugalStart();
      } else if (who === "tifiri") {
        renderTifiriStart();
      } else if (who === "glenn") {
        if (!state.glennSeenIntro) {
          setDialogue({
              name: "Old Man",
              text: "Ohh hey there stranger, could I bother you for a moment?",
              choices: [{label: `I'm just a simple ${state.race} commoner, who are you?`,primary: true,quest: true,guide: true,action: () => {state.glennSeenIntro = true;renderGlennMenu(true);} }]
          });
        } else renderGlennMenu(false);
      } else if (who === "parisin") {
        renderParisinStart();
      } else if (who === "jom") {
        renderJomStart();
      } else if (who === "marf") {
        renderMarfStart();
      } else if (who === "maata") {
        renderMaataStart();
      } else if (who === "parisin_dunes") {
        renderParisinDunesStart();
      } else if (who === "fardar") {
        renderFardarStart();
      } else if (who === "kael") {
        renderKaelStart();
      } else if (who === "hungerer") {
        renderHungererStart();
      } else if (who === "vexa") {
        renderVexaStart();
      } else if (who === "dorin") {
        renderDorinStart();
      } else if (who === "lucina") {
        renderLucinaStart();
      } else if (who === "arod") {
        renderArodStart();
      } else if (who === "monda") {
        renderMondaDunesStart();
      } else if (who === "monda_tunnels") {
        renderMondaTunnelsStart();
      } else if (who === "gonada") {
        renderGonadaStart();
      } else if (who === "nailo") {
        renderNailoStart();
      }
    }
    const BLOOD_HUNGER_PIECES = [
      {questKey: "bh_club",baseId: "metal_club",upgId: "club_of_blood_hunger",baseName: "Metal Club",offerLabel: "This club?",upgName: "Club of Blood Hunger" },
      {questKey: "bh_ring",baseId: "rusted_ring",upgId: "toe_ring_of_blood_hunger",baseName: "Rusted Ring",offerLabel: "This toe ring?",upgName: "Toe Ring of Blood Hunger" },
      {questKey: "bh_robe",baseId: "tattered_robe",upgId: "robe_of_blood_hunger",baseName: "Tattered Robe",offerLabel: "This robe?",upgName: "Robe of Blood Hunger" },
      {questKey: "bh_hood",baseId: "dirty_hood",upgId: "hood_of_blood_hunger",baseName: "Dirty Hood",offerLabel: "This hood?",upgName: "Hood of Blood Hunger" }
    ];
    const HUNGERER_VOICELINES = {
      greeting: "Do you have anything for me?",
      inspect: "Yes… this will do, if you enjoy violence like I do, bring me blood from your enemies, and a black orb. I will make your enemies fear you in name alone.",
      inProgress: (baseName,blood,orbs) => `Bring me blood from your enemies, and a black orb. (${baseName}: ${blood}/100 Blood · ${orbs}/1 Black Orb)`,
      returnReady: "You did it? *Her wide smile reveals sharp fangs with tips like pointy glass*",
      handOverLabel: "Here's the blood, and black orb. *You hand it over to her*",
      complete: (upgName) => `A world in blood is beautiful, here's your reward: *you obtain ${upgName}*.`,
      allDone: "Don't let your guard down around me, I won't be able to help myself."
    };
    function hasGearOwnedOrEquipped(id) {
      const eqIds = new Set(Object.values(state.equipped || {}).filter(Boolean));
      return state.ownedGear.includes(id) || eqIds.has(id);
    }
    function removeGearEvenIfEquipped(id) {
      Object.keys(state.equipped).forEach(sl => {
          if (state.equipped[sl] === id) state.equipped[sl] = null;
      });
      const idx = state.ownedGear.indexOf(id);
      if (idx !== -1) state.ownedGear.splice(idx,1);
      const s = getLeaderStats();
      if (state.hp > s.maxHp) state.hp = s.maxHp;
    }
    function renderHungererStart() {
      const hasTome = (state.inventory.tome_of_new_beginnings || 0) > 0;
      const canResetWithTome = hasTome && (!!state.playerClass || Object.keys(state.talents || {}).length > 0);
      const makeTomeChoice = () => ({
          label: "📘 Use Tome of New Beginnings (Reset Class & Talents)",
          primary: true,
          action: () => {
            setDialogue({
                name: "Kael the Hungerer",
                art: ART.rmNpcHungerer,
                text: "A Tome of New Beginnings… Hand it over and I will sever your current path, returning every Talent Point so you may choose a new Class.",
                choices: [
                  {
                    label: "Confirm Reset (Consumes 1 Tome)",
                    primary: true,
                    action: () => {
                      if ((state.inventory.tome_of_new_beginnings || 0) <= 0) return renderHungererStart();
                      state.inventory.tome_of_new_beginnings -= 1;
                      state.playerClass = null;
                      state.talents = {};
                      state.worldRageStacks = 0;
                      state.worldRageUntil = 0;
                      const maxT = getMaxTurns();
                      if (state.turns > maxT) state.turns = maxT;
                      saveRpgStateLocally(true);
                      syncLeaderToSupabase();
                      if (window.syncTalentsNavAndBadge) window.syncTalentsNavAndBadge();
                      if (window.syncHomeAndBannerFromWorld) window.syncHomeAndBannerFromWorld();
                      if (window.showDashMsg) window.showDashMsg("📘 Class & Talents reset! Open the glowing Talents tab to pick a new Class.","success");
                      setNotice("Class & Talents reset! Open the Talents tab to choose your new path.");
                      setDialogue({
                          name: "Kael the Hungerer",
                          art: ART.rmNpcHungerer,
                          text: "It is done. Your old path is ash. Open your Talents tab and carve a new fate.",
                          choices: [{label: "Leave",primary: true,action: closeDialogue }]
                      });
                    }
                  },
                  {label: "Never mind",action: renderHungererStart }
                ]
            });
          }
      });
      const allCompleted = BLOOD_HUNGER_PIECES.every(p => state.quests[p.questKey] === "completed");
      if (allCompleted) {
        const doneChoices = [];
        if (canResetWithTome) doneChoices.push(makeTomeChoice());
        doneChoices.push({label: "Leave",action: closeDialogue });
        return setDialogue({
            name: "Kael the Hungerer",
            art: ART.rmNpcHungerer,
            text: HUNGERER_VOICELINES.allDone,
            choices: doneChoices
        });
      }
      const blood = state.inventory.pvp_blood || 0;
      const orbs = state.inventory.black_orb || 0;
      const activePiece = BLOOD_HUNGER_PIECES.find(p => state.quests[p.questKey] === "active");
      if (activePiece) {
        const ready = blood >= 100 && orbs >= 1;
        if (ready) {
          return setDialogue({
              name: "Kael the Hungerer",
              art: ART.rmNpcHungerer,
              text: HUNGERER_VOICELINES.returnReady,
              choices: [
                {
                  label: `${HUNGERER_VOICELINES.handOverLabel} (+500 XP, +650 ♛)`,
                  primary: true,
                  quest: true,
                  action: () => {
                    state.inventory.pvp_blood -= 100;
                    state.inventory.black_orb -= 1;
                    state.quests[activePiece.questKey] = "completed";
                    const added = addGearDrop(activePiece.upgId,false);
                    if (!added) {
                      state.inventory.pvp_blood += 100;
                      state.inventory.black_orb += 1;
                      state.quests[activePiece.questKey] = "active";
                      setNotice("Inventory full! Free a slot before claiming your reward.");
                      renderHungererStart();
                      return;
                    }
                    awardQuestRewards("red_mountains",activePiece.upgName);
                    saveRpgStateLocally(true);
                    setNotice(`Obtained ${activePiece.upgName}! (+500 XP, +650 ♛)`);
                    setDialogue({
                        name: "Kael the Hungerer",
                        art: ART.rmNpcHungerer,
                        text: HUNGERER_VOICELINES.complete(activePiece.upgName),
                        choices: [{label: "Continue",primary: true,action: renderHungererStart }]
                    });
                  }
                },
                {label: "Leave",action: closeDialogue }
              ]
          });
        }
        const ipChoices = [];
        if (canResetWithTome) ipChoices.push(makeTomeChoice());
        ipChoices.push({label: "Leave",action: closeDialogue });
        return setDialogue({
            name: "Kael the Hungerer",
            art: ART.rmNpcHungerer,
            text: HUNGERER_VOICELINES.inProgress(activePiece.baseName,blood,orbs),
            choices: ipChoices
        });
      }
      const choices = [];
      BLOOD_HUNGER_PIECES.forEach(p => {
          const qst = state.quests[p.questKey] || "not_started";
          if (qst !== "completed" && hasGearOwnedOrEquipped(p.baseId)) {
            choices.push({
                label: p.offerLabel,
                primary: true,
                quest: true,
                action: () => {
                  setDialogue({
                      name: "Kael the Hungerer",
                      art: ART.rmNpcHungerer,
                      text: HUNGERER_VOICELINES.inspect,
                      choices: [
                        {
                          label: `Accept quest (${p.baseName} · 100 Blood & 1 Black Orb · +500 XP, +650 ♛)`,
                          primary: true,
                          quest: true,
                          action: () => {
                            removeGearEvenIfEquipped(p.baseId);
                            state.quests[p.questKey] = "active";
                            saveRpgStateLocally(true);
                            setNotice(`Quest accepted: Bring 100 Blood from PvP and 1 Black Orb for ${p.upgName} (+500 XP, +650 ♛).`);
                            closeDialogue();
                          }
                        },
                        {label: "Never mind",action: renderHungererStart }
                      ]
                  });
                }
            });
          }
      });
      if (canResetWithTome) choices.push(makeTomeChoice());
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Kael the Hungerer",
          art: ART.rmNpcHungerer,
          text: HUNGERER_VOICELINES.greeting,
          choices
      });
    }
    function onPvpMatchComplete(info = {}) {
      const notes = [];
      const allCompleted = BLOOD_HUNGER_PIECES.every(p => state.quests[p.questKey] === "completed");
      if (!allCompleted) {
        const eligible = BLOOD_HUNGER_PIECES.filter(p => {
            const qst = state.quests[p.questKey] || "not_started";
            return qst !== "active" && qst !== "completed" && !hasGearOwnedOrEquipped(p.baseId) && !hasGearOwnedOrEquipped(p.upgId);
        });
        if (eligible.length > 0 && Math.random() < 0.25) {
          const pick = eligible[Math.floor(Math.random() * eligible.length)];
          if (addGearDrop(pick.baseId,false)) {
            notes.push(`🩸 On your way back from the match, you found: ${pick.baseName}!`);
          } else {
            notes.push(`🩸 You spotted a ${pick.baseName} on your way back, but your inventory was full!`);
          }
        }
      }
      const hasActiveBhQuest = BLOOD_HUNGER_PIECES.some(p => state.quests[p.questKey] === "active");
      if (hasActiveBhQuest) {
        const c = Math.max(0,Math.min(100,Number(info.closenessPct ?? 50)));
        const bloodGain = Math.min(40,Math.max(20,Math.round(20 + (c / 100) * 20)));
        if (addBagDrop("pvp_blood",bloodGain)) {
          notes.push(`🩸 Collected +${bloodGain} Blood (${state.inventory.pvp_blood || 0}/100)!`);
        }
      }
      if (notes.length > 0) {
        render();
        saveRpgStateLocally(true);
      }
      return {notes };
    }
    function renderKaelStart() {
      if (state.quests.kael === "completed") {
        return setDialogue({name: "Scout Kael",art: ART.rmNpcKael,text: "The foothills are calmer thanks to you. Watch your step near the Ashen Warlord's bastion.",choices: [{label: "Leave",action: closeDialogue }] });
      }
      if (state.quests.kael === "not_started") {
        return setDialogue({
            name: "Scout Kael",art: ART.rmNpcKael,
            text: "Ash Hounds and Basalt Imps have overrun the lower ridge. Bring me 6 Ash Cores and I'll arm you with a Cinder Fang Blade.",
            choices: [
              {label: "Accept Quest: Clear the Foothills (6 Ash Cores · +500 XP, +650 ♛)",primary: true,quest: true,action: () => {state.quests.kael = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Scout Kael — Clear the Foothills (+500 XP, +650 ♛).");closeDialogue();} },
              {label: "Leave",action: closeDialogue }
            ]
        });
      }
      const have = state.inventory.ash_core || 0;
      setDialogue({
          name: "Scout Kael",art: ART.rmNpcKael,
          text: have >= 6 ? "You brought all 6 Ash Cores! Take this Cinder Fang Blade, +500 XP, and 650 ♛." : `Still hunting? I need 6 Ash Cores from Ash Hounds or Basalt Imps (${have}/6).`,
          choices: have >= 6 ? [
            {label: "Complete Quest (+500 XP, +650 ♛, Cinder Fang Blade)",primary: true,quest: true,action: () => {
                state.inventory.ash_core -= 6;
                state.quests.kael = "completed";
                awardQuestRewards("red_mountains","Scout Kael");
                addGearDrop("cinder_fang_blade",false,{allowOverflow: true });
                saveRpgStateLocally(true);
                setNotice("Completed Scout Kael's quest! +500 XP, +650 ♛ & Cinder Fang Blade.");
                closeDialogue();
              } }
          ] : [{label: "Leave",action: closeDialogue }]
      });
    }
    function renderVexaStart() {
      if (state.quests.vexa === "completed") {
        return setDialogue({name: "Pyromancer Vexa",art: ART.rmNpcVexa,text: "With those Ember Tomes sealed, the Cinder Drake's servants lose their grip on the ridge.",choices: [{label: "Leave",action: closeDialogue }] });
      }
      if (state.quests.vexa === "not_started") {
        return setDialogue({
            name: "Pyromancer Vexa",art: ART.rmNpcVexa,
            text: "The Cinder Cultists carry forbidden Ember Tomes to feed the upper caldera. Recover 5 Ember Tomes and the Ashen Mantle is yours.",
            choices: [
              {label: "Accept Quest: Forbidden Embers (5 Ember Tomes · +500 XP, +650 ♛)",primary: true,quest: true,action: () => {state.quests.vexa = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Pyromancer Vexa — Forbidden Embers (+500 XP, +650 ♛).");closeDialogue();} },
              {label: "Leave",action: closeDialogue }
            ]
        });
      }
      const have = state.inventory.ember_tome || 0;
      setDialogue({
          name: "Pyromancer Vexa",art: ART.rmNpcVexa,
          text: have >= 5 ? "Magnificent! All 5 Ember Tomes are accounted for. Claim the Ashen Mantle, +500 XP, and 650 ♛." : `Defeat Cinder Cultists to recover 5 Ember Tomes (${have}/5).`,
          choices: have >= 5 ? [
            {label: "Complete Quest (+500 XP, +650 ♛, Ashen Mantle)",primary: true,quest: true,action: () => {
                state.inventory.ember_tome -= 5;
                state.quests.vexa = "completed";
                awardQuestRewards("red_mountains","Pyromancer Vexa");
                addGearDrop("ashen_mantle",false,{allowOverflow: true });
                saveRpgStateLocally(true);
                setNotice("Completed Pyromancer Vexa's quest! +500 XP, +650 ♛ & Ashen Mantle.");
                closeDialogue();
              } }
          ] : [{label: "Leave",action: closeDialogue }]
      });
    }
    function renderDorinStart() {
      if (state.quests.dorin === "completed") {
        return setDialogue({name: "Forgemaster Dorin",art: ART.rmNpcDorin,text: "Fine steel and volcanic stone—nothing beats obsidian tempering! Good luck against the Magma Golem.",choices: [{label: "Leave",action: closeDialogue }] });
      }
      if (state.quests.dorin === "not_started") {
        return setDialogue({
            name: "Forgemaster Dorin",art: ART.rmNpcDorin,
            text: "Need boots that won't melt on the Lava Shelf? Bring me 6 Obsidian Plate Shards from Magma Beetles or Obsidian Sentinels.",
            choices: [
              {label: "Accept Quest: Obsidian Tempering (6 Obsidian Plate Shards · +500 XP, +650 ♛)",primary: true,quest: true,action: () => {state.quests.dorin = "active";saveRpgStateLocally(true);setNotice("Quest accepted: Forgemaster Dorin — Obsidian Tempering (+500 XP, +650 ♛).");closeDialogue();} },
              {label: "Leave",action: closeDialogue }
            ]
        });
      }
      const have = state.inventory.obsidian_plate_shard || 0;
      setDialogue({
          name: "Forgemaster Dorin",art: ART.rmNpcDorin,
          text: have >= 6 ? "Pure volcanic obsidian! Here are your Volcanic Greaves, +500 XP, and 650 ♛." : `Bring me 6 Obsidian Plate Shards from Magma Beetles or Obsidian Sentinels (${have}/6).`,
          choices: have >= 6 ? [
            {label: "Complete Quest (+500 XP, +650 ♛, Volcanic Greaves)",primary: true,quest: true,action: () => {
                state.inventory.obsidian_plate_shard -= 6;
                state.quests.dorin = "completed";
                awardQuestRewards("red_mountains","Forgemaster Dorin");
                addGearDrop("volcanic_greaves",false,{allowOverflow: true });
                saveRpgStateLocally(true);
                setNotice("Completed Forgemaster Dorin's quest! +500 XP, +650 ♛ & Volcanic Greaves.");
                closeDialogue();
              } }
          ] : [{label: "Leave",action: closeDialogue }]
      });
    }
    function renderMaataStart() {
      if (state.maataDefeated || state.quests.maata === "completed") {
        setDialogue({
            name: "Abandoned Encampment",
            text: "Khan Maata is gone.",
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      if (state.quests.maata === "active") {
        const killedTroll = (state.raidKills.mossback_troll || 0) > 0;
        const killedMummy = (state.raidKills.ruul_the_mummy || 0) > 0;
        const venomCount = state.inventory.scorpion_venom || 0;
        const ready = killedTroll && killedMummy && venomCount >= 5;
        if (ready) {
          setDialogue({
              name: "Khan Maata",
              text: "I can't believe it, he got them before us.",
              choices: [{
                  label: "It was a close call my lord, some tea?",
                  primary: true,
                  quest: true,
                  action: () => setDialogue({
                      name: "Khan Maata",
                      text: "Thank you squire, I need this to calm myself.",
                      choices: [{
                          label: "Serve the poisoned tea (+350 XP, +600 ♛ & Dunes Epic)",
                          primary: true,
                          quest: true,
                          action: () => {
                            state.inventory.scorpion_venom = Math.max(0,state.inventory.scorpion_venom - 5);
                            state.quests.maata = "completed";
                            state.maataDefeated = true;
                            const epics = ["vulture_chestplate","skull_of_bones"];
                            const pool = epics.filter(id => !state.ownedGear.includes(id));
                            const rewardId = (pool.length ? pool : epics)[Math.floor(Math.random() * (pool.length ? pool.length : epics.length))];
                            const granted = addGearDrop(rewardId,false,{allowOverflow: true });
                            awardQuestRewards("dunes","Khan Maata");
                            saveRpgStateLocally(true);
                            setNotice(`Khan Maata defeated! +350 XP, +600 ♛${granted ? ` & ${ITEMS[rewardId].name}!` : " (all Dunes Epics already owned)."}`);
                            setDialogue({
                                name: "Khan Maata",
                                text: "*Khan Maata falls off his horse, his men run to help him while you scurry away*",
                                choices: [{label: "Leave quickly",primary: true,action: closeDialogue }]
                            });
                          }
                      }]
                  })
              }]
          });
          return;
        }
        setDialogue({
            name: "Khan Maata",
            text: `Have you dealt with the threats yet, soldier? (Mosshide Troll: ${killedTroll ? "Defeated" : "0/1"} · Ruul the Mummy: ${killedMummy ? "Defeated" : "0/1"} · Scorpion Venom: ${venomCount}/5)`,
            choices: [{label: "Not yet, my lord.",action: closeDialogue }]
        });
        return;
      }
      setDialogue({
          name: "Khan Maata",
          text: "Hey there, yes you!",
          choices: [{
              label: "Excuse me?",
              primary: true,
              quest: true,
              action: () => setDialogue({
                  name: "Khan Maata",
                  text: "You must be the new soldier I was told about, my army grows bigger by the day. Currently two large threats occupy my desert, we'll kill them and take their ingredients to make ourselves strong before the new lord comes and does it before us. Go join the army now Soldier.",
                  choices: [{
                      label: "Uhm…ok, my lord!",
                      primary: true,
                      quest: true,
                      action: () => {
                        state.quests.maata = "active";
                        saveRpgStateLocally(true);
                        setNotice("Khan Maata's quest started: Defeat Mosshide Troll & Ruul the Mummy, and gather 5 Scorpion Venom (+350 XP, +600 ♛ & Dunes Epic).");
                        setDialogue({
                            name: "Khan Maata",
                            text: "*you think to yourself* I gotta finish these raids before this guy does, I'll gather some venom from the nearby scorpions and take this guy out after*",
                            choices: [{label: "Move out",primary: true,action: closeDialogue }]
                        });
                      }
                  }]
              })
          }]
      });
    }
    function getAnimalPeltCount() {
      return (state.inventory.hyena_pelt || 0) + (state.inventory.wolf_pelt || 0);
    }
    function consumeAnimalPelts(needed) {
      let rem = needed;
      const takeHyena = Math.min(state.inventory.hyena_pelt || 0,rem);
      state.inventory.hyena_pelt -= takeHyena;
      rem -= takeHyena;
      if (rem > 0) {
        const takeWolf = Math.min(state.inventory.wolf_pelt || 0,rem);
        state.inventory.wolf_pelt -= takeWolf;
      }
    }
    function renderParisinDunesStart() {
      const now = Date.now();
      if (now < state.parisinVanishedUntil) {
        setDialogue({
            name: "Parisin (Vanished)",
            text: `Parisin vanished for 10 seconds! Returns in ~${Math.ceil((state.parisinVanishedUntil - now) / 1000)}s.`,
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      const attackChoice = {
        label: "Attack",
        danger: true,
        action: () => {
          state.parisinVanishedUntil = Date.now() + 10000;
          setNotice("Parisin vanished for 10 seconds!");
          closeDialogue();
        }
      };
      if (state.quests.parisinDunes === "completed" || state.quests.parisinDunes === "summoned" || state.parisinDunesCompleted) {
        if (state.serpentSummoned) {
          setDialogue({
              name: "Parisin",
              text: "It is done, take one step to the east.",
              choices: [{label: "Leave",action: closeDialogue },attackChoice]
          });
        } else {
          setDialogue({
              name: "Parisin",
              text: "The Serpent of the Sands has already answered my call. No further summons are needed.",
              choices: [{label: "Leave",action: closeDialogue }]
          });
        }
        return;
      }
      if (state.quests.parisinDunes === "active") {
        if (state.serpentSummoned) {
          setDialogue({
              name: "Parisin",
              text: "It is done, take one step to the east.",
              choices: [
                {label: "Leave",action: closeDialogue },
                attackChoice
              ]
          });
          return;
        }
        const pelts = getAnimalPeltCount();
        const teeth = state.inventory.jagged_teeth || 0;
        const hearts = state.inventory.vulture_heart || 0;
        const hasAll = pelts >= 2 && teeth >= 2 && hearts >= 2;
        const choices = [];
        if (hasAll) {
          choices.push({
              label: "Deliver goods & Summon Serpent (+350 XP, +600 ♛)",
              primary: true,
              quest: true,
              action: () => {
                consumeAnimalPelts(2);
                state.inventory.jagged_teeth -= 2;
                state.inventory.vulture_heart -= 2;
                state.serpentSummoned = true;state.parisinDunesCompleted = true;state.quests.parisinDunes = "summoned";delete state.tileEnemyQueues["dunes:2,7"];
                awardQuestRewards("dunes","Parisin: Serpent of the Sands");
                saveRpgStateLocally(true);
                setNotice("Serpent of the Sands summoned one step to the east! (+350 XP, +600 ♛)");
                setDialogue({
                    name: "Parisin",
                    text: "It is done, take one step to the east.",
                    choices: [{label: "Head east",primary: true,action: closeDialogue }]
                });
              }
          });
        }
        choices.push(attackChoice);
        choices.push({label: "Leave",action: closeDialogue });
        setDialogue({
            name: "Parisin",
            text: `Back so soon, got the goods? (Animal Pelts ${pelts}/2 · Jagged Teeth ${teeth}/2 · Vulture Hearts ${hearts}/2)`,
            choices
        });
        return;
      }
      if (state.quests.parisinDunes === "declined") {
        setDialogue({
            name: "Parisin",
            text: "Changed your mind about the serpent of the sands? Are you in?",
            choices: [
              {
                label: "Yes (Start Quest · +350 XP, +600 ♛)",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.parisinDunes = "active";
                  saveRpgStateLocally(true);
                  setNotice("Parisin's Dunes quest started: 2 Animal Pelts, 2 Jagged Teeth, 2 Vulture Hearts (+350 XP, +600 ♛).");
                  setDialogue({
                      name: "Parisin",
                      text: "Teehee! *he claps his hands together* Give me 2 animal pelt and 2 jagged teeth and 2 vulture hearts. And I'll summon the serpent for you.",
                      choices: [{label: "I'll get them.",primary: true,action: closeDialogue }]
                  });
                }
              },
              {
                label: "No",
                action: () => setDialogue({
                    name: "Parisin",
                    text: "Well then, tell no one of the serpent, come back if you change your mind.",
                    choices: [{label: "Leave",action: closeDialogue }]
                })
              },
              attackChoice
            ]
        });
        return;
      }
      const opener = state.parisinCompletedCount > 0
      ? "Ohh! We meet again strong stranger, I trust you still have the bubble blood on you?"
      : "Hey there stranger, could I interest you in helping me with some difficult murder?";
      setDialogue({
          name: "Parisin",
          text: opener,
          choices: [
            {
              label: state.parisinCompletedCount > 0 ? "What do you need it for?" : "Go on…",
              primary: true,
              quest: true,
              action: () => setDialogue({
                  name: "Parisin",
                  text: "I need some bubble blood to summon a creature that is incredibly difficult to find, but it's here, I feel it. *he shivers* It's called the serpent of the sands, and it's very deadly and poisonous. Are you in?",
                  choices: [
                    {
                      label: "Yes (Start Quest · +350 XP, +600 ♛)",
                      primary: true,
                      quest: true,
                      action: () => {
                        state.quests.parisinDunes = "active";
                        saveRpgStateLocally(true);
                        setNotice("Parisin's Dunes quest started: 2 Animal Pelts, 2 Jagged Teeth, 2 Vulture Hearts (+350 XP, +600 ♛).");
                        setDialogue({
                            name: "Parisin",
                            text: "Teehee! *he claps his hands together* Give me 2 animal pelt and 2 jagged teeth and 2 vulture hearts. And I'll summon the serpent for you.",
                            choices: [{label: "Got it.",primary: true,action: closeDialogue }]
                        });
                      }
                    },
                    {
                      label: "No",
                      action: () => {
                        state.quests.parisinDunes = "declined";
                        setDialogue({
                            name: "Parisin",
                            text: "Well then, tell no one of the serpent, come back if you change your mind.",
                            choices: [{label: "Leave",action: closeDialogue }]
                        });
                      }
                    },
                    attackChoice
                  ]
              })
            },
            attackChoice,
            {label: "Leave",action: closeDialogue }
          ]
      });
    }

    function renderLucinaStart() {
      if (state.quests.lucina === "completed") {
        return setDialogue({
            name: "Lucina the Dryad",
            img: ART.npcLucina,
            text: "The swamp breathes easier now. Thank you for driving back the invading creatures, traveler.",
            choices: [{label: "Leave",action: closeDialogue }]
        });
      }
      if (state.quests.lucina === "not_started") {
        return setDialogue({
            name: "Lucina the Dryad",
            img: ART.npcLucina,
            text: "Hey there, could you help me clear the swamps of invading species?",
            choices: [
              {
                label: "I'll help clear the Swamplands (Kill 100 enemies · +1,500 XP, +2,500 ♛)",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.lucina = "active";
                  state.swampKills = state.swampKills || 0;
                  saveRpgStateLocally(true);
                  setNotice("Quest accepted: Lucina the Dryad — Clear 100 Swamplands enemies (+1,500 XP, +2,500 ♛).");
                  closeDialogue();
                }
              },
              {label: "Not right now",action: closeDialogue }
            ]
        });
      }
      const kills = state.swampKills || 0;
      const ready = kills >= 100;
      setDialogue({
          name: "Lucina the Dryad",
          img: ART.npcLucina,
          text: ready
          ? "You cleared all 100 invading creatures from the Swamplands! Accept these gems, potions, and the gratitude of the marsh."
          : `The invading Giant Beetles, Zombie Soldiers, and Fiery Oozes still overrun the mire. (${kills}/100 defeated)`,
          choices: ready ? [
            {
              label: "Complete Quest (+1,500 XP, +2,500 ♛, 15 Gems, 12 Potions)",
              primary: true,
              quest: true,
              action: () => {
                state.quests.lucina = "completed";
                awardQuestRewards("swamplands","Lucina");
                addBagDrop("white_gem",5,{allowOverflow: true });
                addBagDrop("blue_crystal",5,{allowOverflow: true });
                addBagDrop("black_orb",5,{allowOverflow: true });
                addBagDrop("full_health_potion",4,{allowOverflow: true });
                addBagDrop("turn_potion",4,{allowOverflow: true });
                addBagDrop("block_potion",4,{allowOverflow: true });
                saveRpgStateLocally(true);
                setNotice("Completed Lucina's quest! +1,500 XP, +2,500 ♛, 5 White Gems, 5 Blue Crystals, 5 Black Orbs, 4 Full HP, 4 Turn & 4 Block Potions!");
                closeDialogue();
              }
            }
          ] : [{label: "I'll keep hunting",action: closeDialogue }]
      });
    }
    function renderArodStart() {
      const killedGolem = (state.raidKills.magma_golem || 0) > 0;
      const killedDrake = (state.raidKills.cinder_drake || 0) > 0;
      const allHardDead = killedGolem && killedDrake;
      if (state.quests.arod === "not_started") {
        return setDialogue({
            name: "Arod the Grey",
            img: ART.npcArod,
            text: "There are dangers lurking, but there are even greater dangers beyond stranger, I've seen what you've accomplished so far, defeated all the hard bosses and I'll give you an even greater challenge.",
            choices: [
              {
                label: "Accept Quest: Vanquish All Hard Bosses (Magma Golem & Cinder Drake · +1,500 XP, +2,500 ♛)",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.arod = "active";
                  saveRpgStateLocally(true);
                  setNotice("Quest accepted: Arod the Grey — Defeat Magma Golem & Cinder Drake (+1,500 XP, +2,500 ♛).");
                  if (allHardDead) return renderArodStart();
                  closeDialogue();
                }
              },
              {label: "Leave",action: closeDialogue }
            ]
        });
      }
      if (state.quests.arod === "active") {
        if (allHardDead) {
          return setDialogue({
              name: "Arod the Grey",
              img: ART.npcArod,
              text: "Both the Magma Golem and the Cinder Drake have fallen by your hand. You are ready for the Everflame. Bring me a Spectral Eye whenever you wish to summon Sir Grumdor the Everflame atop the northern altar (1,1).",
              choices: [
                {
                  label: "Complete Quest (+1,500 XP, +2,500 ♛ · Unlock Sir Grumdor Summoning)",
                  primary: true,
                  quest: true,
                  action: () => {
                    state.quests.arod = "completed";
                    awardQuestRewards("swamplands","Arod");
                    discoverRaid("sir_grumdor");
                    saveRpgStateLocally(true);
                    setNotice("Completed Arod the Grey's quest! (+1,500 XP, +2,500 ♛) You can now summon Sir Grumdor the Everflame with 1 Spectral Eye.");
                    renderArodStart();
                  }
                }
              ]
          });
        }
        return setDialogue({
            name: "Arod the Grey",
            img: ART.npcArod,
            text: `Defeat both Hard Raid Bosses in the Red Mountains before facing the Everflame. (Magma Golem: ${killedGolem ? "Defeated" : "0/1"} · Cinder Drake: ${killedDrake ? "Defeated" : "0/1"})`,
            choices: [{label: "I'll return once they fall",action: closeDialogue }]
        });
      }
      const eyes = state.inventory.relic_spectral_eye || 0;
      const choices = [];
      if (state.grumdorSummoned) {
        choices.push({label: "Head to the Altar of the Everflame (1,1)",primary: true,action: closeDialogue });
      } else if (eyes >= 1) {
        choices.push({
            label: `Summon Sir Grumdor the Everflame (Uses 1 Spectral Eye · ${eyes} owned)`,
            primary: true,
            quest: true,
            action: () => {
              if ((state.inventory.relic_spectral_eye || 0) < 1) return renderArodStart();
              state.inventory.relic_spectral_eye -= 1;
              state.grumdorSummoned = true;
              discoverRaid("sir_grumdor");
              saveRpgStateLocally(true);
              setNotice("🔥 Sir Grumdor the Everflame has been summoned at the Altar of the Everflame (1,1)! (Weak to Frost · 50T Extreme Raid)");
              setDialogue({
                  name: "Arod the Grey",
                  img: ART.npcArod,
                  text: "The altar blazes to the north-west (1,1)! Sir Grumdor the Everflame awaits. Bring Frost weapons and sturdy Fire defense—he burns twice as fierce as any Hard Boss.",
                  choices: [{label: "To the Altar!",primary: true,action: closeDialogue }]
              });
            }
        });
      } else {
        choices.push({label: "Requires 1 Spectral Eye (Mire Wraith drop) to summon",action: closeDialogue });
      }
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Arod the Grey",
          img: ART.npcArod,
          text: state.grumdorSummoned
          ? "Sir Grumdor the Everflame already awaits you at the north-west altar (1,1). Gather your raid party!"
          : `Bring me 1 Spectral Eye (${eyes}/1) and I will tear open the veil to summon Sir Grumdor the Everflame at (1,1).`,
          choices
      });
    }

    function renderFardarStart() {
      if (!state.fardarSeenIntro) {
        setDialogue({
            name: "Smith Fardar",
            text: "*You approach a large man hammering the anvil, the clinks and clanks ring loud*",
            choices: [{
                label: "Hello?",
                primary: true,
                quest: true,
                action: () => setDialogue({
                    name: "Smith Fardar",
                    text: "Hmm?",
                    choices: [{
                        label: "I see you're a smith.",
                        primary: true,
                        quest: true,
                        action: () => setDialogue({
                            name: "Smith Fardar",
                            text: "I am.",
                            choices: [{
                                label: "Could I bother you for any service?",
                                primary: true,
                                quest: true,
                                action: () => setDialogue({
                                    name: "Smith Fardar",
                                    text: "I was a smith a few days ago, but a few days ago the centaurs and sand goblins raided my village. I used all my gems and metal rearming the town so they can stand against the next attack.",
                                    choices: [{
                                        label: "That's horrible",
                                        primary: true,
                                        quest: true,
                                        action: () => {
                                          state.fardarSeenIntro = true;
                                          setDialogue({
                                              name: "Smith Fardar",
                                              text: "It was, you should never let your guard down in the dunes.",
                                              choices: [{label: "Continue",primary: true,quest: true,action: renderFardarMenu }]
                                          });
                                        }
                                    }]
                                })
                            }]
                        })
                    }]
                })
            }]
        });
        return;
      }
      renderFardarMenu();
    }
    const FARDAR_MAX_UPG = 5;
    const FARDAR_GEM_COSTS = {1: 2,2: 4,3: 6,4: 9,5: 12 };
    const FARDAR_STEEL_COSTS = {1: 5,2: 10,3: 20,4: 35,5: 55 };
    function performFardarUpgrade(slotKey,useFree) {
      const itemId = state.equipped[slotKey];
      const slotLabel = slotKey === "mainHand" ? "Main Hand" : (slotKey === "offHand" ? "Off Hand" : "Necklace");
      if (!itemId || !ITEMS[itemId]) {
        setNotice(`No item equipped in ${slotLabel}.`);
        renderFardarUpgradeMenu();
        return;
      }
      const curLv = state.gearUpgrades[itemId] || 0;
      if (curLv >= FARDAR_MAX_UPG) {
        setNotice(`${getEffectiveItem(itemId).name} is already at +${FARDAR_MAX_UPG} (max upgrade).`);
        renderFardarUpgradeMenu();
        return;
      }
      const nextLv = curLv + 1;
      if (slotKey === "necklace") {
        const needSteel = FARDAR_STEEL_COSTS[nextLv] || 55;
        if ((state.inventory.steel_scrap || 0) < needSteel) {
          setNotice(`You need ${needSteel} Steel Scrap to upgrade your Necklace to +${nextLv}.`);
          renderFardarUpgradeMenu();
          return;
        }
        state.inventory.steel_scrap -= needSteel;
      } else if (useFree && nextLv === 1) {
        state.fardarFreeUpgrade = false;
      } else {
        const needGem = FARDAR_GEM_COSTS[nextLv] || 12;
        if ((state.inventory.white_gem || 0) < needGem || (state.inventory.blue_crystal || 0) < needGem) {
          setNotice(`You need ${needGem} White Gems and ${needGem} Blue Crystals to upgrade to +${nextLv}.`);
          renderFardarUpgradeMenu();
          return;
        }
        state.inventory.white_gem -= needGem;
        state.inventory.blue_crystal -= needGem;
      }
      state.gearUpgrades[itemId] = nextLv;
      const upgItem = getEffectiveItem(itemId);
      saveRpgStateLocally(true);
      setNotice(`Upgraded ${ITEMS[itemId].name} to ${upgItem.name}! (+2 to all stats per level, total +${nextLv * 2})`);
      if (window.showDashMsg) window.showDashMsg(`Smith Fardar forged ${upgItem.name}!`,"success");
      setDialogue({
          name: "Smith Fardar",
          text: `*CLANG! CLANG!* Fine work! Your ${upgItem.name} (+${nextLv * 2} stats) is ready for battle.`,
          choices: [
            {label: "Upgrade another piece",primary: true,action: renderFardarUpgradeMenu },
            {label: "Thank you, Fardar!",action: renderFardarMenu }
          ]
      });
    }
    function renderFardarUpgradeMenu() {
      const wg = state.inventory.white_gem || 0;
      const bc = state.inventory.blue_crystal || 0;
      const ss = state.inventory.steel_scrap || 0;
      const hasFree = !!state.fardarFreeUpgrade;
      const choices = [];
      [["mainHand","Main Hand"],["offHand","Off Hand"]].forEach(([sk,sName]) => {
          const id = state.equipped[sk];
          const it = id ? getEffectiveItem(id) : null;
          if (!it) return;
          const curLv = state.gearUpgrades[id] || 0;
          const icoHtml = window.renderGearIcon ? window.renderGearIcon(it,it.icon || "⚔️") : (it.icon || "⚔️");
          if (curLv >= FARDAR_MAX_UPG) {
            choices.push({
                label: `+${FARDAR_MAX_UPG}`,
                html: `<span class="fardar-upg-ico">${icoHtml}</span><span class="fardar-upg-meta"><span class="fardar-upg-lvl">+${FARDAR_MAX_UPG} MAX</span><span class="fardar-upg-cost muted">Maxed</span></span>`,
                action: () => {setNotice(`Already at max +${FARDAR_MAX_UPG}.`);render();}
            });
            return;
          }
          const nextLv = curLv + 1;
          const freeEligible = hasFree && nextLv === 1;
          const needGem = FARDAR_GEM_COSTS[nextLv] || 12;
          const canPay = freeEligible || (wg >= needGem && bc >= needGem);
          const costHtml = freeEligible
          ? `<span style="color:#7ee787">✨ FREE (+900 ♛ first time)</span>`
          : `<span>💎 ×${needGem}</span><span>🔷 ×${needGem}</span>`;
          choices.push({
              label: `+${nextLv}`,
              primary: canPay,
              html: `<span class="fardar-upg-ico">${icoHtml}</span><span class="fardar-upg-meta"><span class="fardar-upg-lvl">+${nextLv}</span><span class="fardar-upg-cost">${costHtml}</span></span>`,
              action: () => performFardarUpgrade(sk,freeEligible)
          });
      });
      const neckId = state.equipped.necklace;
      const neckIt = neckId ? getEffectiveItem(neckId) : null;
      if (neckIt) {
        const curLv = state.gearUpgrades[neckId] || 0;
        const icoHtml = window.renderGearIcon ? window.renderGearIcon(neckIt,neckIt.icon || "📿") : (neckIt.icon || "📿");
        if (curLv >= FARDAR_MAX_UPG) {
          choices.push({
              label: `+${FARDAR_MAX_UPG}`,
              html: `<span class="fardar-upg-ico">${icoHtml}</span><span class="fardar-upg-meta"><span class="fardar-upg-lvl">+${FARDAR_MAX_UPG} MAX</span><span class="fardar-upg-cost muted">Maxed</span></span>`,
              action: () => {setNotice(`Already at max +${FARDAR_MAX_UPG}.`);render();}
          });
        } else {
          const nextLv = curLv + 1;
          const needSteel = FARDAR_STEEL_COSTS[nextLv] || 55;
          choices.push({
              label: `+${nextLv}`,
              primary: ss >= needSteel,
              html: `<span class="fardar-upg-ico">${icoHtml}</span><span class="fardar-upg-meta"><span class="fardar-upg-lvl">+${nextLv}</span><span class="fardar-upg-cost"><span>🔩 ×${needSteel}</span></span></span>`,
              action: () => performFardarUpgrade("necklace",false)
          });
        }
      }
      if (!choices.length) {
        choices.push({label: "Equip a Main Hand, Off Hand, or Necklace first",action: () => renderFardarMenu() });
      }
      choices.push({label: "Back",action: renderFardarMenu });
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Smith Fardar",
          text: `💎 ${wg} · 🔷 ${bc} · 🔩 ${ss}`,
          choices
      });
    }
    function renderFardarMenu() {
      const choices = [];
      if (state.quests.fardar1 === "not_started") {
        choices.push({
            label: "I can help retrieve items from the centaur and sand goblins.",
            primary: true,
            quest: true,
            action: () => setDialogue({
                name: "Smith Fardar",
                text: "Uhm…what, you would do that? For what price?",
                choices: [{
                    label: "No price at all, I'm just helping out. (Accept Quest · +350 XP, +600 ♛)",
                    primary: true,
                    quest: true,
                    action: () => {
                      state.quests.fardar1 = "active";
                      saveRpgStateLocally(true);
                      setNotice("Fardar's quest started: 5 Small Dolls & 3 Children's Tools (+350 XP, +600 ♛, Gems & Free Upgrade).");
                      setDialogue({
                          name: "Smith Fardar",
                          text: "Hope you don't mind me saying but, that's very strange in these lands. But I won't let your kindness go to waste. A few of the children lost their toys, small dolls and a couple of childrens tools, please return them if you can.",
                          choices: [{label: "I'll bring them back.",primary: true,action: closeDialogue }]
                      });
                    }
                }]
            })
        });
      } else if (state.quests.fardar1 === "active") {
        const dolls = state.inventory.childrens_doll || 0;
        const tools = state.inventory.childrens_tool || 0;
        if (dolls >= 5 && tools >= 3) {
          choices.push({
              label: "Return the children's dolls & tools (+350 XP, +600 ♛, Gems & Free Upgrade)",
              primary: true,
              quest: true,
              action: () => {
                state.inventory.childrens_doll -= 5;
                state.inventory.childrens_tool -= 3;
                state.quests.fardar1 = "completed";
                awardQuestRewards("dunes","Smith Fardar: Lost Toys");
                state.fardarFreeUpgrade = true;
                addBagDrop("white_gem",2,{allowOverflow: true });
                addBagDrop("blue_crystal",2,{allowOverflow: true });
                saveRpgStateLocally(true);
                setNotice("Completed Fardar's quest! +350 XP, +600 ♛, 2 White Gems, 2 Blue Crystals & 1 Free Upgrade.");
                setDialogue({
                    name: "Smith Fardar",
                    text: "Thank you so much stranger, for this I'll repay you with a free upgrade, speak to me again when you get gems like these and I can help you out again too.",
                    choices: [
                      {label: "Use my free upgrade now",primary: true,quest: true,action: renderFardarUpgradeMenu },
                      {label: "Save it for later",action: renderFardarMenu }
                    ]
                });
              }
          });
        } else {
          choices.push({
              label: `Children's toys (Dolls ${dolls}/5 · Tools ${tools}/3)`,
              quest: true,
              action: () => setDialogue({
                  name: "Smith Fardar",
                  text: `The sand goblins took the small dolls (${dolls}/5) and the centaurs took the childrens tools (${tools}/3). Be careful out there.`,
                  choices: [{label: "Back",action: renderFardarMenu }]
              })
          });
        }
      }
      if (state.quests.fardar1 === "completed") {
        if (state.quests.fardar2 === "not_started" || state.quests.fardar2 === "declined") {
          choices.push({
              label: state.quests.fardar2 === "declined" ? "About that metal you needed…" : "Is there anything else you need help with?",
              primary: true,
              quest: true,
              action: () => setDialogue({
                  name: "Smith Fardar",
                  text: "I hate to ask this of you stranger, but there's another problem.",
                  choices: [{
                      label: "What is it?",
                      primary: true,
                      quest: true,
                      action: () => setDialogue({
                          name: "Smith Fardar",
                          text: "I need more metal, could you bring me some of the weapons and armor from the thieves south-east of here, I'll melt it down for the village.",
                          choices: [
                            {
                              label: "I will (Accept Quest · +350 XP, +600 ♛ & Gems)",
                              primary: true,
                              quest: true,
                              action: () => {
                                state.quests.fardar2 = "active";
                                saveRpgStateLocally(true);
                                setNotice("Fardar's quest started: bring 20 Broken Weapons & Armor (+350 XP, +600 ♛ & Gems).");
                                setDialogue({
                                    name: "Smith Fardar",
                                    text: "Thank you so much stranger",
                                    choices: [{label: "I'm on it.",primary: true,action: closeDialogue }]
                                });
                              }
                            },
                            {
                              label: "I won't",
                              action: () => {
                                state.quests.fardar2 = "declined";
                                setDialogue({
                                    name: "Smith Fardar",
                                    text: "I know im asking too much, let me know if you change your mind.",
                                    choices: [{label: "Leave",action: closeDialogue }]
                                });
                              }
                            }
                          ]
                      })
                  }]
              })
          });
        } else if (state.quests.fardar2 === "active") {
          const metal = state.inventory.thief_metal || 0;
          if (metal >= 20) {
            choices.push({
                label: "Deliver 20 pieces of stolen metal (+350 XP, +600 ♛ & Gems)",
                primary: true,
                quest: true,
                action: () => {
                  state.inventory.thief_metal -= 20;
                  state.quests.fardar2 = "completed";
                  awardQuestRewards("dunes","Smith Fardar: Stolen Metal");
                  addBagDrop("white_gem",2,{allowOverflow: true });
                  addBagDrop("blue_crystal",2,{allowOverflow: true });
                  saveRpgStateLocally(true);
                  setNotice("Completed Fardar's metal quest! +350 XP, +600 ♛, 2 White Gems & 2 Blue Crystals.");
                  setDialogue({
                      name: "Smith Fardar",
                      text: "You've saved my village twice over, stranger! Take these gems and crowns — my forge is always open to you.",
                      choices: [{label: "Glad to help, Fardar.",primary: true,action: renderFardarMenu }]
                  });
                }
            });
          } else {
            choices.push({
                label: `Stolen metal from thieves (${metal}/20)`,
                quest: true,
                action: () => setDialogue({
                    name: "Smith Fardar",
                    text: `Bring me 20 pieces of broken weapons or armor from the thieves to the south-east (${metal}/20).`,
                    choices: [{label: "Back",action: renderFardarMenu }]
                })
            });
          }
        }
      }
      choices.push({
          label: state.fardarFreeUpgrade ? "Can you upgrade my gear? (FREE upgrade ready!)" : "Can you upgrade my gear?",
          primary: state.fardarFreeUpgrade && choices.length === 0,
          action: renderFardarUpgradeMenu
      });
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Smith Fardar",
          text: "Good to see you again, traveler. What can this old smith do for you?",
          choices
      });
    }
    function recordDiscoveredGear(id) {
      if (!id || !ITEMS[id]) return;
      if (!Array.isArray(state.discoveredGear)) state.discoveredGear = [];
      if (!state.discoveredGear.includes(id)) state.discoveredGear.push(id);
    }
    function syncDiscoveredGearBackfill() {
      if (!Array.isArray(state.discoveredGear)) state.discoveredGear = [];
      (state.ownedGear || []).forEach(recordDiscoveredGear);
      Object.values(state.equipped || {}).forEach(recordDiscoveredGear);
      if (typeof BLOOD_HUNGER_PIECES !== "undefined") {
        BLOOD_HUNGER_PIECES.forEach(p => {
            const qst = state.quests && state.quests[p.questKey];
            if (qst === "active" || qst === "completed") recordDiscoveredGear(p.baseId);
            if (qst === "completed") recordDiscoveredGear(p.upgId);
        });
      }
    }
    function getWikiProgress() {
      syncDiscoveredGearBackfill();
      const q = state.quests || {};
      const questDoneChecks = [
        q.glenn === "completed",
        q.glennDelivery === "completed",
        q.glennHelm === "completed",
        q.parisin === "completed" || q.parisin === "summoned" || (state.parisinCompletedCount || 0) > 0,
        q.jom === "completed",
        q.marf === "completed" || !!state.marfUnlocked,
        q.maata === "completed" || !!state.maataDefeated,
        q.parisinDunes === "completed" || !!state.parisinDunesCompleted || !!state.serpentSummoned,
        q.fardar1 === "completed",
        q.fardar2 === "completed",
        q.kael === "completed",
        q.vexa === "completed",
        q.dorin === "completed",
        q.lucina === "completed",
        q.arod === "completed",
        q.bh_club === "completed",
        q.bh_robe === "completed",
        q.bh_hood === "completed",
        q.bh_ring === "completed",
        q.mondaWater === "completed",
        q.mondaFeed === "completed",
        q.mondaScroll === "completed",
        q.mondaGhouls === "completed",
        q.gonadaIntro === "completed",
        q.kurakaBoots === "completed",
        q.kurakaGloves === "completed",
        q.kurakaShoulders === "completed",
        q.kurakaHelm === "completed",
        q.kurakaChest === "completed",
        q.arolar === "completed",
        q.dugal === "completed",
        q.tifiri1 === "completed",
        q.tifiri2 === "completed"
      ];
      const questsTotal = questDoneChecks.length;
      const questsCompleted = questDoneChecks.filter(Boolean).length;
      const itemsTotal = Object.keys(ITEMS).length;
      const itemsFound = (state.discoveredGear || []).filter(id => !!ITEMS[id]).length;
      return {questsTotal,questsCompleted,itemsTotal,itemsFound };
    }
    function getWorldQuestsSummary() {
      const out = [];
      const inv = state.inventory || {};
      if (state.quests.glenn !== "not_started") out.push({key: "glenn",zoneId: "dim_forest",ready: (inv.beetle_legs_quest || 0) >= 13,title: "Glenn: Beetle Legs",zone: "Dim Forest",status: state.quests.glenn,desc: "Bring 13 unbroken beetle legs to Glenn. Reward: +150 XP, +200 ♛ & Wooden Sword.",progress: state.quests.glenn === "active" ? `${inv.beetle_legs_quest || 0}/13 Beetle Legs` : "" });
      if (state.quests.glennDelivery && state.quests.glennDelivery !== "not_started" && state.quests.glennDelivery !== "declined") out.push({key: "glennDelivery",zoneId: state.quests.glennDelivery === "delivered" ? "dim_forest" : "thorned_crossway",ready: state.quests.glennDelivery === "delivered",title: "Glenn: Beetle Leg Delivery",zone: "Dim Forest → Crossway",status: state.quests.glennDelivery === "delivered" ? "active" : state.quests.glennDelivery,desc: (state.quests.glennDelivery === "delivered" ? "Return to Glenn in the Dim Forest for your Leather Helm." : "Bring the 13 beetle legs to Glenn's son Jom in the Thorned Crossway.") + " Reward: +150 XP, +200 ♛.",progress: state.quests.glennDelivery === "active" ? "Deliver to Jom" : (state.quests.glennDelivery === "delivered" ? "Return to Glenn" : "") });
      if (state.quests.glennHelm !== "not_started") out.push({key: "glennHelm",zoneId: "dim_forest",ready: (inv.moose_skin || 0) >= 10,title: "Glenn: Leather Helm",zone: "Dim Forest",status: state.quests.glennHelm,desc: "Bring 10 moose skins to Glenn. Reward: +150 XP, +200 ♛ & Leather Helm.",progress: state.quests.glennHelm === "active" ? `${inv.moose_skin || 0}/10 Moose Skins` : "" });
      if (state.quests.arolar && state.quests.arolar !== "not_started" && state.quests.arolar !== "declined") out.push({key: "arolar",zoneId: "dim_forest",ready: (inv.earth_core || 0) >= 1,title: "Arolar: The Earth Core",zone: "Dim Forest",status: state.quests.arolar,desc: "Slay the Ironclad Stone Construct at (5,9) and bring the Earth Core to Arolar at (5,6). Reward: +150 XP, +200 ♛ & Thorned Crossway Portal.",progress: state.quests.arolar === "active" ? `${inv.earth_core || 0}/1 Earth Core` : "" });
      if (state.quests.dugal && state.quests.dugal !== "not_started" && state.quests.dugal !== "declined") out.push({key: "dugal",zoneId: "dim_forest",ready: (state.dugalGoblinKills || 0) >= 20,title: "Dugal: A Goblin Prank",zone: "Dim Forest",status: state.quests.dugal,desc: "Defeat 20 Autumn Goblins for Dugal at (7,1). Reward: +150 XP, +200 ♛ (+200 ♛ extra if you confront Dugal).",progress: state.quests.dugal === "active" ? `${state.dugalGoblinKills || 0}/20 Autumn Goblins` : "" });
      if (state.quests.tifiri1 && state.quests.tifiri1 !== "not_started" && state.quests.tifiri1 !== "declined") out.push({key: "tifiri1",zoneId: "thorned_crossway",ready: (inv.wolf_pelt || 0) >= 10 && (inv.medium_potion || 0) >= 2,title: "Tifiri: Gathering Components",zone: "Crossway",status: state.quests.tifiri1,desc: "Bring 10 Wolf Pelts and 2 Medium Potions to Tifiri at (3,5). Reward: +250 XP, +300 ♛.",progress: state.quests.tifiri1 === "active" ? `Pelts ${inv.wolf_pelt || 0}/10 · Med Pots ${inv.medium_potion || 0}/2` : "" });
      if (state.quests.tifiri2 && state.quests.tifiri2 !== "not_started" && state.quests.tifiri2 !== "declined") out.push({key: "tifiri2",zoneId: "thorned_crossway",ready: (inv.air_core || 0) >= 1,title: "Tifiri: The Air Core",zone: "Crossway",status: state.quests.tifiri2,desc: "Slay the Tempest Wind Construct at (3,6) and bring the Air Core to Tifiri at (3,5). Reward: +400 XP, +500 ♛ & Dunes Portal.",progress: state.quests.tifiri2 === "active" ? `${inv.air_core || 0}/1 Air Core` : "" });
      if (state.quests.parisin !== "not_started") out.push({key: "parisin",zoneId: "dim_forest",ready: (inv.moose_antler || 0) >= 10 && state.quests.parisin === "active",title: "Parisin: Bubble Dragon",zone: "Dim Forest",status: state.quests.parisin === "summoned" ? "active" : state.quests.parisin,desc: "Bring 10 moose antlers to Parisin to lure the Bubble Dragon. Reward: +150 XP, +200 ♛.",progress: state.quests.parisin === "active" ? `${inv.moose_antler || 0}/10 Moose Antlers` : "Bubble Dragon summoned" });
      if (state.quests.jom !== "not_started") out.push({key: "jom",zoneId: "thorned_crossway",ready: (inv.thorned_seed || 0) >= 40,title: "Jom: Thorned Seeds",zone: "Crossway",status: state.quests.jom,desc: "Gather 40 Thorned Seeds for Jom. Reward: +250 XP, +300 ♛.",progress: state.quests.jom === "active" ? `${inv.thorned_seed || 0}/40 Thorned Seeds` : "" });
      if (state.quests.marf !== "not_started") out.push({key: "marf",zoneId: "thorned_crossway",ready: hasMarfProof(),title: "Guard Marf: Prove Your Strength",zone: "Crossway",status: state.quests.marf,desc: "Bring Wild Dragon wing pieces or Mosshide Troll hair. Reward: +400 XP, +500 ♛ & Northern Passage.",progress: state.quests.marf === "active" ? (hasMarfProof() ? "Ready to turn in" : "Defeat an Easy Raid Boss") : "" });
      if (state.quests.maata !== "not_started") out.push({key: "maata",zoneId: "dunes",ready: !!(state.raidKills.mossback_troll && state.raidKills.ruul_the_mummy && (inv.scorpion_venom || 0) >= 5),title: "Khan Maata: Desert Threats",zone: "The Dunes",status: state.quests.maata,desc: "Defeat Mosshide Troll & Ruul the Mummy, and collect 5 Scorpion Venom. Reward: +350 XP, +600 ♛ & Dunes Epic.",progress: state.quests.maata === "active" ? `Troll ${state.raidKills.mossback_troll ? "1/1" : "0/1"} · Mummy ${state.raidKills.ruul_the_mummy ? "1/1" : "0/1"} · Venom ${inv.scorpion_venom || 0}/5` : "" });
      if (state.quests.parisinDunes !== "not_started") out.push({key: "parisinDunes",zoneId: "dunes",ready: getAnimalPeltCount() >= 2 && (inv.jagged_teeth || 0) >= 2 && (inv.vulture_heart || 0) >= 2,title: "Parisin: Serpent of the Sands",zone: "The Dunes",status: state.quests.parisinDunes,desc: "Bring 2 Animal Pelts, 2 Jagged Teeth, 2 Vulture Hearts. Reward: +350 XP, +600 ♛.",progress: state.quests.parisinDunes === "active" ? `Pelts ${getAnimalPeltCount()}/2 · Teeth ${inv.jagged_teeth || 0}/2 · Hearts ${inv.vulture_heart || 0}/2` : "" });
      if (state.quests.fardar1 !== "not_started") out.push({key: "fardar1",zoneId: "dunes",ready: (inv.childrens_doll || 0) >= 5 && (inv.childrens_tool || 0) >= 3,title: "Smith Fardar: Lost Toys",zone: "The Dunes",status: state.quests.fardar1,desc: "Recover 5 Small Dolls (Sand Goblins) and 3 Children's Tools (Centaurs). Reward: +350 XP, +600 ♛, Gems & Free Upgrade.",progress: state.quests.fardar1 === "active" ? `Dolls ${inv.childrens_doll || 0}/5 · Tools ${inv.childrens_tool || 0}/3` : "" });
      if (state.quests.fardar2 !== "not_started") out.push({key: "fardar2",zoneId: "dunes",ready: (inv.thief_metal || 0) >= 20,title: "Smith Fardar: Stolen Metal",zone: "The Dunes",status: state.quests.fardar2,desc: "Bring 20 Broken Weapons & Armor from Desert Thieves. Reward: +350 XP, +600 ♛ & Gems.",progress: state.quests.fardar2 === "active" ? `${inv.thief_metal || 0}/20 Metal` : "" });
      if (state.quests.mondaWater && state.quests.mondaWater !== "not_started") out.push({key: "mondaWater",zoneId: "dunes",ready: (inv.water_pouch || 0) >= 1,title: "Monda: Find Water for the Stranger",zone: "The Dunes",status: state.quests.mondaWater,desc: "Bring 1 Water Pouch from Centaurs, Sand Goblins, or Thieves. Reward: +350 XP, +600 ♛.",progress: state.quests.mondaWater === "active" ? `${inv.water_pouch || 0}/1 Water Pouch` : "" });
      if (state.quests.mondaFeed && state.quests.mondaFeed !== "not_started") out.push({key: "mondaFeed",zoneId: "dunes",ready: (inv.scorpion_spice || 0) >= 5 && (inv.vulture_meat || 0) >= 5,title: "Monda: Feed Monda",zone: "The Dunes",status: state.quests.mondaFeed,desc: "Bring 5 Scorpion Spice & 5 Vulture Meat to Monda. Reward: +350 XP, +600 ♛.",progress: state.quests.mondaFeed === "active" ? `Spice ${inv.scorpion_spice || 0}/5 · Meat ${inv.vulture_meat || 0}/5` : "" });
      if (state.quests.mondaScroll && state.quests.mondaScroll !== "not_started") out.push({key: "mondaScroll",zoneId: "dunes",ready: (inv.home_scroll || 0) >= 1,title: "Monda: Getting Back Home",zone: "The Dunes",status: state.quests.mondaScroll,desc: "Defeat the Ashen Warlord Raid Boss to recover Monda's Kuraka Home Scroll. Reward: +350 XP, +600 ♛ & Dune Tunnels.",progress: state.quests.mondaScroll === "active" ? `${inv.home_scroll || 0}/1 Home Scroll` : "" });
      if (state.quests.mondaGhouls && state.quests.mondaGhouls !== "not_started") out.push({key: "mondaGhouls",zoneId: "dune_tunnels",ready: (state.tunnelGhoulKills || 0) >= 10,title: "Monda: Clear the Dune Tunnels",zone: "Dune Tunnels",status: state.quests.mondaGhouls,desc: "Defeat 10 Tunnel Ghouls in the Dune Tunnels and report to Monda at (8,1). Reward: +2,000 XP, +3,000 ♛.",progress: state.quests.mondaGhouls === "active" ? `${state.tunnelGhoulKills || 0}/10 Tunnel Ghouls` : "" });
      if (state.quests.gonadaIntro && state.quests.gonadaIntro !== "not_started") out.push({key: "gonadaIntro",zoneId: "dune_tunnels",ready: true,title: "Gonada: Kuraka Clan Blessing",zone: "Dune Tunnels",status: state.quests.gonadaIntro,desc: "Speak to Gonada in the northern chamber (4,0) of the Dune Tunnels. Reward: +2,000 XP, +3,000 ♛ & Kuraka Crafting.",progress: "Speak to Gonada (4,0)" });
      KURAKA_CRAFT_RECIPES.forEach(rec => {const st = state.quests[rec.qKey] || "not_started";if (st !== "not_started") out.push({key: rec.qKey,zoneId: "dune_tunnels",ready: rec.reqs.every(r => (inv[r.k] || 0) >= r.n),title: `Nailo: ${rec.title}`,zone: "Dune Tunnels",status: st,desc: `${rec.reqs.map(r => `${r.n} ${r.lbl}`).join(", ")}. Reward: +2,000 XP, +3,000 ♛ & ${ITEMS[rec.itemId].name}.`,progress: st === "active" ? rec.reqs.map(r => `${r.lbl} ${inv[r.k] || 0}/${r.n}`).join(" · ") : "" });});
      if (state.quests.kael !== "not_started") out.push({key: "kael",zoneId: "red_mountains",ready: (inv.ash_core || 0) >= 6,title: "Scout Kael: Clear the Foothills",zone: "Red Mountains",status: state.quests.kael,desc: "Bring 6 Ash Cores from Ash Hounds & Basalt Imps. Reward: +500 XP, +650 ♛ & Cinder Fang Blade.",progress: state.quests.kael === "active" ? `${inv.ash_core || 0}/6 Ash Cores` : "" });
      BLOOD_HUNGER_PIECES.forEach(p => {
          const st = state.quests[p.questKey] || "not_started";
          if (st !== "not_started") {
            out.push({
                key: p.questKey,
                zoneId: "red_mountains",
                ready: (inv.pvp_blood || 0) >= 100 && (inv.black_orb || 0) >= 1,
                title: `Kael the Hungerer: ${p.upgName}`,
                zone: "Red Mountains",
                status: st,
                desc: `Collect 100 Blood from PvP matches and 1 Black Orb to awaken ${p.baseName} into ${p.upgName}. Reward: +500 XP, +650 ♛ & ${p.upgName}.`,
                progress: st === "active" ? `${inv.pvp_blood || 0}/100 Blood · ${inv.black_orb || 0}/1 Black Orb` : ""
            });
          }
      });
      if (state.quests.vexa !== "not_started") out.push({key: "vexa",zoneId: "red_mountains",ready: (inv.ember_tome || 0) >= 5,title: "Pyromancer Vexa: Forbidden Embers",zone: "Red Mountains",status: state.quests.vexa,desc: "Recover 5 Ember Tomes from Cinder Cultists. Reward: +500 XP, +650 ♛ & Ashen Mantle.",progress: state.quests.vexa === "active" ? `${inv.ember_tome || 0}/5 Ember Tomes` : "" });
      if (state.quests.dorin !== "not_started") out.push({key: "dorin",zoneId: "red_mountains",ready: (inv.obsidian_plate_shard || 0) >= 6,title: "Forgemaster Dorin: Obsidian Tempering",zone: "Red Mountains",status: state.quests.dorin,desc: "Bring 6 Obsidian Plate Shards from Magma Beetles & Obsidian Sentinels. Reward: +500 XP, +650 ♛ & Volcanic Greaves.",progress: state.quests.dorin === "active" ? `${inv.obsidian_plate_shard || 0}/6 Shards` : "" });
      if (state.quests.lucina && state.quests.lucina !== "not_started") out.push({key: "lucina",zoneId: "swamplands",ready: (state.swampKills || 0) >= 100,title: "Lucina the Dryad: Clear the Swamplands",zone: "The Swamplands",status: state.quests.lucina,desc: "Defeat 100 invading enemies in The Swamplands. Reward: +1,500 XP, +2,500 ♛, 15 Gems & 12 Potions.",progress: state.quests.lucina === "active" ? `${state.swampKills || 0}/100 Defeated` : "" });
      if (state.quests.arod && state.quests.arod !== "not_started") out.push({key: "arod",zoneId: "swamplands",ready: (state.raidKills.magma_golem || 0) > 0 && (state.raidKills.cinder_drake || 0) > 0,title: "Arod the Grey: Challenge of the Everflame",zone: "The Swamplands",status: state.quests.arod,desc: "Defeat Magma Golem & Cinder Drake to unlock summoning Sir Grumdor the Everflame. Reward: +1,500 XP, +2,500 ♛.",progress: state.quests.arod === "active" ? `Magma Golem ${(state.raidKills.magma_golem || 0) > 0 ? "✓" : "0/1"} · Cinder Drake ${(state.raidKills.cinder_drake || 0) > 0 ? "✓" : "0/1"}` : "" });
      return out;
    }
    function renderJomStart() {
      if (state.quests.glennDelivery === "active") {
        setDialogue({
            name: "Jom",
            text: "Hi there! I see you're carrying a lot of beetle legs, my father sent you? He's been giving me these since I was a child.",
            choices: [{
                label: "He said something about frying…",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.glennDelivery = "delivered";
                  const legs = state.inventory.beetle_leg || 0;
                  let fryNote = "";
                  if (legs > 0) {
                    state.inventory.beetle_leg = 0;
                    state.inventory.fried_beetle_leg = (state.inventory.fried_beetle_leg || 0) + legs;
                    fryNote = ` (Fried ${legs} Beetle Leg${legs === 1 ? "" : "s"} into Fried Beetle Legs +30 HP each!)`;
                  }
                  saveRpgStateLocally(true);
                  setNotice(`Delivered Glenn's beetle legs to Jom! Return to Glenn for your Leather Helm.${fryNote}`);
                  setDialogue({
                      name: "Jom",
                      text: "Yes I can fry up all the beetle legs you bring me, no sweat." + (legs > 0 ? ` Here you go—fried up all ${legs} of your beetle legs fresh off the skillet!` : "") + " Tell my father I said thanks!",
                      choices: [{label: "Return to Glenn (or stay and talk)",primary: true,action: () => renderJomStart() }]
                  });
                }
            }]
        });
        return;
      }
      if (state.quests.jom === "completed") {
        const legs = state.inventory.beetle_leg || 0;
        const gLegs = state.inventory.giant_beetle_leg || 0;
        const choices = [];
        if (legs > 0) {
          choices.push({
              label: `Fry all ${legs} Beetle Leg${legs === 1 ? "" : "s"} for free (+30 HP each)`,
              primary: true,
              action: () => {
                const count = state.inventory.beetle_leg || 0;
                if (count <= 0) return closeDialogue();
                state.inventory.beetle_leg = 0;
                state.inventory.fried_beetle_leg = (state.inventory.fried_beetle_leg || 0) + count;
                saveRpgStateLocally(true);
                setNotice(`Jom fried ${count} Beetle Leg${count === 1 ? "" : "s"} into Fried Beetle Legs (+30 HP each) for free!`);
                setDialogue({
                    name: "Jom",
                    text: `Fresh off the skillet! Fried up all ${count} Beetle Leg${count === 1 ? "" : "s"} for you—on the house!`,
                    choices: [{label: "Thanks, Jom!",primary: true,action: closeDialogue }]
                });
              }
          });
        }
        if (gLegs > 0) {
          choices.push({
              label: `Fry all ${gLegs} Giant Beetle Leg${gLegs === 1 ? "" : "s"} for free (100% HP each)`,
              primary: true,
              action: () => {
                const count = state.inventory.giant_beetle_leg || 0;
                if (count <= 0) return closeDialogue();
                state.inventory.giant_beetle_leg = 0;
                state.inventory.fried_giant_beetle_leg = (state.inventory.fried_giant_beetle_leg || 0) + count;
                saveRpgStateLocally(true);
                setNotice(`Jom fried ${count} Giant Beetle Leg${count === 1 ? "" : "s"} into Fried Giant Beetle Legs (100% HP) for free!`);
                setDialogue({
                    name: "Jom",
                    text: `Whoa, those Swamp Beetle legs barely fit my skillet! Fried up all ${count} for you—restores full health, on the house!`,
                    choices: [{label: "Thanks, Jom!",primary: true,action: closeDialogue }]
                });
              }
          });
        }
        choices.push({label: "Glad to help.",action: closeDialogue });
        setDialogue({
            name: "Jom",
            text: (legs > 0 || gLegs > 0)
            ? `Thanks again for those seeds, friend! Want me to fry up your beetle legs for free?`
            : "Thanks again for those seeds, friend! Bring me any Beetle Legs (+30 HP) or Giant Beetle Legs (100% HP) and I'll fry them up for free.",
            choices
        });
        return;
      }
      if (state.quests.jom === "active") {
        if (state.inventory.thorned_seed >= 40) {
          setDialogue({
              name: "Jom",
              text: "You gathered all 40 seeds from those Thorned Vines! You really are something, friend.",
              choices: [
                {label: "Deliver 40 Thorned Seeds (+250 XP, +300 ♛)",primary: true,quest: true,action: () => {
                    state.inventory.thorned_seed -= 40;
                    state.quests.jom = "completed";
                    awardQuestRewards("crossway_jom","Jom");
                    saveRpgStateLocally(true);
                    setNotice("Completed Jom's quest! Delivered 40 Thorned Seeds (+250 XP, +300 ♛).");
                    setDialogue({
                        name: "Jom",
                        text: "Thank you so much! Stop by anytime you need a breather on the road.",
                        choices: [{label: "Close",primary: true,action: closeDialogue }]
                    });
                }},
                {label: "Leave",action: closeDialogue }
              ]
          });
        } else {
          setDialogue({
              name: "Jom",
              text: `How's the seed hunting going? I need 40 seeds from the Thorned Vines down the road (${state.inventory.thorned_seed}/40). Be careful of the wolves!`,
              choices: [{label: "I'm on it.",action: closeDialogue }]
          });
        }
        return;
      }
      if (state.quests.jom === "declined") {
        setDialogue({
            name: "Jom",
            text: "Hey friend, did you change your mind about the seeds?",
            choices: [
              {label: "Of course! (Accept Quest · +250 XP, +300 ♛)",primary: true,quest: true,action: () => {
                  state.quests.jom = "active";
                  saveRpgStateLocally(true);
                  setNotice("Jom's quest started: gather 40 Thorned Seeds (Reward: +250 XP, +300 ♛).");
                  setDialogue({
                      name: "Jom",
                      text: "Great to hear! Good luck out there!",
                      choices: [{label: "Close",primary: true,action: closeDialogue }]
                  });
              }},
              {label: "No thanks",action: closeDialogue }
            ]
        });
        return;
      }
      if (!state.jomSeenIntro) {
        setDialogue({
            name: "Jom",
            text: "Good afternoon, stranger, what brings you here?",
            choices: [{
                label: "Oh I'm simply exploring the land and helping people out.",
                primary: true,
                quest: true,
                action: () => {
                  state.jomSeenIntro = true;
                  renderJomMenu(true);
                }
            }]
        });
      } else {
        renderJomMenu(false);
      }
    }
    function renderJomMenu(withIntroLine) {
      const choices = [];
      if (state.jomAskedWho) {
        choices.push({
            label: "Who are you?",
            action: () => setDialogue({
                name: "Jom",
                text: "My name is Jom, I was born on this farm and worked on it as a child with my father Glenn. I saw you came from the Dim Forest, you might've met him there.",
                choices: [{
                    label: "I did, he was very kind and helped me out.",
                    primary: true,
                    action: () => setDialogue({
                        name: "Jom",
                        text: "He is! Well that's enough about me, I gotta get back to work.",
                        choices: [{label: "Back",action: () => {state.jomAskedWho = false;renderJomMenu(false);} }]
                    })
                }]
            })
        });
      }
      if (state.jomAskedFarm) {
        choices.push({
            label: "Tell me about your farm.",
            action: () => setDialogue({
                name: "Jom",
                text: "Well it was my daddys farm originally, my mom died early. We've built this over the years me and him, but lately there's been so much disturbance from monsters and large armies clashing. I hope to find a wife soon. Hopefully better times are ahead.",
                choices: [{
                    label: "Thank you for sharing Jom.",
                    primary: true,
                    action: () => {state.jomAskedFarm = false;renderJomMenu(false);}
                }]
            })
        });
      }
      choices.push({
          label: "Let me know how I can help you out.",
          primary: true,
          quest: true,
          action: () => setDialogue({
              name: "Jom",
              text: "If you're true about helping out, I would need some help gathering seeds from the Thorned vines further down the road, be careful of the wolves though.",
              choices: [
                {
                  label: "Of course! (Accept Quest · +250 XP, +300 ♛)",
                  primary: true,
                  quest: true,
                  action: () => {
                    state.quests.jom = "active";
                    saveRpgStateLocally(true);
                    let extra = "";
                    if (!state.jomGaveLegs) {
                      state.jomGaveLegs = true;
                      state.inventory.fried_beetle_leg += 5;
                      extra = " I got some fried beetle legs I cooked up, take them with you.";
                      setNotice("Obtained 5 Fried Beetle Legs (+30 HP each)! Jom's quest started: 40 Thorned Seeds (+250 XP, +300 ♛).");
                    } else {
                      setNotice("Jom's quest started: gather 40 Thorned Seeds (+250 XP, +300 ♛).");
                    }
                    setDialogue({
                        name: "Jom",
                        text: `Great to hear,${extra} Good luck out there!`,
                        choices: [{label: "Thanks, Jom!",primary: true,action: closeDialogue }]
                    });
                  }
                },
                {
                  label: "No thanks",
                  action: () => {
                    state.quests.jom = "declined";
                    let extra = "";
                    if (!state.jomGaveLegs) {
                      state.jomGaveLegs = true;
                      state.inventory.fried_beetle_leg += 5;
                      extra = " you're probably hungry, have some fried beetle legs.";
                      setNotice("Obtained 5 Fried Beetle Legs (+30 HP each) from Jom.");
                    }
                    setDialogue({
                        name: "Jom",
                        text: `That's ok,${extra} Let me know if you change your mind.`,
                        choices: [{label: "Leave",action: closeDialogue }]
                    });
                  }
                }
              ]
          })
      });
      if ((state.quests.glennDelivery === "delivered" || state.quests.glennDelivery === "completed") && (state.inventory.beetle_leg || 0) > 0) {
        const legs = state.inventory.beetle_leg || 0;
        choices.unshift({
            label: `Fry all ${legs} Beetle Leg${legs === 1 ? "" : "s"} for free (+30 HP each)`,
            primary: true,
            action: () => {
              const count = state.inventory.beetle_leg || 0;
              if (count <= 0) return closeDialogue();
              state.inventory.beetle_leg = 0;
              state.inventory.fried_beetle_leg = (state.inventory.fried_beetle_leg || 0) + count;
              saveRpgStateLocally(true);
              setNotice(`Jom fried ${count} Beetle Leg${count === 1 ? "" : "s"} into Fried Beetle Legs (+30 HP each) for free!`);
              setDialogue({
                  name: "Jom",
                  text: `Fresh off the skillet! Fried up all ${count} Beetle Leg${count === 1 ? "" : "s"} for you—on the house!`,
                  choices: [{label: "Thanks, Jom!",primary: true,action: closeDialogue }]
              });
            }
        });
      }
      setDialogue({
          name: "Jom",
          text: withIntroLine
          ? "I see… Mighty wrong to say it but it feels weird that you're going around helping people, but maybe that's how bad things have been lately."
          : "What can I do for you, stranger?",
          choices
      });
    }
    function hasMarfProof() {
      if (state.inventory.dragon_wing_piece > 0 || state.inventory.mossback_hair > 0) return true;
      if ((state.raidKills && ((state.raidKills.wild_dragon || 0) > 0 || (state.raidKills.mossback_troll || 0) > 0))) return true;
      if (window.lastDashboard && Array.isArray(window.lastDashboard.inventory)) {
        return window.lastDashboard.inventory.some(i => (i.item_id === "wingskin" || i.item_id === "moss_hide") && i.quantity > 0);
      }
      return false;
    }
    function renderMarfStart() {
      if (state.marfUnlocked || state.quests.marf === "completed") {
        setDialogue({
            name: "Guard Marf",
            text: "You've proven yourself, traveler. The road north is open to you — watch yourself out there.",
            choices: [{label: "Thanks, Marf.",action: closeDialogue }]
        });
        return;
      }
      if (state.quests.marf === "active") {
        const hasProof = hasMarfProof();
        const choices = [];
        if (hasProof) {
          choices.push({
              label: "Show Raid Proof (+400 XP, +500 ♛)",
              primary: true,
              quest: true,
              action: () => {
                state.marfUnlocked = true;
                state.quests.marf = "completed";
                awardQuestRewards("crossway_marf","Guard Marf");
                saveRpgStateLocally(true);
                setNotice("Guard Marf steps aside! +400 XP, +500 ♛ — you may now pass north toward the Red Mountains.");
                setDialogue({
                    name: "Guard Marf",
                    text: "Well I'll be... you actually survived that. Go on then, you've earned passage north.",
                    choices: [{label: "Close",primary: true,action: closeDialogue }]
                });
              }
          });
        }
        choices.push({label: "Not yet.",action: closeDialogue });
        setDialogue({
            name: "Guard Marf",
            text: "Have you brought pieces of the wings of the wild dragon, or hair from the mossback troll?",
            choices
        });
        return;
      }
      const choices = [
        {
          label: "Who are you?",
          primary: true,
          quest: true,
          action: () => setDialogue({
              name: "Guard Marf",
              text: "I'm Marf, a guard preventing unknowing citizens and weak travelers from passing.",
              choices: [
                {label: "How can I prove to you I'm strong?",primary: true,quest: true,action: renderMarfProve },
                {
                  label: "But I'm strong",
                  action: () => setDialogue({
                      name: "Guard Marf",
                      text: "*he looks you over, but shakes his head*",
                      choices: [{label: "How can I prove to you I'm strong?",primary: true,quest: true,action: renderMarfProve }]
                  })
                }
              ]
          })
        }
      ];
      if (state.marfAskedWhy) {
        choices.push({
            label: "Why can't you let me pass?",
            action: () => setDialogue({
                name: "Guard Marf",
                text: "I told you, it's dangerous.",
                choices: [{label: "Back",action: () => {state.marfAskedWhy = false;renderMarfStart();} }]
            })
        });
      }
      setDialogue({
          name: "Guard Marf",
          text: "Hey there, there's no passage here for any regular citizens, the roads beyond here are incredibly dangerous.",
          choices
      });
    }
    function renderMarfProve() {
      state.quests.marf = "active";
      saveRpgStateLocally(true);
      setNotice("Guard Marf's quest started: bring Wild Dragon wing pieces or Mossback Troll hair (Reward: +400 XP, +500 ♛).");
      setDialogue({
          name: "Guard Marf",
          text: "Bring me pieces of the wings of the wild dragon, or hair from the mossback troll, then maybe you'll have a chance beyond this point.",
          choices: [{
              label: "Very well, but can I do that alone?",
              primary: true,
              action: () => setDialogue({
                  name: "Guard Marf",
                  text: "I wouldn't recommend it, bring at least 3 friends to a raid, good luck friend.",
                  choices: [{label: "Close",primary: true,action: closeDialogue }]
              })
          }]
      });
    }
    function renderGlennMenu(withGreeting) {
      if (state.quests.glenn === "active" && state.inventory.beetle_legs_quest >= 13) {
        setDialogue({
            name: "Glenn",
            text: "Ah, you're back! Did you manage to get those 13 unbroken beetle legs?",
            choices: [
              {
                label: "Here you go! (13 beetle legs · +150 XP, +200 ♛, Wooden Sword)",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.glenn = "completed";
                  awardQuestRewards("dim_forest","Glenn: Beetle Legs");
                  if (!state.ownedGear.includes("wooden_sword") && state.equipped.mainHand !== "wooden_sword") {
                    addGearDrop("wooden_sword",false,{allowOverflow: true });
                    setNotice("Completed Glenn's quest! +150 XP, +200 ♛ & Wooden Sword added to Inventory.");
                  }
                  saveRpgStateLocally(true);
                  setDialogue({
                      name: "Glenn",
                      text: "Thank you so much stranger, my son fries these up so good and he loves them. Could you bring these to him? If you do I'll give you this leather helm.",
                      choices: [
                        {
                          label: "Of course (Accept Delivery · +150 XP, +200 ♛)",
                          primary: true,
                          quest: true,
                          action: () => {
                            state.quests.glennDelivery = "active";
                            saveRpgStateLocally(true);
                            setNotice("Quest started: Deliver the 13 Beetle Legs to Jom in the Thorned Crossway (+150 XP, +200 ♛).");
                            closeDialogue();
                          }
                        },
                        {
                          label: "No thanks",
                          action: () => {
                            state.quests.glennDelivery = "declined";
                            saveRpgStateLocally(true);
                            setNotice("Kept the beetle legs. Talk to Glenn again if you change your mind.");
                            closeDialogue();
                          }
                        }
                      ]
                  });
                }
              },
              {label: "Hold on a moment",action: closeDialogue }
            ]
        });
        return;
      }
      if (state.quests.glennDelivery === "delivered" && state.quests.glennHelm === "not_started") {
        setDialogue({
            name: "Glenn",
            text: "Welcome back, stranger! Jom loved those beetle legs, didn't he? Now, about that leather helm I promised you… Oh dear, I completely forgot I'm out of moose skin to finish crafting it! Bring me 10 moose skins from the south-east and it's yours.",
            choices: [
              {
                label: "Alright, I'll bring 10 moose skins. (Complete Delivery: +150 XP, +200 ♛)",
                primary: true,
                quest: true,
                action: () => {
                  state.quests.glennDelivery = "completed";
                  state.quests.glennHelm = "active";
                  awardQuestRewards("dim_forest","Glenn: Beetle Leg Delivery");
                  saveRpgStateLocally(true);
                  setNotice("Delivery complete (+150 XP, +200 ♛)! New quest: bring 10 moose skins for the Leather Helm (+150 XP, +200 ♛).");
                  closeDialogue();
                }
              },
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (state.quests.glennHelm === "active" && state.inventory.moose_skin >= 10) {
        state.inventory.moose_skin -= 10;
        state.quests.glennHelm = "completed";
        awardQuestRewards("dim_forest","Glenn: Leather Helm");
        addGearDrop("leather_helm",false,{allowOverflow: true });
        saveRpgStateLocally(true);
        setNotice("Completed Glenn's Leather Helm quest! +150 XP, +200 ♛ & Leather Helm (+3 HP) added to Inventory.");
        setDialogue({
            name: "Glenn",
            text: "Fine skins indeed! Here you go, a sturdy Leather Helm (+3 HP), +150 XP, and 200 ♛ for your trouble.",
            choices: [{label: "Thanks, Glenn.",primary: true,action: closeDialogue }]
        });
        return;
      }
      const choices = [
        {label: "Is the forest safe?",action: () => setDialogue({
              name: "Glenn",
              text: "Of course! It's very safe! But you should probably be more careful around the darker parts of the forest *hic*.",
              choices: [{label: "Really?",action: () => setDialogue({
                      name: "Glenn",
                      text: "Oh yes... and you must stay out of the east where the leaves have changed color, we hear noises in the night coming from those there.",
                      choices: [{label: "Anything else?",action: () => setDialogue({
                              name: "Glenn",
                              text: "If you can sense the aura of monsters, avoid the ones with the red aura, they are a lot stronger than the rest.",
                              choices: [{label: "Thank you, Glenn.",action: () => renderGlennMenu(false) }]
                          }) }]
                  }) }]
          }) }
      ];
      if (state.glennAskedWho) choices.push({label: "Who are you?",action: renderGlennWho });
      if (state.quests.glenn === "not_started") {
        choices.push({label: "I see you have a sword there, can I buy it off you?",primary: true,quest: true,guide: true,action: () => setDialogue({
                name: "Glenn",
                text: "You can't know much about swords *lifts the sword up to the light* This here is a wooden sword, I was thinking about using it as a cane, but it wasn't sturdy enough, you want it?",
                choices: [
                  {label: "No",action: () => renderGlennMenu(false) },
                  {label: "Yes",primary: true,quest: true,guide: true,action: () => setDialogue({
                        name: "Glenn",
                        text: "Well I'll give it to you, but before I do could you get some beetle legs?",
                        choices: [{label: "Sure… (Accept Quest · +150 XP, +200 ♛, Wooden Sword)",primary: true,quest: true,guide: true,action: () => {
                              state.quests.glenn = "active";
                              state.glennGuideDone = true;
                              saveRpgStateLocally(true);
                              setNotice("Glenn's quest started: bring 13 beetle legs (Reward: +150 XP, +200 ♛, Wooden Sword).");
                              setDialogue({
                                  name: "Glenn",
                                  text: "Lately they've been closing in on the lighter part. Bring me a few of those beetle legs, they taste like crab legs in a good stew, make sure you don't break them though, that will ruin the meat inside.",
                                  choices: [{label: "Close",action: closeDialogue }]
                              });
                            } }]
                    }) }
                ]
            }) });
      } else if (state.quests.glenn === "active") {
        choices.push({label: `Beetle legs (${state.inventory.beetle_legs_quest}/13)`,primary: true,quest: true,action: () => setDialogue({
                name: "Glenn",
                text: `Bring me 13 unbroken beetle legs from the darker parts of the forest. You have ${state.inventory.beetle_legs_quest}/13 so far.`,
                choices: [{label: "Back",action: () => renderGlennMenu(false) }]
            }) });
      } else if (state.quests.glennDelivery === "declined" || (state.quests.glenn === "completed" && state.quests.glennDelivery === "not_started" && state.quests.glennHelm === "not_started")) {
        choices.push({label: "About bringing those beetle legs to your son…",primary: true,quest: true,action: () => setDialogue({
                name: "Glenn",
                text: "Could you bring these beetle legs to my son Jom in the Thorned Crossway? If you do I'll give you this leather helm.",
                choices: [
                  {label: "Of course (Accept Delivery · +150 XP, +200 ♛)",primary: true,quest: true,action: () => {
                      state.quests.glennDelivery = "active";
                      saveRpgStateLocally(true);
                      setNotice("Quest started: Deliver the beetle legs to Jom in the Thorned Crossway.");
                      closeDialogue();
                  }},
                  {label: "No thanks",action: () => renderGlennMenu(false) }
                ]
            }) });
      } else if (state.quests.glennDelivery === "active") {
        choices.push({label: "Where can I find your son?",action: () => setDialogue({
                name: "Glenn",
                text: "Jom tends our family farm in the Thorned Crossway—head south through the portal and look to the north-east!",
                choices: [{label: "Back",action: () => renderGlennMenu(false) }]
            }) });
      } else if (state.quests.glennHelm === "active") {
        choices.push({label: `Moose skins (${state.inventory.moose_skin}/10)`,primary: true,quest: true,action: () => setDialogue({
                name: "Glenn",
                text: `Bring me 10 moose skins and I'll make you that leather helm. You have ${state.inventory.moose_skin}/10 so far.`,
                choices: [{label: "Back",action: () => renderGlennMenu(false) }]
            }) });
      }
      setDialogue({name: "Glenn",text: withGreeting ? "*The old man shrugs* You don't look like a commoner." : "What can I do for you friend?",choices });
    }
    function renderGlennWho() {
      const choices = [
        {label: "So Glenn, are you happy with your current overlord?",action: () => setDialogue({
              name: "Glenn",
              text: `What a strange thing to ask, our overlord is a ${state.race} and hasn't been here very long, but I hope he doesn't desert his people like the last one.`,
              choices: [{label: "Back to questions",action: renderGlennWho }]
          }) },
        {label: "Let's get back to business.",action: () => renderGlennMenu(false) }
      ];
      if (state.glennAskedFeed) choices.splice(1,0,{label: "If you don't work anymore how do you feed yourself?",action: () => setDialogue({
              name: "Glenn",
              text: "My son and his family has taken over the field now, and they feed me. He's always worried about money, hopefully the new overlord won't tax us too hard.",
              choices: [{label: "Uhm..yes, hopefully he'll be a good lord",action: () => {state.glennAskedFeed = false;state.glennAskedWho = false;renderGlennMenu(false);} }]
          }) });
      setDialogue({name: "Glenn",text: "I'm Glenn! I'm a retired hermit, I used to work a small field back at my cabin.",choices });
    }
    function renderParisinStart() {
      const now = Date.now();
      if (now < state.parisinVanishedUntil) {
        setDialogue({
            name: "Parisin (Vanished)",
            text: `Parisin vanished for 10 seconds! Returns in ~${Math.ceil((state.parisinVanishedUntil - now) / 1000)}s.`,
            choices: [{label: "Leave",action: closeDialogue }]
        });
        return;
      }
      if (state.quests.parisin === "active") {
        if (state.inventory.moose_antler < 10) {
          setDialogue({
              name: "Parisin",
              text: `${state.parisinCompletedCount > 0 ? "Back so soon?" : "Still hunting?"} Bring me 10 antlers from the moose at the south-eastern edge of the forest (${state.inventory.moose_antler}/10).`,
              choices: [
                {label: "Attack",danger: true,action: () => {state.parisinVanishedUntil = Date.now() + 10000;setNotice("Parisin vanished for 10 seconds!");closeDialogue();} },
                {label: "Leave",action: closeDialogue }
              ]
          });
          return;
        }
        setDialogue({
            name: "Parisin",
            text: state.parisinCompletedCount > 0 ? "Back so soon?" : "There you are!",
            choices: [
              {label: "Deliver 10 Moose Antlers (+150 XP, +200 ♛ · Summon Bubble Dragon)",primary: true,quest: true,action: () => {
                  state.inventory.moose_antler -= 10;
                  state.bubbleDragonSummoned = true;delete state.tileEnemyQueues["dim_forest:3,6"];
                  state.quests.parisin = "summoned";
                  state.parisinCompletedCount += 1;
                  awardQuestRewards("dim_forest","Parisin: Bubble Dragon");
                  saveRpgStateLocally(true);
                  setNotice("Bubble Dragon summoned in the shallow water to the east! (+150 XP, +200 ♛)");
                  setDialogue({
                      name: "Parisin",
                      text: "Thank you stranger, the dragon should be there shortly",
                      choices: [{label: "Close",primary: true,action: closeDialogue }]
                  });
              }},
              {label: "Leave",action: closeDialogue }
            ]
        });
        return;
      }
      if (state.quests.parisin === "summoned" || state.quests.parisin === "completed") {
        if (state.bubbleDragonSummoned) {
          setDialogue({
              name: "Parisin",
              text: "Thank you stranger, the dragon should be there shortly",
              choices: [{label: "Leave",action: closeDialogue }]
          });
        } else {
          setDialogue({
              name: "Parisin",
              text: "The Bubble Dragon has already answered my call. No further summons are needed.",
              choices: [{label: "Leave",action: closeDialogue }]
          });
        }
        return;
      }
      const greeting = state.parisinVanishedUntil > 0
      ? "Back again?"
      : (state.parisinCompletedCount > 0 ? "There you are!" : "Welcome stranger!");
      setDialogue({
          name: "Parisin",
          text: greeting,
          choices: [
            {label: "You can talk?",primary: true,quest: true,action: () => setDialogue({
                  name: "Parisin",
                  text: "Of course I can, not all goblins are as clever as me though, want to know a little secret only I know?",
                  choices: [
                    {label: "Yes",primary: true,quest: true,action: () => setDialogue({
                          name: "Parisin",
                          text: "There's a small dragon closeby here, and no I don't mean the wilder dragon further north-east.",
                          choices: [{label: "Very well, tell me more.",primary: true,quest: true,action: () => setDialogue({
                                  name: "Parisin",
                                  text: "*he becomes very giddy* There's a bubble dragon, a rare but shiny and not to mention: they carry a very expensive type of blood inside their bodies. And there's baby dragon in the shallow water over there. *he points east*",
                                  choices: [{label: "I don't see anything.",primary: true,quest: true,action: () => setDialogue({
                                          name: "Parisin",
                                          text: "That's because they don't exist unless you lure them out. I've known for a while how to lure bubble dragons, but I won't tell you. Since I still need help to get it though, I'll let you help in exchange for a small sliver of it's blood. Bring me 10 antlers from the some of the large mooses at the south-eastern edge of the forest, and then I'll have what I need.",
                                          choices: [
                                            {label: "Yes (Start Quest · +150 XP, +200 ♛)",primary: true,quest: true,action: () => {state.quests.parisin = "active";saveRpgStateLocally(true);setNotice("Parisin's quest started: 10 Moose Antlers (Reward: +150 XP, +200 ♛).");closeDialogue();} },
                                            {label: "No",action: renderParisinStart }
                                          ]
                                      }) }]
                              }) }]
                      }) },
                    {label: "Attack",danger: true,action: () => {state.parisinVanishedUntil = Date.now() + 10000;setNotice("Parisin vanished for 10 seconds!");closeDialogue();} },
                    {label: "Just leave",action: closeDialogue }
                  ]
              }) },
            {label: "Attack",danger: true,action: () => {state.parisinVanishedUntil = Date.now() + 10000;setNotice("Parisin vanished for 10 seconds!");closeDialogue();} },
            {label: "Leave",action: closeDialogue }
          ]
      });
    }
    function openChest() {
      const choices = [];
      if (state.chestOpened) {
        setDialogue({name: "Treasure Chest",img: ASSETS.chest,fallbackImg: ART.chestFallback,text: "Already opened. Leather Tunic equipped/claimed.",choices: [{label: "Close",action: closeDialogue }] });
        return;
      }
      if (state.inventory.mysterious_key > 0) {
        choices.push({
            label: "Use the Mysterious Key",
            primary: true,
            action: () => {
              state.inventory.mysterious_key -= 1;
              state.chestOpened = true;
              addGearDrop("leather_tunic",false,{allowOverflow: true });
              setNotice("Leather Tunic (+3 HP) added to Inventory.");
              openChest();
            }
        });
      }
      choices.push({label: "Leave",action: closeDialogue });
      setDialogue({
          name: "Treasure Chest",
          img: ASSETS.chest,
          fallbackImg: ART.chestFallback,
          text: state.inventory.mysterious_key > 0 ? "A locked chest awaits beside the grey rock wall." : "This chest is locked.",
          choices
      });
    }
    function setRace(r) {
      if (["human","elf","orc"].includes(r) && state.race !== r) {
        state.race = r;
        renderMap10();
      }
    }
    function setPortrait(pId) {
      if (pId && state.portrait !== pId) {
        state.portrait = pId;
        if (state.enemy) renderCombatView();
      }
    }
    async function syncLeaderToSupabase() {
      if (!window.sb || !window.currentPlayerId) return;
      const s = getLeaderStats();
      const payload = {
        p_player_id: window.currentPlayerId,
        p_leader_level: state.level,
        p_leader_xp: state.xp,
        p_leader_hp: state.hp,
        p_leader_max_hp: s.maxHp,
        p_leader_atk: s.atk,
        p_leader_frost_atk: s.frostAtk,
        p_leader_def: s.def,
        p_equipped: state.equipped,
        p_inventory: state.inventory,
        p_quests: state.quests
      };
      try {
        await window.sb.rpc("sync_leader_rpg_state",payload);
      } catch (_) {
      }
    }
    function selectClass(clsId) {
      if (state.level < 10) return {error: "Classes unlock at Hero Level 10." };
      if (state.playerClass) return {error: "Class already chosen. Use a Tome of New Beginnings at Kael the Hungerer to switch." };
      if (!["raid","world","pvp"].includes(clsId)) return {error: "Invalid class." };
      state.playerClass = clsId;
      state.talents = {};
      saveRpgStateLocally(true);
      syncLeaderToSupabase();
      render();
      return {ok: true };
    }
    function investTalent(talentId,amount = 1) {
      if (state.level < 10 || !state.playerClass) return {error: "Choose a Class at Level 10 first." };
      const totalEarned = Math.min(30,state.level <= 29 ? Math.max(0,state.level - 9) : Math.max(0,state.level - 10));
      const spent = Object.values(state.talents || {}).reduce((a,b) => a + (Number(b) || 0),0);
      const avail = Math.max(0,totalEarned - spent);
      let add = 0;
      if (talentId === "mastery_stats") {
        const classSpent = Object.entries(state.talents || {}).reduce((a,[k,b]) => a + (k === "mastery_stats" ? 0 : (Number(b) || 0)),0);
        if (state.level < 31 || classSpent < 20) return {error: "Reach Level 31 and spend all 20 class points first." };
        const cur = Number(state.talents.mastery_stats || 0);
        add = Math.min(Math.max(1,Math.floor(amount || 1)),avail,10 - cur);
        if (add <= 0) return {error: "No points available or Mastery already maxed." };
        state.talents.mastery_stats = cur + add;
        state.hp = Math.min(getLeaderStats().maxHp,state.hp + 5 * add);
      } else {
        const trees = window.TALENT_TREES || {};
        const tiers = trees[state.playerClass] || [];
        let foundTier = null,foundNode = null,otherNode = null;
        for (const t of tiers) {
          if (t.pair[0].id === talentId) {foundTier = t;foundNode = t.pair[0];otherNode = t.pair[1];break;}
          if (t.pair[1].id === talentId) {foundTier = t;foundNode = t.pair[1];otherNode = t.pair[0];break;}
        }
        if (!foundNode) return {error: "Invalid talent for your class." };
        if (spent < foundTier.req) return {error: `Spend ${foundTier.req} points in earlier tiers first.` };
        if ((state.talents[otherNode.id] || 0) > 0) return {error: `You already chose ${otherNode.name} in Tier ${foundTier.tier}.` };
        const cur = Number(state.talents[talentId] || 0);
        add = Math.min(Math.max(1,Math.floor(amount || 1)),avail,foundNode.max - cur);
        if (add <= 0) return {error: "No points available or talent already maxed." };
        state.talents[talentId] = cur + add;
      }
      if (talentId === "world_quick") {
        saveTurnsLocally();
        syncTurnsToSupabase();
      }
      if (talentId === "world_solid") {
        const sNow = getLeaderStats();
        state.hp = Math.min(sNow.maxHp,state.hp + Math.round(sNow.maxHp * 0.05 * add));
      }
      saveRpgStateLocally(true);
      syncLeaderToSupabase();
      render();
      return {ok: true,added: add };
    }
    window.DimForestRPG = {
      selectClass,
      investTalent,
      openNpc,
      openChest,
      closeDialogue,
      eatBeetleLeg,
      eatFriedBeetleLeg,
      eatGiantBeetleLeg,
      eatFriedGiantBeetleLeg,
      isGrumdorSummoned: () => !!state.grumdorSummoned,
      useTurnPotion,
      useSmallPotion,
      useMediumPotion,
      useFullHealthPotion,
      canAddBagItem,
      grantWorldBagItem,
      useBlockPotion,
      useAntidotePotion,
      useTopHeal,
      useHealKey,
      grantRaidLoot,
      onPvpMatchComplete,
      grantRawXp,
      unlockBiggerBag,
      saveRpgStateNow: () => saveRpgStateLocally(true),
      forceCloudSync: async () => {
        const pid = state.playerId || window.currentPlayerId;
        if (!pid) return {ok: false,error: 'Not logged in.'};
        if (_rpgCloudHydratedForPlayer !== pid) {
          const loaded = await loadRpgStateFromSupabase(pid);
          if (!loaded) return {ok: false,error: 'Could not reach Supabase.'};
          _rpgCloudHydratedForPlayer = pid;
        }
        _rpgDirty = true;
        const ok = await pushRpgStateToSupabase(false);
        await syncLeaderToSupabase();
        return {ok,level: state.level,rev: _lastCloudRev};
      },
      applyGlobalTurnRefill,
      consumeBlockCharge,
      isRaidDiscovered,
      discoverRaid,
      recordRaidVictory,
      getCurrentRaidBoss: () => {
        const cur = getCurrentMap()[`${state.px},${state.py}`];
        return (cur && cur.raidBoss) ? cur.raidBoss : null;
      },
      getWorldQuestsSummary,
      getWikiProgress,
      toggleQuestTracker,
      travelToZone,
      moveTo,
      moveDir,
      renderMap10: render,
      startCombat,
      playerAttack,
      fleeCombat,
      fleeBetweenEnemies,
      exitCombat,
      openScryerMessage,
      closeScryerMessage,
      setScryUnits,
      setPlayerContext,
      getTurnInfo,
      spendTurns,
      getMaxTurns,
      consumeWorldItem,
      removeOwnedGear,
      toggleFrostDaggerSlot,
      unequipSlot,
      equipGearById,
      getStateSnapshot,
      attackAnotherEnemy,
      setRace,
      setPortrait,
      syncLeaderToSupabase,
      getRaidPower: (armyPower) => {const s = getLeaderStats();return s.atk + s.frostAtk + s.fireAtk + s.holyAtk + s.poisonAtk + (armyPower || 0);},
      resetAll: (newRace,newPortrait) => {
        clearAutoBattle();
        clearCombatFx();
        state.race = ["human","elf","orc"].includes(newRace) ? newRace : "human";
        state.portrait = newPortrait || `${state.race}_1`;
        state.level = 1;
        state.xp = 0;
        state.xpToNext = 25;
        state.baseHp = 10;
        state.hp = 10;
        state.baseAtk = 1;
        state.baseDef = 1;
        state.equipped = {head: null,shoulder: null,necklace: null,chest: null,gloves: null,feet: null,mainHand: null,offHand: null };
        state.gearUpgrades = {};
        state.blockCharges = 0;
        state.enemyStunnedTurns = 0;
        state.zone = "dim_forest";
        state.playerClass = null;
        state.talents = {};
        state.worldRageStacks = 0;
        state.worldRageUntil = 0;
        Object.keys(state.inventory).forEach(k => {state.inventory[k] = 0;});
        state.ownedGear = [];
        state.discoveredGear = [];
        state.biggerBagOwned = false;
        if (window.setBackpackExtraSlots) window.setBackpackExtraSlots(0);
        state.keyDroppedOnce = false;
        state.chestOpened = false;
        state.bubbleFirstKillDone = false;
        state.bubbleBloodDroppedOnce = false;
        state.snakeBloodDroppedOnce = false;
        state.defeatedBosses = {dim_forest: false,crossway: false };
        state.defeatedGuardians = {};
        state.discoveredRaids = {};
        state.discoveredTiles = {};
        state.respawnDurations = {};
        state.raidKills = {};
        state.scryUnits = 0;
        state.scryerModalOpen = false;
        state.seenScryerHints = {};
        state.turns = 10;
        state.lastTurnRegenAt = Date.now();
        state.quests = {glenn: "not_started",glennDelivery: "not_started",glennHelm: "not_started",parisin: "not_started",jom: "not_started",marf: "not_started",maata: "not_started",parisinDunes: "not_started",fardar1: "not_started",fardar2: "not_started",kael: "not_started",vexa: "not_started",dorin: "not_started",lucina: "not_started",arod: "not_started",bh_club: "not_started",bh_robe: "not_started",bh_hood: "not_started",bh_ring: "not_started",mondaWater: "not_started",mondaFeed: "not_started",mondaScroll: "not_started",mondaGhouls: "not_started",gonadaIntro: "not_started",kurakaBoots: "not_started",kurakaGloves: "not_started",kurakaShoulders: "not_started",kurakaHelm: "not_started",kurakaChest: "not_started",arolar: "not_started",dugal: "not_started",tifiri1: "not_started",tifiri2: "not_started" };
        state.maataDefeated = false;
        state.arolarOpenedPortal = false;
        state.tifiriOpenedPortal = false;
        state.dugalGoblinKills = 0;
        state.dugalFate = "";
        state.fardarSeenIntro = false;
        state.fardarFreeUpgrade = false;
        state.parisinDunesSeenIntro = false;
        state.parisinDunesCompleted = false;
        state.serpentSummoned = false;
        state.bubbleDragonSummoned = false;
        state.frostyMongrelSummoned = false;
        state.brandedSummoned = false;
        state.grumdorSummoned = false;
        state.swampKills = 0;
        state.tunnelGhoulKills = 0;
        state.duneTunnelsOpen = false;
      state.gonadaBahaloClaimed = false;
        state.mondaDancing = false;
        state.fardarFreeCrownPaid = false;
        state.glennSeenIntro = false;
        state.glennAskedWho = true;
        state.glennAskedFeed = true;
        state.jomSeenIntro = false;
        state.jomAskedWho = true;
        state.jomAskedFarm = true;
        state.jomGaveLegs = false;
        state.marfAskedWhy = true;
        state.marfUnlocked = false;
        state.lastNpc = "glenn";
        state.parisinVanishedUntil = 0;
        state.parisinCompletedCount = 0;
        state.parisinRepeatIntroSeen = false;
        state.px = 0;
        state.py = 0;
        state.prevPx = 0;
        state.prevPy = 0;
        state.prevZone = "dim_forest";
        state.notice = "";
        state.glennGuideDone = false;
        state.gearOpen = false;
        state.activeDialogue = null;
        state.enemy = null;
        state.enemyTileKey = null;
        state.combatLog = [];
        state.combatOutcome = null;
        state.fleeLocked = false;
        state.respawnTimers = {};
        state.tileEnemies = {};
        state.tileEnemyQueues = {};
        discoverAround("dim_forest",0,0,1);
        saveTurnsLocally();
        saveDiscoveredRaids();
        saveDiscoveredTiles();
        saveRpgStateLocally(true,true);
        render();
      }
    };
    function tickMapRespawns() {
      if (document.hidden) return;
      const keys = Object.keys(state.respawnTimers);
      if (!keys.length) return;
      const now = Date.now();
      let anyFinished = false;
      let curTileRespawned = false;
      const curKey = getTileKey(state.px,state.py);
      Object.keys(state.respawnTimers).forEach(k => {
          const until = state.respawnTimers[k] || 0;
          if (until > 0 && now >= until) {
            delete state.respawnTimers[k];
            delete state.respawnDurations[k];
            const parts = k.split(":");
            const zMap = ZONE_MAPS[parts[0]] && ZONE_MAPS[parts[0]].map;
            const tileObj = zMap && zMap[parts[1]];
            if (tileObj && tileObj.encounter) {
              state.tileEnemyQueues[k] = rollEnemyQueue(tileObj.encounter);
              state.tileEnemies[k] = state.tileEnemyQueues[k].length;
            }
            anyFinished = true;
            if (k === curKey) curTileRespawned = true;
          }
      });
      const appEl = document.getElementById("app-view");
      const worldEl = document.getElementById("tab-world");
      const worldVisible = appEl && !appEl.classList.contains("hidden") && worldEl && !worldEl.classList.contains("hidden");
      if (worldVisible) {
        if (anyFinished) {
          renderMap10();
        } else {
          document.querySelectorAll("#df-map-10 .df-tile-sprite[data-respawn-until]").forEach(el => {
              const until = parseInt(el.dataset.respawnUntil || "0",10);
              const dur = parseInt(el.dataset.respawnDur || String(RESPAWN_MS),10);
              if (!until || now >= until) {
                el.style.filter = "";
                el.style.opacity = "";
                delete el.dataset.respawnUntil;
              } else {
                const st = calcRespawnVisualStyle(until,dur);
                el.style.filter = st.filter;
                el.style.opacity = st.opacity;
              }
          });
        }
      }
      if (curTileRespawned && !state.enemy && !state.activeDialogue && worldVisible) {
        renderInteractionPane();
        decorateActionHotkeys();
      }
    }
    setInterval(tickMapRespawns,1000);
    setInterval(() => {
        if (document.hidden) return;
        applyTurnRegen(true);
        renderTurnsHud();
        if (state.enemy || state.activeDialogue) return;
        const appEl = document.getElementById("app-view");
        const worldEl = document.getElementById("tab-world");
        if (!appEl || appEl.classList.contains("hidden")) return;
        if (!worldEl || worldEl.classList.contains("hidden")) return;
        const curKey = getTileKey(state.px,state.py);
        const until = state.respawnTimers[curKey] || 0;
        if (until > 0) {
          renderInteractionPane();
          decorateActionHotkeys();
        }
      },1000);
    loadTurnsLocally();
    loadDiscoveredRaids();
    loadDiscoveredTiles();
    discoverAround(state.zone,state.px,state.py,1);
    applyTurnRegen(false);
    const bootMapAndRender = () => {initMapSwipeControls();render();};
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",bootMapAndRender);
    else bootMapAndRender();
})();
