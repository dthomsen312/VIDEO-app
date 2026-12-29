// ================= (edits181) cards: one place for each thing, one look for all there is to buy, build, raise and learn =================
// (the owner, 29 December: "there's only one place to do each thing ... so that they can see what upgrades they're allowed to
// have, what it needs, what it takes. And then there also should be cards with question marks on them that tell you either what
// level or what rank your fire has to be at ... make this game very much so like a cart tycoon.")
// A card: its picture, its name, the one number that matters, what it costs, one button. Three looks, told apart at a glance:
// can (bright, its button lit), dear (clear, what is short marked with how much), lock (dark, a "?" and the one thing that opens
// it). A locked card turns over once when it opens. Pictures are drawn in the manner of the goods' own (RIC).
const CIC={
  board:'<path d="M5 4v17M19 4v17" stroke="#7a5432" stroke-width="2.4" stroke-linecap="round"/><rect x="2.500" y="4" width="19" height="12" rx="1.500" fill="#9a6d42"/><path d="M5 6.500h5v6H5z" fill="#fff3dc"/><path d="M12 6h6.500v4H12z" fill="#ecd9b0"/><path d="M12.500 11.300h5v3h-5z" fill="#fff3dc"/><circle cx="7.500" cy="6.800" r=".9" fill="#d9483a"/><circle cx="15.200" cy="6.400" r=".9" fill="#d9483a"/>',
  scales:'<path d="M12 3v17M7.500 21h9" stroke="#d9a63a" stroke-width="2" stroke-linecap="round"/><path d="M4 7h16" stroke="#ffd24d" stroke-width="2" stroke-linecap="round"/><path d="M4 7 1.500 13.500h5zM20 7l-2.500 6.500h5z" fill="none" stroke="#b98a2c" stroke-width="1.100"/><path d="M1 13.500h6a3 3 0 0 1-6 0zM17 13.500h6a3 3 0 0 1-6 0z" fill="#ffd24d"/>',
  vault:'<path d="M12 2.500 22 8H2z" fill="#d9d2c2"/><path d="M3.500 9h17v2h-17z" fill="#b5ad9c"/><path d="M5 11h3v7H5zM10.500 11h3v7h-3zM16 11h3v7h-3z" fill="#d9d2c2"/><path d="M2.500 18.500h19v3h-19z" fill="#b5ad9c"/><circle cx="12" cy="6" r="1.500" fill="#e2ab3c"/>',
  guild:'<path d="M12 1.800 21 5v7c0 5.200-4 8.600-9 10.200C7 20.600 3 17.200 3 12V5z" fill="#a9402f"/><path d="M12 1.800 21 5v7c0 5.200-4 8.600-9 10.200z" fill="#8a3123"/><path d="M7.800 16.800 14.500 8" stroke="#e8d3a4" stroke-width="2" stroke-linecap="round"/><path d="M11.500 6.500 14 4.200l5 4.300-2.200 2.700z" fill="#ffd24d"/>',
  mug:'<path d="M16 10h2.500a2.200 2.200 0 0 1 2.200 2.200v2.600A2.200 2.200 0 0 1 18.500 17H16" fill="none" stroke="#a86c2c" stroke-width="2.200"/><path d="M4.500 8h12v11.500A1.500 1.500 0 0 1 15 21H6a1.500 1.500 0 0 1-1.500-1.500z" fill="#c98a3c"/><path d="M8.300 11v7M12.700 11v7" stroke="#8a5a22" stroke-width="1.500"/><path d="M3.800 8.700C3 6 5 4.300 6.800 4.600 8 2.400 11.300 2.300 12.500 4c2.200-.8 5 .8 4.600 4.700-2 .9-3 .1-4 .1-1.200 0-1.700 1.300-3 1.300s-1.500-1.200-2.700-1.200-1.800.6-3.600-.2z" fill="#fff6e2"/>',
  bowl:'<path d="M8 7c0-2 1.700-2 1.700-4.300M13.300 7c0-2 1.700-2 1.700-4.300" stroke="#d8cbb0" stroke-width="1.600" fill="none" stroke-linecap="round"/><path d="M2 12h20c0 5.500-4 9-10 9S2 17.500 2 12z" fill="#a8663a"/><ellipse cx="12" cy="12" rx="10" ry="2.900" fill="#e8a94c"/><circle cx="8.500" cy="11.700" r="1.700" fill="#c4452f"/><circle cx="14.300" cy="12.600" r="1.600" fill="#7fae4c"/><circle cx="17.200" cy="11.400" r="1.200" fill="#f6e3b4"/>',
  pie:'<path d="M8.500 6c0-1.800 1.500-1.800 1.500-3.800M13 6c0-1.800 1.500-1.800 1.500-3.800" stroke="#d8cbb0" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M2 13c.5-4 5-6 10-6s9.500 2 10 6z" fill="#d9953f"/><path d="M4.500 11.500C6.500 9 9 8.300 12 8.300" stroke="#f3c47a" stroke-width="1.500" fill="none" stroke-linecap="round"/><path d="M9.500 9.500l1.500 2.500M14.500 9.500 13 12" stroke="#8a4f1e" stroke-width="1.300" stroke-linecap="round"/><path d="M1.500 13h21l-3 7.500h-15z" fill="#b9743a"/><path d="M1.500 13h21v2h-21z" fill="#e6ab5a"/><path d="M7 15.500l.9 4.500M12 15.500V20M17 15.500 16.100 20" stroke="#8a5226" stroke-width="1.200"/>',
  bed:'<path d="M2.500 5v15M21.500 11v9" stroke="#7d5836" stroke-width="2.200" stroke-linecap="round"/><path d="M2.500 14h19v4h-19z" fill="#9a6d42"/><path d="M8.500 9.500h9a4 4 0 0 1 4 4v1h-13z" fill="#b0433a"/><path d="M3.500 10.500h5v3.800h-5z" fill="#fff3dc"/>',
  dice:'<rect x="2.500" y="8.500" width="11.500" height="11.500" rx="2.400" fill="#fff3dc" transform="rotate(-10 8 14)"/><g fill="#8a2f24"><circle cx="5.600" cy="12" r="1.200"/><circle cx="8.300" cy="14.300" r="1.200"/><circle cx="11" cy="16.600" r="1.200"/></g><rect x="13" y="3" width="8.500" height="8.500" rx="2" fill="#e6cf9e" transform="rotate(14 17 7)"/><g fill="#8a2f24"><circle cx="15.800" cy="5.600" r="1"/><circle cx="18.700" cy="8.900" r="1"/></g>',
  shield:'<path d="M12 2.500c3 1.700 6 2.200 8.500 2.300 0 8-2 13.500-8.500 16.700C5.500 18.300 3.500 12.800 3.500 4.800 6 4.700 9 4.200 12 2.500z" fill="#9a9da2"/><path d="M12 2.500v19C5.500 18.300 3.500 12.800 3.500 4.800 6 4.700 9 4.200 12 2.500z" fill="#74777d"/><path d="M4.500 11h15M12 4v16" stroke="#4d4f54" stroke-width="1.300"/><circle cx="12" cy="11" r="2" fill="#d9b45a"/>',
  horse:'<path d="M5 22c-.5-6 1-9 4.500-11.500L8.800 6.500 12 8c4.500.3 8.300 3.800 9.200 8.200-.4 1.700-1.700 2.300-3 1.900L14.700 16c-1.200 1.600-1 3.500.3 6z" fill="#9a6238"/><path d="M8.800 6.500 9 3l3 5c-4 2-6.500 5.500-6.800 10-1.700-5.500-.2-9.500 3.600-11.500z" fill="#5a3720"/><circle cx="14.300" cy="11.800" r="1" fill="#1c120a"/>',
  saddle:'<path d="M3 8c2-2.500 4 1.500 8 1.300C15.500 9 18 4.500 21 6c-.3 5-2 7-4.500 7.800L15.800 17H8.500L8 13.800C5 13 3.300 11 3 8z" fill="#a3582f"/><path d="M8.500 14h7" stroke="#6d3a1d" stroke-width="1.400"/><path d="M12 17v2.500M9.500 22v-1a2.500 2.500 0 0 1 5 0v1z" stroke="#d9d2c2" stroke-width="1.500" fill="none"/>',
  cart:'<path d="M2 6h3l2.200 9h11.300L21 8H6" fill="none" stroke="#7d5836" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><path d="M6 8h15l-2.400 6.500H7.400z" fill="#c08a4e"/><path d="M8.300 4h5v4h-5zM13.800 5h4.500v3h-4.500z" fill="#e2b878"/><circle cx="9" cy="19" r="2.700" fill="#5a3b22"/><circle cx="17" cy="19" r="2.700" fill="#5a3b22"/><circle cx="9" cy="19" r="1" fill="#e2b878"/><circle cx="17" cy="19" r="1" fill="#e2b878"/>',
  coach:'<path d="M4 6.500C4 4.500 5.500 3 7.500 3h9c2 0 3.500 1.500 3.500 3.500V15H4z" fill="#8a3b30"/><path d="M6.500 6h4.300v4.500H6.500zM13.200 6h4.300v4.500h-4.300z" fill="#ffe2a0"/><path d="M3 15h18v2H3z" fill="#5a3b22"/><circle cx="7.500" cy="18.800" r="3" fill="#3c2817"/><circle cx="16.500" cy="18.800" r="3" fill="#3c2817"/><circle cx="7.500" cy="18.800" r="1.100" fill="#ffd24d"/><circle cx="16.500" cy="18.800" r="1.100" fill="#ffd24d"/>',
  boat:'<path d="M12 3v11" stroke="#8a5a32" stroke-width="1.700"/><path d="M12.800 3.500c4 2 6 5 6 8.500h-6z" fill="#fff3dc"/><path d="M11.200 5c-3 1.500-4.500 4-4.700 7h4.700z" fill="#e2cfa4"/><path d="M2 14.500h20c-1 4-3.500 6-6 6H8c-2.500 0-5-2-6-6z" fill="#a8663a"/><path d="M2 14.500h20l-.6 2H2.600z" fill="#d0955a"/>',
  man:'<circle cx="12" cy="7" r="4.200" fill="#e6bd93"/><path d="M7.600 6.500C7.600 3.500 9.500 2 12 2s4.500 1.600 4.500 4.300C14.700 6.600 11 6 9.800 4.800c-.3 1-1 1.600-2.200 1.700z" fill="#6b4326"/><path d="M4 22c0-5.500 3-9 8-9s8 3.500 8 9z" fill="#4f7d8f"/><path d="M12 13v9" stroke="#3b6070" stroke-width="1.300"/>',
  bottle:'<path d="M9.500 2.500h5v4h-5z" fill="#8a6440"/><path d="M10 6h4v3.500c3 1.200 5 3.700 5 6.700 0 3.600-3 5.800-7 5.800s-7-2.200-7-5.800c0-3 2-5.500 5-6.700z" fill="#e2e9ee" opacity=".85"/><path d="M5.400 14.500h13.200c.9 4.700-2.400 7-6.600 7s-7.500-2.300-6.600-7z" fill="#d9403c"/><circle cx="9.500" cy="17.500" r="1.100" fill="#ffaaa0"/>',
  bandage:'<rect x="1.500" y="8" width="21" height="8" rx="4" fill="#f0d9b8" transform="rotate(-35 12 12)"/><rect x="8.600" y="8.600" width="6.800" height="6.800" fill="#fff6e6" transform="rotate(-35 12 12)"/><path d="M12 9.300v5.400M9.300 12h5.400" stroke="#d9403c" stroke-width="1.900" stroke-linecap="round"/>',
  book:'<path d="M3 5c3-1.500 6.500-1 9 1 2.500-2 6-2.500 9-1v14c-3-1.300-6.500-.8-9 1-2.500-1.800-6-2.300-9-1z" fill="#7a3f30"/><path d="M4.500 5.500c2.500-1 5.200-.5 7 1.200v11.800c-2-1.300-4.700-1.600-7-.8zM19.500 5.500c-2.500-1-5.200-.5-7 1.200v11.800c2-1.300 4.700-1.600 7-.8z" fill="#fff3dc"/><path d="M6 9l3.800.7M6 12l3.800.7M18 9l-3.800.7M18 12l-3.800.7" stroke="#b79a6a" stroke-width="1.100"/>',
  blade:'<path d="M20.500 2 22 3.500 21 9 11.500 18.500 7 14 16.500 4.500z" fill="#dfe5ec"/><path d="M20.500 2 16.500 4.500 7 14l2 2z" fill="#aab4c0"/><path d="M4.500 13.500 12 21" stroke="#c9973a" stroke-width="2.600" stroke-linecap="round"/><path d="M7 18.500 3 22" stroke="#7d5836" stroke-width="3" stroke-linecap="round"/>',
  quilt:'<path d="M8 3h8l5 3.500-2 5-2-1V21H7V10.500l-2 1-2-5z" fill="#8d9a5c"/><path d="M8 3c.5 2.500 2 3.500 4 3.500S15.500 5.500 16 3" fill="#5f6a39"/><path d="M9.500 9v11M12 8v13M14.500 9v11M7 13h10M7 17h10" stroke="#6d7a44" stroke-width="1"/>',
  coat:'<path d="M8 3h8l4 5 1.500 13h-19L4 8z" fill="#3f6fa3"/><path d="M12 6v15" stroke="#2c5078" stroke-width="1.400"/><path d="M7 3.500C8.500 7 10 8 12 8s3.500-1 5-4.500L15 2H9z" fill="#f3ead8"/><circle cx="12" cy="10" r="1.200" fill="#ffd24d"/>',
  boots:'<path d="M4 3h6v9l5 4c1.200 1 1.200 3 0 3.500H4z" fill="#8d5a33"/><path d="M4 3h6v3H4z" fill="#b97e4d"/><path d="M3.500 19h12v2.300h-12z" fill="#4a2f1b"/><path d="M13 5h5.500v7l3 2.500c1 .8 1 2.500 0 3H17" fill="#734626"/><path d="M13 5h5.500v2.700H13z" fill="#9c683d"/>',
  jar:'<path d="M6 4h12v3.500H6z" fill="#b98a4e"/><path d="M5 8h14c1.500 4 1.200 9-1 13H6c-2.200-4-2.500-9-1-13z" fill="#5f9a6d"/><path d="M8 11h8v6H8z" fill="#fff3dc"/><path d="M12 16.500c-2-1.500-2.700-2.500-2.700-3.500a1.400 1.400 0 0 1 2.700-.4 1.400 1.400 0 0 1 2.700.4c0 1-.7 2-2.700 3.500z" fill="#d9403c"/>',
  axe:'<path d="M8 21 17.500 5" stroke="#c08a4e" stroke-width="2.800" stroke-linecap="round"/><path d="M12.500 2.500c3-1.200 7 .3 9 3.500l-2.500 5.500C17 9.500 14.500 8 11.500 8z" fill="#c9d0d8"/><path d="M21.500 6 19 11.500l1.800.3c1.700-2 1.800-4 .7-5.800z" fill="#f2f5f8"/>',
  keg:'<path d="M5 4h14c2.500 5 2.500 11 0 16H5C2.500 15 2.500 9 5 4z" fill="#b07a42"/><path d="M8.500 4c-1 5-1 11 0 16M15.500 4c1 5 1 11 0 16M12 4v16" stroke="#8a5a2c" stroke-width="1.200" fill="none"/><path d="M4 7.500h16M4 16.500h16" stroke="#575c64" stroke-width="2.200"/><circle cx="12" cy="12" r="1.800" fill="#4a2f1b"/>',
  lamp:'<path d="M9 4.500a3 3 0 0 1 6 0" fill="none" stroke="#8b8f97" stroke-width="1.700"/><path d="M6.500 8 12 4l5.500 4z" fill="#6c7078"/><path d="M7 8h10v11H7z" fill="#ffd98a"/><path d="M12 10c1.800 2.200 2.500 3.300 2.500 4.700a2.500 2.500 0 0 1-5 0C9.500 13.300 10.200 12.200 12 10z" fill="#ff9a3c"/><path d="M7 8v11M17 8v11M5.500 19.500h13" stroke="#6c7078" stroke-width="2.200" stroke-linecap="round"/>',
  mould:'<path d="M2 9 13 4l9 4.500-11 5.500z" fill="#c08a4e"/><path d="M2 9v5l9 5.500V14z" fill="#8d5f33"/><path d="M22 8.500V13l-11 6.500V14z" fill="#a8743f"/><path d="M5.200 9 10 6.800l3.300 1.700-4.900 2.400zM10.800 11.700l4.900-2.400 3 1.500-4.900 2.500z" fill="#cf5b40"/>',
  ring:'<circle cx="12" cy="15" r="6.200" fill="none" stroke="#e8b63a" stroke-width="3"/><path d="M8.300 5.500 10 3h4l1.700 2.500L12 10z" fill="#e2483f"/><path d="M10 3h4l-1 2.500h-2z" fill="#ffaaa0"/>',
  bag:'<path d="M9 7.500 7 3c2 .8 3 .2 5 .2s3 .6 5-.2l-2 4.500z" fill="#a87e4e"/><path d="M9 8h6c4 3 6 6.500 6 9.500 0 3-3.500 4.500-9 4.500s-9-1.500-9-4.500C3 14.500 5 11 9 8z" fill="#c69a63"/><path d="M8.500 7.800h7" stroke="#7d5836" stroke-width="1.800" stroke-linecap="round"/><circle cx="12" cy="15.500" r="3.700" fill="#ffd24d" stroke="#b8821a" stroke-width="1.200"/>',
  chest:'<path d="M3 10c0-3.500 2-5.500 5-5.500h8c3 0 5 2 5 5.500z" fill="#a86c3a"/><path d="M3 11h18v9H3z" fill="#8a5429"/><path d="M3 10.300h18" stroke="#ffd24d" stroke-width="1.800"/><path d="M7 4.600V20M17 4.600V20" stroke="#d9a63a" stroke-width="1.700"/><rect x="10" y="9" width="4" height="5" rx="1" fill="#ffd24d"/>',
  crate:'<path d="M3 5h18v15H3z" fill="#b0803f"/><path d="M3 5h18v3H3zM3 17h18v3H3z" fill="#d0a05c"/><path d="M5 8l14 9M19 8 5 17" stroke="#8d6430" stroke-width="1.900"/><path d="M3 5h2.500v15H3zM18.500 5H21v15h-2.500z" fill="#d0a05c"/>',
  parcel:'<path d="M3 7.500 12 3l9 4.500V17l-9 4.500L3 17z" fill="#c69a63"/><path d="M3 7.500 12 12l9-4.500L12 3z" fill="#e2bd88"/><path d="M12 12v9.500" stroke="#96713f" stroke-width="1.200"/><path d="M7.500 5.200l9 4.600v4M3 12.200l9 4.500 9-4.500" stroke="#b0433a" stroke-width="1.600" fill="none"/>',
  swords:'<path d="M4 3l3 .5L18.500 16 16 18.500 3.500 7z" fill="#cfd6de"/><path d="M20 3l-3 .5L5.500 16 8 18.500 20.500 7z" fill="#aab4c0"/><path d="M14.500 20.500l6-6M9.500 20.500l-6-6" stroke="#d9a63a" stroke-width="2.200" stroke-linecap="round"/><path d="M19 19l2.500 2.500M5 19l-2.500 2.500" stroke="#7d5836" stroke-width="2.600" stroke-linecap="round"/>',
  poster:'<path d="M4 2.500h16v19l-2.700-1.700-2.600 1.700-2.700-1.700-2.700 1.700-2.600-1.700L4 21.500z" fill="#ecd9b0"/><circle cx="12" cy="10.500" r="4" fill="#6b4a30"/><path d="M7.500 8.500c1.500-3.500 7.500-3.500 9 0z" fill="#33241a"/><path d="M7 17h10" stroke="#a9402f" stroke-width="2"/>',
  cup:'<path d="M6 3h12v5c0 4-2.500 6.500-6 6.500S6 12 6 8z" fill="#ffd24d"/><path d="M6 5H2.500c0 4 1.500 5.500 4.300 5.800M18 5h3.500c0 4-1.500 5.500-4.300 5.800" stroke="#d9a63a" stroke-width="1.900" fill="none"/><path d="M10.700 14h2.600v4h-2.600z" fill="#d9a63a"/><path d="M7 18h10v3H7z" fill="#a9763a"/>',
  lance:'<path d="M3 21 21 3" stroke="#d9d2c2" stroke-width="2.400" stroke-linecap="round"/><path d="M18 2.500 22 2l-.5 4z" fill="#8f98a3"/><path d="M8 5.500h9v5c0 3.500-2 5.500-4.500 6.800C10 16 8 14 8 10.500z" fill="#a9402f" transform="translate(-4 3)"/><path d="M8.500 8.500v11.300" stroke="#ffd24d" stroke-width="1.600"/>',
  key:'<circle cx="7.500" cy="8" r="4.300" fill="none" stroke="#e2ab3c" stroke-width="2.800"/><path d="M10.700 11 20 20.300M16 16.300l2.800-2.800M18.500 18.800l2.300-2.300" stroke="#e2ab3c" stroke-width="2.600" stroke-linecap="round"/>',
  letter:'<path d="M2.500 5.500h19v13.500h-19z" fill="#fff3dc"/><path d="M2.500 5.500 12 13l9.500-7.500" fill="none" stroke="#c9ad7a" stroke-width="1.500"/><circle cx="12" cy="13.500" r="3" fill="#b0332a"/><circle cx="12" cy="13.500" r="1.300" fill="#e2645a"/>',
  bow:'<path d="M6 3c9 1.500 13.500 7 14 16" fill="none" stroke="#a86c3a" stroke-width="2.600" stroke-linecap="round"/><path d="M6 3 20 19" stroke="#e9dfca" stroke-width="1"/><path d="M4 20 17 7" stroke="#d9d2c2" stroke-width="1.700"/><path d="M15.300 5.500 19.500 4.500l-1 4.200z" fill="#aab4c0"/><path d="M3 18l1 3 3 1" stroke="#d9403c" stroke-width="1.700" fill="none"/>',
  lens:'<circle cx="10" cy="10" r="6.500" fill="#bfe0ee" stroke="#c9973a" stroke-width="2.600"/><path d="M7 8.500c.8-1.700 2-2.300 3.700-2.300" stroke="#fff" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M15 15l6 6" stroke="#7d5836" stroke-width="3.400" stroke-linecap="round"/>',
  trowel:'<path d="M3 10 14 3l3.500 8.500z" fill="#c3cad3"/><path d="M14 3l3.500 8.500L8 10.700z" fill="#98a2ae"/><path d="M15.500 7.500l3.300 3-1 3.500" stroke="#7a828c" stroke-width="1.700" fill="none"/><path d="M17.500 14 20.500 20.500" stroke="#a86c3a" stroke-width="3.600" stroke-linecap="round"/>',
  mask:'<path d="M2.500 7.500C6 5.500 9 6 12 8c3-2 6-2.500 9.500-.5 0 6-2.500 9.500-6 9.500-1.800 0-2.600-1.500-3.500-1.500S10.300 17 8.500 17c-3.500 0-6-3.500-6-9.500z" fill="#6d4a8f"/><path d="M5.500 10.500c1.700-1 3.300-.7 4.500.7-1.300 1.500-3.600 1.300-4.500-.7zM18.500 10.500c-1.700-1-3.300-.7-4.500.7 1.300 1.500 3.600 1.300 4.500-.7z" fill="#fff3dc"/>',
  run:'<circle cx="15" cy="4.200" r="2.500" fill="#ffd24d"/><path d="M13 8 8.500 11 5 9.500M13 8l3 5.500 4 .5M13 8l-2.500 7 4 3 .5 4.500M10.500 15 8 18.500 3.500 19" stroke="#ffd24d" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  helm:'<path d="M4 13c0-6 3-10 8-10s8 4 8 10v7l-5 1.500V14h-6v7.500L4 20z" fill="#a9b2bd"/><path d="M12 3v8" stroke="#7a828c" stroke-width="1.700"/><path d="M4 12.500h16" stroke="#ffd24d" stroke-width="1.900"/>',
  drop:'<path d="M12 2c4 5.500 7 8.800 7 13a7 7 0 0 1-14 0C5 10.800 8 7.500 12 2z" fill="#5fb0e0"/><path d="M8.300 14.500c0 2.300 1.500 3.900 3.700 4.200" stroke="#d6f0ff" stroke-width="1.700" fill="none" stroke-linecap="round"/>',
  cog:'<path d="M10.200 2h3.600l.5 2.700 2 .8 2.300-1.500 2.500 2.500-1.500 2.300.8 2 2.700.5v3.600l-2.700.5-.8 2 1.500 2.300-2.500 2.500-2.300-1.500-2 .8-.5 2.700h-3.600l-.5-2.700-2-.8-2.300 1.500-2.500-2.500L4.400 17.400l-.8-2L.9 14.900v-3.600l2.700-.5.8-2L2.900 6.500 5.400 4l2.300 1.500 2-.8z" fill="#a9b2bd" transform="translate(1.100 .4) scale(.91)"/><circle cx="12" cy="12" r="3.600" fill="#3a332a"/>',
  flag:'<path d="M5 2v20" stroke="#a86c3a" stroke-width="2.200" stroke-linecap="round"/><path d="M6 3.500h14l-3.500 5L20 13.500H6z" fill="#b0332a"/><path d="M10 6l1 2 2.200.2-1.700 1.500.5 2.200-2-1.200-2 1.200.5-2.200L7 8.200 9.100 8z" fill="#ffd24d"/>',
  target:'<circle cx="12" cy="12" r="9.500" fill="#d9483a"/><circle cx="12" cy="12" r="6.300" fill="#fff3dc"/><circle cx="12" cy="12" r="3.200" fill="#d9483a"/>',
  books:'<path d="M4 3h5v18H4z" fill="#a9402f"/><path d="M9.500 5h4v16h-4z" fill="#4f7d5a"/><path d="M14.500 5.500l4-1.200 4 15.500-4 1.200z" fill="#3f6fa3"/><path d="M4 7h5M9.500 9h4M15.700 9.800l4-1.100" stroke="#ffd24d" stroke-width="1.400"/>'};
