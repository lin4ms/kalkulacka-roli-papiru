// === Katalog výrobců, druhů papíru a továrních návinů (do 500 mm) ===
// Pokrývá tiskopisy (NCR, tabelační, preprint, ofset), papíry na kotoučky (termo, ofset, NCR)
// a papíry na sáčky (MG/MF kraft, nepromastitelné, bariérové, pečicí).

export const BUILTIN_CATALOG = [
  // === TISKOPISY: PREPRINT, TABELAČNÍ, OFSET, NCR ===
  {
    manufacturer: 'Amber (Arctic Paper)',
    grades: [
      { id: 'amber-preprint', name: 'Amber Preprint (tiskopisy / tabelační / OCR)', category: 'Tiskopisy / Preprint', bulk: 1.30, grammages: [60, 70, 75, 80, 90, 100, 120, 160], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'amber-graphic', name: 'Amber Graphic (bezdřevý ofset)', category: 'Tiskopisy / Ofset', bulk: 1.24, grammages: [50, 60, 70, 80, 90, 100, 120, 150, 170], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'amber-volume', name: 'Amber Volume (objemový)', category: 'Objemový', bulk: 1.50, grammages: [70, 80, 90, 100, 115, 130], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 },
      { id: 'amber-highway', name: 'Amber Highway (kotoučový / inkjet)', category: 'Tiskopisy / Inkjet', bulk: 1.28, grammages: [60, 70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Giro (Giroform / Mitsubishi)',
    grades: [
      { id: 'giro-classic-cb', name: 'Giroform Classic CB (vrchní)', category: 'Tiskopisy / NCR CB', bulk: 1.32, grammages: [52, 56, 60], defaultG: 52, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-classic-cfb', name: 'Giroform Classic CFB (střední)', category: 'Tiskopisy / NCR CFB', bulk: 1.35, grammages: [51, 53, 82], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-classic-cf', name: 'Giroform Classic CF (spodní)', category: 'Tiskopisy / NCR CF', bulk: 1.18, grammages: [53, 79, 128, 170], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-ultra', name: 'Giroform Ultra (CB 58/77, CFB 58, CF 60)', category: 'Tiskopisy / NCR Ultra', bulk: 1.28, grammages: [58, 60, 77], defaultG: 60, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-digital', name: 'Giroform Digital / Laser (CB/CFB/CF)', category: 'Tiskopisy / NCR Laser', bulk: 1.24, grammages: [80, 170], defaultG: 80, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'giro-deka', name: 'Giroform Deka SC / CB SC (tiskopisy i kotoučky)', category: 'NCR SC', bulk: 1.32, grammages: [54, 58], defaultG: 54, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-ocr', name: 'Giroform OCR (CB 91 / CF 92)', category: 'Tiskopisy / NCR OCR', bulk: 1.22, grammages: [91, 92], defaultG: 91, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'mitsu-thermoscript-pos', name: 'thermoscript P5046 / P5047 (POS kotoučky bez fenolu)', category: 'Kotoučky / Termo', bulk: 1.10, grammages: [44, 46, 48, 55, 58], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'mitsu-thermoscript-top', name: 'thermoscript K 55 / K 75 (Top-Coated, váhy / etikety)', category: 'Kotoučky / Termo Top', bulk: 1.06, grammages: [55, 65, 70, 75, 80, 95], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mitsu-thermoscript-ticket', name: 'thermoscript Ticket (jízdenky / parkování)', category: 'Kotoučky / Termokarton', bulk: 1.08, grammages: [110, 130, 150, 175, 208], defaultG: 175, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 4.5 }
    ]
  },
  {
    manufacturer: 'Reacto (Koehler)',
    grades: [
      { id: 'reacto-cb', name: 'Reacto CB (vrchní samopropisovací)', category: 'Tiskopisy / NCR CB', bulk: 1.25, grammages: [56, 60, 75, 80, 90], defaultG: 60, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-cfb', name: 'Reacto CFB (střední samopropisovací)', category: 'Tiskopisy / NCR CFB', bulk: 1.28, grammages: [53, 56, 60, 80], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-cf', name: 'Reacto CF (spodní samopropisovací)', category: 'Tiskopisy / NCR CF', bulk: 1.15, grammages: [57, 60, 80, 130, 170], defaultG: 57, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-sc', name: 'Reacto SC (samokopírovací pro kotoučky/tiskopisy)', category: 'Kotoučky / NCR SC', bulk: 1.30, grammages: [54, 55, 58], defaultG: 55, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-laser', name: 'Reacto Laser (CB 80 / CFB 86 / CF 80)', category: 'Tiskopisy / NCR Laser', bulk: 1.22, grammages: [80, 86], defaultG: 80, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'koehler-kt-pf', name: 'Koehler KT 48 PF / KT 55 PF (POS kotoučky bez fenolu)', category: 'Kotoučky / Termo', bulk: 1.10, grammages: [44, 48, 55, 58], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'koehler-kt-top', name: 'Koehler KT 70 PF / KT 75 FA / KT 90 FA (parkování / ATM)', category: 'Kotoučky / Termo Top', bulk: 1.07, grammages: [70, 75, 80, 90], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'koehler-blue4est', name: 'Koehler Blue4est® / Blue4est® N (eko modrošedý termo)', category: 'Kotoučky / Eko termo', bulk: 1.16, grammages: [48, 52, 55], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 }
    ]
  },
  {
    manufacturer: 'Lecta / Torraspapel (Eurocalco & Termax)',
    grades: [
      { id: 'lecta-eurocalco-cb', name: 'Eurocalco CB (vrchní samopropisovací)', category: 'Tiskopisy / NCR CB', bulk: 1.28, grammages: [56, 60, 75, 80], defaultG: 60, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'lecta-eurocalco-cfb', name: 'Eurocalco CFB (střední samopropisovací)', category: 'Tiskopisy / NCR CFB', bulk: 1.30, grammages: [53, 55, 60, 75], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'lecta-eurocalco-cf', name: 'Eurocalco CF (spodní samopropisovací)', category: 'Tiskopisy / NCR CF', bulk: 1.18, grammages: [57, 60, 75, 80, 130, 170], defaultG: 57, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'lecta-termax-tes', name: 'Termax TES (POS pokladní kotoučky, BPA-free)', category: 'Kotoučky / Termo', bulk: 1.10, grammages: [44, 48, 55, 58], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'lecta-termax-tfx', name: 'Termax TFX / TFS (bez fenolu, ATM / etikety / jízdenky)', category: 'Kotoučky / Termo Top', bulk: 1.06, grammages: [55, 70, 75, 80, 130, 175], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Burgo',
    grades: [
      { id: 'burgo-offset', name: 'Burgo Offset / Uno Offset (nenatíraný)', category: 'Tiskopisy / Ofset', bulk: 1.26, grammages: [60, 70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'burgo-preprint', name: 'Burgo Preprint / Laser (tiskopisy a formuláře)', category: 'Tiskopisy / Preprint', bulk: 1.29, grammages: [70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'burgo-r4-gloss', name: 'R4 / Chorus Gloss (křída lesk)', category: 'Natíraný lesk', bulk: 0.78, grammages: [80, 90, 100, 115, 130, 150, 170, 200], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'burgo-r4-matt', name: 'R4 / Chorus Satin & Matt (křída mat)', category: 'Natíraný mat', bulk: 0.88, grammages: [80, 90, 100, 115, 130, 150, 170, 200], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 },
      { id: 'burgo-r4-bulky', name: 'R4 Next Bulky / Respecta Bulky', category: 'Objemový natíraný', bulk: 1.05, grammages: [80, 90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'burgo-unoweb', name: 'Uno Web (LWC kotoučový)', category: 'LWC', bulk: 0.85, grammages: [51, 54, 57, 60, 65, 70, 80], defaultG: 60, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 }
    ]
  },

  // === KOTOUČKY: SPECIALIZOVANÍ VÝROBCI TERMOPAPÍRŮ A KOTOUČKŮ ===
  {
    manufacturer: 'Jujo Thermal (Finsko)',
    grades: [
      { id: 'jujo-ksf', name: 'JujoP-KSF (dříve AP50KS-F, POS bez fenolu)', category: 'Kotoučky / Termo', bulk: 1.13, grammages: [44, 48, 55, 58], defaultG: 55, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'jujo-ksf3', name: 'JujoP-KSF3 (vysoký objem, 44 g = 56 µm)', category: 'Kotoučky / Termo objem.', bulk: 1.25, grammages: [44, 48, 55], defaultG: 44, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'jujo-ksfz', name: 'JujoT-KSFZ (Top-Coated, váhy / etikety / 25 let)', category: 'Kotoučky / Termo Top', bulk: 1.14, grammages: [55, 70, 75, 80], defaultG: 55, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'jujo-ktn', name: 'JujoT-KTN / KMH (silný termokarton, jízdenky)', category: 'Kotoučky / Termokarton', bulk: 1.00, grammages: [105, 110, 130, 150, 175], defaultG: 110, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 6.0 }
    ]
  },
  {
    manufacturer: 'Hansol Paper (Termopapíry)',
    grades: [
      { id: 'hansol-ntc', name: 'Hansol NTC AF / SF (POS / ATM kotoučky, BPA-free)', category: 'Kotoučky / Termo', bulk: 1.10, grammages: [44, 48, 50, 55, 58, 65], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'hansol-tc', name: 'Hansol TC (Top-Coated, váhy / etikety / parkování)', category: 'Kotoučky / Termo Top', bulk: 1.06, grammages: [70, 75, 80, 95], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Termopapíry (Obecný přehled)',
    grades: [
      { id: 'thermo-std-48', name: 'Termopapír standard 48 g (BPA/fenol-free, pokladní)', category: 'Kotoučky / Termo', bulk: 1.09, grammages: [44, 48, 55, 58, 65], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'thermo-std-55', name: 'Termopapír standard 55 g (pokladny / terminály)', category: 'Kotoučky / Termo', bulk: 1.09, grammages: [48, 55, 58, 65], defaultG: 55, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'thermo-top', name: 'Termopapír Top-Coated (chráněný / etikety / váhy)', category: 'Kotoučky / Termo Top', bulk: 1.05, grammages: [70, 75, 80, 95, 130], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'thermo-ticket', name: 'Termokarton (jízdenky / vstupenky / parkování)', category: 'Kotoučky / Termokarton', bulk: 1.08, grammages: [130, 150, 175, 200], defaultG: 175, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 4.5 }
    ]
  },
  {
    manufacturer: 'Papíry na kotoučky (Pokladní & Registrační)',
    grades: [
      { id: 'pos-offset', name: 'Kotoučkový ofset (jehličkové pokladny / kalkulačky)', category: 'Kotoučky / Ofset', bulk: 1.25, grammages: [55, 60, 70, 80], defaultG: 60, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'pos-thermo', name: 'Kotoučkový termopapír (mateřská role 57/80 mm)', category: 'Kotoučky / Termo', bulk: 1.09, grammages: [44, 48, 55, 58], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'pos-ncr', name: 'Kotoučkový samopropisovací (CB+CF / SC)', category: 'Kotoučky / NCR', bulk: 1.30, grammages: [54, 58, 60], defaultG: 58, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },

  // === SÁČKY: NEPROMASTITELNÉ, BARIÉROVÉ & KRAFT (MG/MF) ===
  {
    manufacturer: 'KRPA Paper (Hostinné, ČR)',
    grades: [
      { id: 'krpa-khpack-superior', name: 'KH PACK® Superior (bílý MF nepromastitelný — sáčky / gastro / řezník)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [30, 32, 35, 38, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-supreme', name: 'KH PACK® Supreme (prémiový kompostovatelný EN 13432, sáčky / gastro)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [30, 32, 35, 38, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-supreme-se', name: 'KH PACK® Supreme SE (Slip-easy — snížené tření, sáčkovačky / košíčky)', category: 'Sáčky / Slip-easy', bulk: 1.10, grammages: [35, 38, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-prestige', name: 'KH PACK® Prestige (vysoká bariéra, náročné mastné potraviny / kašírování)', category: 'Sáčky / Bariérový', bulk: 1.14, grammages: [30, 35, 40, 45, 50, 60, 70], defaultG: 45, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-prime', name: 'KH PACK® Prime (dříve Basic Resistance — pekařské sáčky / gastro)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [30, 32, 35, 38, 40, 45, 50, 60, 70], defaultG: 38, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-smart', name: 'KH PACK® Smart (univerzální nepromastitelný na sáčky a balení)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [30, 35, 38, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-pure', name: 'KH PACK® Pure (čistý potravinářský bezdřevý MF)', category: 'Sáčky / Potravinářský', bulk: 1.13, grammages: [30, 35, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-base', name: 'KH PACK® Base (podklad pro voskování, extruzi, laminaci a kašírování)', category: 'Sáčky / Laminace', bulk: 1.14, grammages: [30, 35, 40, 45, 50, 60, 70], defaultG: 40, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-khpack-ht', name: 'KH PACK® HT (High Temperature — mikrovlnka / vyšší teploty)', category: 'Sáčky / HT bariéra', bulk: 1.12, grammages: [35, 40, 45, 50, 60, 70], defaultG: 45, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'krpa-bake', name: 'KRPA Silikonovaný (pečicí papír & pečicí košíčky)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45, 50], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 }
    ]
  },
  {
    manufacturer: 'Cartiere Ermolli (Emiliano Ermolli)',
    grades: [
      { id: 'ermolli-ermogrease', name: 'Ermogrease (nepromastitelný KIT 4–10, sáčky)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [35, 39, 40, 45, 50, 60, 70, 80, 100, 120, 150], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermogrease-ff', name: 'Ermogrease FF (bezfluórový White / Havana)', category: 'Sáčky / Nepromastitelný FF', bulk: 1.15, grammages: [39, 40, 45, 50, 60, 70, 80], defaultG: 45, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermopack', name: 'Ermopack (1str. nepromastitelný KIT 8, laminace)', category: 'Sáčky / Laminace', bulk: 1.14, grammages: [35, 40, 45, 50, 60, 70, 80], defaultG: 40, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermosil', name: 'Ermosil (pečicí silikonovaný do 220 °C)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45, 50, 60, 80, 120, 150], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-glassine', name: 'Ermolli Glassine / technický kalandrovaný', category: 'Sáčky / Glassine', bulk: 0.90, grammages: [40, 50, 60, 70, 80, 90], defaultG: 60, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Nordic Paper (Natural Greaseproof)',
    grades: [
      { id: 'nordic-superperga-ws', name: 'SuperPerga® WS Parchment / Opaque (bílý na sáčky)', category: 'Sáčky / Nepromastitelný', bulk: 1.10, grammages: [32, 35, 38, 40, 45, 50, 60], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'nordic-superperga-golden', name: 'SuperPerga® Golden WS (přírodní hnědý nepromastitelný)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [35, 40, 45, 50], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'nordic-singleproof', name: 'SingleProof® (1str. silikonovaný, pečicí košíčky)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45, 50], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 }
    ]
  },
  {
    manufacturer: 'Billerud (Švédsko — Sáčky & Kraft)',
    grades: [
      { id: 'billerud-axello', name: 'Billerud Axello® Glaze / Glaze X (bílý MG na mouku/cukr)', category: 'Sáčky / Kraft bílý', bulk: 1.24, grammages: [60, 70, 80, 90, 100, 110], defaultG: 70, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'billerud-basix', name: 'Billerud Basix Kraft (hnědý/bílý pekařské sáčky)', category: 'Sáčky / Kraft MG', bulk: 1.30, grammages: [35, 40, 50, 60, 70, 80], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'billerud-xpression', name: 'Billerud Xpression / Tough (odnosné tašky & pevné sáčky)', category: 'Sáčky / Tašky', bulk: 1.32, grammages: [70, 80, 90, 100, 110, 120], defaultG: 90, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 }
    ]
  },
  {
    manufacturer: 'Heinzel / Starkraft (Pöls, Rakousko)',
    grades: [
      { id: 'starkraft-mg-white', name: 'Starkraft MG White (bílý hladký kraft na sáčky)', category: 'Sáčky / Kraft bílý', bulk: 1.25, grammages: [28, 32, 35, 40, 50, 60, 70, 80, 90, 100, 120], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'starkraft-mg-brown', name: 'Starkraft MG Brown (hnědý hladký kraft na sáčky)', category: 'Sáčky / Kraft hnědý', bulk: 1.30, grammages: [32, 35, 40, 50, 60, 70, 80, 90, 100], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'starkraft-shopper', name: 'Starkraft Shopper White / Brown (nákupní tašky & sáčky)', category: 'Sáčky / Tašky', bulk: 1.32, grammages: [70, 80, 90, 100, 110, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 }
    ]
  },
  {
    manufacturer: 'Nepromastitelné (Obecný přehled)',
    grades: [
      { id: 'gp-natural', name: 'Nepromastitelný bílý / přírodní (KIT 4–7, gastro)', category: 'Sáčky / Nepromastitelný', bulk: 1.12, grammages: [32, 35, 38, 40, 45, 50, 60], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'gp-baking', name: 'Pečicí papír silikonovaný (oboustranný)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'gp-butcher', name: 'Řeznický / pergamenová náhrada (s PE vrstvou)', category: 'Gastro / PE', bulk: 1.18, grammages: [40, 50, 60, 70], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Kraft na sáčky (Obecný přehled)',
    grades: [
      { id: 'kraft-brown-mg', name: 'Kraft hnědý hladký MG (sáčky pečivo, mouka)', category: 'Sáčky / Kraft hnědý', bulk: 1.30, grammages: [35, 40, 50, 60, 70, 80, 90, 100], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-white-mg', name: 'Kraft bílý bělený MG (pekárenské / lékárenské sáčky)', category: 'Sáčky / Kraft bílý', bulk: 1.26, grammages: [35, 40, 50, 60, 70, 80], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-ribbed', name: 'Kraft pruhovaný / žebrovaný (hnědý i bílý)', category: 'Sáčky / Kraft žebrovaný', bulk: 1.34, grammages: [40, 50, 60, 70, 80], defaultG: 60, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-sack', name: 'Sack Kraft / pytlový kraft (vysokopevnostní)', category: 'Sáčky / Pytlový kraft', bulk: 1.38, grammages: [70, 80, 90, 100, 110, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 }
    ]
  },

  // === VELKÉ EVROPSKÉ SKUPINY (TISKOPISY + SÁČKY) ===
  {
    manufacturer: 'Mondi (Tiskopisy & Štětí Kraft)',
    grades: [
      { id: 'mondi-maestro', name: 'Maestro Print / Preprint (tiskopisy / ofset)', category: 'Tiskopisy / Ofset', bulk: 1.25, grammages: [70, 80, 90, 100, 120, 150], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-dns', name: 'DNS High-Speed Inkjet / Preprint (tiskopisy)', category: 'Tiskopisy / Preprint', bulk: 1.28, grammages: [70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-biotop', name: 'BIO TOP 3® / Nautilus (přírodní / recykl. tiskopisy)', category: 'Tiskopisy / Eko', bulk: 1.28, grammages: [70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-colorcopy', name: 'Color Copy (hlazený digitální)', category: 'Hlazený', bulk: 1.03, grammages: [90, 100, 120, 160, 200, 250], defaultG: 100, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 },
      { id: 'mondi-adv-mg-white', name: 'Ad/Vantage MG White Flex / Cote (Štětí — bílý na sáčky)', category: 'Sáčky / Kraft bílý', bulk: 1.25, grammages: [30, 35, 40, 50, 60, 70, 80], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-adv-mg-brown', name: 'Ad/Vantage MG Brown (Štětí — hnědý kraft na sáčky)', category: 'Sáčky / Kraft hnědý', bulk: 1.30, grammages: [30, 35, 40, 50, 60, 70, 80, 90, 100, 120], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-bohemia-ribbed', name: 'Advantage Bohemia MG Ribbed (Štětí — žebrovaný)', category: 'Sáčky / Kraft žebrovaný', bulk: 1.34, grammages: [40, 50, 60, 70, 80], defaultG: 60, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-adv-smooth-ws', name: 'Ad/Vantage Smooth White Strong / WS (sáčky mouka/potraviny)', category: 'Sáčky / Kraft hlazený', bulk: 1.22, grammages: [50, 60, 70, 80, 90, 100, 120], defaultG: 70, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-adv-sack', name: 'Ad/Vantage Semi Extensible / Speed (pytlový kraft)', category: 'Sáčky / Pytlový kraft', bulk: 1.38, grammages: [70, 80, 90, 100, 110, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 }
    ]
  },
  {
    manufacturer: 'UPM (Tiskopisy & Specialty Sáčky)',
    grades: [
      { id: 'upm-fine', name: 'UPM Fine / Preprint (tiskopisy / bezdřevý ofset)', category: 'Tiskopisy / Preprint', bulk: 1.26, grammages: [70, 80, 90, 100, 120, 150], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'upm-solide-strong', name: 'UPM Solide™ Strong / Base (MF kraft na sáčky)', category: 'Sáčky / Kraft MF', bulk: 1.28, grammages: [40, 50, 60, 70, 80, 90, 100], defaultG: 60, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'upm-solide-lucent', name: 'UPM Solide™ Lucent (hlazený průsvitný / sáčky)', category: 'Sáčky / Hlazený', bulk: 1.05, grammages: [40, 45, 50, 60, 70], defaultG: 45, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'upm-asendo', name: 'UPM Asendo™ / Asendo Pro (bariérový nepromastitelný)', category: 'Sáčky / Bariérový', bulk: 1.12, grammages: [40, 50, 60, 70, 80, 90], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'upm-finesse-gloss', name: 'UPM Finesse Gloss (křída lesk)', category: 'Natíraný lesk', bulk: 0.78, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'upm-finesse-silk', name: 'UPM Finesse Silk / Matt (křída mat)', category: 'Natíraný mat', bulk: 0.88, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 }
    ]
  },
  {
    manufacturer: 'Sappi',
    grades: [
      { id: 'sappi-magno-gloss', name: 'Magno Gloss (natíraný lesk)', category: 'Natíraný lesk', bulk: 0.77, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'sappi-magno-satin', name: 'Magno Satin / Matt (polomat)', category: 'Natíraný mat', bulk: 0.86, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 },
      { id: 'sappi-seal', name: 'Sappi Seal / Guard (bariérový svařitelný na sáčky)', category: 'Sáčky / Bariérový', bulk: 1.05, grammages: [50, 60, 70, 80, 95], defaultG: 70, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Stora Enso',
    grades: [
      { id: 'se-multicopy', name: 'MultiCopy / Ofset (tiskopisy)', category: 'Tiskopisy / Ofset', bulk: 1.28, grammages: [75, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'se-lumi', name: 'LumiSilk / LumiArt (natíraný)', category: 'Natíraný', bulk: 0.85, grammages: [90, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 },
      { id: 'se-lumiflex', name: 'LumiFlex Light / Strong (1str. natíraný na sáčky)', category: 'Sáčky / Flexo', bulk: 0.96, grammages: [60, 70, 80, 90, 100], defaultG: 70, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  }
];

export const FACTORY_REELS = [
  // NCR (Tiskopisy)
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-classic-cb', label: 'Giroform Classic CB 52', g: 52, t: 69, core: 76, wall: 8, lenKm: 11.5, diaMm: 1009, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-classic-cfb', label: 'Giroform Classic CFB 51 / 53', g: 53, t: 70, core: 76, wall: 8, lenKm: 11.5, diaMm: 1017, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-classic-cf', label: 'Giroform Classic CF 53', g: 53, t: 63, core: 76, wall: 8, lenKm: 11.5, diaMm: 965, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-ultra', label: 'Giroform Ultra CB/CFB/CF 58–60', g: 60, t: 77, core: 76, wall: 8, lenKm: 11.5, diaMm: 1066, widths: '240, 330, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-digital', label: 'Giroform Digital / Classic 80', g: 80, t: 99, core: 76, wall: 8, lenKm: 7.0, diaMm: 944, widths: '240, 330, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'giro-classic-cf', label: 'Giroform CF 128 / 170 (karton)', g: 170, t: 200, core: 76, wall: 8, lenKm: 3.5, diaMm: 948, widths: '240, 330, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Reacto (Koehler)', gradeId: 'reacto-cb', label: 'Reacto CB 56 / 60', g: 60, t: 78, core: 76, wall: 8, lenKm: 11.5, diaMm: 1073, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Reacto (Koehler)', gradeId: 'reacto-cfb', label: 'Reacto CFB 53 / 60', g: 53, t: 68, core: 76, wall: 8, lenKm: 11.5, diaMm: 1002, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Reacto (Koehler)', gradeId: 'reacto-cf', label: 'Reacto CF 57 / 60', g: 57, t: 68, core: 76, wall: 8, lenKm: 11.5, diaMm: 1002, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Reacto (Koehler)', gradeId: 'reacto-laser', label: 'Reacto Laser CB/CF 80', g: 80, t: 98, core: 76, wall: 8, lenKm: 7.0, diaMm: 939, widths: '240, 330, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Lecta / Torraspapel (Eurocalco & Termax)', gradeId: 'lecta-eurocalco-cb', label: 'Lecta Eurocalco CB 60', g: 60, t: 77, core: 76, wall: 8, lenKm: 11.5, diaMm: 1066, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  { cat: 'ncr', mfg: 'Lecta / Torraspapel (Eurocalco & Termax)', gradeId: 'lecta-eurocalco-cfb', label: 'Lecta Eurocalco CFB 53', g: 53, t: 69, core: 76, wall: 8, lenKm: 11.5, diaMm: 1009, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 240 },
  // Preprint / Tabelační (Tiskopisy)
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 70 (tabelační)', g: 70, t: 91, core: 76, wall: 8, lenKm: 11.5, diaMm: 1158, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 80 (tiskopisy)', g: 80, t: 104, core: 76, wall: 8, lenKm: 11.5, diaMm: 1238, widths: '220, 240, 330, 420, 480 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 80 (Ø 1050)', g: 80, t: 104, core: 76, wall: 8, lenKm: 8.264, diaMm: 1050, widths: '220, 240, 330, 420, 480 mm', loadMode: 'dim', defaultW: 420 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 90 (Ø 1050)', g: 90, t: 117, core: 76, wall: 8, lenKm: 7.259, diaMm: 1050, widths: '240, 340, 440, 480 mm', loadMode: 'dim', defaultW: 240 },
  { cat: 'preprint', mfg: 'Burgo', gradeId: 'burgo-preprint', label: 'Burgo Preprint 80 (tiskopisy)', g: 80, t: 103, core: 76, wall: 8, lenKm: 11.5, diaMm: 1232, widths: '240, 330, 420, 480 mm', loadMode: 'length', defaultW: 420 },
  // Offset (Tiskopisy)
  { cat: 'offset', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-graphic', label: 'Amber Graphic 70 (11,5 km)', g: 70, t: 89, core: 76, wall: 8, lenKm: 11.5, diaMm: 1145, widths: '240, 315, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'offset', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-graphic', label: 'Amber Graphic 80 (Ø 1200)', g: 80, t: 99, core: 76, wall: 8, lenKm: 11.5, diaMm: 1208, widths: '315, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'offset', mfg: 'Burgo', gradeId: 'burgo-offset', label: 'Burgo Offset 80 (11,5 km)', g: 80, t: 101, core: 76, wall: 8, lenKm: 11.5, diaMm: 1220, widths: '240, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'offset', mfg: 'Mondi (Tiskopisy & Štětí Kraft)', gradeId: 'mondi-maestro', label: 'Mondi Maestro Print 80 (11,5 km)', g: 80, t: 100, core: 76, wall: 8, lenKm: 11.5, diaMm: 1214, widths: '240, 330, 375, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'offset', mfg: 'UPM (Tiskopisy & Specialty Sáčky)', gradeId: 'upm-fine', label: 'UPM Fine / Preprint 80 (11,5 km)', g: 80, t: 101, core: 76, wall: 8, lenKm: 11.5, diaMm: 1220, widths: '240, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  // Termo & Kotoučky
  { cat: 'thermo', mfg: 'Reacto (Koehler)', gradeId: 'koehler-kt-pf', label: 'Koehler KT 48 PF (POS bez fenolu)', g: 48, t: 53, core: 76, wall: 8, lenKm: 14.0, diaMm: 976, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Reacto (Koehler)', gradeId: 'koehler-blue4est', label: 'Koehler Blue4est® 48 g (eko modrý)', g: 48, t: 56, core: 76, wall: 8, lenKm: 14.0, diaMm: 1003, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Giro (Giroform / Mitsubishi)', gradeId: 'mitsu-thermoscript-pos', label: 'Mitsubishi thermoscript P5047 55 g', g: 55, t: 60, core: 76, wall: 8, lenKm: 11.5, diaMm: 942, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Jujo Thermal (Finsko)', gradeId: 'jujo-ksf', label: 'JujoP-KSF 55 g (POS bez fenolu)', g: 55, t: 62, core: 76, wall: 8, lenKm: 11.5, diaMm: 957, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Lecta / Torraspapel (Eurocalco & Termax)', gradeId: 'lecta-termax-tes', label: 'Lecta Termax TES 48 g (POS)', g: 48, t: 53, core: 76, wall: 8, lenKm: 14.0, diaMm: 976, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Hansol Paper (Termopapíry)', gradeId: 'hansol-ntc', label: 'Hansol NTC AF 48 g (POS/ATM)', g: 48, t: 53, core: 76, wall: 8, lenKm: 14.0, diaMm: 976, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Termopapíry (Obecný přehled)', gradeId: 'thermo-top', label: 'Termopapír Top-Coated 75 g (váhy/etikety)', g: 75, t: 79, core: 76, wall: 8, lenKm: 11.5, diaMm: 1080, widths: '330, 420, 480 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'thermo', mfg: 'Papíry na kotoučky (Pokladní & Registrační)', gradeId: 'pos-offset', label: 'Kotoučkový ofset 60 g (mateřská role)', g: 60, t: 75, core: 76, wall: 8, lenKm: 11.5, diaMm: 1052, widths: '380, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  // Nepromastitelné & Kraft na sáčky
  { cat: 'packaging', mfg: 'KRPA Paper (Hostinné, ČR)', gradeId: 'krpa-khpack-superior', label: 'KRPA KH PACK® Superior 40 g (sáčky / gastro)', g: 40, t: 45, core: 76, wall: 8, lenKm: 14.0, diaMm: 900, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'KRPA Paper (Hostinné, ČR)', gradeId: 'krpa-khpack-supreme', label: 'KRPA KH PACK® Supreme 40 g (kompostovatelný)', g: 40, t: 45, core: 76, wall: 8, lenKm: 14.0, diaMm: 900, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'KRPA Paper (Hostinné, ČR)', gradeId: 'krpa-khpack-prestige', label: 'KRPA KH PACK® Prestige 45 g (vysoká bariéra)', g: 45, t: 51, core: 76, wall: 8, lenKm: 14.0, diaMm: 958, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'KRPA Paper (Hostinné, ČR)', gradeId: 'krpa-bake', label: 'KRPA Silikonovaný 41 g (pečicí)', g: 41, t: 44, core: 76, wall: 8, lenKm: 14.0, diaMm: 890, widths: '380, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermogrease', label: 'Ermolli Ermogrease 40 g (KIT 4–10)', g: 40, t: 45, core: 76, wall: 8, lenKm: 14.0, diaMm: 900, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermogrease-ff', label: 'Ermolli Ermogrease FF 45 g (bezfluórový)', g: 45, t: 52, core: 76, wall: 8, lenKm: 14.0, diaMm: 968, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermosil', label: 'Ermolli Ermosil 41 g (pečicí silikon.)', g: 41, t: 44, core: 76, wall: 8, lenKm: 14.0, diaMm: 890, widths: '380, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Nordic Paper (Natural Greaseproof)', gradeId: 'nordic-superperga-ws', label: 'Nordic SuperPerga WS 40 g (nepromastitelný)', g: 40, t: 44, core: 76, wall: 8, lenKm: 14.0, diaMm: 890, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Mondi (Tiskopisy & Štětí Kraft)', gradeId: 'mondi-adv-mg-brown', label: 'Mondi Štětí Ad/Vantage MG Brown 50 g', g: 50, t: 65, core: 76, wall: 8, lenKm: 11.5, diaMm: 980, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Mondi (Tiskopisy & Štětí Kraft)', gradeId: 'mondi-adv-mg-white', label: 'Mondi Štětí Ad/Vantage MG White 50 g', g: 50, t: 63, core: 76, wall: 8, lenKm: 11.5, diaMm: 965, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Mondi (Tiskopisy & Štětí Kraft)', gradeId: 'mondi-bohemia-ribbed', label: 'Mondi Bohemia MG Ribbed 60 g (žebrovaný)', g: 60, t: 80, core: 76, wall: 8, lenKm: 11.5, diaMm: 1086, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Billerud (Švédsko — Sáčky & Kraft)', gradeId: 'billerud-axello', label: 'Billerud Axello Glaze 70 g (mouka/cukr)', g: 70, t: 87, core: 76, wall: 8, lenKm: 11.5, diaMm: 1132, widths: '420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Heinzel / Starkraft (Pöls, Rakousko)', gradeId: 'starkraft-mg-white', label: 'Starkraft MG White 50 g (pekařské sáčky)', g: 50, t: 63, core: 76, wall: 8, lenKm: 11.5, diaMm: 965, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'UPM (Tiskopisy & Specialty Sáčky)', gradeId: 'upm-asendo', label: 'UPM Asendo 50 g (bariérový na sáčky)', g: 50, t: 56, core: 76, wall: 8, lenKm: 11.5, diaMm: 910, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 450 }
];
