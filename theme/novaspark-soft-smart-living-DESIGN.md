# NovaSpark Design System — Soft Smart Living Edition

> เวอร์ชันที่ปรับสีและสไตล์ของ NovaSpark ให้ใช้ธีม **Soft Smart Living** (Sage Green + Warm Neutral, Friendly & Minimal)
> โครงสร้างและ component ทั้งหมดของ NovaSpark ยังอยู่ครบ — เปลี่ยนเฉพาะค่าสี รูปทรง เงา และลักษณะการแสดงผล

## Brand Identity

**Brand Name:** NovaSpark  
**Tagline:** *Ignite Your Ideas*  
**Industry:** SaaS / Productivity  
**Visual Theme:** Soft Smart Living — Friendly, Minimal, Clean, Soft, Accessible  
**Display Modes:** Light (default) + Dark

### Design Principles (จาก Soft Smart Living)
1. **Calm by default** — พื้นหลังโทนอุ่น ใช้สีแบรนด์อย่างพอเหมาะ
2. **Clear information hierarchy** — ตัวเลขสำคัญ สถานะ และ action หลักสแกนอ่านง่าย
3. **Consistent components** — ใช้ card, button, spacing และ status pattern เดียวกันทั้งระบบ
4. **Meaningful color** — สี semantic ใช้กับสถานะและการแจ้งเตือนเท่านั้น
5. **Theme consistency** — Light/Dark ใช้ identity และโครงสร้าง component เดียวกัน

---

## Summary of Changes (NovaSpark → Soft Smart Living)

| NovaSpark เดิม | ค่าเดิม | ค่าใหม่ | หมายเหตุ |
|---|---|---|---|
| Nova Blue (primary) | `#2563EB` | `#668B75` Primary Sage | ปุ่มหลัก ลิงก์ CTA |
| Nova Dark | `#0F172A` | `#34443A` Deep Forest | header / sidebar เข้ม |
| Nova Light | `#F8FAFC` | `#F6F5F0` Warm Background | พื้นหลังหน้า |
| Spark Orange | `#F97316` | `#D97706` | ตรงกับ Warning / Highlight ของธีมใหม่ |
| Spark Green | `#22C55E` | `#16A34A` | Success |
| Spark Red | `#EF4444` | `#DC2626` | Error / Destructive |
| Gray 900 / 600 / 300 / 100 | เทาเย็น | เทาเขียวอุ่น | ดูตาราง Neutral |
| Card radius | 12px | 16px | |
| Button / Input radius | 8px / 4px | 10px | |
| Shadow | เงาดำชัด | เงาบางโทนเขียว + เน้นเส้นขอบ | |
| Dark mode | Slate navy | เขียวเทาเข้ม | ไม่ใช้ดำสนิท |

---

## Color Palette

### Primary Colors
| Name | Hex | Usage |
|------|-----|-------|
| Nova Sage *(เดิม Nova Blue)* | `#668B75` | Primary actions, links, CTAs, active navigation |
| Nova Sage Strong *(เพิ่มใหม่)* | `#4F7260` | Hover/Active ของปุ่มหลัก, ลิงก์และข้อความสีแบรนด์ขนาดเล็ก (contrast กับขาว ≈ 5.4:1) |
| Nova Dark → Deep Forest | `#34443A` | Headings, primary text, header/sidebar เข้ม |
| Nova Light → Warm Background | `#F6F5F0` | Page background |

### Brand Support Colors
| Name | Hex | Usage |
|------|-----|-------|
| Soft Sage | `#A8C3AE` | Secondary elements, decorative accents, dark-mode highlights |
| Pale Green | `#E8F0E9` | Selected states, subtle brand backgrounds, active nav background |
| White | `#FFFFFF` | Cards และ surface ใน Light Mode |

### Accent / Semantic Colors
| Name | Light | Dark | Usage |
|------|-------|------|-------|
| Spark Green (Success) | `#16A34A` | `#4ADE80` | Online, available, completed, confirmations |
| Spark Orange (Warning) | `#D97706` | `#FBBF24` | Highlights, badges, attention required |
| Spark Red (Error) | `#DC2626` | `#F87171` | Errors, failed operations, destructive actions |
| Info Blue *(เพิ่มใหม่ — สีน้ำเงินเดิมของ NovaSpark ย้ายมาเป็น Info)* | `#2563EB` | `#60A5FA` | New update, informational |
| Neutral Slate *(เพิ่มใหม่)* | `#64748B` | `#94A3B8` | Offline, inactive, unknown |