const cic=k=>CIC[k]?IC(CIC[k]):RIC[k]?RIC[k]:ICONS[k]||'';
// the fire at each of its heights, taller and brighter
const firePic=t=>{ const k=Math.min(1,0.5+t*0.1), y=22-19*k; return IC('<ellipse cx="12" cy="21" rx="9" ry="2.200" fill="#4a3a2c"/>'+(t>=3?'<path d="M4 21v-4h16v4z" fill="#8f897d"/><path d="M4 17h16" stroke="#c9c1b0" stroke-width="1.400"/>':'<path d="M5 21l14-3.500M19 21 5 17.500" stroke="#8a5a32" stroke-width="2.200" stroke-linecap="round"/>')+'<g transform="translate(12 '+(t>=3?17.500:20)+') scale('+k.toFixed(2)+')"><path d="M0-19c4 5 7.500 8 7.500 12.500a7.500 7.500 0 0 1-15 0C-7.500-10-5.500-12-4-15.500c2 1 2.800 2.500 3 4.500 1.500-2 1.500-5 1-8z" fill="#ff8a2c"/><path d="M0-10.500c2 2.300 3.800 3.800 3.800 6.200a3.800 3.800 0 0 1-7.600 0C-3.800-6.500-1.500-7.500 0-10.500z" fill="#ffe08a"/></g>'+(t>=5?'<circle cx="12" cy="3" r="1.300" fill="#ffd24d"/>':'')); };
// ---- a card, drawn ----
const TCV={turn:new Map(),fresh:new Set(),seen:new Set()};
// what it costs: gold when you have it; short, what you have of it and how much is missing
const tcChips=c=>Object.keys(c||{}).map(k=>{ const h=Math.floor(inv[k]||0), n=c[k], ok=h>=n; return '<span class="tcc'+(ok?'':' no')+'" title="'+(RES_NAME[k]||k)+'">'+resIc(k)+(ok?n:'<span>'+h+'/'+n+'</span><em>−'+(n-h)+'</em>')+'</span>'; }).join('');
const tcWhy=w=>'<span class="why"><small>'+w[0]+'</small>'+esc(String(w[1]))+'</span>';
// a locked one is noted in your own record; the first time it is drawn open it turns over
function tcTurn(o){ if(!skills) return ''; const p=pth(), L=p.lk||(p.lk={}); if(o.st==='lock'){ L[o.id]=1; return ''; } if(L[o.id]){ delete L[o.id]; TCV.turn.set(o.id,performance.now()); sfx('chime',0.6); } const t=TCV.turn.get(o.id); if(t===undefined) return ''; if(performance.now()-t<1100) return ' turn'; TCV.turn.delete(o.id); return ''; }
function tcBody(o){
  if(o.st==='lock') return '<span class="pic sil">'+(o.ic||'')+'</span><span class="q">?</span>'+tcWhy(o.why)+(o.bar!==undefined?'<span class="tcb"><i style="width:'+(clamp(o.bar,0,1)*100).toFixed(0)+'%"></i></span>':'');
  return (o.pip?'<span class="pip">'+Array.from({length:o.pip[1]},(_,i)=>'<i class="'+(i<o.pip[0]?'on':'')+'"></i>').join('')+'</span>':'')+(o.hv?'<span class="hvn">×'+o.hv+'</span>':'')+'<span class="pic'+(o.wide?' wd':'')+'">'+(o.ic||'')+'</span><b class="n">'+o.n+'</b>'+(o.v?'<span class="v">'+o.v+'</span>':'')+(o.s?'<span class="s">'+o.s+'</span>':'')+
    (o.bar!==undefined?'<span class="tcb"><i style="width:'+(clamp(o.bar,0,1)*100).toFixed(0)+'%"></i></span>':'')+'<span class="cost">'+(o.c?tcChips(o.c):'')+'</span>'+(o.x!==undefined?o.x:o.st==='own'?'<span class="ok">✓</span>':o.b?'<span class="go">'+o.b+'</span>':''); }
