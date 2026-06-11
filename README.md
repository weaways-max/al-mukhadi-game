# المخادع - Al-Mukhadi Game

لعبة اجتماعية متعددة اللاعبين تعتمد على الخداع والتخمين. يُختار لاعب ليكون "المخادِع" ويحاول التظاهر بأنه يعرف الكلمة السرية، بينما يحاول باقي اللاعبين اكتشافه.

## التقنيات المستخدمة

- **Frontend:** React 19, TypeScript, Tailwind CSS v3, shadcn/ui
- **Backend:** Hono, Socket.IO, tRPC
- **Database:** MySQL + Drizzle ORM
- **Build:** Vite 7, esbuild

## متطلبات التشغيل

- Node.js 20+
- MySQL database

## المتغيرات البيئية

انسخ ملف `.env.example` إلى `.env` واملأ القيم:

| المتغير | الوصف |
|---------|-------|
| `DATABASE_URL` | رابط اتصال MySQL (mysql://user:pass@host:port/db) |
| `APP_ID` | معرف التطبيق |
| `APP_SECRET` | مفتاح التطبيق السري (للتوقيع) |

## التشغيل محلياً

```bash
# تثبيت الاعتماديات
npm install

# تشغيل قاعدة البيانات (اختياري)
npm run db:push

# تشغيل وضع التطوير
npm run dev

# بناء ونشر
npm run build
npm start
```

## النشر على Replit

1. ارفع المشروع إلى Replit من GitHub
2. أضف المتغيرات البيئية (`DATABASE_URL`, `APP_ID`, `APP_SECRET`)
3. شغّل `npm run build` ثم `npm start`

## النشر على GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/al-mukhadi-game.git
git push -u origin main
```
