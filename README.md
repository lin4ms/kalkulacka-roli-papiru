# Kalkulačka rolí papíru — Firebase Hosting (.web.app)

Webová aplikace pro přepočet hmotnosti (kg) a návinu (km) rolí papíru, plánování počtu rolí pro zakázky s technologickou rezervou a katalog továrních parametrů rolí (do 500 mm — NCR Giroform/Reacto, tabelační Amber Preprint, ofset Burgo/Mondi/UPM).

## Struktura projektu

```
kalkulacka-roli-papiru/
├── .github/workflows/
│   ├── firebase-hosting-merge.yml         # Automatický deploy na .web.app při pushi do main
│   └── firebase-hosting-pull-request.yml  # Náhledové URL pro Pull Requesty
├── firebase.json                          # Konfigurace Firebase Hosting
├── .firebaserc                            # ID Firebase projektu
└── public/
    ├── index.html                         # Hlavní stránka (světlý i tmavý režim)
    └── js/
        ├── catalog.js                     # Katalog výrobců, papírů a továrních návinů
        └── app.js                         # Logika všech 3 záložek a SVG vizualizace
```

## Propojení s Firebase Hosting (jednorázově, zdarma na plánu Spark)

1. V [Firebase Console](https://console.firebase.google.com/?utm_source=antigravity) vytvořte projekt (např. `kalkulacka-roli-papiru`) — zůstane na bezplatném plánu **Spark** bez karty.
2. V **Project Settings → Service accounts** klikněte na **Generate new private key** a stáhněte JSON klíč.
3. V tomto GitHub repozitáři otevřete **Settings → Secrets and variables → Actions**:
   - V záložce **Secrets** přidejte nový secret `FIREBASE_SERVICE_ACCOUNT` a vložte do něj obsah staženého JSON souboru.
   - V záložce **Variables** přidejte proměnnou `FIREBASE_PROJECT_ID` s vaším přesným Project ID z Firebase Console (např. `kalkulacka-roli-papiru-12345`).
4. V záložce **Actions** spusťte workflow **Nasazení na Firebase Hosting (live)** (tlačítko *Run workflow*).

Od té chvíle se každá budoucí změna v `main` automaticky nasadí na `https://<vaše-project-id>.web.app`.
