# Romfix Visuals — visuele tour

Site: https://romfix-visuals.vercel.app  
Afspelen: `python3 ~/RomfixVisuals/tools/visuele-tour.py --fast`

Volgorde: onder → boven. Tik, dan vertel.

## 1. Bovenkant

Romfix sterkteberekening. Handleiding en Expert mode. Werk van onder naar boven.

Pakketdikte **725 mm**: beton 225 + fundering 250 + ondergrondverbetering 250.

Profiel: links gewapend **600 / 563 MPa**, rechts ongewapend **150 / 148 MPa**. Zelfde diktes.

## 2. Onder de vouw

Swipe naar tabs en stijfheidstabel.

| Laag | Zonder | Met | Factor |
|------|--------|-----|--------|
| Beton 225 | — | — | geen Romfix |
| Fundering 250 | 150 | 600 | 4× |
| Verbetering 250 | 148 | 563 | 3,8× |
| Ondergrond | 105 | 105 | geen |

## 3. Ondergrond

Alleen E-modulus, geen dikte. Aangepast **105 MPa** (RoadBase). Wapening zit niet hier.

Effect omhoog: fundering 150→600, verbetering 148→563.

## 4. Ondergrondverbetering

Verbeterlaag op de bodem. Dikte **250 mm**. Steenslag/steenmengsels **150 MPa**. Equivalent **148→563**. Wapening aan: E’Grid + R’Cel, **SIF 10**.

## 5. Fundering + overhoogte

Nominaal **250 mm**, overhoogte **0 mm**. Extra hoogte tot werkingsdikte wapening (**250 mm** = 150+150). Materiaal steenslag **150 MPa**. Equivalent **150→600 (4×)**. Wapening aan, SIF 10, MIF ≈ 4.

## 6. Bovenconstructie

Eén toplaag: klinkers, asfalt of beton. Nu **beton 225 mm**. Totaal **725 mm**. Equivalent E **5000 MPa** — vast, geen Romfix.

v2.3 · indicatief.