// {k its key, t its tag, c its class, a its attributes, h what is in it}: what tcDraw takes
const tcard=o=>({k:o.id,t:o.x!==undefined||!o.b||o.st==='lock'&&!o.el?'div':'button',c:'tc '+o.st+(o.cl?' '+o.cl:'')+tcTurn(o),a:Object.assign({},o.a,o.b&&o.st!=='can'?{disabled:''}:null),h:tcBody(o)});
const tcHtml=q=>'<'+q.t+' class="'+q.c+'"'+Object.keys(q.a).map(k=>' '+k+(q.a[k]===''?'':'="'+q.a[k]+'"')).join('')+'>'+q.h+'</'+q.t+'>';
const tcHead=(id,n,r)=>({k:'h:'+id,t:'div',c:'tch',a:{},h:esc(n)+(r?'<small>'+r+'</small>':'')});
// a heading stands over the first card of its kind, so that several kinds share a row; a row with one is let down to make room for it
const tcCols=box=>{ const k=innerWidth+box.className+(box._n||''); if(box._ck!==k){ const n=getComputedStyle(box).gridTemplateColumns.split(' ').length; if(!box.clientWidth) return n; box._ck=k; box._cols=n; } return box._cols; };
function tcFlow(box,L){ const n=tcCols(box), out=[]; let hd='', x=0, row=[], lab=false; const end=()=>{ if(lab) for(const q of row) q.c+=' lr'; row=[]; lab=false; x=0; };
  for(const q of L){ if(q.c==='tch'){ hd=q.h; continue; } const w=/\btrank\b|\bbig\b/.test(q.c)?n:/\bw2\b/.test(q.c)?Math.min(2,n):1; if(x+w>n) end(); if(hd){ q.h='<span class="tl">'+hd+'</span>'+q.h; hd=''; lab=true; } row.push(q); out.push(q); x+=w; }
  end(); return out; }
