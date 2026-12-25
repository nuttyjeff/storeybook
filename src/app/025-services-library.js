/* ================= services: the devices and plant the library gains ================= */
/* Goal step G1, slice 3 (18 Dec 2026). These rows are part of the built-in library, kept in the app's own file so the first page stays within its size.
   Devices (category Services) sit on a service run and take its level: see 451-devices.js. Plant (category Plant, and two Electrical boards) is plain items.
   Every size here is a DRAWING default chosen for this app so the thing can be seen and placed: not an equipment size, not from a catalogue or a code. */
const SVC_LIB_CSV="\nSPRH,Sprinkler head on a pipe,Services,dsp,80,80,60,,0,0,0,no,,,,Devices on runs,,\nDIFS,Supply diffuser on a duct,Services,ddf,600,600,150,,0,0,0,no,,,,Devices on runs,,\nGRLR,Return grille on a duct,Services,drg,600,600,100,,0,0,0,no,,,,Devices on runs,,\nGRLE,Exhaust grille on a duct,Services,deg,300,300,100,,0,0,0,no,,,,Devices on runs,,\nVLV,Valve on a pipe,Services,dvl,250,120,250,,0,0,0,no,,,,Devices on runs,,\nCLNO,Cleanout on a drain pipe,Services,dco,150,150,150,,0,0,0,no,,,,Devices on runs,,\nFTRP,Floor trap,Services,dft,150,150,50,,0,0,0,no,,,,Drainage,,\nAHU,Air handling unit,Plant,rect,2400,1200,1800,,0,0,0,no,,,,Plant,,\nPUMP,Pump set,Plant,rect,1200,600,900,,0,0,0,no,,,,Plant,,\nTANK,Sprinkler tank,Plant,rect,3000,2000,2400,,0,0,0,no,,,,Plant,,\nSWB,Main switchboard,Electrical,rect,2000,800,2100,,0,0,0,no,,,,Switchgear,,\nDB,Distribution board,Electrical,rect,600,200,800,,0,0,0,no,,,,Switchgear,wall,1200";
/* sanitary fittings (owner's review, 20 Dec 2026): the Library had a sink unit only. Ordinary items, counted in the schedule; a run of domestic water or
   drainage that ends on one is connected to it (454-services-ends.js). Sizes are DRAWING defaults chosen for this app so each can be seen and placed,
   in the range of the sink unit and the other pantry items: not product sizes and not from a code. The basin and urinal hang on a wall (mount height
   is the underside above the floor) */
const SAN_LIB_CSV="\nWC4070,WC (water closet),Sanitary,wc,400,700,400,,0,0,0,no,,,,Sanitary,,\nWB6045,Wash basin,Sanitary,basin,600,450,200,,0,0,0,no,,,,Sanitary,wall,650\nUR4035,Urinal,Sanitary,urinal,400,350,650,,0,0,0,no,,,,Sanitary,wall,400";
/* exhaust (backlog G3, 20 Dec 2026): an exhaust fan, a wall item by default (it can be set to hang from the ceiling), that an exhaust air duct ends on and
   is connected to at the fan's centre; and a roof exhaust outlet, a plain item placed on the roof at the top of an exhaust riser. Plant, so the schedule
   counts them and 454-services-ends.js connects exhaust ducts to them. Sizes and the fan's mounting height are DRAWING defaults chosen for this app:
   not product sizes and not from a code */
const EXH_LIB_CSV="\nEXF,Exhaust fan,Plant,rect,400,200,400,,0,0,0,no,,,,Plant,wall,2300\nROUT,Roof exhaust outlet,Plant,rect,600,600,600,,0,0,0,no,,,,Plant,,";
const EXH_LIB_CODES=/^(EXF|ROUT)$/;
const SAN_LIB_CODES=/^(WC4070|WB6045|UR4035)$/;
const SVC_LIB_CODES=/^(SPRH|DIFS|GRLR|GRLE|VLV|CLNO|FTRP|AHU|PUMP|TANK|SWB|DB)$/;
/* electrical points (22 Dec 2026): power and data outlets at a desk and on a wall, an access card reader and a door contact (466-electrical.js lays them out).
   Sizes and heights are DRAWING defaults chosen for this app: not product sizes, and not mounting heights from a code. They nest, so an outlet on a desk is not
   an overlap */
const ELEC_LIB_CSV="\nPWD,Power outlet at a desk,Electrical,esk,120,80,60,,0,0,0,yes,,,,Power and data,,740\nPWO,Power outlet (wall),Electrical,esk,150,40,90,,0,0,0,yes,,,,Power and data,wall,300\nDTD,Data outlet at a desk,Electrical,edt,90,80,60,,0,0,0,yes,,,,Power and data,,740\nDTO,Data outlet (wall),Electrical,edt,90,40,90,,0,0,0,yes,,,,Power and data,wall,300\nACR,Access card reader,Electrical,erd,90,40,130,,0,0,0,yes,,,,Security,wall,1100\nDCT,Door contact (alarm),Electrical,edc,120,30,30,,0,0,0,yes,,,,Security,wall,2110";
const ELEC_LIB_CODES=/^(PWD|PWO|DTD|DTO|ACR|DCT)$/;
/* office fit-out (22 Dec 2026): glass doors for glass partitions, a monitor that stands on a desk, and a toilet cubicle with its WC, side panels and door.
   Drawn in 3D by 493-office-models.js. Sizes are DRAWING defaults chosen for this app: not product sizes and not from a code */
