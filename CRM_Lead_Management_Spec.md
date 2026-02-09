# מפרט מערכת CRM לניהול לידים למשרד שיווק נדל"ן

## 0) עקרונות תכנון
- מערכת מבוססת **Lead-Centric Flow**: הליד הוא הציר המרכזי וכל פעילות נקשרת אליו.
- כל ליד חייב לכלול **לפחות משימה פתוחה אחת** בכל שלב משמעותי.
- הפרדה בין:
  - **Referrer (מי הביא את השם)**
  - **Lead Owner (מי מטפל בפועל)**
- מדידות ביצועים דו-שכבתיות:
  1. ביצועי מביאים (Referrers)
  2. ביצועי צוות טיפול (Owners)
- שמירה על מערכת רזה: שדות חובה מצומצמים + שדות רשות לפי צורך תפעולי.

---

## 1) ישויות (Databases/Tables) וקשרים ביניהן

### A. Referrers (מביאים: ראש חץ/מתווך)
מאגר כל הגורמים שמביאים שמות.

**קשרים:**
- Referrer אחד -> הרבה Leads (1:N)

### B. Leads (לידים)
מאגר הלידים הראשי.

**קשרים:**
- כל Lead משויך ל-Referrer אחד (N:1)
- כל Lead משויך ל-Lead Owner אחד (User) בכל רגע נתון (N:1)
- Lead אחד -> הרבה Tasks (1:N)
- Lead אחד -> הרבה Interactions (1:N)
- Lead אחד -> הרבה רשומות Owner History (1:N)

### C. Tasks (משימות)
מאגר משימות תפעולי לניהול טיפול בלידים.

**קשרים:**
- כל Task משויך ל-Lead אחד
- כל Task משויך למשתמש Assigned To אחד
- Task יכול להיות מקושר ל-Interaction שיצרה אותו (אופציונלי)

### D. Interactions / Call Logs (יומן אינטראקציות)
תיעוד כל שיחה/ווטסאפ/מייל/פגישה.

**קשרים:**
- כל Interaction משויך ל-Lead אחד
- כל Interaction נרשם ע"י משתמש אחד
- Interaction יכול לייצר Task המשך (אוטומציה)

### E. Lead Owner History (היסטוריית אחראים) — מומלץ מאוד
טבלת Audit לשינויים באחראי.

**קשרים:**
- הרבה רשומות History לכל Lead
- כל רשומה כוללת Previous Owner, New Owner, Changed By, Changed At

### F. Users / Team (משתמשים)
טבלת משתמשים (בדרך כלל מובנית בפלטפורמה כמו Airtable/ClickUp/Monday/Notion).

---

## 2) שדות מומלצים לכל ישות (כולל סוג שדה)

## A) Referrers
**שדות חובה (לפי דרישה):**
1. `Referrer Name` — טקסט (Single line)
2. `Referrer Type` — בחירה (ראש חץ / מתווך / אחר)
3. `Phone` — טלפון
4. `Email` — אימייל
5. `Notes` — טקסט ארוך
6. `Status` — בחירה (פעיל / לא פעיל)
7. `Agreement Type` — בחירה/טקסט (אופציונלי חוזי)
8. `Payment/Commission Notes` — טקסט ארוך

**שדות מומלצים נוספים:**
- `Start Date` — תאריך
- `Region` — בחירה מרובה
- `Total Leads` — נוסחה/רולאפ
- `Active Leads` — נוסחה/רולאפ
- `Closed Won Leads` — נוסחה/רולאפ
- `Conversion Rate` — נוסחה (%)
- `Last Lead Date` — רולאפ (MAX Created Date)

## B) Leads
**שדות חובה (לפי דרישה):**
1. `Lead Full Name` — טקסט
2. `Phone` — טלפון
3. `Email` — אימייל
4. `Project/Interest` — בחירה/טקסט
5. `Budget Range` — בחירה (לדוגמה: עד 1.5M, 1.5–2M, 2M+)
6. `Lead Status Pipeline` — בחירה:
   - חדש
   - נוצר קשר
   - מתעניין
   - נקבעה פגישה
   - מו"מ
   - נסגר
   - לא רלוונטי
