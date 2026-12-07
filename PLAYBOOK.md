# Playbook: Napas Gunung Api & Lempeng Tektonik

## 1. Concept & Creative Direction
- **Logline:** Di balik tenangnya deretan gunung api Indonesia, selembar lempeng samudra menyelam membawa air laut ke perut bumi—memicu lelehan magma, letusan bak botol soda raksasa, lalu melahirkan tanah paling subur di muka bumi.
- **Creative Differentiation:**
  - *Opsi A (Klasik):* Diagram 2D datar dengan panah merah-biru dan gunung meledak di akhir — terlalu mirip buku teks sekolah dan kurang memikat di detik awal Reels/Shorts.
  - *Opsi B (CGI Realistis):* Simulasi lava fotorealistik penuh — berat, sering terasa seperti dokumenter TV lama, dan kurang menonjolkan konsep struktur lapisan bumi secara jernih.
  - *Opsi Terpilih (2.5D Museum Pop-Up Cut-Paper Diorama):* Membuka buku geologi di meja kerja yang langsung melipat naik menjadi diorama berlapis-lapis dalam bingkai vertikal 9:16. Kamera bisa menembus permukaan laut ke bawah tanah lalu menyusuri pipa magma secara vertikal—memanfaatkan format portrait 9:16 sebagai kekuatan utama cerita.
- **Narrative / Structural Arc (120s Vertical Explainer):**
  - *Hook (0–10s):* Kontras visual — 120+ gunung api aktif Indonesia terlihat tenang di permukaan, padahal lantainya bergerak terus.
  - *Mekanisme Subduksi (10–32s):* Lempeng samudra berat menyelam di bawah lempeng benua, menyeret air laut ke kedalaman panas.
  - *Turning Insight — Flux Melting (32–58s):* Membongkar miskonsepsi umum: bukan sekadar batu meleleh karena panas, melainkan air laut menurunkan titik leleh batuan mantel hingga magma naik karena gaya apung.
  - *Climax / Signature Shot (58–86s):* Perjalanan vertikal menyusuri pipa magma menuju kawah; tekanan turun seperti tutup botol soda kendur, gelembung gas membesar, gunung "bernapas" mengembang, hening `0.7s`, lalu meletus berlapis kertas.
  - *Payoff & Siklus Kehidupan (86–120s):* Abu vulkanik bertemu hujan, berubah menjadi mineral subur & terasering sawah hijau—menutup siklus daur ulang kerak bumi.
- **Signature Shot:** Shot S7–S9 (`~58–84s`) — *Continuous Vertical Conduit Rise*: kamera bergerak naik menembus tiga lapis kedalaman (kantong magma `10 km` -> pipa kerak retak -> puncak kawah yang mengembang dan melepaskan letusan pop-up ke bagian atas layar 9:16).
- **Medium-Native Transitions:**
  - *Pop-Up Hinge Fold:* Elemen baru melipat naik `90°` dari garis lipatan berengsel (`easeOutBack`).
  - *Strata Slide Wipe:* Kartu penampang samudra/benua bergeser menyamping mengikuti sumbu Z-plane.
  - *Ash-to-Terrace Flip:* Kartu awan abu di atas turun/melipat terbalik menjadi lapisan tanah hitam subur yang menumbuhkan terasering hijau.
- **Target Duration & Voice:** `~120s` (`window.DUR` dikunci ke `audio/narration.wav` + `0.35s` lead-in + `3.5s` settle), Bahasa Indonesia kasual-informatif untuk Reels/Shorts/TikTok (`Charon` atau `Sulafat`).