### Neutral Colors
| Name | Hex | Usage |
|------|-----|-------|
| Gray 900 | `#34443A` | Primary text (Deep Forest) |
| Gray 600 | `#78847B` | Secondary text, metadata |
| Gray 400 | `#A3ADA5` | Placeholder |
| Gray 300 | `#E5E8E2` | Borders, dividers |
| Gray 100 | `#EEF0EA` | Subtle backgrounds |

> Gray 400 และ Gray 100 เป็นค่าที่คำนวณให้เข้ากับโทนเขียวอุ่น (ธีมต้นฉบับไม่ได้กำหนด) ปรับได้ตามต้องการ

### Palette usage guidance
- ใช้ Primary Sage กับ action สำคัญและ navigation ที่ถูกเลือก
- ใช้ Soft Sage / Pale Green เป็นการเน้นระดับรอง ไม่ใส่ทุก component
- ส่วนใหญ่ของ UI ควรเป็นโทน neutral — อย่าใช้ทุกสีที่ความเข้มเท่ากัน
- สีแดงสำหรับ error หรือ destructive เท่านั้น; ส้ม/เหลืองสำหรับสิ่งที่ต้องใส่ใจแต่ไม่ถึงขั้นพัง
- จับคู่สีสถานะกับข้อความหรือไอคอนเสมอ ไม่พึ่งสีอย่างเดียว

---

## Typography

### Font Families
- **Headings:** `Inter` (Bold 700, Semibold 600)
- **Body:** `Inter` (Regular 400, Medium 500)
- **Code/Mono:** `JetBrains Mono`

### Type Scale
| Name | Size | Line Height | Weight | Usage |
|------|------|-------------|--------|-------|
| Display | 48px | 1.1 | 700 | Hero headings |
| H1 | 36px | 1.2 | 700 | Page titles |
| H2 | 28px | 1.3 | 600 | Section headings |
| H3 | 22px | 1.4 | 600 | Card headings |
| H4 | 18px | 1.4 | 600 | Sub-sections |
| Body LG | 18px | 1.6 | 400 | Lead text |
| Body | 16px | 1.6 | 400 | Default body |
| Body SM | 14px | 1.5 | 400 | Captions, labels |
| Caption | 12px | 1.4 | 500 | Metadata, tags |
| Metric *(เพิ่มจาก Soft Smart Living)* | 28–32px | 1.2 | 600 | ตัวเลขใน summary/metric card |

### Typography guidance
- ใช้ type scale เดียวกันทุกหน้า และจำกัดจำนวน font weight
- ใช้ tabular numerals (`font-variant-numeric: tabular-nums`) กับตัวเลข, counter, timestamp
- ข้อความรอง (`#78847B`) ใช้กับ metadata/timestamp; ถ้าเป็นข้อความเล็กที่สำคัญให้ใช้สีเข้มกว่านี้ (ดู Accessibility)

---

## Spacing System

Based on a **4px base unit**.

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Tight gaps |
| `space-2` | 8px | Icon padding, component gap |
| `space-3` | 12px | Small padding, component gap |
| `space-4` | 16px | Default padding, component gap |
| `space-6` | 24px | Card padding, component gap |
| `space-8` | 32px | Section gaps |
| `space-12` | 48px | Large sections |
| `space-16` | 64px | Page sections |
| `space-24` | 96px | Hero spacing |

เน้นเว้นช่องไฟแทนการใช้เส้นคั่นที่ไม่จำเป็น และจัดกลุ่มข้อมูลที่เกี่ยวข้องไว้ด้วยกัน

---

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `radius-sm` | 4px | Small tags, checkbox |
| `radius-control` *(ใหม่)* | 10px | **Buttons, Inputs** |
| `radius-md` | 8px | Small elements, tooltips |
| `radius-lg` | 12px | Modals, panels |
| `radius-xl` | 16px | **Cards**, feature cards |
| `radius-full` | 9999px | Pills, badges, avatars |

---

## Shadows

เงาบางและนุ่ม โทนเขียวเข้ม ใช้ร่วมกับเส้นขอบ (border) เพื่อแยกส่วน ไม่ใช้เงาหนัก

