(function () {
  const STORAGE_KEY = "romfix-lang";

  /** Nederlands → doeltaal. Langste zinnen eerst (wordt gesorteerd). */
  const EN = {
    "Romfix sterkteberekening": "Romfix strength calculation",
    "sterkteberekening": "strength calculation",
    "Romfix — sterkteberekening": "Romfix — strength calculation",
    "Interactieve Romfix sterkteberekening — laagopbouw, wapening en stijfheid live.":
      "Interactive Romfix strength calculation — layer build-up, reinforcement and stiffness live.",
    "Werk van onder naar boven. Wijzigingen zie je direct in profiel en tabel.":
      "Work from the bottom up. Changes show immediately in the profile and table.",
    "Vier stappen, onder → boven. Klik Open om direct naar de juiste laag te gaan.":
      "Four steps, bottom → top. Click Open to jump to the right layer.",
    "Klik op een laag in het profiel om te bewerken. W = wapening aan.":
      "Click a layer in the profile to edit. W = reinforcement on.",
    "E-modulus bestaande bodem — geen dikte.": "E-modulus of the existing soil — no thickness.",
    "Dikte + vulmateriaal, optioneel wapening.": "Thickness + fill material, optional reinforcement.",
    "Nominale dikte + overhoogte. R'Cel 100/150/200 mm, werkingsdikte standaard 300 mm.":
      "Nominal thickness + surcharge. R'Cel 100/150/200 mm, effective thickness 300 mm by default.",
    "Nominale dikte + overhoogte. Geogrid: werkingsdikte 150 mm. Geocel: 150 mm + celwand, begrensd tot de fundering.":
      "Nominal thickness + surcharge. Geogrid: 150 mm effective thickness. Geocell: 150 mm + cell height, capped to the foundation.",
    "Eén toplaag; telt in dikte, niet in Romfix-stijfheid.":
      "One surface course; counts in thickness, not in Romfix stiffness.",
    "Alleen gewapend terwijl je invult": "Reinforced only while you enter values",
    "Gewapend boven, ongewapend ter vergelijking eronder":
      "Reinforced on top, unreinforced below for comparison",
    "Laat ongewapend zien": "Show unreinforced",
    "Vergelijking onder het gewapende profiel, zelfde diktes.":
      "Comparison under the reinforced profile, same thicknesses.",
    "MPa per laag en stijfheidsfactor": "MPa per layer and stiffness factor",
    "Alleen voor bevoegde gebruikers. Capping en geavanceerde instellingen.":
      "Authorised users only. Capping and advanced settings.",
    "Onjuist wachtwoord.": "Incorrect password.",
    "Tik hier om de PDF te openen": "Tap here to open the PDF",
    "Projectnaam (voor PDF)": "Project name (for PDF)",
    "Projectnaam voor PDF en mail": "Project name for PDF and email",
    "Printvenster geopend. Kies ‘Opslaan als PDF’ voor een kopie.":
      "Print dialog opened. Choose ‘Save as PDF’ for a copy.",
    "PDF klaar. Werkt de download niet? Tik op ‘Tik hier om de PDF te openen’.":
      "PDF ready. Download not working? Tap ‘Tap here to open the PDF’.",
    "PDF maken lukte niet. Probeer Chrome of Safari, niet de in-app browser van Telegram.":
      "Could not create the PDF. Try Chrome or Safari, not Telegram’s in-app browser.",
    "Kopieer deze link:": "Copy this link:",
    "Romfix B.V. · www.romfix.nl · geen bindende projectberekening":
      "Romfix B.V. · www.romfix.nl · not a binding project calculation",
    "Indicatieve Romfix-berekening (werkboek v2.3). Geen bindende projectberekening. Controleer met ontwerp, verkeersklasse en sondering.":
      "Indicative Romfix calculation (workbook v2.3). Not a binding project calculation. Check against design, traffic class and CPT.",
    "Kies één toplaag (bestrating, asfalt of beton). Bij bestrating: straatzand, drainagemortel of split eronder — samen bovenconstructie.":
      "Choose one surface course (paving, asphalt or concrete). For paving: bedding sand, drainage mortar or chippings underneath — together they form the pavement.",
    "Fundering + overhoogte en Ondergrond verbetering. Constructietype bepaalt Capping/RoadBase.":
      "Foundation + surcharge and subgrade improvement. Construction type sets Capping/RoadBase.",
    "Onderdeel onderconstructie. Overhoogte telt mee in totale funderingdikte.":
      "Part of the substructure. Surcharge counts in the total foundation thickness.",
    "Onderlaag onder de druklaag — eigen materiaal en eigen wapening/SIF.":
      "Lower layer under the load-distribution layer — own material and own reinforcement/SIF.",
    "Bovenste laag van de lichte fundering — eigen materiaal en eigen wapening/SIF.":
      "Top layer of the lightweight foundation — own material and own reinforcement/SIF.",
    "Onderdeel onderconstructie. Verbeterlaag op de ondergrond.":
      "Part of the substructure. Improvement layer on the subgrade.",
    "E-modulus van de ondergrond.": "E-modulus of the subgrade.",
    "Verhoogt de totale funderingdikte (max. werkingsdikte wapening).":
      "Increases total foundation thickness (max. effective reinforcement thickness).",
    "Standaard 300 mm — de MIF-waarden zijn bepaald over 300 mm funderingsmateriaal.":
      "Default 300 mm — MIF values are determined over 300 mm of foundation material.",
    "Wapening staat uit — dikte wordt pas meegenomen als je wapening aanzet.":
      "Reinforcement is off — thickness is only included when you switch reinforcement on.",
    "Soort materiaal legt de ongewapende stijfheid (In) vast. Die gaat mee in de MIF.":
      "Material type sets the unreinforced stiffness (In). That feeds into the MIF.",
    "Druklaag-materiaal wijzigen laat BIMS/schuimglas in het profiel staan.":
      "Changing load-distribution material leaves BIMS/foam glass in the profile.",
    "Wijzig hier het licht materiaal, niet de druklaag. Of kies ↩ standaard fundering.":
      "Change the lightweight material here, not the load-distribution layer. Or choose ↩ standard foundation.",
    "↩ Terug naar standaard fundering": "↩ Back to standard foundation",
    "↩ Standaard fundering (geen BIMS/schuimglas)": "↩ Standard foundation (no BIMS/foam glass)",
    "— profiel wordt één laag; materiaal van de druklaag wordt overgenomen.":
      "— profile becomes one layer; load-distribution material is kept.",
    "Kies een toplaag met dikte > 0.": "Choose a surface course with thickness > 0.",
    "Één laag: bestrating, asfalt of beton.": "One layer: paving, asphalt or concrete.",
    "Één laag: bestrating, asfalt of beton. Onder bestrating kies je de onderlaag.":
      "One layer: paving, asphalt or concrete. Under paving you choose the bedding.",
    "Producthoogte van de cel — 100, 150 of 200 mm. Vulling boven de cel: max. 150 mm gewapend, de rest ongebonden.":
      "Cell product height — 100, 150 or 200 mm. Fill above the cell: max. 150 mm reinforced, the rest unbound.",
    "Volgt uit de stijfheid van de ondergrond en de ongewapende stijfheid van deze laag.":
      "Follows from subgrade stiffness and the unreinforced stiffness of this layer.",
    " Ondergrond hier = stijfheid onder de fundering.": " Subgrade here = stiffness under the foundation.",
    " Ondergrond hier = E-modulus bestaande bodem.": " Subgrade here = E-modulus of the existing soil.",
    " Boven 250 MPa loopt de extra factor terug: wapening telt mee, niet 2–3× de cataloguswaarde.":
      " Above 250 MPa the extra factor drops: reinforcement still counts, not 2–3× the catalogue value.",
    "Alleen deze laag. Standaard E'Grid (SIF 5). Mag ook uit, of het systeem — los van schuimglas.":
      "This layer only. Default E'Grid (SIF 5). May also be off, or the system — independent of foam glass.",
    "Equivalente stijfheid (vulmateriaal + onderliggende lagen):":
      "Equivalent stiffness (fill + layers below):",
    "Equivalente stijfheid": "Equivalent stiffness",
    "vulmateriaal + onderliggende lagen": "fill + layers below",
    "vaste equivalente E": "fixed equivalent E",
    "vaste stijfheid bovenconstructie (geen Romfix)": "fixed pavement stiffness (no Romfix)",
    "Equivalent E": "Equivalent E",
    "Geen bindende projectberekening": "Not a binding project calculation",
    "Controleer met ontwerp, verkeersklasse en sondering.":
      "Check against design, traffic class and CPT.",
    "Profiel gewapend vs ongewapend": "Profile reinforced vs unreinforced",
    "Romfix sterkteberekening v2.3 · indicatief": "Romfix strength calculation v2.3 · indicative",
    "Effectieve werkingsdikte eerste wapeningsrij": "Effective thickness of first reinforcement row",
    "Dikte lichte laag (BIMS/schuimglas)": "Thickness of lightweight layer (BIMS/foam glass)",
    "Licht vulmateriaal (BIMS/schuimglas)": "Lightweight fill (BIMS/foam glass)",
    "Wapening schuimglas / BIMS": "Foam glass / BIMS reinforcement",
    "Wapening schuimglas": "Foam glass reinforcement",
    "Wapening druklaag": "Load-distribution reinforcement",
    "Materiaal cappinglaag": "Capping-layer material",
    "Materiaal in fundering": "Material in foundation",
    "Materiaaltype": "Material type",
    "— Kies materiaal —": "— Choose material —",
    "Hydraulisch menggranulaat": "Hydraulic mixed granulate",
    "Steenslag/steenmengsels": "Crushed stone / stone mix",
    "Goed gegradeerd zand": "Well-graded sand",
    "Veen/slappe klei": "Peat / soft clay",
    "Vaste klei": "Stiff clay",
    "Menggranulaat": "Mixed granulate",
    "Metselwerkpuin": "Masonry rubble",
    "Schuimglas / BIMS": "Foam glass / BIMS",
    "Schuimglas": "Foam glass",
    "Drainagemortel": "Drainage mortar",
    "Straatzand": "Bedding sand",
    "Bestrating": "Paving",
    "Onder bestrating, max 20 cm": "under paving, max 20 cm",
    "onder bestrating, max 20 cm": "under paving, max 20 cm",
    "ca. 5 cm": "approx. 5 cm",
    "max 18 cm": "max 18 cm",
    "20–25 cm": "20–25 cm",
    "Fundering + overhoogte": "Foundation + surcharge",
    "Ondergrond verbetering": "Subgrade improvement",
    "ondergrond verbetering": "subgrade improvement",
    "Bovenconstructie totaal": "Pavement total",
    "Bovenconstructie": "Pavement",
    "bovenconstructie": "pavement",
    "Onderconstructie": "Substructure",
    "onderconstructie": "substructure",
    "Constructietype": "Construction type",
    "Beton + fundering": "Concrete + foundation",
    "Asfalt + fundering": "Asphalt + foundation",
    "Bestrating + fundering": "Paving + foundation",
    "Klinkers + fundering": "Paving + foundation",
    "Actieve berekening:": "Active calculation:",
    "Fundering (nominaal)": "Foundation (nominal)",
    "Fundering nominaal": "Foundation nominal",
    "Fundering totaal": "Foundation total",
    "Fundering E:": "Foundation E:",
    "E-modulus vulmateriaal": "Fill E-modulus",
    "E-modulus druklaag": "Load-distribution E-modulus",
    "E-modulus ondergrond": "Subgrade E-modulus",
    "E-modulus": "E-modulus",
    "Dikte druklaag": "Load-distribution thickness",
    "Dikte asfalt": "Asphalt thickness",
    "Dikte beton": "Concrete thickness",
    "Dikte bestrating": "Paving thickness",
    "Dikte laag": "Layer thickness",
    "Dikte (mm)": "Thickness (mm)",
    "Licht fundering": "Lightweight foundation",
    "lichte fundering": "lightweight foundation",
    "Licht vulmateriaal": "Lightweight fill",
    "Ongewapende stijfheid In / W": "Unreinforced stiffness In / W",
    "Ongewapend boven R'Cel": "Unreinforced above R'Cel",
    "Ongewapend boven:": "Unreinforced above:",
    "Vulling gewapend boven R'Cel": "Reinforced fill above R'Cel",
    "Effectieve werkingsdikte fundering": "Effective foundation reinforcement thickness",
    "Werkingsdikte wapening": "Effective reinforcement thickness",
    "Werkingsdikte OGV": "OGV effective thickness",
    "Werkingsdikte:": "Effective thickness:",
    "MIF en werkingsdikte": "MIF and effective thickness",
    "Wapening fundering": "Foundation reinforcement",
    "Wapening OGV": "OGV reinforcement",
    "Romfix-wapening op deze laag": "Romfix reinforcement on this layer",
    "Wapeningsconfiguratie": "Reinforcement configuration",
    "Geen wapening op deze laag": "No reinforcement on this layer",
    "Geen wapening": "No reinforcement",
    "Alleen geogrid": "Geogrid only",
    "Alleen geocel": "Geocell only",
    "Geogrid + geocel": "Geogrid + geocell",
    "Zonder wapening → met wapening": "Unreinforced → reinforced",
    "Zonder wapening": "Unreinforced",
    "Met wapening": "Reinforced",
    "zonder wapening": "unreinforced",
    "met wapening": "reinforced",
    "Stijfheid fundering": "Foundation stiffness",
    "Stijfheidstabel": "Stiffness table",
    "Stijfheid": "Stiffness",
    "Pakketdikte": "Total thickness",
    "Totale pakketdikte": "Total thickness",
    "diepte onderkant": "depth to bottom of",
    "Rekenwijze ongewapende stijfheid": "Unreinforced stiffness method",
    "Vast — In = W, SIF doet niet mee": "Fixed — In = W, SIF is not used",
    "Vrij — W volgt uit laagdikte en ondergrond": "Free — W follows from layer thickness and subgrade",
    "Vast: In en W zijn gelijk — het programma rekent met de ingevulde ongewapende stijfheid.":
      "Fixed: In and W are equal — the tool uses the entered unreinforced stiffness.",
    "Vrij: W volgt uit laagdikte en stijfheid van de ondergrond; alleen voor ongebonden materialen.":
      "Free: W follows from layer thickness and subgrade stiffness; unbound materials only.",
    "Menggranulaat en andere zelfbindende materialen staan altijd op vast.":
      "Mixed granulate and other self-binding materials are always fixed.",
    "Vast: rekenen met de ingevulde ongewapende stijfheid van de (onder)fundering. SIF doet niet mee in de ontwerpberekening.":
      "Fixed: use the entered unreinforced stiffness of the (sub)foundation. SIF is not used in the design calculation.",
    "× sterker": "× stronger",
    "sterker": "stronger",
    "Hoogte R'Cel": "R'Cel height",
    "Infill in R'Cel (OGV)": "Infill in R'Cel (OGV)",
    "Infill in R'Cel": "Infill in R'Cel",
    "SIF fundering": "Foundation SIF",
    "SIF OGV": "OGV SIF",
    "MIF fundering": "Foundation MIF",
    "MIF OGV": "OGV MIF",
    "Vulmateriaal OGV": "OGV fill material",
    "Vulmateriaal fundering": "Foundation fill material",
    "Vulmateriaal": "Fill material",
    "druklaag + schuimglas/BIMS": "load-distribution + foam glass/BIMS",
    "Onderlaag ·": "Lower layer ·",
    "Onderlaag": "Lower layer",
    "Druklaag ·": "Load-distribution ·",
    "Druklaag": "Load-distribution layer",
    "Overhoogte · ongewapend": "Surcharge · unreinforced",
    "Overhoogte ·": "Surcharge ·",
    "Overhoogte": "Surcharge",
    "Fundering ·": "Foundation ·",
    "Fundering /": "Foundation /",
    "Fundering": "Foundation",
    "nominale fundering": "nominal foundation",
    "Gewichtcompensatie": "Weight compensation",
    "Gewicht": "Weight",
    "lichter": "lighter",
    "zwaarder": "heavier",
    "in balans": "in balance",
    "Zelfde hoogte slappe klei": "Same height soft clay",
    "T.o.v. dezelfde hoogte slappe klei": "Vs. the same height of soft clay",
    "Bims": "Bims",
    "Schuimglas / Bims": "Foam glass / Bims",
    "Wapening schuimglas / Bims": "Foam glass / Bims reinforcement",
    "Dikte lichte laag (Bims/schuimglas)": "Thickness of lightweight layer (Bims/foam glass)",
    "Licht vulmateriaal (Bims/schuimglas)": "Lightweight fill (Bims/foam glass)",
    "↩ Standaard fundering (geen Bims/schuimglas)": "↩ Standard foundation (no Bims/foam glass)",
    "Druklaag-materiaal wijzigen laat Bims/schuimglas in het profiel staan.":
      "Changing load-distribution material leaves Bims/foam glass in the profile.",
    "Schuimglas/Bims tot 1000 mm; de fundering groeit mee, de druklaag blijft.":
      "Foam glass/Bims up to 1000 mm; the foundation grows with it, the load-distribution layer stays.",
    "Schuimglas/BIMS tot 1000 mm; de fundering groeit mee, de druklaag blijft.":
      "Foam glass/BIMS up to 1000 mm; the foundation grows with it, the load-distribution layer stays.",
    "funderingdikte": "foundation thickness",
    "fundering": "foundation",
    "laagdikte": "layer thickness",
    "Ondergrond": "Subgrade",
    "ondergrond": "subgrade",
    "Gewapend": "Reinforced",
    "Ongewapend": "Unreinforced",
    "gewapend": "reinforced",
    "ongewapend": "unreinforced",
    "ongew. onder": "unreinf. below",
    "Toplaag:": "Surface course:",
    "Toplaag": "Surface course",
    "toplaag": "surface course",
    "Kies toplaag": "Choose surface course",
    "Printen / PDF": "Print / PDF",
    "Download PDF": "Download PDF",
    "PDF maken…": "Creating PDF…",
    "Mailen": "Email",
    "Link delen": "Share link",
    "Link gekopieerd.": "Link copied.",
    "Gedeeld.": "Shared.",
    "Handleiding": "Guide",
    "Standaard modus": "Standard mode",
    "Expert mode": "Expert mode",
    "Standaard fundering": "Standard foundation",
    "Inklappen": "Collapse",
    "Uitklappen": "Expand",
    "Annuleren": "Cancel",
    "Inloggen": "Log in",
    "Wachtwoord": "Password",
    "Wap. (mm)": "Reinf. (mm)",
    "Wapening": "Reinforcement",
    "wapening": "reinforcement",
    "Deellagen": "Sub-layers",
    "DEELLAGEN": "SUB-LAYERS",
    "Profiel": "Profile",
    "Invoer diktes": "Input thicknesses",
    "Invoer E & wapening": "Input E & reinforcement",
    "Invoer": "Input",
    "Laagmodel gewapend": "Layer model reinforced",
    "Laagmodel ongewapend": "Layer model unreinforced",
    "Lagen": "Layers",
    "Laag": "Layer",
    "Factor": "Factor",
    "Zonder": "Unreinf.",
    "Met": "Reinf.",
    "Onderdeel": "Item",
    "Waarde": "Value",
    "Toelichting": "Notes",
    "indicatief": "indicative",
    "Open": "Open",
    "Aan": "On",
    "Uit": "Off",
    "Type": "Type",
    "Boven": "Pavement",
    "Asfalt": "Asphalt",
    "Beton": "Concrete",
    "Split": "Chippings",
    "Zand": "Sand",
    "Kies": "Choose",
    "geen": "none",
    "Project": "Project",
    "Romfix-berekening": "Romfix calculation",
    "Romfix berekening": "Romfix calculation",
    "Pakket ": "Total ",
    " · boven ": " · pavement ",
    " · fundering ": " · foundation ",
    " mm · fundering ": " mm · foundation ",
    "Licht:": "Lightweight:",
    "begrensd door fundering": "limited by foundation",
    "Wapening uit": "Reinforcement off",
    "Wapening aan": "Reinforcement on",
    "(geen Romfix)": "(no Romfix)",
    "(gewapend max ": "(reinforced max ",
    "SIF = Support Improvement Factor · MIF = Modules Improvement Factor":
      "SIF = Support Improvement Factor · MIF = Modules Improvement Factor",
    "Capping (Series 600)": "Capping (Series 600)",
    "RoadBase (Series 800)": "RoadBase (Series 800)",
    "automatisch": "automatic",
    "Materiaal": "Material",
    "materiaal": "material",
    "Dikte": "Thickness",
    "dikte": "thickness",
    "Taal": "Language",
    "Nederlands": "Dutch",
    "Engels": "English",
    "Deens": "Danish",
    "Dansk": "Danish",
    "Aangepast": "Custom",
    "werkboek": "workbook",
    "Vier stappen, onder → boven. Klik <strong>Open</strong> om direct naar de juiste laag te gaan.":
      "Four steps, bottom → top. Click <strong>Open</strong> to jump to the right layer.",
    "Klik op een laag in het profiel om te bewerken. <strong>W</strong> = wapening aan.":
      "Click a layer in the profile to edit. <strong>W</strong> = reinforcement on.",
    "wapening aan": "reinforcement on",
    "Tussen bestrating en onderconstructie — straatzand, drainagemortel of split (0–200 mm).":
      "Between paving and substructure — bedding sand, drainage mortar or chippings (0–200 mm).",
    "Tussen bestrating en substructure — straatzand, drainagemortel of split (0–200 mm).":
      "Between paving and substructure — bedding sand, drainage mortar or chippings (0–200 mm).",
    "Onderlaag bestrating": "Paving bedding",
    "Dikte straatzand (max 20 cm)": "Bedding sand thickness (max 20 cm)",
    "Dikte drainagemortel (max 20 cm)": "Drainage mortar thickness (max 20 cm)",
    "Dikte split (max 20 cm)": "Chippings thickness (max 20 cm)",
    "straatzand": "bedding sand",
    "drainagemortel": "drainage mortar",
    "Dikte druklaag en lichte laag": "Load-distribution and lightweight layer thickness",
    "en lichte laag": "and lightweight layer",
    "lichte laag": "lightweight layer",
    "LICHTE LAAG": "LIGHTWEIGHT LAYER",
    "Samen ": "Together ",
    "Eigen SIF van de onderlaag — niet die van de druklaag.":
      "Own SIF of the lower layer — not that of the load-distribution layer.",
    "Nominale fundering ": "Nominal foundation ",
    "Ongewapende stijfheid van deze laag": "Unreinforced stiffness of this layer",
    "ONGEWAPENDE STIJFHEID VAN DEZE LAAG": "UNREINFORCED STIFFNESS OF THIS LAYER",
    "Vrij: het programma toetst of de ongewapende stijfheid van de (onder)fundering voldoet. Alleen voor ongebonden materialen.":
      "Free: the tool checks whether the unreinforced stiffness of the (sub)foundation is sufficient. Unbound materials only.",
    "Vrij: het programma toetst of de ongewapende stijfheid van de (onder)foundation voldoet. Alleen voor ongebonden materialen.":
      "Free: the tool checks whether the unreinforced stiffness of the (sub)foundation is sufficient. Unbound materials only.",
    "ongewapende laag": "unreinforced layer",
    "ongewapende stijfheid": "unreinforced stiffness",
    "ongebonden materialen": "unbound materials",
    "zelfbindende materialen": "self-binding materials",
    "Bij menggranulaat of zelfbindend materiaal is vrij uitgeschakeld.":
      "For mixed granulate or self-binding material, free is disabled.",
    "Vulling gewapend:": "Reinforced fill:",
    "Gewapend totaal:": "Reinforced total:",
    "Standaard hoogte:": "Standard height:",
    " mm overhoogte": " mm surcharge",
    " overhoogte)": " surcharge)",
    " mm fundering)": " mm foundation)",
    "Romfix-wapening": "Romfix reinforcement",
    " op deze laag": " on this layer",
    "Totaal:": "Total:",
    "Boven in het pakket": "At the top of the pack",
    "In (catalogus)": "In (catalogue)",
    " (catalogus)": " (catalogue)",
    "cataloguswaarde": "catalogue value",
    "keuze ": "choice ",
    ", laag is dunner": ", layer is thinner",
    "W (zonder wapening)": "W (unreinforced)",
    "Rekenwijze": "Calculation method",
    "Vrij": "Free",
    "Vast": "Fixed",
    "150 MPa vul": "150 MPa fill",
    "50 MPa vul": "50 MPa fill",
    " MPa vul": " MPa fill",
    "vul ·": "fill ·",
    "Paving 50 + straatzand": "Paving 50 + bedding sand",
    " + straatzand ": " + bedding sand ",
  };

  const DA = {
    "Romfix sterkteberekening": "Romfix styrkeberegning",
    "sterkteberekening": "styrkeberegning",
    "Romfix — sterkteberekening": "Romfix — styrkeberegning",
    "Interactieve Romfix sterkteberekening — laagopbouw, wapening en stijfheid live.": "Interaktiv Romfix styrkeberegning — lagopbygning, armering og stivhed live.",
    "Werk van onder naar boven. Wijzigingen zie je direct in profiel en tabel.": "Arbejd nedefra og op. Ændringer vises med det samme i profil og tabel.",
    "Vier stappen, onder → boven. Klik Open om direct naar de juiste laag te gaan.": "Fire trin, bund → top. Klik Åbn for at gå direkte til det rigtige lag.",
    "Klik op een laag in het profiel om te bewerken. W = wapening aan.": "Klik på et lag i profilen for at redigere. W = armering til.",
    "E-modulus bestaande bodem — geen dikte.": "E-modulus for den eksisterende jord — ingen tykkelse.",
    "Dikte + vulmateriaal, optioneel wapening.": "Tykkelse + fyldmateriale, valgfri armering.",
    "Nominale dikte + overhoogte. R'Cel 100/150/200 mm, werkingsdikte standaard 300 mm.": "Nominel tykkelse + overhøjde. R'Cel 100/150/200 mm, virkningstykkelse 300 mm som standard.",
    "Nominale dikte + overhoogte. Geogrid: werkingsdikte 150 mm. Geocel: 150 mm + celwand, begrensd tot de fundering.":
      "Nominel tykkelse + overhøjde. Geonet: 150 mm virkningstykkelse. Gecelle: 150 mm + celhøjde, begrænset til fundamentet.",
    "Eén toplaag; telt in dikte, niet in Romfix-stijfheid.": "Ét toplag; tæller i tykkelse, ikke i Romfix-stivhed.",
    "Alleen gewapend terwijl je invult": "Kun armeret, mens du indtaster",
    "Gewapend boven, ongewapend ter vergelijking eronder": "Armeret øverst, uarmeret nedenunder til sammenligning",
    "Laat ongewapend zien": "Vis uarmeret",
    "Vergelijking onder het gewapende profiel, zelfde diktes.": "Sammenligning under det armerede profil, samme tykkelser.",
    "MPa per laag en stijfheidsfactor": "MPa pr. lag og stivhedsfaktor",
    "Alleen voor bevoegde gebruikers. Capping en geavanceerde instellingen.": "Kun for autoriserede brugere. Capping og avancerede indstillinger.",
    "Onjuist wachtwoord.": "Forkert adgangskode.",
    "Tik hier om de PDF te openen": "Tryk her for at åbne PDF'en",
    "Projectnaam (voor PDF)": "Projektnavn (til PDF)",
    "Projectnaam voor PDF en mail": "Projektnavn til PDF og mail",
    "Printvenster geopend. Kies ‘Opslaan als PDF’ voor een kopie.": "Udskrivningsvindue åbnet. Vælg ‘Gem som PDF’ for en kopi.",
    "PDF klaar. Werkt de download niet? Tik op ‘Tik hier om de PDF te openen’.": "PDF klar. Virker downloaden ikke? Tryk på ‘Tryk her for at åbne PDF'en’.",
    "PDF maken lukte niet. Probeer Chrome of Safari, niet de in-app browser van Telegram.": "PDF kunne ikke oprettes. Prøv Chrome eller Safari, ikke Telegrams in-app-browser.",
    "Kopieer deze link:": "Kopiér dette link:",
    "Romfix B.V. · www.romfix.nl · geen bindende projectberekening": "Romfix B.V. · www.romfix.nl · ikke en bindende projektberegning",
    "Indicatieve Romfix-berekening (werkboek v2.3). Geen bindende projectberekening. Controleer met ontwerp, verkeersklasse en sondering.": "Vejledende Romfix-beregning (håndbog v2.3). Ikke en bindende projektberegning. Kontrollér med design, trafikklasse og CPT.",
    "Kies één toplaag (bestrating, asfalt of beton). Bij bestrating: straatzand, drainagemortel of split eronder — samen bovenconstructie.": "Vælg ét toplag (belægning, asfalt eller beton). Ved belægning: lægsand, drænmorter eller skærver nedenunder — tilsammen overbygning.",
    "Fundering + overhoogte en Ondergrond verbetering. Constructietype bepaalt Capping/RoadBase.": "Fundament + overhøjde og underbundsforbedring. Konstruktionstype bestemmer Capping/RoadBase.",
    "Onderdeel onderconstructie. Overhoogte telt mee in totale funderingdikte.": "Del af underbygningen. Overhøjde tæller med i den samlede fundamenttykkelse.",
    "Onderlaag onder de druklaag — eigen materiaal en eigen wapening/SIF.": "Underlag under trykfordelingslaget — eget materiale og egen armering/SIF.",
    "Bovenste laag van de lichte fundering — eigen materiaal en eigen wapening/SIF.": "Øverste lag af letvægtsfundamentet — eget materiale og egen armering/SIF.",
    "Onderdeel onderconstructie. Verbeterlaag op de ondergrond.": "Del af underbygningen. Forbedringslag på underbunden.",
    "E-modulus van de ondergrond.": "E-modulus for underbunden.",
    "Verhoogt de totale funderingdikte (max. werkingsdikte wapening).": "Øger den samlede fundamenttykkelse (maks. virkningstykkelse for armering).",
    "Standaard 300 mm — de MIF-waarden zijn bepaald over 300 mm funderingsmateriaal.": "Standard 300 mm — MIF-værdierne er bestemt over 300 mm fundamentmateriale.",
    "Wapening staat uit — dikte wordt pas meegenomen als je wapening aanzet.": "Armering er fra — tykkelse medregnes først, når du slår armering til.",
    "Soort materiaal legt de ongewapende stijfheid (In) vast. Die gaat mee in de MIF.": "Materialet fastlægger den uarmerede stivhed (In). Den indgår i MIF.",
    "Druklaag-materiaal wijzigen laat BIMS/schuimglas in het profiel staan.": "Ændring af trykfordelingsmateriale lader BIMS/skumglas blive i profilen.",
    "Wijzig hier het licht materiaal, niet de druklaag. Of kies ↩ standaard fundering.": "Ændr det lette materiale her, ikke trykfordelingslaget. Eller vælg ↩ standardfundament.",
    "↩ Terug naar standaard fundering": "↩ Tilbage til standardfundament",
    "↩ Standaard fundering (geen BIMS/schuimglas)": "↩ Standardfundament (uden BIMS/skumglas)",
    "— profiel wordt één laag; materiaal van de druklaag wordt overgenomen.": "— profilen bliver ét lag; materialet fra trykfordelingslaget beholdes.",
    "Kies een toplaag met dikte > 0.": "Vælg et toplag med tykkelse > 0.",
    "Één laag: bestrating, asfalt of beton.": "Ét lag: belægning, asfalt eller beton.",
    "Één laag: bestrating, asfalt of beton. Onder bestrating kies je de onderlaag.": "Ét lag: belægning, asfalt eller beton. Under belægning vælger du underlaget.",
    "Producthoogte van de cel — 100, 150 of 200 mm. Vulling boven de cel: max. 150 mm gewapend, de rest ongebonden.": "Produkt højde af cellen — 100, 150 eller 200 mm. Fyld over cellen: maks. 150 mm armeret, resten ubundet.",
    "Volgt uit de stijfheid van de ondergrond en de ongewapende stijfheid van deze laag.": "Følger af underbundens stivhed og lagets uarmerede stivhed.",
    " Ondergrond hier = stijfheid onder de fundering.": " Underbund her = stivhed under fundamentet.",
    " Ondergrond hier = E-modulus bestaande bodem.": " Underbund her = E-modulus for den eksisterende jord.",
    " Boven 250 MPa loopt de extra factor terug: wapening telt mee, niet 2–3× de cataloguswaarde.": " Over 250 MPa falder merfaktoren: armering tæller med, ikke 2–3× katalogværdien.",
    "Alleen deze laag. Standaard E'Grid (SIF 5). Mag ook uit, of het systeem — los van schuimglas.": "Kun dette lag. Standard E'Grid (SIF 5). Kan også være fra, eller systemet — uafhængigt af skumglas.",
    "Equivalente stijfheid (vulmateriaal + onderliggende lagen):": "Ækvivalent stivhed (fyld + underliggende lag):",
    "Equivalente stijfheid": "Ækvivalent stivhed",
    "vulmateriaal + onderliggende lagen": "fyld + underliggende lag",
    "vaste equivalente E": "fast ækvivalent E",
    "vaste stijfheid bovenconstructie (geen Romfix)": "fast stivhed for overbygning (ingen Romfix)",
    "Equivalent E": "Ækvivalent E",
    "Geen bindende projectberekening": "Ikke en bindende projektberegning",
    "Controleer met ontwerp, verkeersklasse en sondering.": "Kontrollér med design, trafikklasse og CPT.",
    "Profiel gewapend vs ongewapend": "Profil armeret vs uarmeret",
    "Romfix sterkteberekening v2.3 · indicatief": "Romfix styrkeberegning v2.3 · vejledende",
    "Effectieve werkingsdikte eerste wapeningsrij": "Effektiv virkningstykkelse første armeringsrække",
    "Dikte lichte laag (BIMS/schuimglas)": "Tykkelse af let lag (BIMS/skumglas)",
    "Licht vulmateriaal (BIMS/schuimglas)": "Let fyldmateriale (BIMS/skumglas)",
    "Wapening schuimglas / BIMS": "Armering skumglas / BIMS",
    "Wapening schuimglas": "Armering skumglas",
    "Wapening druklaag": "Armering trykfordelingslag",
    "Materiaal cappinglaag": "Materiale i cappinglag",
    "Materiaal in fundering": "Materiale i fundament",
    "Materiaaltype": "Materialetype",
    "— Kies materiaal —": "— Vælg materiale —",
    "Hydraulisch menggranulaat": "Hydraulisk blandingsgranulat",
    "Steenslag/steenmengsels": "Knust sten / stenblanding",
    "Goed gegradeerd zand": "Velgraderet sand",
    "Veen/slappe klei": "Tørv / blød ler",
    "Vaste klei": "Stiv ler",
    "Menggranulaat": "Blandingsgranulat",
    "Metselwerkpuin": "Murværksaffald",
    "Schuimglas / BIMS": "Skumglas / BIMS",
    "Schuimglas": "Skumglas",
    "Drainagemortel": "Drænmorter",
    "Straatzand": "Lægsand",
    "Bestrating": "Belægning",
    "Onder bestrating, max 20 cm": "under belægning, maks. 20 cm",
    "onder bestrating, max 20 cm": "under belægning, maks. 20 cm",
    "ca. 5 cm": "ca. 5 cm",
    "max 18 cm": "maks. 18 cm",
    "20–25 cm": "20–25 cm",
    "Fundering + overhoogte": "Fundament + overhøjde",
    "Ondergrond verbetering": "Underbundsforbedring",
    "ondergrond verbetering": "underbundsforbedring",
    "Bovenconstructie totaal": "Overbygning i alt",
    "Bovenconstructie": "Overbygning",
    "bovenconstructie": "overbygning",
    "Onderconstructie": "Underbygning",
    "onderconstructie": "underbygning",
    "Constructietype": "Konstruktionstype",
    "Beton + fundering": "Beton + fundament",
    "Asfalt + fundering": "Asfalt + fundament",
    "Bestrating + fundering": "Belægning + fundament",
    "Klinkers + fundering": "Belægning + fundament",
    "Actieve berekening:": "Aktiv beregning:",
    "Fundering (nominaal)": "Fundament (nominelt)",
    "Fundering nominaal": "Fundament nominelt",
    "Fundering totaal": "Fundament i alt",
    "Fundering E:": "Fundament E:",
    "E-modulus vulmateriaal": "E-modulus fyldmateriale",
    "E-modulus druklaag": "E-modulus trykfordelingslag",
    "E-modulus ondergrond": "E-modulus underbund",
    "E-modulus": "E-modulus",
    "Dikte druklaag": "Tykkelse trykfordelingslag",
    "Dikte asfalt": "Tykkelse asfalt",
    "Dikte beton": "Tykkelse beton",
    "Dikte bestrating": "Tykkelse belægning",
    "Dikte laag": "Lagtykkelse",
    "Dikte (mm)": "Tykkelse (mm)",
    "Licht fundering": "Letvægtsfundament",
    "lichte fundering": "letvægtsfundament",
    "Licht vulmateriaal": "Let fyldmateriale",
    "Ongewapende stijfheid In / W": "Uarmeret stivhed In / W",
    "Ongewapend boven R'Cel": "Uarmeret over R'Cel",
    "Ongewapend boven:": "Uarmeret over:",
    "Vulling gewapend boven R'Cel": "Armeret fyld over R'Cel",
    "Effectieve werkingsdikte fundering": "Effektiv virkningstykkelse fundament",
    "Werkingsdikte wapening": "Virkningstykkelse armering",
    "Werkingsdikte OGV": "Virkningstykkelse OGV",
    "Werkingsdikte:": "Virkningstykkelse:",
    "MIF en werkingsdikte": "MIF og virkningstykkelse",
    "Wapening fundering": "Armering fundament",
    "Wapening OGV": "Armering OGV",
    "Romfix-wapening op deze laag": "Romfix-armering på dette lag",
    "Wapeningsconfiguratie": "Armeringskonfiguration",
    "Geen wapening op deze laag": "Ingen armering på dette lag",
    "Geen wapening": "Ingen armering",
    "Alleen geogrid": "Kun geonet",
    "Alleen geocel": "Kun gecelle",
    "Geogrid + geocel": "Geonet + gecelle",
    "Zonder wapening → met wapening": "Uarmeret → armeret",
    "Zonder wapening": "Uarmeret",
    "Met wapening": "Armeret",
    "zonder wapening": "uarmeret",
    "met wapening": "armeret",
    "Stijfheid fundering": "Stivhed fundament",
    "Stijfheidstabel": "Stivhedstabel",
    "Stijfheid": "Stivhed",
    "Pakketdikte": "Samlet tykkelse",
    "Totale pakketdikte": "Samlet tykkelse",
    "diepte onderkant": "dybde til underside af",
    "Rekenwijze ongewapende stijfheid": "Beregningsmetode uarmeret stivhed",
    "Vast — In = W, SIF doet niet mee": "Fast — In = W, SIF indgår ikke",
    "Vrij — W volgt uit laagdikte en ondergrond": "Fri — W følger af lagtykkelse og underbund",
    "Vast: In en W zijn gelijk — het programma rekent met de ingevulde ongewapende stijfheid.": "Fast: In og W er ens — programmet bruger den indtastede uarmerede stivhed.",
    "Vrij: W volgt uit laagdikte en stijfheid van de ondergrond; alleen voor ongebonden materialen.": "Fri: W følger af lagtykkelse og underbundens stivhed; kun for ubundne materialer.",
    "Menggranulaat en andere zelfbindende materialen staan altijd op vast.": "Blandingsgranulat og andre selvbindende materialer står altid på fast.",
    "Vast: rekenen met de ingevulde ongewapende stijfheid van de (onder)fundering. SIF doet niet mee in de ontwerpberekening.": "Fast: brug den indtastede uarmerede stivhed for (under)fundamentet. SIF indgår ikke i designberegningen.",
    "× sterker": "× stærkere",
    "sterker": "stærkere",
    "Hoogte R'Cel": "Højde R'Cel",
    "Infill in R'Cel (OGV)": "Fyld i R'Cel (OGV)",
    "Infill in R'Cel": "Fyld i R'Cel",
    "SIF fundering": "SIF fundament",
    "SIF OGV": "SIF OGV",
    "MIF fundering": "MIF fundament",
    "MIF OGV": "MIF OGV",
    "Vulmateriaal OGV": "Fyldmateriale OGV",
    "Vulmateriaal fundering": "Fyldmateriale fundament",
    "Vulmateriaal": "Fyldmateriale",
    "druklaag + schuimglas/BIMS": "trykfordelingslag + skumglas/BIMS",
    "Onderlaag ·": "Underlag ·",
    "Onderlaag": "Underlag",
    "Druklaag ·": "Trykfordelingslag ·",
    "Druklaag": "Trykfordelingslag",
    "Overhoogte · ongewapend": "Overhøjde · uarmeret",
    "Overhoogte ·": "Overhøjde ·",
    "Overhoogte": "Overhøjde",
    "Fundering ·": "Fundament ·",
    "Fundering /": "Fundament /",
    "Fundering": "Fundament",
    "nominale fundering": "nominelt fundament",
    "Gewichtcompensatie": "Vægtkompensation",
    "Gewicht": "Vægt",
    "lichter": "lettere",
    "zwaarder": "tungere",
    "in balans": "i balance",
    "Zelfde hoogte slappe klei": "Samme højde blød ler",
    "T.o.v. dezelfde hoogte slappe klei": "I forhold til samme højde blød ler",
    "Bims": "Bims",
    "Schuimglas / Bims": "Skumglas / Bims",
    "Wapening schuimglas / Bims": "Armering skumglas / Bims",
    "Dikte lichte laag (Bims/schuimglas)": "Tykkelse af let lag (Bims/skumglas)",
    "Licht vulmateriaal (Bims/schuimglas)": "Let fyldmateriale (Bims/skumglas)",
    "↩ Standaard fundering (geen Bims/schuimglas)": "↩ Standardfundament (uden Bims/skumglas)",
    "Druklaag-materiaal wijzigen laat Bims/schuimglas in het profiel staan.":
      "Ændring af trykfordelingsmateriale lader Bims/skumglas blive i profilen.",
    "Schuimglas/Bims tot 1000 mm; de fundering groeit mee, de druklaag blijft.":
      "Skumglas/Bims op til 1000 mm; fundamentet vokser med, tryklaget bliver.",
    "Schuimglas/BIMS tot 1000 mm; de fundering groeit mee, de druklaag blijft.":
      "Skumglas/BIMS op til 1000 mm; fundamentet vokser med, tryklaget bliver.",
    "funderingdikte": "fundamenttykkelse",
    "fundering": "fundament",
    "laagdikte": "lagtykkelse",
    "Ondergrond": "Underbund",
    "ondergrond": "underbund",
    "Gewapend": "Armeret",
    "Ongewapend": "Uarmeret",
    "gewapend": "armeret",
    "ongewapend": "uarmeret",
    "ongew. onder": "uarm. under",
    "Toplaag:": "Toplag:",
    "Toplaag": "Toplag",
    "toplaag": "toplag",
    "Kies toplaag": "Vælg toplag",
    "Printen / PDF": "Udskriv / PDF",
    "Download PDF": "Download PDF",
    "PDF maken…": "Opretter PDF…",
    "Mailen": "Mail",
    "Link delen": "Del link",
    "Link gekopieerd.": "Link kopieret.",
    "Gedeeld.": "Delt.",
    "Handleiding": "Vejledning",
    "Standaard modus": "Standardtilstand",
    "Expert mode": "Eksperttilstand",
    "Standaard fundering": "Standardfundament",
    "Inklappen": "Fold sammen",
    "Uitklappen": "Fold ud",
    "Annuleren": "Annuller",
    "Inloggen": "Log ind",
    "Wachtwoord": "Adgangskode",
    "Wap. (mm)": "Arm. (mm)",
    "Wapening": "Armering",
    "wapening": "armering",
    "Deellagen": "Dellag",
    "DEELLAGEN": "DELLAG",
    "Profiel": "Profil",
    "Invoer diktes": "Input tykkelser",
    "Invoer E & wapening": "Input E & armering",
    "Invoer": "Input",
    "Laagmodel gewapend": "Lagmodel armeret",
    "Laagmodel ongewapend": "Lagmodel uarmeret",
    "Lagen": "Lag",
    "Laag": "Lag",
    "Factor": "Faktor",
    "Zonder": "Uarm.",
    "Met": "Arm.",
    "Onderdeel": "Punkt",
    "Waarde": "Værdi",
    "Toelichting": "Bemærkninger",
    "indicatief": "vejledende",
    "Open": "Åbn",
    "Aan": "Til",
    "Uit": "Fra",
    "Type": "Type",
    "Boven": "Overbygning",
    "Asfalt": "Asfalt",
    "Beton": "Beton",
    "Split": "Skærver",
    "Zand": "Sand",
    "Kies": "Vælg",
    "geen": "ingen",
    "Project": "Projekt",
    "Romfix-berekening": "Romfix-beregning",
    "Romfix berekening": "Romfix beregning",
    "Pakket ": "I alt ",
    " · boven ": " · overbygning ",
    " · fundering ": " · fundament ",
    " mm · fundering ": " mm · fundament ",
    "Licht:": "Let:",
    "begrensd door fundering": "begrænset af fundament",
    "Wapening uit": "Armering fra",
    "Wapening aan": "Armering til",
    "(geen Romfix)": "(ingen Romfix)",
    "(gewapend max ": "(armeret maks. ",
    "SIF = Support Improvement Factor · MIF = Modules Improvement Factor": "SIF = Support Improvement Factor · MIF = Modules Improvement Factor",
    "Capping (Series 600)": "Capping (Series 600)",
    "RoadBase (Series 800)": "RoadBase (Series 800)",
    "automatisch": "automatisk",
    "Materiaal": "Materiale",
    "materiaal": "materiale",
    "Dikte": "Tykkelse",
    "dikte": "tykkelse",
    "Taal": "Sprog",
    "Nederlands": "Nederlandsk",
    "Engels": "Engelsk",
    "Deens": "Dansk",
    "Dansk": "Dansk",
    "Aangepast": "Tilpasset",
    "werkboek": "håndbog",
    "Vier stappen, onder → boven. Klik <strong>Open</strong> om direct naar de juiste laag te gaan.":
      "Fire trin, bund → top. Klik på <strong>Åbn</strong> for at gå direkte til det rigtige lag.",
    "Klik op een laag in het profiel om te bewerken. <strong>W</strong> = wapening aan.":
      "Klik på et lag i profilen for at redigere. <strong>W</strong> = armering til.",
    "wapening aan": "armering til",
    "Tussen bestrating en onderconstructie — straatzand, drainagemortel of split (0–200 mm).":
      "Mellem belægning og underbygning — lægsand, drænmorter eller skærver (0–200 mm).",
    "Tussen bestrating en substructure — straatzand, drainagemortel of split (0–200 mm).":
      "Mellem belægning og underbygning — lægsand, drænmorter eller skærver (0–200 mm).",
    "Onderlaag bestrating": "Belægningsunderlag",
    "Dikte straatzand (max 20 cm)": "Tykkelse lægsand (maks. 20 cm)",
    "Dikte drainagemortel (max 20 cm)": "Tykkelse drænmorter (maks. 20 cm)",
    "Dikte split (max 20 cm)": "Tykkelse skærver (maks. 20 cm)",
    "straatzand": "lægsand",
    "drainagemortel": "drænmorter",
    "Dikte druklaag en lichte laag": "Tykkelse trykfordelingslag og let lag",
    "en lichte laag": "og let lag",
    "lichte laag": "let lag",
    "LICHTE LAAG": "LET LAG",
    "Samen ": "I alt ",
    "Eigen SIF van de onderlaag — niet die van de druklaag.":
      "Egen SIF for underlaget — ikke trykfordelingslagets.",
    "Nominale fundering ": "Nominelt fundament ",
    "Ongewapende stijfheid van deze laag": "Uarmeret stivhed af dette lag",
    "ONGEWAPENDE STIJFHEID VAN DEZE LAAG": "UARMERET STIVHED AF DETTE LAG",
    "Vrij: het programma toetst of de ongewapende stijfheid van de (onder)fundering voldoet. Alleen voor ongebonden materialen.":
      "Fri: programmet tjekker, om den uarmerede stivhed af (under)fundamentet er tilstrækkelig. Kun ubundne materialer.",
    "Vrij: het programma toetst of de ongewapende stijfheid van de (onder)foundation voldoet. Alleen voor ongebonden materialen.":
      "Fri: programmet tjekker, om den uarmerede stivhed af (under)fundamentet er tilstrækkelig. Kun ubundne materialer.",
    "ongewapende laag": "uarmeret lag",
    "ongewapende stijfheid": "uarmeret stivhed",
    "ongebonden materialen": "ubundne materialer",
    "zelfbindende materialen": "selvbindende materialer",
    "Bij menggranulaat of zelfbindend materiaal is vrij uitgeschakeld.":
      "Ved blandingsgranulat eller selvbindende materiale er fri slået fra.",
    "Vulling gewapend:": "Armeret fyld:",
    "Gewapend totaal:": "Armeret i alt:",
    "Standaard hoogte:": "Standardhøjde:",
    " mm overhoogte": " mm overhøjde",
    " overhoogte)": " overhøjde)",
    " mm fundering)": " mm fundament)",
    "Romfix-wapening": "Romfix-armering",
    " op deze laag": " på dette lag",
    "Totaal:": "I alt:",
    "Boven in het pakket": "Øverst i pakken",
    "In (catalogus)": "In (katalog)",
    " (catalogus)": " (katalog)",
    "cataloguswaarde": "katalogværdi",
    "keuze ": "valg ",
    ", laag is dunner": ", laget er tyndere",
    "W (zonder wapening)": "W (uarmeret)",
    "Rekenwijze": "Beregningsmetode",
    "Vrij": "Fri",
    "Vast": "Fast",
    "150 MPa vul": "150 MPa fyld",
    "50 MPa vul": "50 MPa fyld",
    " MPa vul": " MPa fyld",
    "vul ·": "fyld ·",
    "Paving 50 + straatzand": "Belægning 50 + lægsand",
    " + straatzand ": " + lægsand ",
  };

  const PACKS = { en: EN, da: DA };
  const LANGS = { nl: 1, en: 1, da: 1 };

  function pairsOf(code) {
    const pack = PACKS[code];
    if (!pack) return [];
    return Object.keys(pack)
      .sort(function (a, b) {
        return b.length - a.length;
      })
      .map(function (nl) {
        return [nl, pack[nl]];
      });
  }

  let lang = "nl";
  let pairs = [];

  function isTranslated() {
    return lang !== "nl";
  }

  function readLang() {
    try {
      const u = new URL(location.href);
      const q = (u.searchParams.get("lang") || "").toLowerCase();
      if (LANGS[q]) return q;
    } catch (_) {}
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (LANGS[s]) return s;
    } catch (_) {}
    return "nl";
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
    try {
      const u = new URL(location.href);
      if (lang === "nl") u.searchParams.delete("lang");
      else u.searchParams.set("lang", lang);
      history.replaceState(null, "", u.toString());
    } catch (_) {}
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-ui-lang", lang);
  }

  function isBound(ch) {
    return !ch || /[^A-Za-zÀ-ÿ]/.test(ch);
  }

  function replacePhrase(hay, needle, rep) {
    if (!needle || hay.indexOf(needle) === -1) return hay;
    let out = "";
    let i = 0;
    while (i < hay.length) {
      const j = hay.indexOf(needle, i);
      if (j < 0) {
        out += hay.slice(i);
        break;
      }
      const left = j === 0 ? "" : hay.charAt(j - 1);
      const right = hay.charAt(j + needle.length);
      if (isBound(left) && isBound(right)) {
        out += hay.slice(i, j) + rep;
        i = j + needle.length;
      } else {
        out += hay.slice(i, j + needle.length);
        i = j + needle.length;
      }
    }
    return out;
  }

  function tMix(text) {
    if (!isTranslated() || text == null) return text == null ? "" : String(text);
    let out = String(text);
    if (!out) return out;
    for (let i = 0; i < pairs.length; i++) {
      out = replacePhrase(out, pairs[i][0], pairs[i][1]);
    }
    return out;
  }

  function t(s) {
    if (s == null) return "";
    const raw = String(s);
    if (!isTranslated()) return raw;
    const pack = PACKS[lang] || {};
    if (Object.prototype.hasOwnProperty.call(pack, raw)) return pack[raw];
    return tMix(raw);
  }

  function translateNode(root) {
    if (!root || !isTranslated()) return;
    const skip = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1 };
    function walk(node) {
      if (!node) return;
      if (node.nodeType === 3) {
        const next = tMix(node.nodeValue);
        if (next !== node.nodeValue) node.nodeValue = next;
        return;
      }
      if (node.nodeType !== 1) return;
      const tag = node.tagName;
      if (skip[tag]) return;
      if (node.hasAttribute("data-no-i18n")) return;
      if (
        node.hasAttribute("data-i18n") ||
        node.hasAttribute("data-i18n-html") ||
        node.hasAttribute("data-i18n-placeholder")
      ) {
        return;
      }
      ["placeholder", "aria-label", "title", "alt"].forEach(function (attr) {
        if (!node.hasAttribute(attr)) return;
        if (node.hasAttribute("data-i18n-aria") && attr === "aria-label") return;
        const v = node.getAttribute(attr);
        const n = tMix(v);
        if (n !== v) node.setAttribute(attr, n);
      });
      if (tag === "INPUT" || tag === "SELECT") {
        node.childNodes.forEach(walk);
        return;
      }
      node.childNodes.forEach(walk);
    }
    walk(root);
  }

  function snapshotStatic() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (!el.hasAttribute("data-i18n-src")) {
        el.setAttribute("data-i18n-src", el.textContent);
      }
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      if (!el.hasAttribute("data-i18n-src")) {
        el.setAttribute("data-i18n-src", el.innerHTML);
      }
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      if (!el.hasAttribute("data-i18n-ph-src")) {
        el.setAttribute("data-i18n-ph-src", el.getAttribute("placeholder") || "");
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      if (!el.hasAttribute("data-i18n-aria-src")) {
        el.setAttribute("data-i18n-aria-src", el.getAttribute("aria-label") || "");
      }
    });
    if (!document.documentElement.getAttribute("data-title-nl")) {
      document.documentElement.setAttribute("data-title-nl", document.title);
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta && !meta.getAttribute("data-i18n-src")) {
      meta.setAttribute("data-i18n-src", meta.content);
    }
  }

  function applyStatic() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const src = el.getAttribute("data-i18n-src");
      if (src == null) return;
      el.textContent = isTranslated() ? tMix(src) : src;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      const src = el.getAttribute("data-i18n-src");
      if (src == null) return;
      el.innerHTML = isTranslated() ? tMix(src) : src;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const src = el.getAttribute("data-i18n-ph-src");
      if (src == null) return;
      el.setAttribute("placeholder", isTranslated() ? tMix(src) : src);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const src = el.getAttribute("data-i18n-aria-src");
      if (src == null) return;
      el.setAttribute("aria-label", isTranslated() ? tMix(src) : src);
    });
    const titleSrc = document.documentElement.getAttribute("data-title-nl");
    if (titleSrc != null) {
      document.title = isTranslated() ? tMix(titleSrc) : titleSrc;
    }
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      const src = meta.getAttribute("data-i18n-src");
      if (src != null) meta.content = isTranslated() ? tMix(src) : src;
    }
  }

  function syncButtons() {
    document.querySelectorAll(".lang-btn[data-lang]").forEach(function (btn) {
      const on = btn.getAttribute("data-lang") === lang;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.classList.toggle("is-active", on);
    });
  }

  let epoch = 0;
  let scheduled = 0;

  function apply() {
    applyStatic();
    syncButtons();
    if (isTranslated()) translateNode(document.body);
  }

  function flushLang() {
    scheduled = 0;
    persist();
    if (typeof window.RomfixI18n.onChange === "function") {
      window.RomfixI18n.onChange(lang);
    } else {
      apply();
    }
  }

  function setLang(next) {
    const n = LANGS[next] ? next : "nl";
    lang = n;
    pairs = pairsOf(lang);
    syncButtons();
    epoch += 1;
    if (scheduled) cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(flushLang);
  }

  function bind() {
    document.querySelectorAll(".lang-btn[data-lang]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setLang(btn.getAttribute("data-lang"));
      });
    });
    syncButtons();
  }

  snapshotStatic();
  lang = readLang();
  pairs = pairsOf(lang);
  persist();
  syncButtons();

  window.RomfixI18n = {
    t: t,
    tMix: tMix,
    lang: function () {
      return lang;
    },
    setLang: setLang,
    apply: apply,
    bind: bind,
    onChange: null,
  };
})();