// draws the list into the box: a card that is there already is left alone but for what has changed. The first nine that can be
// pressed carry their number, which presses them
function tcDraw(box,L,num){
  let M=box._tc; if(!M||(box.firstChild&&!M.size)){ box.textContent=''; M=box._tc=new Map(); }
  const seen=new Set(); let at=box.firstChild, n=0;
  for(const q of L){ if(seen.has(q.k)) continue; seen.add(q.k); let e=M.get(q.k);
    if(e&&e.t!==q.t){ if(at===e.el) at=at.nextSibling; e.el.remove(); e=null; }
    if(!e){ e={el:document.createElement(q.t),t:q.t,c:null,h:null,a:''}; M.set(q.k,e); }
    if(num!==false){ if(q.t==='button'){ if(n<9&&!/ lock| owned/.test(q.c)) q.a['data-n']=++n; } else if(q.h.includes('#N')) q.h=q.h.replace(/#N/g,()=>n<9?++n:''); }
    if(e.c!==q.c) e.el.className=e.c=q.c;
    const a=JSON.stringify(q.a); if(a!==e.a){ for(const k of Object.keys(e.a?JSON.parse(e.a):{})) if(!(k in q.a)) e.el.removeAttribute(k); for(const k in q.a) e.el.setAttribute(k,q.a[k]); e.a=a; }
    if(e.h!==q.h) e.el.innerHTML=e.h=q.h;
    if(e.el===at) at=at.nextSibling; else box.insertBefore(e.el,at); }
  for(const [k,e] of M) if(!seen.has(k)){ e.el.remove(); M.delete(k); } }
// ---- the keys of a panel: 1 to 9 press its cards; the arrows go from one to the next and Enter presses the one they are on (the mouse
// moves that mark too); E, which opened it, shuts it ----
const tcPan=()=>['town','shop','wheel'].find(i=>!$(i).hidden), tcBox=id=>$(id==='wheel'?'w-items':id+'-body'), tcBtns=(id,all)=>[...tcBox(id).querySelectorAll('button:not(:disabled):not(.no)'+(all?'':':not(.give)'))];
// the mark is kept as what the card does ([data-buy="wood"]), so that it stays on it however the panel is drawn again
const tcSel=b=>{ const a=[...b.attributes].find(a=>/^data-(?!n$|on$)/.test(a.name)); return a?'['+a.name+'="'+a.value+'"]':null; }, tcMid=b=>{ const r=b.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; };
function tcMark(id,b){ if(b) TCV.on=tcSel(b); const e=b||(TCV.on?tcBox(id).querySelector(TCV.on):null); if(e===TCV.el&&(!e||e.hasAttribute('data-on'))) return; if(TCV.el) TCV.el.removeAttribute('data-on'); TCV.el=e; if(e){ e.setAttribute('data-on',''); TCV.xy=tcMid(e); } }
const tcFirst=id=>{ TCV.on=null; tcMark(id,tcBtns(id)[0]); };
function tcMove(id,dx,dy){ const cur=TCV.el&&tcBox(id).contains(TCV.el)?TCV.el:null, L=tcBtns(id,1), [x,y]=cur?tcMid(cur):TCV.xy||[0,0]; let b=null, bd=1e9;
  for(const q of L){ if(q===cur) continue; const m=tcMid(q), ex=m[0]-x, ey=m[1]-y, a=ex*dx+ey*dy, c=Math.abs(dx?ey:ex); if(a<6||(dx&&c>a*0.8)) continue; const d=a+c*3; if(d<bd){ bd=d; b=q; } }
  if(!b&&!cur) b=L[0]; if(b){ tcMark(id,b); b.scrollIntoView({block:'nearest'}); if(id==='wheel') b.dispatchEvent(new Event('focusin',{bubbles:true})); } }
function cardKeys(c,e){
  const id=tcPan(); if(!id) return false; const box=tcBox(id), go=b=>{ if(b&&!b.disabled&&!e.repeat) b.click(); };
  if(/^Digit[1-9]$/.test(c)) go(box.querySelector('[data-n="'+c.slice(5)+'"]')); else if(c==='Enter'||c==='NumpadEnter') go(TCV.el&&box.contains(TCV.el)?TCV.el:null);
  else if(/^Arrow/.test(c)) tcMove(id,c==='ArrowRight'?1:c==='ArrowLeft'?-1:0,c==='ArrowDown'?1:c==='ArrowUp'?-1:0); else if(c==='KeyE'){ if(!e.repeat){ hideOverlay(id); requestLock(); } } else return c==='Space'; return true; }
for(const id of ['town','shop','wheel']) tcBox(id).addEventListener('mousemove',e=>{ if(!e.movementX&&!e.movementY) return; const b=e.target.closest('button'); if(b&&!b.disabled&&!b.classList.contains('no')&&b!==TCV.el) tcMark(id,b); });   // (a mouse at rest moves nothing: a panel that opens under it begins at its first card)
// ---- what a town has, and so where each thing is had in it ----
// a thing sold in two trades is sold by the first of them the town has (no: the trades that sell it instead)
function townHas(c,kind){ if(!c||!c.houses) return false; if(c._kH!==c.houses||c._kN!==c.houses.length||c._kS!==c.stalls){ c._kH=c.houses; c._kN=c.houses.length; c._kS=c.stalls; c._kinds=new Set(shopList(c).map(s=>s.kind)); for(const h of c.houses) if(h.shop) c._kinds.add(h.shop); } return c._kinds.has(kind); }
const tradesAt=(kind,c)=>(SHOP_TRADE[kind]||[]).filter(t=>!t.no||!t.no.some(k=>townHas(c,k)));
const shopTown=stn=>stn.in&&stn.in.own&&stn.in.own.inn?null:cityOf(stn.x,stn.z,8);
// ---- what you carry, bettered at the shop of its trade: three steps each, half as strong as a gift, the second for a
// Freeholder, the third for a Notable. Kept in your own record (pth().kit) ----
const KIT={
  arm:{at:'smith',ic:'blade',n:['Whetted blade','Tempered blade','Steel edge'],fx:n=>'+'+Math.round(n*7.5)+'%',w:'damage',c:[{coins:14,iron:4},{coins:45,iron:12},{coins:140,steel:6}]},
  hide:{at:'weaver',ic:'quilt',n:['Quilted coat','Padded jack','Laced jack'],fx:n=>'−'+n*5+'%',w:'harm',c:[{coins:12,fiber:12},{coins:40,fiber:30},{coins:130,fiber:60}]},
  blood:{at:'tailor',ic:'coat',n:['Wool coat','Lined coat','Fur coat'],fx:n=>'−'+Math.round(n*12.5)+'%',w:'cold',c:[{coins:12,fiber:8},{coins:36,fiber:20},{coins:110,fiber:40}]},
  feet:{at:'cobbler',ic:'boots',n:['Stout boots','Road boots','Ranger boots'],fx:n=>'+'+n*3.5+'%',w:'speed',c:[{coins:16},{coins:50},{coins:150}]},
  mend:{at:'apothecary',ic:'jar',n:['Herb salve','Strong salve','Fine salve'],fx:n=>'+'+n*30+'%',w:'healing',c:[{coins:12,mushrooms:6},{coins:40,mushrooms:15},{coins:120,mushrooms:30}]},
  bounty:{at:'carpenter',ic:'axe',n:['Ash handles','Shaped handles','Master handles'],fx:n=>'+'+n*10+'%',w:'gathered double',c:[{coins:14,wood:20},{coins:45,planks:10},{coins:140,planks:30}]},
  belly:{at:'cooper',ic:'keg',n:['Small keg','Good keg','Bound keg'],fx:n=>'−'+n*10+'%',w:'hunger',c:[{coins:10,wood:15},{coins:34,planks:8},{coins:110,planks:15,iron:10}]},
  eye:{at:'chandler',ic:'lamp',n:['Horn lantern','Glass lantern','Mirror lantern'],fx:n=>'+'+n*15+'%',w:'map seen',c:[{coins:12,coal:6},{coins:38,coal:14},{coins:120,silver:6}]},
  build:{at:'potter',ic:'mould',n:['Clay moulds','Brick moulds','Fine moulds'],fx:n=>'−'+n*4+'%',w:'building cost',c:[{coins:15,clay:15},{coins:50,clay:40},{coins:150,bricks:40}]},
  luck:{at:'jeweller',ic:'ring',n:['Silver ring','Gold ring','Ruby ring'],fx:n=>'+'+n*15+'%',w:'treasure',c:[{coins:20,silver:4},{coins:60,gold:2},{coins:180,gold:6}]},
  ride:{at:'stable',ic:'saddle',n:['Good saddle','Racing saddle','Royal saddle'],fx:n=>'+'+n*4+'%',w:'riding speed',c:[{coins:14},{coins:46},{coins:140}]}};
const KIT_STEP=[0,2,4], KIT_OF={}; for(const k in KIT) KIT_OF[KIT[k].at]=k;
function kit(id){ const k=skills&&skills.path&&skills.path.kit; return k&&k[id]||0; }
function boon(id){ return gift(id)+0.5*kit(id); }
function kitUp(id){ const K=KIT[id], n=kit(id); if(!K||n>2||myStep().i<KIT_STEP[n]||!hasCost(K.c[n])) return false; pay(K.c[n]); const p=pth(); (p.kit||(p.kit={}))[id]=n+1; sfx('build'); sfx('chime',0.7); popNum(player.x,player.y+2.1,player.z,K.fx(n+1),'heal'); feed(null,0,K.n[n],cic(K.ic)); renown(6); renderRes(); return true; }
// the next step of a trade's line, and the one after it while that is still shut to you
function kitCards(kind){
  const id=KIT_OF[kind]; if(!id) return []; const K=KIT[id], n=kit(id), me=myStep(), out=[]; if(n>2) return [{id:'kit-'+id,ic:cic(K.ic),n:K.n[2],v:K.fx(3),s:K.w,pip:[3,3],st:'own'}];
  for(let i=n;i<Math.min(3,n+2);i++){ const shut=me.i<KIT_STEP[i], S=STEPS[KIT_STEP[i]]; if(shut) out.push({id:'kit-'+id+i,ic:cic(K.ic),st:'lock',why:['Rank',S.n],bar:me.pts/S.at}); else if(i===n) out.push({id:'kit-'+id+i,ic:cic(K.ic),n:K.n[i],v:(i?K.fx(i)+' → ':'')+K.fx(i+1),s:K.w,pip:[n,3],c:K.c[i],b:'Buy',st:hasCost(K.c[i])?'can':'dear',up:id}); }
  return out; }
const wareCard=t=>{ const g=Object.keys(t.get||{}).find(k=>k!=='coins'&&RIC[k]); return {id:'w-'+t.id,ic:cic(t.ic),n:t.n,v:t.now?Math.round(player[t.now])+' → 100':t.get&&t.get.coins?'+'+t.get.coins+' '+resIc('coins'):t.v||'',s:t.s||'',c:t.give,b:t.b||'Buy',hv:g?Math.floor(inv[g]||0):0,st:hasCost(t.give)?'can':'dear'}; };
// ---- at a counter, at a craft in a home, at an inn's stable: one line on the screen, E, and all there is to do there as cards in one panel ----
const freeKey=acts=>['E','G','X','U','Y'].find(k=>!acts.some(a=>a.key===k)), COUNTER={tavern:'Bar',school:'Lessons',library:'Books'};
const mineAt=stn=>{ const s=stn.sk&&shopBy(stn.sk), o=s&&SHOPS[s.k]; return o&&o.o===MY_ID&&shopRecs()[s.k]?s:null; };
const diceCard=(stn,st)=>{ const left=diceLeft(stn), r=SHOPR.dice&&SHOPR.dice.st===st&&SHOPR.dice; return {id:'dice'+st,ic:r?'<span class="dc">'+r.a+'<i>'+r.b+'</i></span>':cic('dice'),n:'Dice',v:r?r.v:st+' → '+st*2,s:left+' left',c:{coins:st},b:'Play',cl:r&&r.v[0]==='+'?'gain':'',st:!left?'off':(inv.coins||0)>=st?'can':'dear'}; };
// what is there, in order: {h: a heading} or {k: its key, c: its card, label: the same in words, ok, run, shut: the panel goes first}
function counterList(stn){
  const out=[], P=inv.coins||0, head=h=>out.push({h}), by=(n,off)=>off?'off':P>=n?'can':'dear', add=(k,c,label,run,shut)=>{ if(c.st!=='lock') c.a={'data-shop':k}; out.push({k,c,label,ok:c.st==='can',run:run||(()=>{}),shut}); };
  if(stn.kind==='stable'){ const off=!!player.riding;
    if(innHas(stn.inn)){ add('hire',{id:'hire',ic:cic('horse'),n:'Hire a horse',v:'Till tomorrow',c:{coins:5},b:'Hire',st:by(5,off)},'🐴 Hire a horse until tomorrow · 5 🪙',()=>rentHorse(stn,false),1); add('horse',{id:'horse',ic:cic('horse'),n:'Buy a horse',v:'Yours to keep',c:{coins:30},b:'Buy',st:by(30,off)},'Buy a horse · 30 🪙',()=>rentHorse(stn,true),1); }
    if(colony&&!colony.cart) add('cart',{id:'cart1',ic:cic('cart'),n:'Trade cart',v:'6 crates',c:{coins:CART_COST},b:'Buy',st:by(CART_COST)},'🛒 Buy a trade cart · '+CART_COST+' 🪙',()=>buyCart()); return out; }
  if(stn.kind==='craft'){ CRAFT_TRADE[stn.craft].forEach((t,i)=>add('t'+i,wareCard(t),t.label,()=>shopTrade(t))); return out; }
  const s=mineAt(stn), c=shopTown(stn), W=tradesAt(stn.shop,c), K=kitCards(stn.shop), bar=stn.shop==='tavern';
  if(s){   // your own: its till, its stock, its size
    const lv=SHOPS[s.k].lv, q=shopRecs()[s.k], shut=shopShut(s), col=shopCol(MY_ID), coin=resIc('coins'), day=i=>Math.round(shopTake(s,i)), cap=shopCap(s,lv), t=Math.floor(q.t+1e-6), L=shopFill(s), G=SHOP_GOODS[s.kind], room=SHOP_ROOM[lv], n=L.reduce((a,x)=>a+x[1],0), up={coins:shopPrice(s,lv+1)};
    if(shut) head(shut==='war'?'Shut by the war':'Shut: the town has no fire');
    add('till',{id:'till',ic:cic('chest'),n:'Till',v:t+' / '+Math.round(cap),bar:q.t/cap,b:'Take',st:t?'can':'off'},t?'🪙 Take '+t+' from the till':'🪙 The till is empty',()=>shopTill(s));
    if(G.length){ const u=G.reduce((a,g)=>a+(q.st[g]||0),0); add('stow',{id:'stock',ic:RIC[G[0]]||cic('crate'),n:'Stock',v:Math.ceil(u-1e-6)+' / '+room,s:G.map(g=>resIc(g)).join(''),bar:u/room,b:n?'Add '+n:'Add',st:n?'can':'off'},n?'📦 Stock it with '+shopGoods(L)+' · sells at twice the price':'📦 It sells '+G.map(g=>(RES_NAME[g]||g).toLowerCase()).join(', '),()=>shopStow(s)); }
    if(lv<3) add('grow',{id:'size'+(lv+1),ic:shopPic(lv+1,col,s.stall),wide:1,cl:'shp w2',n:lv===1?'Bigger':'The finest',v:day(lv)+' → '+day(lv+1)+' '+coin+' <small>a day</small>',pip:[lv,3],c:up,b:'Build',st:shut?'off':hasCost(up)?'can':'dear'},'📒 '+shopName(s)+' · make it bigger',()=>shopGrow(s));
    else add('size',{id:'size3',ic:shopPic(3,col,s.stall),wide:1,cl:'shp w2',n:'The finest',v:day(3)+' '+coin+' <small>a day</small>',pip:[3,3],st:'own'},'📒 '+shopName(s));
    if(lv===1) add('',{id:'size3',ic:shopPic(3,col,s.stall),st:'lock',cl:'shp',why:['Shop','Bigger first']},'? · Bigger first');
    if(W.length||K.length) head('Wares'); }
  W.forEach((t,i)=>add('t'+i,wareCard(t),t.label,()=>shopTrade(t),!!t.talk));
  for(const q of K) add('kit',q,q.st==='lock'?'? · Rank: '+q.why[1]:q.n+' · '+q.v+' '+q.s,q.up&&(()=>kitUp(q.up)));
  if(bar){ const A=[]; rentAct(stn,A); if(A[0]){ const a=A[0], fee=+(/(\d+) 🪙/.exec(a.label)||[0,0])[1], full=/taken/.test(a.label); add('room',{id:'room',ic:cic('bed'),n:'A room',v:full?'All taken':'Till noon',c:fee?{coins:fee}:null,b:'Rent',st:a.ok?'can':full?'off':'dear'},a.label,a.run); } else if(rentMine(stn.sk)>=0) add('room',{id:'room',ic:cic('bed'),n:'Your room',v:'Till noon',st:'own'},'🛏 Your room');
    // dice with the drinkers, six games a day at each tavern; how they fell stands on the card
    for(const st of [5,20]) add('dice'+st,diceCard(stn,st),'🎲 Dice with the drinkers · stake '+st+' 🪙 · '+diceLeft(stn)+' games left today',()=>{ playDice(stn,st); const m=/You (\S+) \d+ · drinker (\S+) \d+ · (\S+)/.exec(floats.length?floats[floats.length-1].t:''); SHOPR.dice=m&&{st,a:m[1],b:m[2],v:m[3]==='a'?'A draw':m[3]}; }); }
  return out; }
// the one line, and behind it (more: the screen leaves them out) all that the panel holds, for tests and bots to find and run
function counterActs(stn,acts){
  const L=counterList(stn).filter(q=>q.c), s=stn.kind==='shop'&&mineAt(stn), n=s?Math.floor(shopRecs()[s.k].t+1e-6):0; if(!L.length){ if(stn.kind==='stable') acts.push({key:'',label:'🐴 The stable is empty today',ok:false,of:stn}); return; }
  const say=s?'Your shop':stn.kind==='stable'?'Stable':stn.kind==='craft'?CRAFT_NAME[stn.craft]:COUNTER[stn.shop]||'Trade'; acts.push({of:stn,key:freeKey(acts)||'E',label:say+(n?' · '+n+' 🪙':''),say,ok:true,run:()=>openCounter(stn)});
  for(const q of L) acts.push({key:'',more:1,label:q.label,ok:q.ok,of:stn,run:q.run}); }
function openCounter(stn){ SHOPR.stn=stn; SHOPR.sure=0; SHOPR.pg=''; SHOPR.dice=null; showOverlay('shop'); $('shop-body').scrollTop=0; tcFirst('shop'); }
const shopStn=s=>cityStations(s.c).find(q=>q.kind==='shop'&&q.sk===s.k)||{kind:'shop',shop:s.kind,sk:s.k,x:s.cx,z:s.cz,y:s.y,city:s.c,stall:s.stall}, openShop=s=>openCounter(shopStn(s));
const shopIc=k=>{ const t=(SHOP_TRADE[k]||[])[0]; return cic(t?t.ic:KIT_OF[k]?KIT[KIT_OF[k]].ic:'crate'); };
function counterName(stn,s){ if(stn.kind==='stable') return ['Stable',stn.inn&&stn.inn.name,cic('horse')]; if(stn.kind==='craft') return [CRAFT_NAME[stn.craft],'',cic(CRAFT_TRADE[stn.craft][0].ic)]; if(s) return [shopName(s),townName(s.c),shopIc(s.kind)];
  const o=stn.in&&stn.in.own, c=shopTown(stn); return [o&&o.inn&&o.name||SHOP_NAME[stn.shop]+(stn.stall?' stall':''),c?cityName(c):'',shopIc(stn.shop)]; }
function renderShop(){
  const el=$('shop-body'), stn=SHOPR.stn; if(!el||$('shop').hidden) return; if(!stn){ hideOverlay('shop'); return; } const s=stn.kind==='shop'?mineAt(stn):null, L=counterList(stn), [n,sm,ic]=counterName(stn,s);
  const h=ic+'<span>'+esc(n)+(sm?' <small>'+esc(sm)+'</small>':'')+'</span><em>'+resIc('coins')+Math.floor(inv.coins||0)+'</em>'; if(h!==SHOPR.pg) $('shop-title').innerHTML=SHOPR.pg=h;
  const out=L.map(q=>q.c?tcard(q.c):tcHead(q.h,q.h)); if(s) out.push({k:'sell',t:'button',c:'give big',a:{'data-shop':'sell'},h:(SHOPR.sure>performance.now()?'Sure? ':'Sell the shop · ')+resIc('coins')+Math.floor(shopSum(shopWorth(s),SHOPS[s.k].lv)*0.7)});
  const k=s?0:L.length; if(el._n!==k){ el._n=k; el.classList.toggle('few',k>0&&k<5); el.style.setProperty('--n',k); el.parentNode.style.maxWidth=(k&&k<5?[0,620,620,780,1000][k]:1180)+'px'; }
  tcDraw(el,tcFlow(el,out)); tcMark('shop'); }
$('shop-body').addEventListener('click',e=>{ const b=e.target.closest('[data-shop]'), stn=SHOPR.stn; if(!b||b.disabled||!stn) return; const k=b.dataset.shop;
  if(k==='sell'){ const s=mineAt(stn); if(s&&SHOPR.sure>performance.now()){ SHOPR.sure=0; shopSell(s); hideOverlay('shop'); requestLock(); return; } SHOPR.sure=performance.now()+4000; renderShop(); return; }
  const q=counterList(stn).find(q=>q.k===k&&q.ok); if(!q) return; if(q.shut){ hideOverlay('shop'); requestLock(); } q.run(); renderShop(); });
// ---- the fire: what it is and what it would be ----
const ownFires=()=>ownsRealm()?facTowers(player.fac):[];
const fireV=(a,b)=>a.radius+' → '+b.radius;
function fireCards(t){
  const out=[]; if(!t||t.tier>=TOP_TIER) return out; const N=TIERS[t.tier+1], Q=TIERS[t.tier+2], wait=t.upPending>performance.now();
  out.push({id:'fire-'+(t.tier+1),ic:firePic(t.tier+1),n:N.name,v:fireV(TIERS[t.tier],N),s:'steps of land',c:N.cost,b:'Raise',st:wait?'off':hasCost(N.cost)?'can':'dear'});
  if(Q) out.push({id:'fire-'+(t.tier+2),ic:firePic(t.tier+2),st:'lock',why:['Fire',N.name]}); return out; }
// ---- the places round a town's square: one panel each, and nothing else in it ----
const PLACES={
  jobs:{n:'Notice board',ic:'board',L:c=>boardCards(c)},market:{n:'Trading post',ic:'scales',L:c=>postCards(c)},bank:{n:'Bank',ic:'vault',L:c=>bankCards(c)},
  travel:{n:'Stable',ic:'horse',L:c=>stableCards(c)},guild:{n:'Guild',ic:'guild',L:c=>guildCards(c)}};
function openTown(c,tab){ townCity=c; townTab=PLACES[tab]?tab:'jobs'; TCV.seen.clear(); $('town-body').scrollTop=0; showOverlay('town'); renderTown(); tcFirst('town'); }
let townHead='';
function renderTown(){
  const el=$('town-body'); if(!el||$('town').hidden||!townCity) return; const c=townCity, P=PLACES[townTab], h=cic(P.ic)+'<span>'+P.n+' <small>'+esc(cityName(c))+'</small></span><em>'+resIc('coins')+Math.floor(inv.coins||0)+'</em>';
  if(h!==townHead) $('town-title').innerHTML=townHead=h; const post=townTab==='market', L=P.L(c); el.classList.toggle('post',post); el.classList.toggle('six',townTab==='guild'); tcDraw(el,post?L:tcFlow(el,L)); tcMark('town'); }
$('town-body').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b&&!b.disabled&&townCity) townDo(b.dataset,townCity); });
function townDo(d,c){
  const S=jobsState(), st=()=>townSpots(c).find(s=>s.kind==='coach')||c.anchor;
  if(d.take!==undefined) takeJob(c,jobsFor(c)[+d.take]); else if(d.drop!==undefined) dropJob(S.jobs[+d.drop]);
  else if(d.hand!==undefined){ const j=S.jobs[+d.hand]; if(j&&(inv[j.what]||0)>=j.n){ inv[j.what]-=j.n; payJob(j,'Delivered '+j.n+' '+(RES_NAME[j.what]||j.what).toLowerCase()); } }
  else if(d.buy) marketDo(c,d.buy,1,true); else if(d.buy5) marketDo(c,d.buy5,5,true); else if(d.sell) marketDo(c,d.sell,1,false); else if(d.sellall) marketDo(c,d.sellall,inv[d.sellall]||0,false);
  else if(d.bank){ const v=d.bank; if(v==='in10') bankDo('in',10); else if(v==='inall') bankDo('in',inv.coins||0); else if(v==='out10') bankDo('out',10); else if(v==='outall') bankDo('out',S.bank); else bankDo('repay'); }
  else if(d.loan) bankDo('loan',+d.loan); else if(d.crate) crateDo(c,d.crate,true); else if(d.crsell!==undefined) crateDo(c,+d.crsell,false);
  else if(d.cart){ const p=st(); if(d.cart==='buy') buyCart(p.x+1.5,p.z-1.5); else if(d.cart==='grow') cartGrow(); else { const f=fetchCartFee(); if((inv.coins||0)>=f){ inv.coins-=f; S.cart.x=p.x+1.5; S.cart.z=p.z-1.5; S.cart.hitched=false; note('🛒 Your cart waits by the stable','#d8ae57'); renderRes(); } } }
  else if(d.coach!==undefined) coachTo(CITIES[+d.coach]); else if(d.horse){ hideOverlay('town'); requestLock(); rentHorse(st(),d.horse==='buy'); }
  else if(d.learn) learn(d.learn); else if(d.hire) hireDo(c); else if(d.shopbuy){ const s=shopBy(d.shopbuy); if(s&&shopBuy(s)){ pth().wp={x:r2(s.cx),z:r2(s.cz)}; BIGMAP.key=''; } }
  renderTown(); }