| Token | Value | Usage |
|-------|-------|-------|
| `shadow-sm` | `0 1px 2px rgba(52,68,58,0.05)` | Subtle lift |
| `shadow-md` | `0 4px 6px rgba(52,68,58,0.06)` | Cards (optional) |
| `shadow-lg` | `0 10px 15px rgba(52,68,58,0.08)` | Dropdowns, card hover |
| `shadow-xl` | `0 20px 25px rgba(52,68,58,0.12)` | Modals |

ใน Dark Mode ให้ใช้เงา `rgba(0,0,0,0.3–0.4)` และพึ่งพาเส้นขอบ `#39483E` เป็นหลัก

---

## Components

### Buttons

#### Variants
- **Primary** — Filled, Nova Sage `#668B75` พื้น, ตัวอักษรขาว
- **Secondary** — Surface background + เส้นขอบที่มองเห็นชัด (Light: `#E5E8E2` หรือ `#668B75` สำหรับ outline เน้น; Dark: `#39483E`/`#A8C3AE`)
- **Ghost** — No border, transparent background, hover เป็น Pale Green
- **Destructive** — Filled, Spark Red `#DC2626` สงวนไว้สำหรับ action ที่ทำลายข้อมูลเท่านั้น
- **Link** — No background, สี Nova Sage Strong, underline on hover

#### Sizes
| Size | Height | Padding | Font Size |
|------|--------|---------|-----------|
| SM | 32px | 8px 12px | 14px |
| MD | 40px | 10px 16px | 15px |
| LG | 48px | 12px 24px | 16px |

Border radius: `radius-control` (10px)

#### States
- Default → Hover (10% darker → `#4F7260` สำหรับ Primary) → Active (20% darker) → Disabled (40% opacity + muted surface/text)
- Focus: 2px offset ring in Nova Sage

---

### Inputs

- Height: **40px** (MD), **48px** (LG)
- Border: `1px solid #E5E8E2`
- Focus border: `2px solid #668B75`
- Border radius: `radius-control` (10px)
- Padding: `12px 16px`
- Placeholder color: `Gray 400` (`#A3ADA5`)
- Error state: Red border (`#DC2626`) + error message below
- Form fields ต้องมี label และ validation message ที่ชัดเจน

---

### Cards

- Background: `#FFFFFF` (Dark: `#26352C`)
- Border: `1px solid #E5E8E2` (Dark: `#39483E`)
- Border radius: `radius-xl` (16px)
- Padding: `space-6`
- Shadow: `shadow-sm` หรือ `shadow-md` (optional — เน้นเส้นขอบ)
- Hover: `shadow-lg` + slight translateY(-2px)

#### Summary / Metric Cards *(จาก Soft Smart Living)*
- ใช้สี surface ของธีม, แสดง 1 ตัวเลขหลักต่อ card
- จับคู่ตัวเลขกับ label สั้นๆ และไอคอนที่สื่อความหมาย
- ใช้ Sage Green สำหรับการเน้นทั่วไป; ใช้สี semantic เมื่อ metric เป็นสถานะเท่านั้น

---

### Badges / Tags

Shape: pill (`radius-full`)

| Variant | Background (Light) | Text (Light) | Background (Dark) | Text (Dark) |
|---------|--------------------|--------------|-------------------|-------------|
| Default | `#EEF0EA` | `#34443A` | `#39483E` | `#F0F4EF` |
| Primary | `#E8F0E9` | `#4F7260` | `#34483A` | `#A8C3AE` |
| Success | `#DCFCE7` | `#15803D` | `rgba(74,222,128,0.15)` | `#4ADE80` |
| Warning | `#FEF3C7` | `#B45309` | `rgba(251,191,36,0.15)` | `#FBBF24` |
| Danger | `#FEE2E2` | `#B91C1C` | `rgba(248,113,113,0.15)` | `#F87171` |
| Info *(ใหม่)* | `#DBEAFE` | `#1D4ED8` | `rgba(96,165,250,0.15)` | `#60A5FA` |
| Neutral *(ใหม่)* | `#E2E8F0` | `#475569` | `rgba(148,163,184,0.15)` | `#94A3B8` |

ใส่ข้อความหรือไอคอนในทุก badge (เช่น Online / Offline / Warning / Error)

---

### Navigation