7. `Source Referrer` — קישור ל-Referrers
8. `Lead Owner` — משתמש
9. `Priority` — בחירה (נמוך/בינוני/גבוה)
10. `Created Date` — תאריך/DateTime (Auto)
11. `Last Contact Date` — תאריך
12. `Next Action Date` — תאריך
13. `Tags` — תגיות (Multi-select)
14. `Free Notes` — טקסט ארוך

**שדות מומלצים נוספים:**
- `First Response Date` — DateTime
- `First Response SLA (Hours)` — נוסחה
- `Days Since Last Activity` — נוסחה
- `Current Open Tasks` — רולאפ/Count
- `Is Stuck` — נוסחה (כן/לא לפי X ימים)
- `Lead Score` — מספר/נוסחה
- `Expected Deal Value` — מטבע
- `Duplicate Check Key` — נוסחה (טלפון/מייל מנורמל)

## C) Tasks
**שדות חובה (לפי דרישה):**
1. `Task Title` — טקסט
2. `Related Lead` — קישור ל-Leads
3. `Assigned To` — משתמש
4. `Due Date` — תאריך/DateTime
5. `Task Status` — בחירה (פתוח/בתהליך/הושלם/נדחה)
6. `Task Type` — בחירה (שיחה/ווטסאפ/מייל/פגישה/מסמך/אחר)
7. `Outcome` — טקסט (אופציונלי)
8. `Reminder/Notification` — תזכורת (DateTime/Boolean)

**שדות מומלצים נוספים:**
- `Priority` — בחירה
- `Created At` — DateTime
- `Completed At` — DateTime
- `Auto-Created` — כן/לא
- `Source Interaction` — קישור ל-Interactions (אופציונלי)

## D) Interactions / Call Logs
**שדות חובה (לפי דרישה):**
1. `Related Lead` — קישור ל-Leads
2. `Interaction Date/Time` — DateTime
3. `Channel` — בחירה (טלפון/ווטסאפ/מייל/פגישה)
4. `Call Summary` — טקסט ארוך
5. `Next Step` — טקסט
6. `Follow-up Needed` — כן/לא
7. `Follow-up Date` — תאריך
8. `Logged By` — משתמש

**שדות מומלצים נוספים:**
- `Interaction Outcome` — בחירה
- `Sentiment` — בחירה (חיובי/ניטרלי/שלילי)
- `Attachments` — קבצים
- `Duration Minutes` — מספר
- `Created Task ID` — קישור ל-Task שנוצר

## E) Lead Owner History
**שדות מומלצים:**
- `Lead` — קישור ל-Leads
- `Previous Owner` — משתמש
- `New Owner` — משתמש
- `Changed At` — DateTime
- `Changed By` — משתמש
- `Reason` — בחירה/טקסט

---

## 3) תהליכי עבודה ואוטומציות מרכזיות

## אוטומציה 1: יצירת Lead חדש
**Trigger:** רשומת Lead חדשה נוצרת.

**Actions:**
1. אם `Lead Status Pipeline` ריק -> עדכן ל-`חדש`.
2. צור Task אוטומטי:
   - `Task Title`: "יצירת קשר ראשוני"
   - `Related Lead`: הליד החדש
   - `Assigned To`: `Lead Owner`
   - `Due Date`: Created Date + 24 שעות
   - `Task Status`: פתוח
   - `Task Type`: שיחה
   - `Auto-Created`: כן
3. אם חסר `Lead Owner` -> הקצאת ברירת מחדל לפי Round Robin/מנהל תורן.
4. שלח התראה ל-Owner (מייל/Push/Slack).

**Business Rule קשיח:**
- לא ניתן להעביר Lead לסטטוס מתקדם אם אין לו לפחות Task פתוח/הושלם אחד.

## אוטומציה 2: Interaction עם Follow-up
**Trigger:** Interaction חדש, כאשר `Follow-up Needed = כן`.

**Actions:**
1. צור Task חדש:
   - `Task Title` = תוכן `Next Step`
   - `Related Lead` = מהאינטראקציה
   - `Assigned To` = `Lead Owner` הנוכחי
   - `Due Date` = `Follow-up Date`
   - `Task Type` = נגזר מ-`Channel` או `אחר`