## 2. Asset & Material Breakdown
| Asset | Role | Key Sub-Parts & Silhouette | Material / Surface Spec | Moving Parts & Pivots |
| :--- | :--- | :--- | :--- | :--- |
| `GeologyBook` | Framing Prop | Linen-bound cover, cream deckled base pages, brass corner rivets, spine crease | `#8C583A` linen cloth cover, `#F3E9D5` rag paper pages, `#C79A52` brass trim | Front/left flap pivots at spine `x=0` (`0 -> -155°` opening) |
| `ArchipelagoRow` | Hero Surface | 4 stepped cut-paper volcanic cones, coastal bays, layered turquoise wave strips, crater steam cards | `#C78A58` & `#8A5E43` slope cards, `#FAF3E5` white paper edges, `#3B8EA5` wave strips | Hinge-fold at `y=0` (`rotation.x: -PI/2 -> 0`); waves oscillate in Z-stepped sine |
| `SubductionCutaway` | Hero Cross-Section | Oceanic basalt slab (`35°` dive), continental granite wedge, dark trench gap, mantle backdrop card, trapped seawater pockets | `#2B3D4F` slate basalt, `#C78A58` ochre crust, `#181B22` deep chamber, `#8AE0ED` cyan water dots | Oceanic slab translates along `-35°` dive vector; water pockets detach at `z` plane |
| `MagmaSystem` | Hero Conduit & Core | Emissive mantle melting zone, buoyant rising magma blobs, vertical fractured conduit, magma chamber (`10 km`), swelling summit dome | `#FF571A` -> `#FFBD4A` emissive core (`>1.15`), `#3D2320` scorched crust cut edges | Blobs rise deterministically along conduit curve; gas bubbles scale exponentially near surface; dome scales +0.08 |
| `EruptionPlume` | ClimaxFX | 5 stacked cut-paper billowing ash clouds, glowing radial shock rings, 36 flying ember/tephra chips | `#2D292E` charcoal ash cards with `#FF571A` inner under-glow rim, `#FAF3E5` edges | Expand radially & vertically from crater `(0, craterY, z)` with damped drag |
| `TerraceValley` | Payoff Diorama | Layered rain cloud cards, 24 falling rain dashes, 5 stepped contour rice-terrace cards, 18 cut-paper trees, 4 miniature houses | `#4B7843` & `#7AA858` emerald terraces, `#3D352E` rich volcanic soil, `#D96B43` terracotta roofs | Terraces hinge-fold sequentially up from `y=0` after ash settles |

## 3. Spatial Layout & Clearance Notes
- **Coordinate Convention:** `1 unit = 1m`. Tabletop base at `groundY = 0.0`. Portrait camera looks primarily along `-Z` from `z = +6.5..+11.5`.
- **Depth Plane Spacing (Zero Z-Fighting):**
  - Backdrop sky/cyclorama plane: `z = -4.2`
  - Rear mountain/cloud/mantle cards: `z = -1.6` to `-0.85`
  - Primary cutaway / volcano cone center plane: `z = 0.0` (card depth `0.08m`)
  - Conduit glowing magma & bubble plane: `z = +0.07` (strictly clear of cutaway face `z = +0.04` via explicit offset `+0.03m`)
  - Front ocean / foreground crust frame / terraces: `z = +0.28` to `+0.95`
- **Camera Safe Corridors:** Camera stays within `z >= 3.8`, `x in [-1.8, +1.8]`, `y in [-2.6, +4.2]` so no diorama plane clips `near = 0.1`. All primary focal silhouettes sit inside viewport `y: 220..845px` and `x: 40..580px` to clear TikTok/Reels/Shorts UI chrome.

## 4. Shot-by-Shot Action Beat Sheet
*(Dikunci tepat ke timestamp `audio/subtitles.vtt` dengan `LEAD_IN = 0.35s` dan `DUR = 118.0s`.)*

