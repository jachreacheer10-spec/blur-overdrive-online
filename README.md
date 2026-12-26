# BLUR OVERDRIVE — سباق القتال الجماعي أونلاين

لعبة سباق سيارات قتالية ثلاثية الأبعاد مستوحاة من **Blur** مع غرف خاصة حتى **12 لاعب** و10 مضامير في بيئات منزلية مصغرة.

## التشغيل المحلي
```bash
npm install
npm start
```
ثم افتح المتصفح على `http://localhost:3000`.

## الرفع على GitHub والتشغيل على السحابة (Render / Railway)
1. أنشئ مستودعاً جديداً على **GitHub** وارفع الملفات:
```bash
git remote add origin https://github.com/USERNAME/blur-overdrive-online.git
git branch -M main
git push -u origin main
```
2. ادخل إلى [Render.com](https://render.com) (أو Railway.app) واختر **New Web Service** ثم اربط مستودع GitHub.
3. سيقرأ ملف `render.yaml` تلقائياً ويشغّل اللعبة على رابط عام سريع يمكنك مشاركته مع أصدقائك الـ 10!