2. עדכן בליד:
   - `Next Action Date` = `Follow-up Date`
   - `Last Contact Date` = `Interaction Date/Time`
3. קשר בין Interaction ל-Task (`Created Task ID`).

## אוטומציה 3: תהליך בוקר יומי
**Trigger:** כל יום בשעה 08:00.

**Actions:**
1. הפק תצוגת/דוח `Overdue Tasks by Owner`.
2. שלח לכל Owner סיכום אישי של משימות בפיגור + משימות להיום.
3. שלח למנהל התראה על:
   - לידים ללא פעילות מעל X ימים (ברירת מחדל 7)
   - לידים ללא Task פתוח
   - לידים חדשים שלא קיבלו מענה תוך SLA (למשל 4 שעות)

## אוטומציות נוספות מומלצות
- שינוי `Lead Owner` -> יצירת רשומה ב-`Lead Owner History`.
- סגירת Task מסוג שיחה ראשונית -> אם טרם עודכן סטטוס, קדם ל-`נוצר קשר`.
- אם ליד עובר ל-`נסגר` או `לא רלוונטי` -> סגור אוטומטית Tasks פתוחים או העבר ל-`נדחה` עם סיבה.
- זיהוי כפילויות לפי טלפון/מייל לפני יצירת ליד חדש.

---

## 4) מסכים/תצוגות מומלצות (Views) ודשבורדים

## תצוגות חובה
1. **Leads by Pipeline**
   - סוג: Kanban
   - קיבוץ: `Lead Status Pipeline`
   - כרטיס: שם ליד, Owner, Next Action Date, Priority

2. **Leads by Referrer**
   - סוג: רשימה/טבלה
   - קיבוץ: `Source Referrer`
   - עמודות: סטטוס, Owner, Last Contact, Next Action

3. **Tasks - My Tasks**
   - פילטר: `Assigned To = Current User`
   - מיון: Due Date עולה, Priority יורד

4. **Tasks - Overdue**
   - פילטר: `Due Date < Today AND Task Status != הושלם`
   - קיבוץ לפי Owner

5. **Referrers Dashboard**
   - טבלת Referrers + מדדים: Total Leads, Conversion, Closed Won
   - גרף תקופתי לפי חודש/רבעון

6. **Lead Timeline**
   - עמוד ליד בודד עם:
     - היסטוריית Interactions כרונולוגית
     - Tasks פתוחות
     - Owner History
     - סיכום מצב נוכחי

## דשבורד ניהולי מומלץ
- KPI Cards עליונים:
  - Leads חדשים השבוע
  - First Response Time ממוצע
  - Overdue Tasks
  - % המרה לנסגר
- Funnel גרפי לפי סטטוסים
- טבלת "לידים בסיכון" (Stuck + High Priority)

---

## 5) הרשאות ותפקידים

## 1. Admin
- הרשאות מלאות לכל הישויות, אוטומציות, אינטגרציות, שדות והרשאות.
- יכול למחוק רשומות ולהגדיר SLA.

## 2. Manager
- צפייה מלאה בכלל הנתונים.
- עריכה ב-Leads/Tasks/Interactions.
- צפייה בדוחות KPI + יכולת הקצאה מחדש של Owners.
- גישה מלאה ל-Referrers ועמלות.

## 3. Sales/Lead Owner
- עריכה מלאה על Leads בבעלותו.
- יצירה/עריכה של Tasks ו-Interactions הקשורים ללידים שלו.
- צפייה מוגבלת בעמלות Referrers (ללא פרטי הסכם רגישים אם צריך).

## 4. View Only
- קריאה בלבד לתצוגות מוגדרות.
- ללא גישה לשדות רגישים (עמלות, הסכמים) אלא אם נדרש.

**המלצה:** ליישם Field-Level Permissions עבור `Agreement Type` ו-`Payment/Commission Notes`.

---

## 6) דוחות KPI מרכזיים

1. **כמות לידים לכל Referrer בתקופה**
   - מדד: Count Leads
   - פילטר: Created Date בטווח
   - חתך: לפי Referrer Type

2. **יחס התקדמות לאורך הפייפליין**
   - כמה הגיעו ל-`נקבעה פגישה`
   - כמה ל-`מו"מ`
   - כמה `נסגר`
   - חישוב Conversion לכל שלב + סה"כ