const farTxt=d=>d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m', coinV=n=>'+'+n+' '+resIc('coins');
// the notice board: work
const JOBPIC={deliver:'parcel',bandits:'swords',bounty:'poster',tourney:'cup',joust:'lance',race:'horse',escort:'cart',lost:'lens',rescue:'key',envoy:'letter',hunt:'bow'};
const jobPic=j=>j.kind==='gather'?RIC[j.what]||'':cic(JOBPIC[j.kind]||'parcel');
function boardCards(c){
  const S=jobsState(), L=jobsFor(c), full=S.jobs.length>=3, out=[], days=j=>{ const d=Math.max(0,Math.ceil(j.exp-time)); return d+(d===1?' day':' days'); }, two=j=>{ const i=j.title.indexOf(' · '); return i<0?[j.title,'']:[j.title.slice(0,i),j.title.slice(i+3)]; };
  if(S.jobs.length){ out.push(tcHead('mine','Yours',S.jobs.length+' / 3'));
    S.jobs.forEach((j,i)=>{ const g=j.kind==='gather', have=g?Math.min(j.n,Math.floor(inv[j.what]||0)):j.got||0, can=g&&have>=j.n;
      out.push(tcard({id:'my-'+j.id,ic:jobPic(j),n:esc(two(j)[0]),v:coinV(j.reward),s:j.n?have+' / '+j.n:days(j),bar:j.n?have/j.n:undefined,st:can?'can':'off',cl:'mine',x:(can?'<button class="go" data-n="#N" data-hand="'+i+'">Hand in</button>':'')+'<button class="give" data-drop="'+i+'">Give up</button>'})); }); }
  if(S.jobs.length) out.push(tcHead('work','Work',full?'three at once':''));
  L.forEach((j,i)=>{ const d=j.to?Math.hypot(j.to.x-player.x,j.to.z-player.z):0, c0=j.fee?{coins:j.fee}:null; const q=two(j), far=j.kind==='escort'?q[1]:d>30?farTxt(d):''; out.push(tcard({id:j.id,ic:jobPic(j),n:esc(q[0]),v:coinV(j.reward),s:(j.kind==='race'||j.kind==='joust'?esc(q[1])+' · ':'')+(far?far+' · ':'')+days(j),c:c0,b:j.fee?'Enter':'Take',st:full?'off':c0&&!hasCost(c0)?'dear':'can',a:{'data-take':i}})); });
  if(!L.length) out.push(tcard({id:'nowork',ic:cic('board'),st:'lock',why:['More','Tomorrow']}));
  return out; }
