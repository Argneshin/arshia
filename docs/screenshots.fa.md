<div dir="rtl">

# گالری اسکرین‌شات‌ها

همهٔ عکس‌ها در پوشهٔ [`../screenshots/`](../screenshots) هستند و در همین ریپو کامیت شده‌اند. مجموعهٔ فعلی در ۹ آذر ۱۴۰۵ (۳۰ نوامبر ۲۰۲۶) از ورکر محلی کلودفلر (`wrangler dev`) با Playwright و در عرض‌های ۳۲۰، ۳۹۰ و ۱۲۸۰ پیکسل و هر دو زبان گرفته شده است.

## مجموعهٔ تأیید پس از انتشار (۹ آذر ۱۴۰۵)

از خود سایت زندهٔ `https://arshia.rrast.ir` در مرورگر ابری و **بعد از** انتشار کامیت `4f46b8f` گرفته شد، در عرض‌های ۳۲۰، ۳۹۰، ۶۴۰، ۷۶۸، ۱۰۲۴، ۱۲۸۰ و ۱۴۴۰ پیکسل و هر دو زبان. قبل از هر عکس `fullPage` یک بار تا پایین صفحه اسکرول شد تا افکت‌های نمایش اجرا شوند؛ هیچ HTML ماکی استفاده نشد.

- [`../screenshots/live-2026-11-30/`](../screenshots/live-2026-11-30) — ۴۲ تصویر WebP: خانه، فروشگاه خالی و قیمت‌ها.
- [`../screenshots/local-2026-11-30/`](../screenshots/local-2026-11-30) — ۲۴ تصویر WebP: تب‌های پنل مدیریت (نمای کلی، محصولات، نوشته‌ها، پرداخت‌ها، پشتیبان‌گیری) در ۳۹۰ و ۱۲۸۰ و هر دو زبان، به‌همراه `/shop` با یک محصول آزمایشی محلی.

هر دو پوشه عکس‌ها را به شکل WebP بدون‌اتلاف (`.webp`) نگه می‌دارند: پیکسل‌های بازیابی‌شده دقیقاً همان پیکسل‌های عکس PNG اولیه است، ولی حجم دو پوشه با هم ۱۰٫۳ مگابایت شده به‌جای ۲۶٫۹ مگابایت. مجموعه‌های قدیمی‌تر در [`../screenshots/`](../screenshots) هنوز PNG هستند.

مجموعهٔ پنل از `wrangler dev` محلی با رمز آزمایشی و `INDEXNOW_DISABLED=1` گرفته شده است؛ نشان `disabled / FAIL` در کادر IndexNow همان تنظیم آزمایشی است، نه پاسخ محیط تولید. هنگام گرفتن مجموعهٔ زنده، فروشگاه تولید محصول منتشرشده‌ای نداشت، پس حالت خالی آن واقعی است.

## مجموعهٔ قبلی چطور گرفته شد

- مرورگر: Playwright Chromium روی ورکر محلی؛ نه ماک و نه فایل طراحی.
- عرض‌ها: ۳۲۰، ۳۹۰ و ۱۲۸۰ پیکسل؛ ارتفاع پنجره ۹۰۰ پیکسل.
- صفحهٔ کامل: `fullPage: true`، انیمیشن‌ها خاموش، بعد از یک بار اسکرول تا افکت‌های نمایش اجرا شوند.
- بدون روتوش، بدون قاب مرورگر و بدون محتوای ساختگی.
- KV محلی خالی شروع می‌شود، پس عکس فروشگاه همان حالت خالی واقعی است («هنوز محصولی منتشر نشده…»)، نه محصول نمونه.

## مجموعهٔ فعلی

| صفحه | ۳۲۰ | ۳۹۰ | ۱۲۸۰ |
|---|---|---|---|
| خانه (فارسی) | [final-home-fa-320.png](../screenshots/final-home-fa-320.png) | [final-home-fa-390.png](../screenshots/final-home-fa-390.png) | [final-home-fa-1280.png](../screenshots/final-home-fa-1280.png) |
| خانه (انگلیسی) | [final-home-en-320.png](../screenshots/final-home-en-320.png) | [final-home-en-390.png](../screenshots/final-home-en-390.png) | [final-home-en-1280.png](../screenshots/final-home-en-1280.png) |
| قیمت‌ها (فارسی) | [final-pricing-fa-320.png](../screenshots/final-pricing-fa-320.png) | [final-pricing-fa-390.png](../screenshots/final-pricing-fa-390.png) | [final-pricing-fa-1280.png](../screenshots/final-pricing-fa-1280.png) |
| قیمت‌ها (انگلیسی) | [final-pricing-en-320.png](../screenshots/final-pricing-en-320.png) | [final-pricing-en-390.png](../screenshots/final-pricing-en-390.png) | [final-pricing-en-1280.png](../screenshots/final-pricing-en-1280.png) |
| فروشگاه (فارسی) | [final-shop-fa-320.png](../screenshots/final-shop-fa-320.png) | [final-shop-fa-390.png](../screenshots/final-shop-fa-390.png) | [final-shop-fa-1280.png](../screenshots/final-shop-fa-1280.png) |
| فروشگاه (انگلیسی) | [final-shop-en-320.png](../screenshots/final-shop-en-320.png) | [final-shop-en-390.png](../screenshots/final-shop-en-390.png) | [final-shop-en-1280.png](../screenshots/final-shop-en-1280.png) |

## گالری

### صفحهٔ اصلی، فارسی، ۱۲۸۰

![صفحهٔ اصلی فارسی در ۱۲۸۰ پیکسل](../screenshots/final-home-fa-1280.png)

### صفحهٔ اصلی، انگلیسی، ۱۲۸۰

![صفحهٔ اصلی انگلیسی در ۱۲۸۰ پیکسل](../screenshots/final-home-en-1280.png)

### قیمت‌ها، فارسی، ۱۲۸۰

چهار کارت قیمت، سه قدم پرداخت، بخش شرایط و پرسش‌های کوتاه. کارت تیره رایگان است؛ سه کارت دیگر مسیرهای پولی.

![صفحهٔ قیمت‌ها فارسی در ۱۲۸۰ پیکسل](../screenshots/final-pricing-fa-1280.png)

### قیمت‌ها، انگلیسی، ۱۲۸۰

![صفحهٔ قیمت‌ها انگلیسی در ۱۲۸۰ پیکسل](../screenshots/final-pricing-en-1280.png)

### موبایل، ۳۲۰ پیکسل

همان دو صفحه در باریک‌ترین عرض آزمایش‌شده. صفحهٔ اصلی منوی ۲×۲ را نگه می‌دارد و لینک تمام‌عرض قیمت را اضافه می‌کند؛ صفحهٔ قیمت تک‌ستونه می‌شود.

| خانه (فارسی) | قیمت‌ها (فارسی) |
|---|---|
| ![خانه در ۳۲۰ پیکسل فارسی](../screenshots/final-home-fa-320.png) | ![قیمت‌ها در ۳۲۰ پیکسل فارسی](../screenshots/final-pricing-fa-320.png) |

## بقیهٔ فایل‌های پوشه

در پوشه عکس‌های کارهای قبلی هم هست: `v2-*`، `v3-*`، `prod-*`، `home2-*`، `a11y-*`، عکس‌های پنل مدیریت و بررسی‌های چیدمان. آن‌ها برای تاریخچهٔ تغییرات مانده‌اند و رابط فعلی نیستند. برای وضعیت فعلی از مجموعهٔ `final-*` و برای عکس بالای README از `docs/preview-*.png` استفاده کن.

</div>
