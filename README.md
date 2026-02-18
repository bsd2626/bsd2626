# Ritraz Profit Calculator

Ritraz Profit Calculator היא אפליקציית Web לחישוב רווחים לפי מסמך PDF, עם זיכרון רווחים דינמי ברמת **לקוח + מוצר**.

## א) אפיון קצר של המסכים והזרימות

### 1) Upload + Parse + Data Review
- מסך Upload עם Drag & Drop.
- העלאת PDF ל־`POST /api/documents/upload`.
- Parse אוטומטי לשם לקוח ושורות מוצרים.
- אם יש חוסר ודאות (issues), מוצגים warnings והמשתמש ממשיך למסמך לתיקון ידני.

### 2) Document View
- טבלה עם: Product Name, Quantity, Profit Per Unit, Line Profit (מחושב), Notes.
- חישוב בזמן אמת בעת שינוי `profit_per_unit`.
- הדגשה לשורות ללא רווח ליחידה.
- חיווי `Prefilled from history` / `Suggested`.
- פעולות:
  - Save Draft
  - Approve and Save
  - Export (CSV כייצוא Excel-friendly)

### 3) Customers Dashboard
- רשימת לקוחות עם:
  - Total Profit
  - #Documents
  - Last Document Date
- לחיצה על לקוח פותחת מסמכים שלו + גישה למסמך.

### 4) Customer-Product Profit Memory
- חיפוש לפי `customer_id`.
- טבלת מוצרים עם ערך ברירת מחדל אחרון.
- עריכה ידנית ושמירה דרך `PUT /api/memory`.

## ב) סכימת DB מדויקת (Prisma)

הסכמה נמצאת ב:
- `prisma/schema.prisma`

טבלאות עיקריות:
- `customers`
- `documents`
- `document_line_items`
- `customer_product_profit_memory`
- `parse_audit`

כללי החישוב:
- `line_profit = quantity * profit_per_unit`
- `total_profit_calculated = SUM(line_profit)`
- `total_profit_final = total_override ? manual : calculated`

## ג) מבנה פרויקט ותיקיות

```
app/
  api/
    documents/upload
    documents/[id]
    documents/[id]/approve
    customers
    customers/[id]
    memory
  customers
  customers/[id]
  documents/[id]
  memory
  page.tsx
components/
  DocumentEditor.tsx
lib/
  prisma.ts
  pdf.ts
  normalizers.ts
  calculations.ts
  types.ts
prisma/
  schema.prisma
  migrations/20261001000000_init/migration.sql
  seed.ts
```

## ד) מימוש הדרגתי עם קוד מלא

המימוש כולל:
- UI מלא למסכים העיקריים.
- API endpoints מלאים לפי הדרישה.
- Prefill לפי Customer+Product memory.
- Suggested value לפי mode ממוצר אצל לקוחות אחרים.
- נעילה בעת approve (status=approved).
- מיגרציה מלאה + seed demo data.

## API

- `POST /api/documents/upload`
- `GET /api/documents/:id`
- `PUT /api/documents/:id`
- `POST /api/documents/:id/approve`
- `GET /api/customers`
- `GET /api/customers/:id`
- `GET /api/memory?customer_id=...`
- `PUT /api/memory`

## התקנה והרצה (Local)

1. התקנת תלויות:
```bash
npm install
```

2. יצירת `.env`:
```bash
cp .env.example .env
```

3. ודא ש־PostgreSQL רץ מקומית ושה־DB קיים (`ritraz_profit`).

4. Prisma generate + migrate:
```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Seed demo data:
```bash
npm run prisma:seed
```

6. הרצת האפליקציה:
```bash
npm run dev
```

7. פתיחה בדפדפן:
- http://localhost:3000

## הערות יציבות ושגיאות ידידותיות
- כל API מחזיר שגיאות JSON ברורות עבור קלט חסר / ישות לא קיימת / מסמך נעול.
- במסך upload מוצגים issues מה־parse באופן ידידותי.
- במסך מסמך קיימת הדגשה ברורה לשורות ללא רווח ליחידה.