// the trading post: goods in bulk, bought and sold in one list. What a shop of the town makes is bought from that shop
const POST2=['flour','berries','mushrooms','cooked','milk','eggs','ice'], MAKER={bread:'baker',fish:'fishmonger',flour:'miller'};
const POST_ROWS=[['Raw goods',['wood','stone','clay','coal','iron','fiber','grain','silver','gold']],['Worked goods',['planks','bricks','steel']],['Food',['meat','fish','bread','flour','veg','berries','mushrooms','cooked','milk','eggs','ice']]];
const postIdx=k=>{ const i=GOODS.indexOf(k); return i<0?GOODS.length+POST2.indexOf(k):i; }, postSells=(c,k)=>(GOODS.includes(k)||k==='flour')&&!(MAKER[k]&&townHas(c,MAKER[k]));
function postCards(c){
  const S=jobsState(), seen=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), coins=inv.coins||0, coin=resIc('coins'), out=[], top=(k,f)=>{ let b=null,bp=0; for(const o of seen){ const p=f(o,k); if(p>bp){ bp=p; b=o; } } return b&&[b,bp]; };
  for(const [name,L] of POST_ROWS){ const R=[];
    for(const k of L){ const have=Math.floor(inv[k]||0), sells=postSells(c,k); if(have>0) TCV.seen.add(k); if(!sells&&!TCV.seen.has(k)) continue;
      const b=sells?buyPrice(c,k):0, s=sellPrice(c,k), m=top(k,sellPrice), up=m&&m[1]>(b||s);
      R.push({k:'g-'+k,t:'div',c:'tr'+(have?' has':''),a:{},h:'<span class="pic">'+(RIC[k]||'')+'</span><b class="n">'+(RES_NAME[k]||k)+(up?'<small>▲ '+m[1]+' '+esc(cityName(m[0]))+'</small>':'')+'</b><span class="hv">'+have+'</span><span class="tb">'+(sells?'<button data-buy="'+k+'"'+(coins>=b?'':' class="no"')+'>'+coin+b+'</button><button data-buy5="'+k+'" class="q5'+(coins>=b?'':' no')+'">×5</button>':'')+'</span><span class="tb sl"><button data-sell="'+k+'"'+(have?'':' class="no"')+'>'+coin+s+'</button><button data-sellall="'+k+'" class="q5'+(have?'':' no')+'">All</button></span>'}); }
    if(!R.length) continue; for(let i=0;i<2;i++) out.push({k:'hd'+name+i,t:'div',c:'tr hd'+(i?'':' a'),a:{},h:'<b class="tnm">'+(i?'':name)+'</b>'+(i&&R.length<2?'':'<span class="hv">Yours</span><span class="tb">Buy</span><span class="tb sl">Sell</span>')}); out.push(...R); }
  // crates by the cartload: bought where a realm makes the goods, sold wherever they fetch more
  if(S.cart){ const near=Math.hypot(S.cart.x-player.x,S.cart.z-player.z)<40, room=S.cart.crates.length<cartMax(); out.push(tcHead('crates','Crates',S.cart.crates.length+' / '+cartMax()));
    if(!near) out.push(tcard({id:'nocart',ic:cic('cart'),st:'lock',why:['Your cart','Not here']}));
    S.cart.crates.forEach((cr,i)=>{ const own=cr.from===cityIdx(c), p=crateSell(c,cr.k), g=p-cr.paid; if(near) out.push(tcard({id:'cr'+i+cr.k,ic:RIC[cr.k]||cic('crate'),n:'Crate of '+(RES_NAME[cr.k]||cr.k).toLowerCase(),v:own?'Bought here':(g>=0?'+':'−')+Math.abs(g)+' '+coin,b:'Sell '+p,st:own?'off':'can',cl:g>=0&&!own?'gain':'',a:{'data-crsell':i}})); });
    if(near) for(const k of crateGoods(c)){ const p=crateBuy(c,k), m=top(k,crateSell); out.push(tcard({id:'load'+k,ic:cic('crate')+'<i class="in">'+(RIC[k]||'')+'</i>',n:'10 '+(RES_NAME[k]||k).toLowerCase(),v:m&&m[1]>p?'+'+(m[1]-p)+' '+coin:'',s:m&&m[1]>p?'in '+esc(cityName(m[0])):'',c:{coins:p},b:'Load',st:!room?'off':coins>=p?'can':'dear',a:{'data-crate':k}})); } }
  else { out.push(tcHead('crates','Crates')); out.push(tcard({id:'nocart',ic:cic('crate'),st:'lock',why:['Stable','A cart']})); }
  return out; }
// the bank: money and loans
function bankCards(c){
  const S=jobsState(), L=S.loan, P=Math.floor(inv.coins||0), B=Math.floor(S.bank), lim=loanLimit(), coin=resIc('coins'), out=[tcHead('save','Savings')], two=(a,x,b,y,on)=>'<span class="two"><button class="go" data-n="#N" data-bank="'+a+'"'+(on?'':' disabled')+'>'+x+'</button><button class="go" data-n="#N" data-bank="'+b+'"'+(on?'':' disabled')+'>'+y+'</button></span>';
  out.push(tcard({id:'purse',ic:cic('bag'),n:'Your purse',v:coin+' '+P,s:'Lost if you fall',st:P?'can':'off',cl:'w2',x:two('in10','Put in 10','inall','Put in all',P>0)}));
  out.push(tcard({id:'vault',ic:cic('chest'),n:'In the bank',v:coin+' '+B,s:'Always safe',st:B?'can':'off',cl:'w2',x:two('out10','Take 10','outall','Take all',B>0)}));
  out.push(tcHead('loan','Loans'));
  if(L) out.push(tcard({id:'owe',ic:cic('letter'),n:'You owe',v:coin+' '+L.owe,s:time>L.due?'Overdue':'Due in '+(L.due-time).toFixed(1)+' days',b:P>=L.owe?'Repay':'Pay '+P,st:P?'can':'off',cl:time>L.due?'late':'',a:{'data-bank':'repay'}}));
  let q=0; for(const n of [50,100,200,300]){ if(n>lim){ if(q++) break; let i=myStep().i; while(i<6&&lim+25*(i-myStep().i)<n) i++; if(lim+25*(i-myStep().i)>=n) out.push(tcard({id:'loan'+n,ic:cic('bag'),st:'lock',why:['Rank',STEPS[i].n],bar:myStep().pts/STEPS[i].at})); continue; }
    if(!L) out.push(tcard({id:'loan'+n,ic:cic('bag'),n:'Borrow '+n,v:'+'+n+' '+coin,s:'Repay '+Math.ceil(n*1.15)+' in 3 days',b:'Borrow',st:S.badCredit>time?'off':'can',a:{'data-loan':n}})); }
  return out; }
// the stable: horses, your cart, the coach
const cartLv=()=>{ const C=cartState(); return C?Math.min(3,C.lv||1):0; }, cartMax=()=>3+3*Math.max(1,cartLv());
const CART_UP=[null,null,{c:{coins:60,planks:10},i:2},{c:{coins:160,planks:20,iron:10},i:3}];
function cartGrow(){ const C=cartState(), n=cartLv()+1, U=CART_UP[n]; if(!C||!U||myStep().i<U.i||!hasCost(U.c)) return false; pay(U.c); C.lv=n; sfx('build'); banner('A bigger cart',cartMax()+' crates','place'); renown(12); renderRes(); return true; }
function stableCards(c){
  const S=jobsState(), P=inv.coins||0, up=!player.riding, out=[tcHead('horse','Horses')], st=(k,ok)=>ok===false?'off':P>=k?'can':'dear';
  out.push(tcard({id:'hire',ic:cic('horse'),n:'Hire a horse',v:'Till tomorrow',c:{coins:5},b:'Hire',st:st(5,up),a:{'data-horse':'hire'}}),tcard({id:'horse',ic:cic('horse'),n:'Buy a horse',v:'Yours to keep',c:{coins:30},b:'Buy',st:st(30,up),a:{'data-horse':'buy'}}));
  out.push(tcHead('cart','Your cart',S.cart&&S.cart.crates.length?S.cart.crates.length+' / '+cartMax()+' crates':''));
  if(!S.cart) out.push(tcard({id:'cart1',ic:cic('cart'),n:'Trade cart',v:'6 crates',c:{coins:CART_COST},b:'Buy',st:st(CART_COST),a:{'data-cart':'buy'}}));
  else { const f=fetchCartFee(), away=Math.hypot(S.cart.x-player.x,S.cart.z-player.z)>40; out.push(tcard(away?{id:'cart1',ic:cic('cart'),n:'Your cart',v:farTxt(Math.hypot(S.cart.x-player.x,S.cart.z-player.z))+' off',c:{coins:f},b:'Fetch',st:st(f),a:{'data-cart':'fetch'}}:{id:'cart1',ic:cic('cart'),n:'Your cart',v:cartMax()+' crates',s:'It is here',st:'own'})); }
  { const n=Math.max(1,cartLv()), me=myStep(); let q=0; for(let i=n+1;i<=3&&q<2;i++,q++){ const U=CART_UP[i]; if(me.i<U.i||i>n+1||!S.cart) out.push(tcard({id:'cart'+i,ic:cic('cart'),st:'lock',why:!S.cart||(i>n+1&&me.i>=U.i)?['Cart',i===2?'Yours first':'9 crates first']:['Rank',STEPS[U.i].n],bar:S.cart&&me.i<U.i?me.pts/STEPS[U.i].at:undefined})); else out.push(tcard({id:'cart'+i,ic:cic('cart'),n:i===2?'Long cart':'Great wagon',v:cartMax()+' → '+(3+3*i),s:'crates',c:U.c,b:'Buy',st:hasCost(U.c)?'can':'dear',a:{'data-cart':'grow'}})); if(!S.cart) break; } }
  const known=S.visited.map(i=>CITIES[i]).filter(o=>o&&o!==c), D=o=>Math.hypot(o.anchor.x-player.x,o.anchor.z-player.z); out.push(tcHead('coach','Coach'));
  for(const o of known.sort((a,b)=>D(a)-D(b))){ const f=coachFare(o); out.push(tcard({id:'to'+cityIdx(o),ic:cic('coach'),n:esc(cityName(o)),v:farTxt(D(o)),c:{coins:f},b:'Go',st:st(f),a:{'data-coach':cityIdx(o)}})); }
  const next=CITIES.filter(o=>o!==c&&!known.includes(o)).sort((a,b)=>D(a)-D(b)).slice(0,known.length?1:2); for(const o of next) out.push(tcard({id:'to'+cityIdx(o),ic:cic('coach'),st:'lock',why:['First on foot',o.found?cityName(o):farTxt(D(o))]}));
  return out; }