- Sidebar width: **240px** (expanded), **64px** (collapsed)
- Top navbar height: **64px**
- Item padding: `12px 16px`
- Icon size: `20px`
- **Sidebar background:** เลือกอย่างใดอย่างหนึ่ง — neutral เรียบ (`#FFFFFF`/Warm Background) หรือ Deep Forest `#34443A`
- **Active item:** Nova Sage left border (3px) + พื้นหลัง Pale Green `#E8F0E9` (Dark / Deep Forest sidebar: `#34483A` + ตัวอักษร `#A8C3AE`)
- ไอคอนเส้นแบบเดียวกันทั้งหมด, label สั้นและชัด
- **Navbar:** มี page title หรือ breadcrumb, การเข้าถึง notification, ปุ่มสลับ Light/Dark theme และจัดกลุ่ม account controls ไว้ด้วยกัน

---

### Tables and Lists *(จาก Soft Smart Living)*
- Column heading ชัดเจน, ระยะห่างแถวสบายตา, เส้นคั่นบาง (`#E5E8E2`)
- มี empty, loading และ error states
- ใช้ status badge สำหรับช่องสถานะ

---

### Charts *(จาก Soft Smart Living)*
| Series | Color |
|--------|-------|
| Primary | `#668B75` |
| Secondary | `#A8C3AE` |
| Highlight | `#D97706` |
| Neutral | `#94A3A0` |

Label, legend และ tooltip ต้องอ่านง่ายทั้งสองโหมด และไม่ใช้สีเป็นตัวแยก series เพียงอย่างเดียว (ใช้ pattern/marker/label ช่วย)

---

## Iconography

- **Library:** Lucide Icons (line icons)
- **Default size:** 20px (inline), 24px (standalone)
- **Stroke width:** 1.5px
- **Color:** Inherits from text color
- ไอคอนทุกตัวจับคู่กับ aria-label หรือข้อความที่มองเห็นได้

---

## Motion & Animation

| Token | Duration | Easing | Usage |
|-------|----------|--------|-------|
| `anim-fast` | 100ms | ease-out | Hover states |
| `anim-base` | 200ms | ease-in-out | Transitions |
| `anim-slow` | 350ms | ease-in-out | Modals, drawers |
| `anim-spring` | 400ms | cubic-bezier(0.34,1.56,0.64,1) | Scale-in effects |

หลีกเลี่ยง gradient ฉูดฉาด เงาแรง และเอฟเฟกต์ตกแต่งที่ไม่จำเป็น

---

## Grid & Layout

- **Max content width:** 1280px
- **Gutter:** 24px
- **Columns:** 12
- **Breakpoints:**

| Name | Width |
|------|-------|
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |
| `2xl` | 1536px |

Layout ต้องใช้งานได้บน desktop, tablet และ mobile

---

## Dark Mode

Dark Mode รักษา identity สี Sage Green และใช้พื้นผิวเขียวเทาเข้มแทนสีดำสนิท

| Light Token | Light Value | Dark Equivalent |
|-------------|-------------|-----------------|
| Page background | `#F6F5F0` | `#18221C` |
| `#FFFFFF` surface (card, panel) | `#FFFFFF` | `#26352C` |
| `#EEF0EA` subtle bg | `#EEF0EA` | `#34483A` |
| Primary text | `#34443A` | `#F0F4EF` |
| Muted text | `#78847B` | `#B5C2B8` |
| Border | `#E5E8E2` | `#39483E` |
| Primary | `#668B75` | `#668B75` |
| Primary light / brand emphasis | `#A8C3AE` | `#A8C3AE` |
| Primary soft | `#E8F0E9` | `#34483A` |

หลีกเลี่ยงพื้นหลังดำสนิทและพื้นที่กว้างที่มีสีอิ่มตัวสูง

### Theme Switching
1. ใช้ Light Mode เป็นค่าเริ่มต้น
2. มีปุ่มสลับธีมที่มองเห็นได้ใน navbar หรือ settings
3. ใช้ธีมที่เลือกกับทุกหน้าและทุก component
4. บันทึกค่าที่ผู้ใช้เลือก (ด้วยกลไกเก็บ preference ของแอป)
5. พิจารณาเพิ่มตัวเลือก `system`
6. ป้องกันอาการกะพริบของธีมผิดตอนโหลดหน้า

ค่าธีม: `light`, `dark`, `system` (optional) — ตั้งที่ root ด้วย `data-theme="light"` หรือ `data-theme="dark"`

---

## CSS Variables Starter

