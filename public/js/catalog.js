// === Katalog výrobců, druhů papíru a továrních návinů (do 500 mm) ===
// Modulární datový soubor — snadno rozšiřitelný o další výrobce nebo napojení na Firestore.

export const BUILTIN_CATALOG = [
  {
    manufacturer: 'Amber (Arctic Paper)',
    grades: [
      { id: 'amber-preprint', name: 'Amber Preprint (tiskopisy / tabelační / OCR)', category: 'Preprint / Tabelační', bulk: 1.30, grammages: [70, 75, 80, 90, 100, 120, 160], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'amber-graphic', name: 'Amber Graphic (bezdřevý ofset)', category: 'Ofset', bulk: 1.24, grammages: [50, 60, 70, 80, 90, 100, 120, 150, 170], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'amber-volume', name: 'Amber Volume (objemový)', category: 'Objemový', bulk: 1.50, grammages: [70, 80, 90, 100, 115, 130], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 },
      { id: 'amber-highway', name: 'Amber Highway (kotoučový / inkjet)', category: 'Kotoučový', bulk: 1.28, grammages: [60, 70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Giro (Giroform / Mitsubishi)',
    grades: [
      { id: 'giro-classic-cb', name: 'Giroform Classic CB (vrchní)', category: 'NCR CB', bulk: 1.32, grammages: [52, 56, 60], defaultG: 52, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-classic-cfb', name: 'Giroform Classic CFB (střední)', category: 'NCR CFB', bulk: 1.35, grammages: [51, 53, 82], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-classic-cf', name: 'Giroform Classic CF (spodní)', category: 'NCR CF', bulk: 1.18, grammages: [53, 79, 128, 170], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-ultra', name: 'Giroform Ultra (CB 58/77, CFB 58, CF 60)', category: 'NCR Ultra', bulk: 1.28, grammages: [58, 60, 77], defaultG: 60, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-digital', name: 'Giroform Digital / Laser (CB/CFB/CF)', category: 'NCR Laser', bulk: 1.24, grammages: [80, 170], defaultG: 80, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'giro-deka', name: 'Giroform Deka SC / CB SC', category: 'NCR SC', bulk: 1.32, grammages: [54, 58], defaultG: 54, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'giro-ocr', name: 'Giroform OCR (CB 91 / CF 92)', category: 'NCR OCR', bulk: 1.22, grammages: [91, 92], defaultG: 91, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 }
    ]
  },
  {
    manufacturer: 'Reacto (Koehler)',
    grades: [
      { id: 'reacto-cb', name: 'Reacto CB (vrchní samopropisovací)', category: 'NCR CB', bulk: 1.25, grammages: [56, 60, 75, 80, 90], defaultG: 60, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-cfb', name: 'Reacto CFB (střední samopropisovací)', category: 'NCR CFB', bulk: 1.28, grammages: [53, 56, 60, 80], defaultG: 53, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-cf', name: 'Reacto CF (spodní samopropisovací)', category: 'NCR CF', bulk: 1.15, grammages: [57, 60, 80, 130, 170], defaultG: 57, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'reacto-laser', name: 'Reacto Laser (CB 80 / CFB 86 / CF 80)', category: 'NCR Laser', bulk: 1.22, grammages: [80, 86], defaultG: 80, defaultWidth: 240, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 }
    ]
  },
  {
    manufacturer: 'Burgo',
    grades: [
      { id: 'burgo-offset', name: 'Burgo Offset / Uno Offset (nenatíraný)', category: 'Ofset', bulk: 1.26, grammages: [60, 70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'burgo-r4-gloss', name: 'R4 / Chorus Gloss (křída lesk)', category: 'Natíraný lesk', bulk: 0.78, grammages: [80, 90, 100, 115, 130, 150, 170, 200], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'burgo-r4-matt', name: 'R4 / Chorus Satin & Matt (křída mat)', category: 'Natíraný mat', bulk: 0.88, grammages: [80, 90, 100, 115, 130, 150, 170, 200], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 },
      { id: 'burgo-r4-bulky', name: 'R4 Next Bulky / Respecta Bulky', category: 'Objemový natíraný', bulk: 1.05, grammages: [80, 90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 7.0 },
      { id: 'burgo-unoweb', name: 'Uno Web (LWC kotoučový)', category: 'LWC', bulk: 0.85, grammages: [51, 54, 57, 60, 65, 70, 80], defaultG: 60, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 }
    ]
  },
  {
    manufacturer: 'Termopapíry (Koehler / Mitsubishi / Jujo / Hansol)',
    grades: [
      { id: 'thermo-std-48', name: 'Termopapír standard (BPA-free, pokladní)', category: 'Termo standard', bulk: 1.09, grammages: [44, 48, 55, 58, 65], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'thermo-std-55', name: 'Termopapír standard 55 g (pokladny / terminály)', category: 'Termo standard', bulk: 1.09, grammages: [48, 55, 58, 65], defaultG: 55, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'thermo-top', name: 'Termopapír Top-Coated (chráněný / etikety / váhy)', category: 'Termo Top', bulk: 1.05, grammages: [70, 75, 80, 95, 130], defaultG: 75, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'thermo-ticket', name: 'Termokarton (jízdenky / vstupenky / parkování)', category: 'Termokarton', bulk: 1.08, grammages: [130, 150, 175, 200], defaultG: 175, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 4.5 }
    ]
  },
  {
    manufacturer: 'Papíry na kotoučky (Pokladní & Registrační)',
    grades: [
      { id: 'pos-offset', name: 'Kotoučkový ofset (jehličkové pokladny / kalkulačky)', category: 'Kotoučky ofset', bulk: 1.25, grammages: [55, 60, 70, 80], defaultG: 60, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'pos-thermo', name: 'Kotoučkový termopapír (mateřská role 57/80 mm)', category: 'Kotoučky termo', bulk: 1.09, grammages: [44, 48, 55, 58], defaultG: 48, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'pos-ncr', name: 'Kotoučkový samopropisovací (CB+CF / SC)', category: 'Kotoučky NCR', bulk: 1.30, grammages: [54, 58, 60], defaultG: 58, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Nepromastitelné (KRPA / Metsä / Ahlstrom)',
    grades: [
      { id: 'gp-natural', name: 'Nepromastitelný bílý / přírodní (KIT 4–7, gastro)', category: 'Nepromastitelný', bulk: 1.12, grammages: [32, 35, 38, 40, 45, 50, 60], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'gp-baking', name: 'Pečicí papír silikonovaný (oboustranný)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'gp-butcher', name: 'Řeznický / pergamenová náhrada (s PE vrstvou)', category: 'Gastro / PE', bulk: 1.18, grammages: [40, 50, 60, 70], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Cartiere Ermolli (Emiliano Ermolli)',
    grades: [
      { id: 'ermolli-ermogrease', name: 'Ermogrease (nepromastitelný KIT 4–10, sáčky)', category: 'Nepromastitelný', bulk: 1.12, grammages: [35, 39, 40, 45, 50, 60, 70, 80, 100, 120, 150], defaultG: 40, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermogrease-ff', name: 'Ermogrease FF (bezfluórový White / Havana)', category: 'Nepromastitelný FF', bulk: 1.15, grammages: [39, 40, 45, 50, 60, 70, 80], defaultG: 45, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermopack', name: 'Ermopack (1str. nepromastitelný KIT 8, laminace)', category: 'Laminace / Gastro', bulk: 1.14, grammages: [35, 40, 45, 50, 60, 70, 80], defaultG: 40, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-ermosil', name: 'Ermosil (pečicí silikonovaný do 220 °C)', category: 'Pečicí silikon.', bulk: 1.08, grammages: [39, 41, 45, 50, 60, 80, 120, 150], defaultG: 41, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 14.0 },
      { id: 'ermolli-glassine', name: 'Ermolli Glassine / technický kalandrovaný', category: 'Technický / Glassine', bulk: 0.90, grammages: [40, 50, 60, 70, 80, 90], defaultG: 60, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 }
    ]
  },
  {
    manufacturer: 'Kraft na sáčky (Mondi Štětí / Billerud / Heinzel)',
    grades: [
      { id: 'kraft-brown-mg', name: 'Kraft hnědý hladký MG (sáčky pečivo, mouka)', category: 'Kraft hnědý', bulk: 1.30, grammages: [35, 40, 50, 60, 70, 80, 90, 100], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-white-mg', name: 'Kraft bílý bělený MG (pekárenské / lékárenské sáčky)', category: 'Kraft bílý', bulk: 1.26, grammages: [35, 40, 50, 60, 70, 80], defaultG: 50, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-ribbed', name: 'Kraft pruhovaný / žebrovaný (hnědý i bílý)', category: 'Kraft žebrovaný', bulk: 1.34, grammages: [40, 50, 60, 70, 80], defaultG: 60, defaultWidth: 450, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'kraft-sack', name: 'Sack Kraft / pytlový kraft (vysokopevnostní)', category: 'Pytlový kraft', bulk: 1.38, grammages: [70, 80, 90, 100, 110, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 10.0 }
    ]
  },
  {
    manufacturer: 'Mondi',
    grades: [
      { id: 'mondi-maestro', name: 'Maestro Print / Preprint (ofset)', category: 'Ofset', bulk: 1.25, grammages: [70, 80, 90, 100, 120, 150], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-dns', name: 'DNS High-Speed Inkjet / Preprint', category: 'Inkjet / Preprint', bulk: 1.28, grammages: [70, 80, 90, 100, 120], defaultG: 80, defaultWidth: 480, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'mondi-colorcopy', name: 'Color Copy (hlazený digitální)', category: 'Hlazený', bulk: 1.03, grammages: [90, 100, 120, 160, 200, 250], defaultG: 100, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 }
    ]
  },
  {
    manufacturer: 'UPM',
    grades: [
      { id: 'upm-fine', name: 'UPM Fine / Preprint (bezdřevý ofset)', category: 'Ofset / Preprint', bulk: 1.26, grammages: [70, 80, 90, 100, 120, 150], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'upm-finesse-gloss', name: 'UPM Finesse Gloss (křída lesk)', category: 'Natíraný lesk', bulk: 0.78, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'upm-finesse-silk', name: 'UPM Finesse Silk / Matt (křída mat)', category: 'Natíraný mat', bulk: 0.88, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 }
    ]
  },
  {
    manufacturer: 'Sappi',
    grades: [
      { id: 'sappi-magno-gloss', name: 'Magno Gloss (natíraný lesk)', category: 'Natíraný lesk', bulk: 0.77, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.5 },
      { id: 'sappi-magno-satin', name: 'Magno Satin / Matt (polomat)', category: 'Natíraný mat', bulk: 0.86, grammages: [90, 100, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 }
    ]
  },
  {
    manufacturer: 'Stora Enso',
    grades: [
      { id: 'se-multicopy', name: 'MultiCopy / Ofset', category: 'Ofset', bulk: 1.28, grammages: [75, 80, 90, 100, 120], defaultG: 80, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 11.5 },
      { id: 'se-lumi', name: 'LumiSilk / LumiArt (natíraný)', category: 'Natíraný', bulk: 0.85, grammages: [90, 115, 130, 150, 170], defaultG: 115, defaultWidth: 420, defaultCore: 76, defaultWall: 8, defaultLenKm: 8.0 }
    ]
  }
];

export const FACTORY_REELS = [
  // NCR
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
  // Preprint / Tabelační
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 70 (tabelační)', g: 70, t: 91, core: 76, wall: 8, lenKm: 11.5, diaMm: 1158, widths: '240, 330, 375, 420, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 80 (tiskopisy)', g: 80, t: 104, core: 76, wall: 8, lenKm: 11.5, diaMm: 1238, widths: '220, 240, 330, 420, 480 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 80 (Ø 1050)', g: 80, t: 104, core: 76, wall: 8, lenKm: 8.264, diaMm: 1050, widths: '220, 240, 330, 420, 480 mm', loadMode: 'dim', defaultW: 420 },
  { cat: 'preprint', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-preprint', label: 'Amber Preprint 90 (Ø 1050)', g: 90, t: 117, core: 76, wall: 8, lenKm: 7.259, diaMm: 1050, widths: '240, 340, 440, 480 mm', loadMode: 'dim', defaultW: 240 },
  // Offset
  { cat: 'offset', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-graphic', label: 'Amber Graphic 70 (11,5 km)', g: 70, t: 89, core: 76, wall: 8, lenKm: 11.5, diaMm: 1145, widths: '240, 315, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'offset', mfg: 'Amber (Arctic Paper)', gradeId: 'amber-graphic', label: 'Amber Graphic 80 (Ø 1200)', g: 80, t: 99, core: 76, wall: 8, lenKm: 11.5, diaMm: 1208, widths: '315, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'offset', mfg: 'Burgo', gradeId: 'burgo-offset', label: 'Burgo Offset 80 (11,5 km)', g: 80, t: 101, core: 76, wall: 8, lenKm: 11.5, diaMm: 1220, widths: '240, 330, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'offset', mfg: 'Mondi', gradeId: 'mondi-maestro', label: 'Mondi Maestro Print 80 (11,5 km)', g: 80, t: 100, core: 76, wall: 8, lenKm: 11.5, diaMm: 1214, widths: '240, 330, 375, 420, 480, 500 mm', loadMode: 'length', defaultW: 420 },
  // Termo & Kotoučky
  { cat: 'thermo', mfg: 'Termopapíry (Koehler / Mitsubishi / Jujo / Hansol)', gradeId: 'thermo-std-48', label: 'Termopapír 48 g (pokladní kotoučky)', g: 48, t: 52, core: 76, wall: 8, lenKm: 14.0, diaMm: 968, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Termopapíry (Koehler / Mitsubishi / Jujo / Hansol)', gradeId: 'thermo-std-55', label: 'Termopapír 55 g (standard BPA-free)', g: 55, t: 60, core: 76, wall: 8, lenKm: 11.5, diaMm: 942, widths: '320, 400, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  { cat: 'thermo', mfg: 'Termopapíry (Koehler / Mitsubishi / Jujo / Hansol)', gradeId: 'thermo-top', label: 'Termopapír Top-Coated 75 g (váhy/etikety)', g: 75, t: 79, core: 76, wall: 8, lenKm: 11.5, diaMm: 1080, widths: '330, 420, 480 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'thermo', mfg: 'Papíry na kotoučky (Pokladní & Registrační)', gradeId: 'pos-offset', label: 'Kotoučkový ofset 60 g (mateřská role)', g: 60, t: 75, core: 76, wall: 8, lenKm: 11.5, diaMm: 1052, widths: '380, 456, 480 mm', loadMode: 'length', defaultW: 480 },
  // Nepromastitelné & Kraft na sáčky
  { cat: 'packaging', mfg: 'Nepromastitelné (KRPA / Metsä / Ahlstrom)', gradeId: 'gp-natural', label: 'Nepromastitelný 40 g (KIT 4–7, gastro)', g: 40, t: 45, core: 76, wall: 8, lenKm: 14.0, diaMm: 900, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Nepromastitelné (KRPA / Metsä / Ahlstrom)', gradeId: 'gp-baking', label: 'Pečicí papír silikonovaný 41 g', g: 41, t: 44, core: 76, wall: 8, lenKm: 14.0, diaMm: 890, widths: '380, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Kraft na sáčky (Mondi Štětí / Billerud / Heinzel)', gradeId: 'kraft-brown-mg', label: 'Kraft hnědý MG 40 / 50 g (sáčky)', g: 50, t: 65, core: 76, wall: 8, lenKm: 11.5, diaMm: 980, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Kraft na sáčky (Mondi Štětí / Billerud / Heinzel)', gradeId: 'kraft-white-mg', label: 'Kraft bílý bělený MG 50 g (sáčky)', g: 50, t: 63, core: 76, wall: 8, lenKm: 11.5, diaMm: 965, widths: '330, 420, 450, 480, 500 mm', loadMode: 'length', defaultW: 450 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermogrease', label: 'Ermolli Ermogrease 40 g (KIT 4–10)', g: 40, t: 45, core: 76, wall: 8, lenKm: 14.0, diaMm: 900, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermogrease-ff', label: 'Ermolli Ermogrease FF 45 g (bezfluórový)', g: 45, t: 52, core: 76, wall: 8, lenKm: 14.0, diaMm: 968, widths: '330, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Cartiere Ermolli (Emiliano Ermolli)', gradeId: 'ermolli-ermosil', label: 'Ermolli Ermosil 41 g (pečicí silikon.)', g: 41, t: 44, core: 76, wall: 8, lenKm: 14.0, diaMm: 890, widths: '380, 420, 450, 500 mm', loadMode: 'length', defaultW: 420 },
  { cat: 'packaging', mfg: 'Kraft na sáčky (Mondi Štětí / Billerud / Heinzel)', gradeId: 'kraft-brown-mg', label: 'Kraft hnědý MG 70 g (pevné sáčky)', g: 70, t: 91, core: 76, wall: 8, lenKm: 11.5, diaMm: 1158, widths: '420, 450, 480, 500 mm', loadMode: 'length', defaultW: 480 }
];
