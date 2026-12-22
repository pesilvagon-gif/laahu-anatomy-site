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
