# אחים ורעים - GitHub + Vercel
1. שים בתיקייה source את: Code.gs, index.html, רישום.html, קשר.html, פתיחים.html (בשמות אלו בדיוק).
2. Google Cloud: הפעל Google Sheets API. צור Service Account והורד מפתח JSON (כולו נכנס ל-GOOGLE_SERVICE_ACCOUNT_JSON).
3. שתף את הגיליון עם כתובת חשבון השירות כ"עורך", ובטל שיתוף "כל מי שיש לו קישור".
4. צור OAuth Client ID מסוג Web, והוסף ל-Authorized JavaScript origins את https://kvutsa7676.vercel.app
5. הוסף ל-Vercel את המשתנים שב-.env.example. SESSION_SECRET ו-CRON_SECRET: מחרוזות אקראיות ארוכות.
6. עדכן את שער ההעלאה לפי gateway/additions.gs ופרוס גרסה חדשה (גישה: כולם).
7. העלה ל-GitHub (מאגר פרטי) ופרוס.
8. בקשר: כתובת הוובהוק החדשה היא /api/gas?action=kesherHook&secret=...