const OFC_LIB_CSV="\nDG900,Glass door 900,Door,door,900,100,2100,,0,900,0,no,,,,,,\nDG1000,Glass door 1000,Door,door,1000,100,2100,,0,1000,0,no,,,,,,\nDG1800,Glass double door 1800,Door,door2,1800,100,2100,,0,900,0,no,,,,,,\nMN27,Monitor 27 inch on a desk,Equipment,rect,620,180,480,,0,0,0,yes,,,,,,730\nWCC0915,Toilet cubicle 900 x 1500 with WC,Sanitary,wc,900,1500,400,,0,0,0,no,,,,Sanitary,,";
/* the courtyard sample's furniture (22 Dec 2026), drawn by 495-office-kit.js. Same standing: drawing defaults */
const KIT_LIB_CSV="\nSTAR3,Star desk for three,Workstation,star,3060,2650,730,,3,0,0,no,,,,,,\nCH-LNG,"+'"Lounge chair, round shell"'+",Seating,chair,760,760,800,,0,0,0,yes,,,no,,,\nCH-CAF,"+'"Cafe chair, moulded seat"'+",Seating,chair,500,500,800,,0,0,0,yes,,,no,,,\nCH-STW,"+'"High stool, moulded seat"'+",Seating,round,440,440,920,,0,0,0,yes,,,,,,\nRUGR24,"+'"Rug, round 2400"'+",Lounge,round,2400,2400,14,,0,0,0,yes,,,,,,\nRUGP3020,"+'"Rug, patterned 3000 x 2000"'+",Lounge,rect,3000,2000,14,,0,0,0,yes,,,,,,\nPLBOX12,Planter box with leafy plants 1200,Equipment,rect,1200,400,1000,,0,0,0,no,,,,,,\nPDG45,"+'"Pendant light, glass dome"'+",Ceiling,pend,450,450,300,700,0,0,0,no,,,,,,";
/* for a shop (495-shop-kit.js) */
const SHOP_SHAPES=/^shop[gwtcb]$/,SHOP_MARKET=/\b(?:super|hyper|mini)[- ]?market|\bgrocer/i,/* what a sales area holds: market, checkouts and trolleys; none, nothing (a showroom) */shopGoods=t=>SHOP_MARKET.test(t)?'market':/\bshowroom/i.test(t)?'none':null;
const SHOP_LIB_CSV='\nSHG2490,"Shop shelving, both sides 2400 x 900",Storage,shopg,2400,900,1600,,0,0,0,no,,,,Shop,,\nSHW2445,"Shop shelving, against a wall 2400 x 450",Storage,shopw,2400,450,2000,,0,0,0,no,,,,Shop,,\nTIL2412,Checkout till with belt,Equipment,shopt,900,2400,950,,0,0,0,no,,,,Shop,,\nSHC1870,Shop counter with till,Equipment,shopc,1800,700,1000,,0,0,0,no,,,,Shop,,\nTRL2410,Trolley bay,Equipment,shopb,2400,1000,1000,,0,0,0,no,,,,Shop,,';
const KIT_LIB_CODES=/^(STAR3|CH-LNG|CH-CAF|CH-STW|RUGR24|RUGP3020|PLBOX12|PDG45|OUTFERN|OUTBED|OUTPATIO|OUTSTEP|OUTCAFE)$/;
const OFC_LIB_CODES=/^(DG900|DG1000|DG1800|MN27|WCC0915)$/;
/* for people who sleep there (495-sleep-kit.js) */
const SLP_SHAPES=/^slp[bkdlwsmtcn]$/;
const SLP_LIB_CSV='\nBED9020,Single bed 900 x 2000,Bedroom,slpb,900,2000,800,,0,0,0,no,,,,Sleeping,,\nBNK9020,"Bunk bed for two, 900 x 2000",Bedroom,slpk,900,2000,1750,,0,0,0,no,,,,Sleeping,,\nBED1620,Double bed 1600 x 2000,Bedroom,slpd,1600,2000,1000,,0,0,0,no,,,,Sleeping,,\nLKR4550,Locker 450 x 500,Storage,slpl,450,500,1850,,0,0,0,no,,,,Sleeping,,\nWRD1060,Wardrobe 1000 x 600,Storage,slpw,1000,600,2000,,0,0,0,no,,,,Sleeping,,\nSHR9010,Shower cubicle 900 x 1000,Sanitary,slps,900,1000,2100,,0,0,0,no,,,,Sleeping,,\nWSH6065,Washing machine,Equipment,slpm,650,650,900,,0,0,0,no,,,,Sleeping,,\nDRY6065,Tumble dryer,Equipment,slpt,650,650,900,,0,0,0,no,,,,Sleeping,,\nSCN1870,Serving counter 1800 x 700,Pantry,slpc,1800,700,900,,0,0,0,no,,,,Sleeping,,\nKBN1870,Kitchen bench 1800 x 700,Pantry,slpn,1800,700,900,,0,0,0,no,,,,Sleeping,,';
/* the whole built-in library: the first page's list and these */
const libBuiltIn=()=>DEFAULT_LIB_CSV+SVC_LIB_CSV+SAN_LIB_CSV+EXH_LIB_CSV+ELEC_LIB_CSV+OFC_LIB_CSV+outLibCSV()+KIT_LIB_CSV+SHOP_LIB_CSV+SLP_LIB_CSV;/* 495-shop-kit.js */
