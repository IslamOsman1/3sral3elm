# عصر العلم - Full Stack Website

موقع عربي احترافي باسم **عصر العلم** يحتوي على صفحات مستقلة:
- الصفحة الرئيسية
- الأخبار
- الفيديوهات
- المتابعات
- لوحة تحكم لإدارة المحتوى

## التشغيل المحلي

### 0) إعداد MongoDB
- شغّل MongoDB محليًا أو استخدم MongoDB Atlas
- انسخ `server/.env.example` إلى `server/.env`
- حدّث `MONGODB_URI` بالقيمة المناسبة
- منفذ الـ API الافتراضي لهذا المشروع هو `5001`

### 1) تثبيت الحزم
```bash
npm run install:all
```

### 2) تشغيل client و server معًا
```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5001

## جاهز للرفع
- في الإنتاج، الخادم سيخدم الواجهة المبنية من `client/dist` تلقائيًا
- أمر البناء:
```bash
npm run build
```
- أمر التشغيل بعد الرفع:
```bash
npm start
```
- متغيرات البيئة المطلوبة على الاستضافة:
  - `MONGODB_URI`
  - `PORT` اختياري
  - `CLIENT_URL` اختياري

## تشغيل السيرفر فقط
```bash
cd server
npm install
npm run dev
```

## تشغيل الواجهة فقط
```bash
cd client
npm install
npm run dev
```

## API endpoints
- `GET /api/news`
- `GET /api/videos`
- `GET /api/followups`
- `GET /api/stats`
- `GET /api/summary`
- `POST /api/:collection`
- `PUT /api/:collection/:id`
- `DELETE /api/:collection/:id`

## ملاحظات
- الخادم الآن يستخدم MongoDB عبر Mongoose
- عند أول تشغيل مع قاعدة فارغة سيتم زرع البيانات الافتراضية تلقائيًا
- يمكن إدارة الأخبار والفيديوهات والمتابعات من صفحة `/dashboard`
- ملف `.gitignore` مضاف لتجاهل `node_modules` وملفات البيئة والبناء