// the guild: your rank, what its masters teach, people for hire, the shops for sale in the town
const LESSON={coins:5}, LESSON_XP=5, TEACH={school:['combat','athletics'],library:['intrigue','building']}, SKPIC={wood:'axe',mining:'pickaxe',combat:'swords',athletics:'run',building:'trowel',intrigue:'mask'};
const lessons=c=>SKILLS.filter(s=>!Object.keys(TEACH).some(k=>TEACH[k].includes(s.id)&&townHas(c,k)));
const lessonNow=c=>{ const L=lessons(c), l=pth().ls; return L.find(s=>s.id===l)||L.find(s=>s.id==='building')||L[0]; };
const fxTo=(s,l)=>{ const f=l=>s.fx(l).split(',')[0].replace(/\.0(?=%)/,'').replace(/^-/,'−'), a=f(l), b=f(l+1), i=a.indexOf(' '); return [a.slice(0,i)+' → '+b.slice(0,b.indexOf(' ')),a.slice(i+1)]; };
function learn(id){ if(!hasCost(LESSON)||lvlOf(skills[id])>=10) return; pay(LESSON); pth().ls=id; addXp(id,LESSON_XP); sfx('page',0.8); renderRes(); }
function skillCard(s){ const xp=skills[s.id], l=lvlOf(xp), lo=12*(l-1)**2, hi=12*l**2; if(l>=10) return {id:'sk-'+s.id,ic:cic(SKPIC[s.id]),n:s.name,v:s.fx(l).split(',')[0],st:'own'}; const f=fxTo(s,l); return {id:'sk-'+s.id,ic:cic(SKPIC[s.id]),n:s.name+' '+l,v:f[0],s:f[1],bar:(xp-lo)/(hi-lo),c:LESSON,b:'Learn',st:hasCost(LESSON)?'can':'dear',a:{'data-learn':s.id}}; }
// a worker for three days, from the town's own realm if it has folk to spare and is at peace with you, else from the nearest that has
function hireFrom(c){ if(!ownsRealm()) return null; const ok=F=>F&&!F.fallen&&F.id!==player.fac&&!atWar(player.fac,F.id)&&!rulesFac(F.id)&&!humanRealm(F)&&F.stock&&facVillagers(F.id).length>3, own=facById[c.t&&c.t.fac]; if(ok(own)) return own; const D=F=>{ const k=capitalOf(F.id); return k?Math.hypot(k.x-player.x,k.z-player.z):1e9; }; return factions.filter(ok).sort((a,b)=>D(a)-D(b))[0]||null; }
const hireCost=()=>({coins:Math.ceil(30*(1.3-0.05*colony.stats.trade))});
function hireDo(c){ const F=hireFrom(c), give=hireCost(); if(!F||!hasCost(give)) return false; const mk=myWorks().find(s=>s.type==='market')||ownFires().sort((a,b)=>b.tier-a.tier)[0]; if(!mk) return false; pay(give); if(net.guest()) net.req({op:'trade',fid:F.id,give,get:{},hire:true,mk:mk.id}); else tradeHost(F,give,{},true,mk,MY_ID,player.fac); renderRes(); return true; }
const guildAt=c=>townSpots(c).find(s=>s.kind==='guild')||cityStations(c).find(s=>s.kind==='guild')||null;
// one card for each trade that has a shop for sale here, the one nearest the guild
function salesOf(c){ const g=guildAt(c)||c.anchor, by=new Map(); for(const s of shopList(c)){ if(SHOPS[s.k]) continue; const k=(s.stall?'*':'')+s.kind, d=Math.hypot(s.cx-g.x,s.cz-g.z), b=by.get(k); if(!b) by.set(k,{s,d,n:1,k}); else { b.n++; if(d<b.d){ b.d=d; b.s=s; } } } return [...by.values()].sort((a,b)=>shopWorth(a.s)-shopWorth(b.s)||(a.k<b.k?-1:1)); }
function guildCards(c){
  const me=myStep(), nx=STEPS[me.i+1], out=[], coin=resIc('coins');
  const opens=nx?[SHOP_LIMIT[me.i+1]+' shops',KIT_STEP.includes(me.i+1)?'Finer wares':'','Loans +25'].filter(Boolean):[];
  out.push({k:'rank',t:'div',c:'trank',a:{},h:'<span class="stp">'+STEPS[me.i].ic+'<b>'+STEPS[me.i].n+'</b></span><span class="mid"><span class="tcb"><i style="width:'+(nx?clamp((me.pts-STEPS[me.i].at)/(nx.at-STEPS[me.i].at),0,1)*100:100).toFixed(0)+'%"></i></span>'+(nx?'<em>'+Math.floor(me.pts)+' / '+nx.at+'</em>':'')+'</span>'+(nx?'<span class="stp nx">'+nx.ic+'<b>'+nx.n+'</b></span><span class="op">'+opens.map(t=>'<i>'+t+'</i>').join('')+'</span>':'')});
  const L=salesOf(c), n=shopsMine().length, lim=shopLimit(), shut=c.t&&c.t.fac&&facById[c.t.fac]?player.fac&&player.fac!==c.t.fac&&atWar(player.fac,c.t.fac)?'At war':'':'No fire'; out.push(tcHead('sale','Shops for sale',n+' / '+lim));
  if(shut) out.push(tcard({id:'shut',ic:shopPic(1,'#8a8478',true),wide:1,st:'lock',why:['Shut',shut]}));
  else if(n>=lim){ if(nx) for(const b of L.slice(0,2)) out.push(tcard({id:'sale'+b.k,ic:shopPic(1,shopCol(MY_ID),b.s.stall),st:'lock',cl:'shp',why:['Rank',nx.n],bar:me.pts/nx.at})); }
  else for(const b of L.slice(0,Math.max(5,L.filter(b=>shopWorth(b.s)<=(inv.coins||0)).length+1))){ const w=shopWorth(b.s); out.push(tcard({id:'sale'+b.k,ic:shopPic(1,shopCol(MY_ID),b.s.stall),wide:1,n:esc(shopName(b.s)),v:'+'+Math.round(shopTake(b.s,1))+' '+coin+' <small>a day</small>',c:{coins:w},b:'Buy',st:hasCost({coins:w})?'can':'dear',cl:'shp',a:{'data-shopbuy':b.s.k}})); }
  out.push(tcHead('hire','For hire')); { const F=hireFrom(c), k=hireCost(); out.push(tcard(!ownsRealm()?{id:'hire',ic:cic('man'),st:'lock',why:['Fire','Torch']}:!F?{id:'hire',ic:cic('man'),n:'A worker',v:'None to spare',b:'Hire',st:'off'}:{id:'hire',ic:cic('man'),n:'A worker',v:'3 days',s:'from '+esc(F.name),c:k,b:'Hire',st:hasCost(k)?'can':'dear',a:{'data-hire':1}})); }
  out.push(tcHead('skill','Skills')); for(const s of lessons(c)) out.push(tcard(skillCard(s)));
  return out; }
// ---- building and making (B, C): the same cards ----
// what each gives, in a number or in pictures of the goods
const GIVES=(a,b)=>a.map(k=>resIc(k)).join('')+(a.length?' → ':'')+b.map(k=>resIc(k)).join('');
const WGIVE={torch:()=>TIERS[0].radius+' <small>steps of land</small>',campfire:()=>'Warmth',wall:()=>STRUCT.wall.hp+' <small>strong</small>',stonewall:()=>STRUCT.stonewall.hp+' <small>strong</small>',hut:()=>'+2 <small>people</small>',woodstore:()=>'120 '+resIc('wood'),gaswell:()=>'Fires need no wood',windmill:()=>'Fires need no wood',roost:()=>'Dragons',ram:()=>'Breaks gates',ladder:()=>'Over walls',trebuchet:()=>'Breaks walls',
  lumber:()=>GIVES([],['wood']),mine:()=>GIVES([],['stone','iron','coal']),cavemine:()=>GIVES([],['silver','gold']),claypit:()=>GIVES([],['clay']),farm:()=>GIVES([],['grain']),pasture:()=>GIVES([],['milk','eggs','meat']),icecut:()=>GIVES([],['ice']),sawmill:()=>GIVES(['wood'],['planks']),kiln:()=>GIVES(['clay'],['bricks']),watermill:()=>GIVES(['grain'],['flour']),bakery:()=>GIVES(['flour'],['bread']),forge:()=>GIVES(['iron','coal'],['steel']),mint:()=>GIVES(['silver'],['coins']),
  market:()=>'Trade',school:()=>'Learning',healer:()=>'Health',yard:()=>'Strength',barracks:()=>'+30 <small>troops</small>',warroom:()=>'War plans',chapel:()=>'+20 <small>leisure</small>',library:()=>'Intellect',florist:()=>'+10 <small>leisure</small>',statue:()=>'+10 <small>leisure</small>',
  hatchet:()=>'×3 '+resIc('wood'),pickaxe:()=>'×3 '+resIc('stone'),ipick:()=>'×2 '+resIc('stone')+resIc('iron'),shovel:()=>'Digs',sword:()=>'24 <small>damage</small>',gear:()=>'Climbs cliffs',glider:()=>'Glides',cook:()=>'+30 <small>food</small>',bread:()=>'+40 <small>food</small>',stew:()=>'+35 <small>food</small>',levy:()=>'+1 <small>soldier</small>'};
// the one thing that opens it: [what, which], or null
function cardLock(it){
  if(WORK_IDS.has(it.id)){ if(!player.fac||!playerRules()) return ['Fire','Torch']; if(it.id==='warroom'){ const w=wrNeed(player.fac); if(w) return w==='Needs a barracks'?['Build','Barracks']:w==='Needs a Town Square'?['Fire','Town Square']:['Yours','One is enough']; } if(it.stat&&colony.tech[it.tech]&&colony.stats[it.stat[0]]<it.stat[1]) return ['Trade',it.stat[1]]; }
  if(it.tech&&!colony.tech[it.tech]) return ['Learn',TECHS.find(t=>t.id===it.tech).name];
  if(it.id==='hut'&&!towers.some(t=>t.fac&&t.fac===player.fac&&t.tier>=3)) return ['Fire','Town Square'];
  if(it.id==='levy'&&!towers.some(t=>t.fac&&t.fac===player.fac&&t.tier>=2)) return ['Fire','Hearth'];
  return null; }
const NEED_AT={fire:'At a fire',anvil:'At an anvil',bench:'At a workbench',land:'On your land'};
function wheelInfo(it){ const why=it&&WORK_IDS.has(it.id)&&lockReason(it); $('w-info').innerHTML=!it?'':why?'<b>?</b>'+esc(why):'<b>'+esc(it.name)+'</b>'+esc(it.desc.split('. ')[0].replace(/\.$/,'')); }
function renderWheel(){
  if($('wheel').hidden) return; for(const t of ['land','work','craft']) $('tab-'+t).classList.toggle('on',wheelTab===t);
  const all=wheelTab==='land'?BUILD:wheelTab==='work'?WORK:CRAFT, box=$('w-items'), col=player.fac&&facById[player.fac]?facById[player.fac].color:'#ffd24d', ruler=!!player.fac&&playerRules(), seenC=skills?(pth().cards||(pth().cards={})):{}, out=[];
  if(box._tab!==wheelTab){ box._tab=wheelTab; box.scrollTop=0; } if(box._col!==col) box.style.setProperty('--rc',box._col=col);
  if(wheelTab==='land'&&ruler){ const t=nearestTower(), at=t&&t.fac===player.fac?t:null, f=at||ownFires().sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0], L=fireCards(f); if(L.length){ out.push(tcHead('myfire','Your fire',TIERS[f.tier].name)); L.forEach((o,i)=>{ if(!i&&!at){ o.b='Go to it'; o.go=1; if(o.st==='dear'){ o.st='can'; o.cl='far'; } } o.a={'data-fire':i||!at?'go':'up'}; out.push(tcard(o)); }); } }
  for(const [name,ids] of WSEC[wheelTab]){ let head=false, q=0, shut=0; const hd=()=>{ if(!head){ head=true; out.push(tcHead(name,name)); } };
    for(const id of ids){ const it=all.find(q=>q.id===id); if(!it) continue;
      // not come yet: the next of its kind stands as a "?" that names the first thing to find for it
      if(!cardShown(it)){ if(q++||shut>1||!Object.keys(seenC).length&&name!=='Fire') continue; const miss=Object.keys(it.cost).find(k=>!((inv[k]||0)>0||cnt('got_'+k)>0)); hd(); out.push(tcard({id:'q-'+id,ic:ICONS[id]||'',st:'lock',cl:'wq',why:['Find',RES_NAME[miss]||miss]})); continue; }
      const owned=it.tool&&ownsTool(it), lock=owned?null:cardLock(it); if(lock&&++shut>2) continue;
      hd(); if(!pth().vet&&!FIRST_CARDS.has(id)&&!seenC[id]) TCV.fresh.add(id); seenC[id]=1;
      const cost=wheelTab==='craft'?it.cost:effCost(it.cost), o={id:'w-'+id,ic:ICONS[id]||'',n:esc(it.name),v:WGIVE[id]?WGIVE[id]():'',s:NEED_AT[it.needs]||'',c:owned?null:cost,b:wheelTab==='craft'?'Make':'Build',st:owned?'own':lock?'lock':hasCost(cost)?'can':'dear',why:lock,cl:'witem'+(TCV.fresh.has(id)&&!lock?' new':'')+(owned?' owned':''),a:{id:'w-'+id,'data-w':id},el:1};
      const t=tcard(o); if(owned||lock){ t.t='button'; t.a.disabled=''; } out.push(t); } }
  tcDraw(box,tcFlow(box,out)); tcMark('wheel'); if(!TCV.el||!box.contains(TCV.el)) tcFirst('wheel');
  if(wheelTab==='work'&&!ruler) $('w-info').innerHTML='<b>Your own fire first</b>'; else if(wheelTab==='land'&&!player.fac) wheelInfo(BUILD.find(q=>q.id==='torch')); else if(!TCV.info) $('w-info').innerHTML=''; }
{ const box=$('w-items'), of=e=>{ const b=e.target.closest('[data-w]'); return b&&(ALLB.find(q=>q.id===b.dataset.w&&(wheelTab==='craft')===false)||CRAFT.find(q=>q.id===b.dataset.w)); };
  for(const k of ['mouseover','focusin']) box.addEventListener(k,e=>{ const it=of(e); if(it){ TCV.info=1; wheelInfo(it); } }); box.addEventListener('mouseleave',()=>{ TCV.info=0; });
  box.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b||b.disabled) return;
    if(b.dataset.fire){ const t=nearestTower(); if(b.dataset.fire==='up'&&t&&t.fac===player.fac) upgradeTower(t); else { const f=ownFires().sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0]; if(f){ pth().wp={x:r2(f.x),z:r2(f.z)}; BIGMAP.key=''; } hideOverlay('wheel'); requestLock(); return; } renderWheel(); return; }
    const id=b.dataset.w; if(!id) return; if(wheelTab!=='craft'){ player.build=id; hideOverlay('wheel'); buildHotbar(); requestLock(); } else craft(CRAFT.find(q=>q.id===id)); }); }