3. **First Response Time ממוצע לליד חדש**
   - `First Response Date - Created Date`
   - ממוצע כולל + לפי Owner
   - השוואה ל-SLA

4. **כמות משימות פתוחות לכל אחראי**
   - Count Tasks where Status in (פתוח, בתהליך)
   - חלוקה לפי Due Buckets (היום/מחר/פיגור)

5. **לידים תקועים ללא פעילות X ימים**
   - תנאי: `Days Since Last Activity >= X`
   - הצגה לפי Owner + Priority + Pipeline Stage

6. **ביצועי מביאים (Referrer Performance Scorecard)**
   - Leads שהביא
   - % מעבר לפגישה
   - % מעבר למו"מ
   - % סגירה
   - זמן טיפול ממוצע עד סגירה/פסילה

---

## 7) דוגמה לטופס קליטה (Lead Intake Form)

**כותרת טופס:** קליטת ליד חדש ממביא

### Section A — פרטי ליד (חובה)
- Lead Full Name *(חובה)*
- Phone *(חובה)*
- Email *(רשות)*
- Project/Interest *(חובה)*
- Budget Range *(רשות)*

### Section B — פרטי מקור (חובה)
- Source Referrer *(חובה, dropdown מקושר ל-Referrers)*
- Referrer Type *(אוטומטי מהישות Referrers או ידני אם חדש)*

### Section C — ניהול טיפול
- Lead Owner *(חובה; ברירת מחדל לפי הקצאה אוטומטית)*
- Priority *(ברירת מחדל: בינוני)*
- Free Notes *(רשות)*
- Tags *(רשות)*

### Section D — אימות ואישור
- Checkbox: "מאשר שאין ליד כפול לפי טלפון/מייל"
- Submit -> יוצר Lead + מפעיל אוטומציה "יצירת קשר ראשוני"

---

## 8) כללי Naming מומלצים לשדות ותצוגות

## שמות שדות
- פורמט אחיד באנגלית תפעולית: `Lead Full Name`, `Next Action Date`.
- ללא קיצורים לא ברורים.
- שדות סטטוס תמיד עם Prefix לפי ישות:
  - `Lead Status Pipeline`
  - `Task Status`
- שדות DateTime בסיומת עקבית:
  - `Created Date`, `Last Contact Date`, `Follow-up Date`

## שמות Views
- תבנית: `[Entity] - [Purpose]`
  - `Leads - Pipeline Kanban`
  - `Tasks - My Tasks`
  - `Tasks - Overdue`
  - `Referrers - Performance Dashboard`

## שמות אוטומציות
- תבנית: `[Trigger] -> [Action]`
  - `Lead Created -> Create Initial Contact Task`
  - `Interaction Follow-up -> Create Task + Update Lead`
  - `Daily 08:00 -> Overdue & Inactive Alerts`

---

## 9) רשימת שדות חובה מול רשות (מערכת רזה)

## חובה (Must Have)
### Referrers
- Referrer Name, Referrer Type, Phone, Email, Notes, Status, Agreement Type, Payment/Commission Notes

### Leads
- Lead Full Name, Phone, Email, Project/Interest, Budget Range, Lead Status Pipeline,
  Source Referrer, Lead Owner, Priority, Created Date, Last Contact Date, Next Action Date,
  Tags, Free Notes

### Tasks
- Task Title, Related Lead, Assigned To, Due Date, Task Status, Task Type, Outcome, Reminder/Notification

### Interactions
- Related Lead, Interaction Date/Time, Channel, Call Summary, Next Step,
  Follow-up Needed, Follow-up Date, Logged By

## רשות (Nice to Have)
- Lead Score
- Expected Deal Value
- SLA fields (First Response Date/Hours)
- Sentiment
- Duplicate Check Key
- Region/Segment on Referrer
- Attachments ו-Duration ב-Interactions
- Owner History Reason

**עקרון יישום:** מתחילים עם חובה בלבד + 3–5 שדות רשות קריטיים, ולאחר 2–4 שבועות שימוש מוסיפים שדות בהתאם לפערים אמיתיים בתפעול.