```css
:root {
  color-scheme: light;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-strong: #4F7260;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #E8F0E9;

  /* Surfaces and text */
  --color-background: #F6F5F0;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #EEF0EA;
  --color-text: #34443A;
  --color-text-muted: #78847B;
  --color-placeholder: #A3ADA5;
  --color-border: #E5E8E2;

  /* Semantic */
  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-error: #DC2626;
  --color-info: #2563EB;
  --color-neutral: #64748B;

  /* Shape */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-card: 16px;
  --radius-button: 10px;
  --radius-input: 10px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(52,68,58,0.05);
  --shadow-md: 0 4px 6px rgba(52,68,58,0.06);
  --shadow-lg: 0 10px 15px rgba(52,68,58,0.08);
  --shadow-xl: 0 20px 25px rgba(52,68,58,0.12);

  /* Type */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

[data-theme="dark"] {
  color-scheme: dark;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-strong: #A8C3AE;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #34483A;

  /* Surfaces and text */
  --color-background: #18221C;
  --color-surface: #26352C;
  --color-surface-subtle: #34483A;
  --color-text: #F0F4EF;
  --color-text-muted: #B5C2B8;
  --color-placeholder: #7F8E84;
  --color-border: #39483E;

  /* Semantic */
  --color-success: #4ADE80;
  --color-warning: #FBBF24;
  --color-error: #F87171;
  --color-info: #60A5FA;
  --color-neutral: #94A3B8;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.30);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.30);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.35);
  --shadow-xl: 0 20px 25px rgba(0,0,0,0.40);
}
```

ตัวอย่างการใช้งาน:

```css
body { background: var(--color-background); color: var(--color-text); font-family: var(--font-sans); }

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow 200ms ease-in-out, transform 200ms ease-in-out;
}
.card:hover { box-shadow: var(--shadow-lg); transform: translateY(-2px); }

.button-primary {
  background: var(--color-primary);
  color: #FFFFFF;
  border-radius: var(--radius-button);
}
.button-primary:hover { background: var(--color-primary-strong); }
.button-primary:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
```

---

## Accessibility

- Minimum contrast ratio: **4.5:1** for body text, **3:1** for large text
- All interactive elements have visible focus rings (hover, focus, active, disabled ชัดเจน)
- Touch targets minimum: **44x44px**
- All icons paired with aria-labels or visible text
- Keyboard navigable: Tab, Enter, Escape, Arrow keys supported
- สถานะสื่อสารด้วยข้อความหรือไอคอนควบคู่กับสี
- มีการออกแบบ loading, empty, offline และ error states
- Dark Mode: ข้อความและ status badge ต้องอ่านได้ชัด
- Action ที่ทำลายข้อมูลต้องมีการยืนยัน

### ข้อควรระวังเรื่อง contrast ของพาเลตใหม่
| คู่สี | Contrast โดยประมาณ | แนวทาง |
|------|-------------------|--------|
| ขาว บน Primary Sage `#668B75` | ≈ 3.8:1 | ผ่านเกณฑ์ 3:1 (large text / UI component) ปุ่มควรใช้ตัวอักษรขนาด ≥ 16px น้ำหนัก 600 หรือใช้ `#4F7260` เป็นพื้นปุ่ม |
| Primary Sage บนพื้นขาว (เป็นสีข้อความ) | ≈ 3.8:1 | สำหรับลิงก์/ข้อความเล็กใช้ `#4F7260` (≈ 5.4:1) |
| Muted `#78847B` บนขาว | ≈ 3.9:1 | ใช้กับ caption/metadata ที่ไม่สำคัญมาก; ข้อความเล็กที่สำคัญควรใช้เข้มกว่า เช่น `#5F6D63` |

ตรวจ contrast จริงด้วยเครื่องมืออีกครั้งระหว่างพัฒนา

---

## Dashboard Patterns (Optional — จาก Soft Smart Living)

ใช้เมื่อนำ design system นี้ไปทำ all-in-one dashboard:

| Area | Suggested components |
|------|----------------------|
| Overview | Summary/metric cards, recent activity, overall system state, important alerts |
| Management pages | List หรือ grid ของรายการ, สถานะ, last updated time, search/filter, action controls |
| Monitoring | Device/service status, connection state, last communication time, warnings/errors |
| Settings | User management, notification preferences, theme selection, account settings |

แสดงเฉพาะ metric และ control ที่ระบบรองรับจริง

### Suggested component structure
```text
src/
  components/
    layout/   AppLayout, Sidebar, Navbar
    ui/       Button, Card, StatusBadge, MetricCard, ThemeToggle
  styles/     tokens.css, themes.css, globals.css
```
