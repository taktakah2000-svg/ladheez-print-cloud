# Print Agent عبر الإنترنت - مجاني ودائم
## طباعة من الجوال لأي مكان في العالم بدون أي تكلفة

---

## كيف يعمل؟

```
التطبيق في جوالك (إنترنت 4G/5G)
      ↓
  [Render.com]  ← سيرفر سحابي مجاني (رابط ثابت)
   (مجاني ∞)
      ↓ (WebSocket)
 كمبيوتر المطعم (client-tunnel.js  +  Print Agent)
      ↓ (USB)
     الطابعة
```

**التكلفة: 0 ريال** - الشهرية مجاناً + النطاق مجاني + SSL مجاني.

---

## الخطوة 1: رفع السيرفر السحابي على Render (مجاناً)

### إنشاء حساب GitHub
- اذهب إلى https://github.com
- سجّل حساب (مجاني)
- اضغط على **+** → **New repository**
- اسمه: `ladheez-print-cloud`
- اختار **Public**
- اضغط **Create repository**

### رفع الكود
في PowerShell (على أي جهاز):
```powershell
cd C:\Users\USERNAME\Desktop\PrintAgent-Cloud
git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ladheez-print-cloud.git
git push -u origin main
```
(استبدل YOUR_USERNAME باسم مستخدم GitHub)

### النشر على Render (مجاناً)
- اذهب إلى https://render.com
- سجّل باستخدام **GitHub** (زر "Continue with GitHub")
- أعط صلاحية لـ Render
- اضغط **New +** → **Web Service**
- اختار مستودع `ladheez-print-cloud`
- اترك كل الإعدادات الافتراضية:
  - **Name**: `ladheez-print-cloud`
  - **Region**: اختار الأقرب لك
  - **Branch**: `main`
  - **Build Command**: اترك فارغ
  - **Start Command**: `npm start`
  - **Plan**: **Free**
- اضغط **Create Web Service**

**انتظر دقيقة** حتى ينتهي النشر. بعدها يظهر رابط مثل:
```
https://ladheez-print-cloud.onrender.com
```

**احتفظ بهذا الرابط** - هو الرابط الدائم والمجاني.

---

## الخطوة 2: تشغيل Client Tunnel على كمبيوتر المطعم

### تأكد من تشغيل Print Agent أولاً
```powershell
cd C:\Users\USERNAME\Desktop\PrintAgent
npm start
```

### شغّل Client Tunnel (نافذة PowerShell جديدة)
```powershell
cd C:\Users\USERNAME\Desktop\PrintAgent-Cloud
$env:CLOUD_URL = "wss://ladheez-print-cloud.onrender.com"
npm start
```
> **ملاحظة**: استبدل الرابط برابط Render الخاص بك

### ماذا ترى؟
```
╔══════════════════════════════════╗
║  Ladheez Client Tunnel           ║
║  Cloud: wss://ladheez-print...   ║
╚══════════════════════════════════╝
✅ متصل بالسحابة
```

---

## الخطوة 3: إعداد الجوال

في تطبيق مطعم لذيذ على الجوال:
- ⚙️ الإعدادات
- أدخل الرابط: `https://ladheez-print-cloud.onrender.com`
- (إذا طلب Token: اكتب `ladheez-free-2026`)
- اختبر الاتصال ✅
- اختر الطابعات
- حفظ

**مبروك! 🎉** الآن تقدر تطبع من الجوال حتى لو كنت في بيتك والطابعة في المطعم.

---

## التشغيل التلقائي على كمبيوتر المطعم

### إنشاء ملف Batch
افتح Notepad وانسخ هذا:
```batch
@echo off
cd /d C:\Users\USERNAME\Desktop\PrintAgent
start /min node server.js

cd /d C:\Users\USERNAME\Desktop\PrintAgent-Cloud
set CLOUD_URL=wss://ladheez-print-cloud.onrender.com
npm start
```

احفظه باسم `start-print-agent.bat` في أي مكان.

### إضافة إلى Startup
- اضغط Win + R
- اكتب `shell:startup`
- انسخ `start-print-agent.bat` إلى المجلد

الآن كل ما يشغل العميل الكمبيوتر، السيرفر وClient Tunnel يشتغلون تلقائياً.

---

## اختبار النظام

### من أي جهاز في العالم
افتح المتصفح واذهب إلى:
```
https://ladheez-print-cloud.onrender.com
```

إذا شفت:
```json
{"success":true,"name":"Ladheez Cloud Print","online":true}
```
فالنظام شغال 🟢

### طباعة اختبارية من PowerShell
```powershell
curl -X POST https://ladheez-print-cloud.onrender.com/print `
  -H "Content-Type: application/json" `
  -H "x-auth-token: ladheez-free-2026" `
  -d '{"cashierHtml":"<h1>Test</h1>","printerCashier":"PRINTER_NAME"}'
```

---

## ملاحظات مهمة

- ✅ **مجاني تماماً** - Render لا يطلب بطاقة ائتمان في الفاتورة المجانية
- ✅ **دائم** - الرابط لا يتغير أبداً
- ✅ **SSL مشفر** - الرابط يبدأ بـ https
- ✅ **إعادة تشغيل تلقائي** - إذا تعطل السيرفر، Render يعيد تشغيله
- ✅ **متوفر 24/7** - السيرفر لا ينام (WebSocket يمنع النوم)

### حدود النسخة المجانية من Render
- 750 ساعة شهرياً (تكفي للتشغيل المستمر)
- 512 MB RAM
- قد ينام بعد 15 دقيقة بدون نشاط
- **الحل**: WebSocket يبقي السيرفر نشطاً

---

## استكشاف الأخطاء

### Client Tunnel لا يتصل
```
❌ قطع الاتصال. إعادة المحاولة بعد 5 ثوان...
```
- تأكد من أن السيرفر على Render يعمل: افتح الرابط في المتصفح
- تأكد من أن Print Agent المحلي شغال: `http://localhost:3000`

### الطباعة لا تعمل
- تأكد من أن Client Tunnel يعرض `✅ متصل بالسحابة`
- تأكد من أن Print Agent شغال
- اختبر من المتصفح المحلي: `http://localhost:3000`

### السيرفر ينام (Slow response)
- Render المجاني ينام بعد 15 دقيقة inactivity
- WebSocket يحل المشكلة (يظل متصلاً)
- مع Client Tunnel متصل، السيرفر لا ينام أبداً

---

## الملفات

```
PrintAgent-Cloud/
├── cloud-server.js      ← ارفعه على Render
├── client-tunnel.js     ← شغّله على كمبيوتر المطعم
├── package.json         ← إعدادات
└── README.md            ← هذا الملف
```
