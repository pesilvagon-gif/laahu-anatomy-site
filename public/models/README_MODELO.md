# Modelo 3D Ativo — `human_anatomy.glb`

O arquivo `public/models/human_anatomy.glb` (**16,36 MB**, compactado com **Draco Level 6** + decimação adaptativa nas malhas ultra-densas) foi exportado a partir de `C:\Users\pesil\Documents\human_anatomy.blend` (**132,5 MB**) preservando:

- **2.499 estruturas anatômicas individuais** (sem fusão destrutiva e sem os objetos antigos de backup procedural).
- **6 sistemas completos:**
  - `Skeletal` (Ossos, cartilagens e dentes)
  - `Muscular` (Músculos, fáscias, tendões, ligamentos e bursas)
  - `Visceral` (Sistemas digestório, respiratório, urinário, reprodutor e endócrino)
  - `Vascular` (Coração, valvas, artérias e veias sistêmicas/pulmonares)
  - `Nervous` (Encéfalo, medula espinal, pares cranianos, plexos e sentidos)
  - `Lymphoid` (Baço, timo, tonsilas e cadeias linfonodais)
- **Custom Properties (`userData`):** `system`, `region`, `subregion`, `side`, `anatomical_name`, `latin_name`, `tissue_pt`, `kind_pt`, `group`, `origin`, `insertion`, `action`, `fidelity_note`, `accessory`, `default_hidden`.
- **Decodificador Draco offline:** incluído localmente em `public/draco/` para funcionamento 100% offline como PWA.

## Modelo 3D Feminino — `human_anatomy_female.glb`

O arquivo `public/models/human_anatomy_female.glb` (**15,67 MB**, compactado com **Draco**) foi derivado de uma cópia do modelo masculino (`C:\Users\pesil\Documents\human_anatomy_female.blend`), mantendo `human_anatomy.glb` intocado:

- **2.513 estruturas anatômicas individuais** (25 estruturas exclusivamente masculinas removidas/substituídas e **39 estruturas femininas** adicionadas).
- **Estruturas femininas adicionadas:** útero (corpo/fundo e colo), vagina, uretra feminina, ovários, tubas uterinas com fímbrias, ligamentos útero-ovárico e redondo, artérias e veias uterinas e ováricas, clitóris (glande, corpo e ramos), bulbos do vestíbulo, glândulas vestibulares maiores (de Bartholin), lábios maiores e menores, e mamas (corpo adiposo, glândula mamária, ductos lactíferos e aréola/papila).
- **Ajustes anatômicos:** alargamento pélvico suave (~8%) preservando membros superiores e remodelagem da bexiga e sigmoide para acomodar útero e vagina.