| Shot | Time (s) | Framing, Lens & Camera Move | Subject Action (Primary) | World Reaction (Secondary) | Ambient Motion | Transition In/Out | Audio / `EV` Cues |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| S1 | `0.0–5.3` | Top-angle (`42mm`) crane turun ke 3/4 portrait | Buku geologi linen terbuka (`0.1s–1.1s`) -> 4 gunung api pop-up melipat naik berurutan (`1.1s–3.2s`) | Engsel karton berputar; ombak laut bergelombang menjauh | Awan kertas melayang, uap kawah tipis naik | Hard open -> hinge reveal | `book_open`, `fold_pop` (x4), `callout_tick` |
| S2 | `5.3–13.4` | Medium portrait (`45mm`), parallax drift kiri | Puncak tenang (`5.3s–7.7s`); saat `"bawah kaki kita"` (`7.75s`), dasar diorama bergetar & retakan bawah tanah menyala | Gelombang laut beriak; bayangan gunung bergeser halus | Awan & uap kawah stabil | Crane-down menembus garis laut | `tectonic_hum`, `seismic_pulse` |
| S3 | `13.4–23.4` | Cross-section (`40mm`), turun ke palung | Penampang kerak terbuka (`13.6s`); lempeng samudra gelap menyelam `35°` di bawah lempeng benua | Palung melengkung ke bawah; kerak atas sedikit terangkat | Partikel sedimen laut melayang | Cutaway slide open | `cutaway_slide`, `plate_scrape`, `callout_tick` |
| S4 | `23.4–33.6` | Medium close-up (`48mm`) ujung tunjaman | Kantong air biru ikut terseret lempeng turun ke zona mantel panas `1.000°C` | Batuan di perbatasan memancarkan pendar hangat | Partikel panas naik tipis | Push-in sepanjang sudut tunjaman | `water_drag`, `callout_tick` |
| S5 | `33.6–47.4` | Macro cutaway (`52mm`), drift halus | Tetesan air biru terlepas ke atas (`41.9s`) masuk ke mantel -> memicu flux melting oranye menyala (`44.2s`) | Serat mantel berubah dari gelap menjadi pijar magma | Percikan mikro mantel naik | Fokus bergeser ke gelembung apung | `droplet_release`, `flux_ignite` |
| S6 | `47.4–60.9` | Vertical track (`45mm`) naik perlahan | Gumpalan magma apung terlepas naik (`47.8s`) mengisi kantong magma (`54.5s`) di bawah kawah | Lapisan kerak di atas kantong memuai tipis | Konveksi berputar di dalam kantong | Kunci ke sumbu pipa vertikal | `magma_bubble` (x4), `chamber_fill` |
| S7 | `60.9–74.2` | Signature Shot 1 (`46mm`) naik menyusuri pipa | Magma naik; gelembung gas bertambah banyak & membesar drastis (`66.0s–74.2s`, analogi botol soda) | Dinding pipa retak bercahaya; indikator tekanan naik | Percikan & getaran pipa | Track vertikal mulus ke kawah | `pressure_rise`, `bubble_expand` (x4) |
| S8 | `74.2–80.37` | Signature Shot 2 (`44mm`) tepat di kawah | Kubah puncak mengembang ("bernapas") (`74.2s–79.6s`) -> 0.76s hening tegang (`79.61s–80.37s`) | Kerikil kawah melompat kecil lalu diam sejenak | Jeda hening total `0.76s` | Held breath -> ledakan pop-up | `dome_swell`, `0.76s` hening, `crater_crack` |
| S9 | `80.37–86.5` | Wide pull-back (`38mm`) 9:16 penuh | Awan abu kertas berlapis meledak naik (`80.37s`), batu pijar & cincin tekanan meluas ke atas layar | Bayangan merah dramatis jatuh ke lereng | Putaran abu & bara terbang | Awan abu meluncur turun | `eruption_boom`, `ash_whoosh`, `ember_crackle` |
| S10 | `86.5–99.2` | Medium lereng atas (`44mm`) | Kartu abu gelap melipat turun menjadi lapisan tanah mineral hitam (`88.0s`); badge `P`, `K`, `Mg` muncul (`96.2s–98.5s`) | Awan hujan berengsel melipat masuk (`98.5s`) | Angin lembut mengayun awan | Flip-fold transition | `ash_settle`, `mineral_chime` (x3), `rain_start` |
| S11 | `99.2–105.8` | Medium-wide (`42mm`) lateral parallax | Hujan membasahi tanah (`99.2s–101.4s`); 5 terasering hijau, pohon, & rumah desa pop-up berurutan (`101.4s–105.0s`) | Cahaya berubah hangat keemasan; asap tipis rumah naik | Pohon berayun, awan putih melintas | Pull-back perlahan | `terrace_pop` (x5), `valley_birds` |
| S12 | `105.8–118.0` | Full 9:16 museum diorama (`38mm`) | Kamera mundur memperlihatkan seluruh mesin vertikal: lempeng menyelam, kantong magma, hingga puncak hijau subur | Denyut lembut siklus bumi di seluruh lapisan | Awan, uap tipis, pendar magma stabil | Hold bersih + stempel judul akhir | `cycle_pulse`, `outro_chime` |

