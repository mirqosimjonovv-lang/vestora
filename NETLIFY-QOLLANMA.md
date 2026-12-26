# VESTORA’ni Netlify’ga joylash

## Sayt fayllari

VESTORA papkasida Node.js mavjud kompyuterda `node build.cjs` buyrug‘ini bajaring. Hosil bo‘lgan `dist` papkasi Netlify’ning qo‘lda joylash sahifasiga yuklanadi.

Git orqali joylasangiz, Netlify’da loyiha papkasi sifatida VESTORA joylashgan papkani tanlang. Undagi netlify.toml build buyrug‘i va nashr papkasini belgilaydi.

Do‘kon index.html, admin sahifa esa admin.html manzilida ochiladi.

## Supabase uchun ma’lumotlar rejasi

Hozirgi namoyish brauzerning localStorage xotirasidan foydalanadi. Internetga joylash ma’lumotlarni umumiy bazaga ko‘chirmaydi.

Kerakli ma’lumotlar guruhlari

- Mahsulotlar — nomi, toifasi, rasm manzili, narxi, chegirmasi va qoldig‘i.
- Profillar — mijoz ismi, telefon raqami, viloyat, tuman va to‘liq manzil.
- Buyurtmalar — mijoz, manzil, joylashuv, holat, summa va sana.
- Buyurtma qatorlari — buyurtma, mahsulot, o‘lcham, son va xarid paytidagi narx.

Umumiy ishlaydigan versiya uchun bu ma’lumotlarni Supabase bazasiga ulash va haqiqiy hisoblar tizimini yaratish hali bajarilmagan. Admin sahifasi hozircha ochiq namoyish sahifasi. Uni haqiqiy mijoz ma’lumotlari bilan ommaga ishlatishga tayyor deb hisoblamang.

Google Maps kaliti sinov uchun olingan bo‘lsa, ishlab turgan do‘kon uchun Google’ning amaldagi foydalanish shartlarini tekshiring.