// ---- learning (K): each branch in its column, what is known in a line, what can be learned now as cards, the next as a "?" ----
const TECHV={agriculture:'+33% '+resIc('grain'),irrigation:'×2 <small>reach of water</small>',scholarship:'+25% <small>learning</small>',carpentry:'Sawmill',milling:'Water Mill',engineering:'+50% <small>reach of power</small>',masonry:'Kiln',smelting:'Forge',coinage:'Mint',tactics:'+25% <small>soldiers’ blows</small>',heraldry:'+25% <small>standing</small>',siegecraft:'Trebuchet',armour:'−15% <small>harm</small>'};
const TECHPIC={agriculture:'grain',irrigation:'drop',scholarship:'book',carpentry:'planks',milling:'flour',engineering:'cog',masonry:'bricks',smelting:'steel',coinage:'coins',tactics:'swords',heraldry:'flag',siegecraft:'trebuchet',armour:'helm'};
function techPage(){
  const C=colony, st=t=>C.tech[t.id]?'done':C.research===t.id?'act':(t.req||[]).some(r=>!C.tech[r])?'lock':'open', sch=hasWork('school'), T=id=>TECHS.find(t=>t.id===id), pic=t=>cic(TECHPIC[t.id]);
  let h='<div class="tcol-h"><span class="pic">'+cic('book')+'</span><b>'+Math.floor(C.rp)+'</b> points'+(sch?'':'<em><small>Build</small> School</em>')+'</div><div class="tcol">';
  TECH_BRANCHES.forEach((b,i)=>{ const L=TECHS.filter(t=>t.col===i).sort((a,b)=>a.row-b.row), known=L.filter(t=>st(t)==='done'), rest=L.filter(t=>st(t)!=='done'); let q=0;
    h+='<div><h3>'+b.replace(/^\S+ /,'')+'</h3>'+(known.length?'<div class="kn">'+known.map(t=>'<span title="'+t.desc+'">'+'<i class="ri">'+pic(t)+'</i>'+t.name+' <u>✓</u></span>').join('')+'</div>':'');
    for(const t of rest){ const s=st(t); if(s==='lock'){ if(!q++) h+=tcHtml(tcard({id:'tech-'+t.id,ic:pic(t),st:'lock',why:['Learn',T(t.req.find(r=>!C.tech[r])).name]})); continue; }
      const act=s==='act'; h+=tcHtml(tcard({id:'tech-'+t.id,ic:pic(t),n:t.name,v:TECHV[t.id]||'',s:act?Math.floor(Math.min(C.rp,t.cost))+' / '+t.cost:t.cost+' points',bar:act?C.rp/t.cost:undefined,b:act?'Learning':'Learn',st:act?'off':'can',cl:act?'act':'',a:{'data-research':t.id}})); }
    h+='</div>'; });
  return h+'</div>'; }
// trade with other realms, a card for each of their offers
const offerCard=(o,i)=>{ const g=Object.keys(o.get)[0], sell=g==='coins'; return tcHtml(tcard({id:'offer'+i,ic:RIC[o.good]||cic('crate'),n:o.label.replace(/ \(.*\)$/,''),v:g?'+'+o.get[g]+' '+resIc(g):'',s:sell&&/badly/.test(o.label)?'They need it badly':/plentiful/.test(o.label)?'Plentiful':'',c:o.give,b:'Trade',st:hasCost(o.give)?'can':'dear',a:{'data-offer':i}})); };
// how high a realm's five strengths stand, and what the next step takes
function statCards(){ const C=colony; let h='';
  for(const st of STATS){ const l=C.stats[st.id], next=STAT_COST[l+1], hb=hasWork(st.building), W=WORK.find(w=>w.id===st.building), s=!next?'own':!hb?'lock':hasCost(next)?'can':'dear';
    h+='<div class="cardx tc '+s+'"><div class="pips">'+[1,2,3,4,5].map(i=>'<i class="'+(i<=l?'on':'')+'"></i>').join('')+'</div><span class="pic">'+(ICONS[st.building]||'')+'</span><h3>'+st.name+'</h3><div class="meta">'+st.desc+'</div>'+(next?hb?'<span class="cost">'+tcChips(next)+'</span>':tcWhy(['Build',W.name]):'<span class="ok">✓</span>')+(next?'<button class="go" data-invest="'+st.id+'"'+(s==='can'?'':' disabled')+'>Raise</button>':'')+'</div>'; }
  return h; }

// ---- the guild's table on the square of a town that has no guild hall: oak on two trestles, the guild's cloth down its front, its ledger open beside the strongbox, its banner over it ----
const GRED='#8a2f24';
const GTABLE={
  wood:()=>yWood('gtable',S=>{ for(let i=0;i<4;i++) S.stick([-1.06+0.014*(i%2),0.86,-0.3+i*0.2],[1.06-0.011*(i%3),0.86,-0.3+i*0.2],0.194,0.045,3+i*5); for(const s of [-1,1]){ S.stick([s*0.8,0.81,-0.35],[s*0.8,0.81,0.35],0.085,0.055,31+s); for(const z of [-1,1]) S.stick([s*0.8,0.785,z*0.11],[s*0.8,0,z*0.31],0.07,0.078,35+s*2+z); S.stick([s*0.8,0.27,-0.2],[s*0.8,0.27,0.2],0.045,0.06,41+s); } S.stick([-0.775,0.345,0],[0.775,0.345,0],0.05,0.078,45); }),
  box:()=>yWood('gbox',S=>{ for(const z of [-1,1]) S.stick([-0.21,0.115,z*0.128],[0.21,0.115,z*0.128],0.02,0.2,51+z); for(const x of [-1,1]) S.stick([x*0.2,0.115,-0.118],[x*0.2,0.115,0.118],0.02,0.198,55+x); S.stick([-0.218,0.232,0],[0.218,0.232,0],0.284,0.03,59); S.stick([-0.2,0.02,0],[0.2,0.02,0],0.24,0.02,61); }),
  iron:()=>yIron('gboxiron',S=>{ for(const x of [-0.13,0.13]){ S.stick([x,0.2495,-0.146],[x,0.2495,0.146],0.034,0.005,3); S.stick([x,0.008,0.1415],[x,0.25,0.1415],0.034,0.005,5); S.stick([x,0.008,-0.1415],[x,0.25,-0.1415],0.034,0.005,7); } S.stick([-0.028,0.175,0.1435],[0.028,0.175,0.1435],0.009,0.062,9); }),
  cloth:()=>ySheet('gcloth',()=>[[-0.24,0.889],[0.1,0.89],[0.396,0.89],[0.41,0.876],[0.414,0.78],[0.416,0.6],[0.418,0.42],[0.42,0.3]].map(([z,y],j)=>yFill(-1,1,12,u=>[0.4*u,y-(j===7?0.05*(1-Math.abs(u)):0),z+(j>3?0.008*(j-3)*Math.max(0,Math.abs(u)-0.55)*Math.sin(u*9):0)]))),
  hem:()=>ySheet('ghem',()=>[0,1].map(v=>yFill(-1,1,12,u=>[0.4*u,0.3-0.05*(1-Math.abs(u))-0.004-0.032*v,0.42+0.032*Math.max(0,Math.abs(u)-0.55)*Math.sin(u*9)]))),
  mark:()=>yWall('gmark',W=>{ const z=0.4245, f=L=>W.face(L.map(([x,y])=>[x,y,z]),[0,0,1]); f([[-0.105,0.74],[-0.105,0.6],[-0.062,0.51],[0,0.462],[0.062,0.51],[0.105,0.6],[0.105,0.74]]); }),
  hammer:()=>yWall('gham',W=>{ const z=0.4285, f=L=>W.face(L.map(([x,y])=>[x,y,z]),[0,0,1]); f([[-0.011,0.655],[-0.011,0.51],[0.011,0.51],[0.011,0.655]]); f([[-0.062,0.712],[-0.05,0.656],[0.062,0.656],[0.062,0.712]]); }),
  book:()=>yWall('gbook',W=>{ for(const s of [-1,1]){ const P=[[0.004,0.036],[0.05,0.047],[0.11,0.043],[0.17,0.03]]; for(let i=0;i<3;i++){ const [a,ya]=P[i], [b,yb]=P[i+1], F=[[s*a,ya,0.12],[s*b,yb,0.12],[s*b,yb,-0.12],[s*a,ya,-0.12]]; W.face(s>0?F:F.reverse(),[s*(ya-yb)*4,1,0]); for(const z of [1,-1]){ const E=[[s*a,0.012,z*0.12],[s*b,0.012,z*0.12],[s*b,yb,z*0.12],[s*a,ya,z*0.12]]; W.face(s*z>0?E:E.reverse(),[0,0,z]); } } const E=[[s*0.17,0.012,0.12],[s*0.17,0.012,-0.12],[s*0.17,0.03,-0.12],[s*0.17,0.03,0.12]]; W.face(s>0?E:E.reverse(),[s,0,0]); } }),
  cover:()=>yWall('gcover',W=>W.box(-0.182,0.182,0,0.012,-0.13,0.13,'b')),
  ink:()=>yWall('gink',W=>{ for(const s of [-1,1]) for(let i=0;i<7;i++){ const z=-0.088+i*0.026, w=0.1-0.03*((i*7+s+1)%3)*0.5, x0=s>0?0.034:-0.146, y=x=>0.0405+0.0035*Math.sin(Math.min(1,Math.abs(x)/0.11)*1.6), a=x0, b=x0+w; W.face([[a,y(a)+0.003,z+0.004],[b,y(b)+0.003,z+0.004],[b,y(b)+0.003,z],[a,y(a)+0.003,z]],[0,1,0]); } })};
// what you look at to speak to it (for the one line of E): the table and what lies on it
function guildAim(c,L){ const s=townSpots(c).find(s=>s.kind==='guild'), q=s&&L.find(q=>q.kind==='guild'); if(q) q.aim={x:s.x,z:s.z,y0:s.y,y1:s.y+1.15,hx:1.08,hz:0.44,ry:s.face}; }
function guildProp(P,s,col){
  const M0=new THREE.Matrix4().makeRotationY(s.face), at=(g,c,surf,x,y,z,ry)=>{ const p=rotL(s.x,s.z,s.face,x||0,z||0); P.push({g:yPlain(g),c,surf,m:ry?new THREE.Matrix4().makeRotationY(s.face+ry).setPosition(p[0],s.y+(y||0),p[1]):M0.clone().setPosition(p[0],s.y+(y||0),p[1])}); };
  at(GTABLE.wood(),YC.oak,2); at(GTABLE.cloth(),GRED,CLOTH_S); at(GTABLE.hem(),YC.gold,CLOTH_S); at(GTABLE.mark(),YC.gold,CLOTH_S); at(GTABLE.hammer(),GRED,CLOTH_S);
  at(GTABLE.box(),YC.dark,2,0.72,0.8825,-0.06,-0.28); at(GTABLE.iron(),YC.iron,0.3,0.72,0.8825,-0.06,-0.28); at(GTABLE.cover(),'#4a2a1c',3.7,-0.62,0.8825,0.02,0.16); at(GTABLE.book(),'#e9dfc6',0,-0.62,0.8825,0.02,0.16); at(GTABLE.ink(),'#4a3c2c',0,-0.62,0.8825,0.02,0.16);
  at(YD.bannerpole(),YC.dark,2,-1.42,0,-0.35,Math.PI/2); at(YD.bannercloth(0),GRED,CLOTH_S,-1.42,0,-0.35,Math.PI/2); at(YD.bannercloth(1),YC.linen,CLOTH_S,-1.42,0,-0.35,Math.PI/2); at(YD.bannerhem(),YC.gold,CLOTH_S,-1.42,0,-0.35,Math.PI/2); }