## 5. Sound Design Map
| Cue / Bed | Source (`sfx.mjs` CC0 / `dsp.py` / Hybrid) | Acoustic Anatomy / Processing | Timing / Trigger | Space & Gain |
| :--- | :--- | :--- | :--- | :--- |
| `amb_museum` | Hybrid: CC0 soft room/wind + `dsp.py` `brown()`/`pink()` filtered airflow | Warm LP `<450 Hz` studio air transitioning into subterranean `<180 Hz` tremor during S3–S9, then breezy outdoor air S10–S12 | `0..DUR` continuous | Stereo wide, `0.22` gain, `duck(amount=0.50)` under VO |
| `book_open` / `fold_pop` | Hybrid: CC0 paper rustle + `dsp.py` crisp card transient + wood hinge `modal()` | Short `hp(noise)` crease + pitched wood/cardboard thump `(180Hz, 420Hz)` | `EV` book & pop-up folds | Pan `±0.25`, `room(size=0.32, mix=0.18)` |
| `plate_scrape` | Hybrid: CC0 stone rumble + `dsp.py` `bp(brown())` friction sweep | Low-mid tectonic grind (`60–220 Hz`) with slow pitch envelope | `EV` `cutaway_slide`, `plate_scrape` | Center-low, `room(size=0.55)` |
| `droplet_release` / `flux_ignite` | `dsp.py` `sweep()` + `modal()` liquid-crystalline chime + hiss | Rising liquid plop (`380->720 Hz`) followed by warm sizzling `bp(pink)` ignition | `EV` `droplet_release`, `flux_ignite` | Pan `-0.15..+0.15` |
| `magma_bubble` / `pressure_rise` | Hybrid: CC0 mud/lava bubble + `dsp.py` sub `sweep()` + `swept_bp()` | Deep resonant bubble pops (`110->240 Hz`) + rising tension noise sweep | `EV` magma bubbles & conduit rise | Pan varied, increasing intensity |
| `eruption_boom` | Hybrid: CC0 deep explosion/thunder + `dsp.py` sub-bass `sweep(95->28Hz)` + paper burst | Punchy sub transient + layered cardboard tear burst + dark reverberant tail | `EV` `eruption_boom` (after `0.7s` silence) | Center wide, `0.85` gain, `room(size=0.65, mix=0.30)` |
| `rain_start` / `valley_birds` | CC0 rain + CC0 gentle morning birdsong (`sfx.mjs`) | Soft `hp(140)` rain wash + delicate distant birds faded cleanly in S10–S12 | `EV` S10–S12 | Stereo wide, ducked cleanly under VO |
| `callout_tick` / `mineral_chime` | `dsp.py` soft marimba/paper-tap `modal()` | Gentle harmonic wood-marimba ping (`523Hz`, `659Hz`, `784Hz`) | `EV` HUD callouts & mineral badges | Light `0.32` gain, crisp dry |

- **Intentional Silences / Breathing Beats:** `~0.70s` deliberate pull-back into near-total stillness (`S8` right before `eruption_boom`) as the mountain dome swells at maximum tension before releasing its breath.
