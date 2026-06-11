
import { getDb } from "../api/queries/connection";
import { questionPacks, questionPairs } from "./schema";

const packs = [
  { name: "المبتدئ", nameEn: "The Beginner", category: "objects", difficulty: "easy" as const, unlockPoints: 0, isDefault: true },
  { name: "الطعام", nameEn: "The Foodie", category: "food", difficulty: "easy" as const, unlockPoints: 50 },
  { name: "الحيوانات", nameEn: "Animal Kingdom", category: "animals", difficulty: "medium" as const, unlockPoints: 100 },
  { name: "المهن", nameEn: "Professions", category: "jobs", difficulty: "medium" as const, unlockPoints: 150 },
  { name: "الرياضة", nameEn: "Sports", category: "sports", difficulty: "medium" as const, unlockPoints: 200 },
  { name: "الأساطير", nameEn: "Mythology", category: "mythology", difficulty: "hard" as const, unlockPoints: 300 },
  { name: "التكنولوجيا", nameEn: "Technology", category: "tech", difficulty: "hard" as const, unlockPoints: 400 },
  { name: "السينما", nameEn: "Cinema", category: "movies", difficulty: "hard" as const, unlockPoints: 500 },
  { name: "الجغرافيا", nameEn: "Geography", category: "geography", difficulty: "expert" as const, unlockPoints: 650 },
  { name: "الصعبة", nameEn: "Masterclass", category: "abstract", difficulty: "expert" as const, unlockPoints: 800 },
];

const packQuestions: Record<string, Array<{ main: string; impostor: string; d1: string; d2: string; d3: string }>> = {
  objects: [
    { main: "سيارة", impostor: "دراجة", d1: "حافلة", d2: "سفينة", d3: "طائرة" },
    { main: "كتاب", impostor: "مجلة", d1: "صحيفة", d2: "رواية", d3: "موسوعة" },
    { main: "بيتزا", impostor: "برجر", d1: "شاورما", d2: "كباب", d3: "فلافل" },
    { main: "قلم", impostor: "فرشاة", d1: "مسطرة", d2: "ممحاة", d3: "دباسة" },
    { main: "هاتف", impostor: "تابلت", d1: "لابتوب", d2: "تلفاز", d3: "راديو" },
    { main: "شمس", impostor: "قمر", d1: "نجم", d2: "سحابة", d3: "برق" },
    { main: "بحر", impostor: "نهر", d1: "محيط", d2: "بحيرة", d3: "مسبح" },
    { main: "جبل", impostor: "تلة", d1: "صحراء", d2: "وادي", d3: "كهف" },
    { main: "وردة", impostor: "ياسمين", d1: "زنبق", d2: "خزامى", d3: "عبير" },
    { main: "قميص", impostor: "جاكيت", d1: "بنطلون", d2: "فستان", d3: "حذاء" },
    { main: "كرسي", impostor: "أريكة", d1: "طاولة", d2: "سرير", d3: "خزانة" },
    { main: "باب", impostor: "نافذة", d1: "سور", d2: "سقف", d3: "أرضية" },
    { main: "ساعة", impostor: "منبه", d1: "تقويم", d2: "مؤقت", d3: "رملية" },
    { main: "مظلة", impostor: "معطف", d1: "قبعة", d2: "وشاح", d3: "قفازات" },
    { main: "صاروخ", impostor: "طائرة", d1: "قمر صناعي", d2: "منطاد", d3: "مروحية" },
  ],
  food: [
    { main: "تفاحة", impostor: "إجاصة", d1: "خوخ", d2: "برتقالة", d3: "رمان" },
    { main: "كبسة", impostor: "برياني", d1: "مندي", d2: "Saleeg", d3: "مقلوبة" },
    { main: "شاورما", impostor: "فلافل", d1: "كباب", d2: "مسحب", d3: "تكا" },
    { main: "عنب", impostor: "تين", d1: "تمر", d2: "برقوق", d3: "كرز" },
    { main: "جبن", impostor: "زبدة", d1: "لبن", d2: "قشطة", d3: "زبادي" },
    { main: "سمك", impostor: "جمبري", d1: "سلطعون", d2: "سبيط", d3: "محار" },
    { main: "بطيخ", impostor: "شمام", d1: "كنتالوب", d2: "خوخ", d3: "تفاح" },
    { main: "عصير", impostor: "مشروب غازي", d1: "ماء", d2: "شاي", d3: "قهوة" },
    { main: "تمر", impostor: "زبيب", d1: "تين مجفف", d2: "مشمش مجفف", d3: "برقوق مجفف" },
    { main: "حليب", impostor: "لبن رايب", d1: "كريمة", d2: "سمن", d3: "قشطة" },
    { main: "مكرونة", impostor: "رز", d1: "برغل", d2: "عدس", d3: "فريكة" },
    { main: "دجاج", impostor: "لحم", d1: "سمك", d2: "خروف", d3: "أرنب" },
    { main: "عسل", impostor: "مربى", d1: "سكر", d2: "دبس", d3: "شراب" },
    { main: "خبز", impostor: "رقاق", d1: "صمون", d2: "تنور", d3: "مرقوق" },
    { main: "بيتزا", impostor: "لازانيا", d1: "كالزون", d2: "فوتشيني", d3: "تيراميسو" },
  ],
  animals: [
    { main: "أسد", impostor: "نمر", d1: "فهد", d2: "ذئب", d3: "ضبع" },
    { main: "نسر", impostor: "صقر", d1: "عقاب", d2: "حدأة", d3: "بومة" },
    { main: "دلفين", impostor: "حوت", d1: "قرش", d2: "فقمة", d3: "تمساح" },
    { main: "فيل", impostor: "زرافة", d1: "فرس", d2: "جمل", d3: "وحيد قرن" },
    { main: "ثعبان", impostor: "سحلية", d1: "عقرب", d2: "عنكبوت", d3: "ضفدع" },
    { main: "بومة", impostor: "خفاش", d1: "عصفور", d2: "طنان", d3: "دراج" },
    { main: "دب", impostor: "وشق", d1: "راكون", d2: "غزال", d3: "ذئب" },
    { main: "فرس", impostor: "حمار", d1: "جمل", d2: "حمار وحشي", d3: "غزال" },
    { main: "قرش", impostor: "تمساح", d1: "سلطعون", d2: "أخطبوط", d3: "خنزير بحر" },
    { main: "جمل", impostor: "لاما", d1: "جاموس", d2: "بقرة", d3: "حمار" },
    { main: "قرد", impostor: "شمبانزي", d1: "غوريلا", d2: "سعدان", d3: "ليمور" },
    { main: "ذئب", impostor: "كلب", d1: "ثعلب", d2: "ضبع", d3: "راكون" },
    { main: "فهد", impostor: "يغور", d1: "أسد", d2: "نمر", d3: "شيتا" },
    { main: "بطريق", impostor: "فقمة", d1: "دب قطبي", d2: "حوت", d3: "قوقع" },
    { main: "عقاب", impostor: "حدأة", d1: "شاهين", d2: "باشق", d3: "كركي" },
  ],
  jobs: [
    { main: "طبيب", impostor: "ممرض", d1: "صيدلي", d2: "جراح", d3: "مختص" },
    { main: "مهندس", impostor: "معماري", d1: "مصمم داخلي", d2: "مقاول", d3: "فني" },
    { main: "معلم", impostor: "أستاذ جامعي", d1: "مدرب", d2: "مشرف", d3: "واعظ" },
    { main: "شرطي", impostor: "جندي", d1: "دركي", d2: "أمن", d3: "محامي" },
    { main: "طيار", impostor: "ربان", d1: "مضيف", d2: "ميكانيكي", d3: "ملاح" },
    { main: "طباخ", impostor: "خباز", d1: "حلاق", d2: "نجار", d3: "حداد" },
    { main: "محامي", impostor: "قاضي", d1: "مستشار", d2: "مدعي", d3: "كاتب عدل" },
    { main: "صحفي", impostor: "مذيع", d1: "مراسل", d2: "محرر", d3: "مصور" },
    { main: "نجار", impostor: "حداد", d1: "مبلط", d2: "سباك", d3: "كهربائي" },
    { main: "مزارع", impostor: "راعي", d1: "بستاني", d2: "صياد", d3: "فلاح" },
    { main: "رسام", impostor: "نحات", d1: "خطاط", d2: "فنان", d3: "مصور" },
    { main: "مغني", impostor: "ممثل", d1: "راقص", d2: "ملحن", d3: "كاتب" },
    { main: "بائع", impostor: "تاجر", d1: "وكيل", d2: "سمسار", d3: "محاسب" },
    { main: "سباك", impostor: "كهربائي", d1: "نجار", d2: "مبلط", d3: "دهان" },
    { main: "مفتش", impostor: "محقق", d1: "رقيب", d2: "ضابط", d3: "جاسوس" },
  ],
  sports: [
    { main: "كرة القدم", impostor: "كرة السلة", d1: "كرة الطائرة", d2: "كرة اليد", d3: "هوكي" },
    { main: "سباحة", impostor: "غطس", d1: "تجديف", d2: "شراع", d3: "كاياك" },
    { main: "تنس", impostor: "ريشة", d1: "طاولة", d2: "إسكواش", d3: "بادل" },
    { main: "ملاكمة", impostor: "مصارعة", d1: "كيك بوكس", d2: "جودو", d3: "كاراتيه" },
    { main: "جري", impostor: "مشي", d1: "قفز", d2: "ركض", d3: "عدو" },
    { main: "فروسية", impostor: "رماية", d1: "سياقة", d2: "بولو", d3: "صيد" },
    { main: "جولف", impostor: "كروكيه", d1: "بولينج", d2: "بلياردو", d3: "بيتش فولي" },
    { main: "جمباز", impostor: "رفع أثقال", d1: "إيقاعي", d2: "أيروبيك", d3: "يوغا" },
    { main: "تزحلق", impostor: "تزلج", d1: "تزلج على الماء", d2: "سكيت", d3: "تزلج هوائي" },
    { main: "رجبي", impostor: "كريكت", d1: "بيسبول", d2: "فوتبول أمريكي", d3: "لاكروس" },
    { main: "دراجات", impostor: "دراجات نارية", d1: "سكوتر", d2: "موتوكروس", d3: "سباق" },
    { main: "تسلق", impostor: "إسكيم", d1: "مشي جبال", d2: "تجديف", d3: "تزحلق" },
    { main: "بيسبول", impostor: "سوفتبول", d1: "كريكت", d2: "رجبي", d3: "لاكروس" },
    { main: "هوكي", impostor: "كرة قدم أمريكية", d1: "لاكروس", d2: "هوكي جليد", d3: "بولو" },
    { main: "تايكوندو", impostor: "جودو", d1: "كاراتيه", d2: "كونغ فو", d3: "كيك بوكس" },
  ],
  mythology: [
    { main: "فرعون", impostor: "إمبراطور روماني", d1: "ملك فارسي", d2: "سلطان عثماني", d3: "قيصر" },
    { main: "زيوس", impostor: "رع", d1: "أودين", d2: "جوبيتر", d3: "بعل" },
    { main: "أوديسيوس", impostor: "أخيل", d1: "هكتور", d2: "بيلروفون", d3: "ثيسيوس" },
    { main: "ميدوسا", impostor: "سيرين", d1: "هاربي", d2: "مينوتور", d3: "سكيلا" },
    { main: "فينيقي", impostor: "كنعاني", d1: "بابلي", d2: "أشوري", d3: "حثي" },
    { main: "جلجامش", impostor: "إنكيدو", d1: "نارام سن", d2: "حمورابي", d3: "سارجون" },
    { main: "أنوبيس", impostor: "حورس", d1: "أوزيريس", d2: "تحوت", d3: "باخت" },
    { main: "هرقل", impostor: "بيرسوس", d1: "ثيسيوس", d2: "أورفيوس", d3: "إياس" },
    { main: "أثينا", impostor: "إيزيس", d1: "هيرا", d2: "أرتميس", d3: "فينوس" },
    { main: "تروي", impostor: "سبارطة", d1: "أثينا", d2: "كورنث", d3: "طيبة" },
    { main: "غولياث", impostor: "سامسون", d1: "هيركليز", d2: "تالوس", d3: "برياريوس" },
    { main: "عنقاء", impostor: "تنين", d1: "غريفين", d2: "يونيكورن", d3: "باسيليسك" },
    { main: "رامسيس", impostor: "أخناتون", d1: "توت عنخ آمون", d2: "حتشبسوت", d3: "تحتمس" },
    { main: "أبو الهول", impostor: "هرم", d1: "معبد", d2: "مسلة", d3: "مدينة" },
    { main: "فالهالا", impostor: "أوليمبوس", d1: "جنة", d2: "عالم السفلي", d3: "نيرفانا" },
  ],
  tech: [
    { main: "واتساب", impostor: "تيليجرام", d1: "سيجنال", d2: "فايبر", d3: "لاين" },
    { main: "آيفون", impostor: "سامسونج", d1: "هواوي", d2: "شاومي", d3: "ون بلس" },
    { main: "تويتر", impostor: "ثريدز", d1: "بلوسكاي", d2: "ماستودون", d3: "تيليجرام" },
    { main: "جوجل", impostor: "بينج", d1: "ياهو", d2: "DuckDuckGo", d3: "بايدو" },
    { main: "مايكروسوفت", impostor: "أبل", d1: "IBM", d2: "أوراكل", d3: "SAP" },
    { main: "بايثون", impostor: "جافا", d1: "C++", d2: "جافا سكريبت", d3: "روبي" },
    { main: "إنستغرام", impostor: "تيك توك", d1: "سناب", d2: "بنترست", d3: "فيسبوك" },
    { main: "نتفليكس", impostor: "أمازون برايم", d1: "ديزني+", d2: "HBO", d3: "هولو" },
    { main: "أمازون", impostor: "علي بابا", d1: "إيباي", d2: "沃尔玛", d3: "شي إن" },
    { main: "ويندوز", impostor: "ماك", d1: "لينكس", d2: "أندرويد", d3: "iOS" },
    { main: "تسلا", impostor: "BYD", d1: "نيسان", d2: "بي إم دبليو", d3: "فولكس" },
    { main: "روبوت", impostor: "درون", d1: "AI", d2: "أتمتة", d3: "سيارة ذاتية" },
    { main: "بلوكتشين", impostor: "تعلم آلي", d1: "حوسبة سحابية", d2: "IoT", d3: "5G" },
    { main: "واقع افتراضي", impostor: "واقع معزز", d1: "ميتافيرس", d2: "هولوجرام", d3: "3D" },
    { main: "SpaceX", impostor: "Blue Origin", d1: "Virgin Galactic", d2: "NASA", d3: "ESA" },
  ],
  movies: [
    { main: "سوبرمان", impostor: "باتمان", d1: "سبايدرمان", d2: "أيرون مان", d3: "هالك" },
    { main: "شرير", impostor: "بطل خارق", d1: "منافس", d2: "رجل مظلم", d3: "مغوار" },
    { main: "ديزني", impostor: "Pixar", d1: "DreamWorks", d2: "Illumination", d3: "Studio Ghibli" },
    { main: "هوليوود", impostor: "بوليوود", d1: "Nollywood", d2: "سينما مصر", d3: "كوريا" },
    { main: "أكشن", impostor: "إثارة", d1: "مغامرة", d2: "خيال", d3: "جريمة" },
    { main: "تيتانيك", impostor: "بيرل هاربر", d1: "300", d2: "جلادياتور", d3: "باتل شيب" },
    { main: "هاري بوتر", impostor: "لورد الرينغز", d1: "نارنيا", d2: "هوبيت", d3: "إراغون" },
    { main: "ماتريكس", impostor: "Blade Runner", d1: "Inception", d2: "Tron", d3: "Ghost in the Shell" },
    { main: "نجمة", impostor: "مخرج", d1: "منتج", d2: "كاتب", d3: "مصور" },
    { main: "أوسكار", impostor: "غولدن غلوب", d1: "BAFTA", d2: "إيمي", d3: "غرامي" },
    { main: "أفلام الرعب", impostor: "أفلام الزومبي", d1: "إثارة", d2: "خارق", d3: "غموض" },
    { main: "ستيفن سبيلبرغ", impostor: "جيمس كاميرون", d1: "نولان", d2: "تارانتينو", d3: "Scorsese" },
    { main: "مارفل", impostor: "دي سي", d1: "Image", d2: "Dark Horse", d3: "Valiant" },
    { main: "جيمس بوند", impostor: "إيثان هانت", d1: "جيسون بورن", d2: "جاك ريتشر", d3: "جون ويك" },
    { main: "شريكة", impostor: "مسرح", d1: "تلفاز", d2: "منصة", d3: "مهرجان" },
  ],
  geography: [
    { main: "القاهرة", impostor: "الإسكندرية", d1: "الأقصر", d2: "أسوان", d3: "الإسماعيلية" },
    { main: "فرنسا", impostor: "إسبانيا", d1: "إيطاليا", d2: "ألمانيا", d3: "بريطانيا" },
    { main: "نهر النيل", impostor: "نهر الفرات", d1: "نهر دجلة", d2: "نهر الأردن", d3: "نهر السند" },
    { main: "جبال الألب", impostor: "جبال الهيمالايا", d1: "جبال روكي", d2: "جبال الأنديز", d3: "جبال أطلس" },
    { main: "المحيط الأطلسي", impostor: "المحيط الهادئ", d1: "المحيط الهندي", d2: "المحيط المتجمد", d3: "بحر العرب" },
    { main: "مصر", impostor: "السودان", d1: "ليبيا", d2: "تشاد", d3: "إثيوبيا" },
    { main: "باريس", impostor: "لندن", d1: "برلين", d2: "روما", d3: "مدريد" },
    { main: "سهارا", impostor: "كالاهاري", d1: "جوبي", d2: "عرب", d3: "ثار" },
    { main: "القطب الشمالي", impostor: "القطب الجنوبي", d1: "ألاسكا", d2: "جرينلاند", d3: "سيبيريا" },
    { main: "أمازون", impostor: "كونغو", d1: "بورنيو", d2: "مالي", d3: "سومطرة" },
    { main: "الصين", impostor: "اليابان", d1: "كوريا", d2: "فيتنام", d3: "تايلاند" },
    { main: "جبل إيفرست", impostor: "كي 2", d1: "كانشنجانغا", d2: "لوتسه", d3: "ماكالو" },
    { main: "إيطاليا", impostor: "اليونان", d1: "برتغال", d2: "تركيا", d3: "تونس" },
    { main: "بحر الأحمر", impostor: "الخليج العربي", d1: "بحر العرب", d2: "المتوسط", d3: "الأسود" },
    { main: "نيويورك", impostor: "لوس أنجلوس", d1: "شيكاغو", d2: "هيوستن", d3: "سان فرانسيسكو" },
  ],
  abstract: [
    { main: "الحب", impostor: "الإعجاب", d1: "الشغف", d2: "الود", d3: "العطف" },
    { main: "الفخر", impostor: "الغرور", d1: "الكبرياء", d2: "العزة", d3: "الشموخ" },
    { main: "الصداقة", impostor: "المعرفة", d1: "القربى", d2: "الرفقة", d3: "الرفاق" },
    { main: "الحرية", impostor: "الفوضى", d1: "الاستقلال", d2: "التحرر", d3: "الانطلاق" },
    { main: "العدالة", impostor: "القانون", d1: "الإنصاف", d2: "المساواة", d3: "الحق" },
    { main: "الذكاء", impostor: "الحكمة", d1: "الفطنة", d2: "الدهاء", d3: "النباهة" },
    { main: "الشجاعة", impostor: "التهور", d1: "الجرأة", d2: "الاقدام", d3: "النخوة" },
    { main: "السعادة", impostor: "اللهو", d1: "الفرح", d2: "السرور", d3: "الرضا" },
    { main: "الحزن", impostor: "الأسى", d1: "الكآبة", d2: "الملال", d3: "الغم" },
    { main: "الأمل", impostor: "التمني", d1: "التفاؤل", d2: "الترقب", d3: "الطموح" },
    { main: "الخيانة", impostor: "الغدر", d1: "الجفاء", d2: "النفاق", d3: "الخداع" },
    { main: "الصدق", impostor: "الصراحة", d1: "الأمانة", d2: "الوفاء", d3: "الحقيقة" },
    { main: "الجمال", impostor: "الجاذبية", d1: "الروعة", d2: "الفتنة", d3: "البهاء" },
    { main: "القوة", impostor: "العنف", d1: "القدرة", d2: "السلطة", d3: "النفوذ" },
    { main: "السلام", impostor: "الهدوء", d1: "الطمأنينة", d2: "السكينة", d3: "الود" },
  ],
};

async function seed() {
  const db = getDb();
  console.log("Seeding question packs...");

  for (const pack of packs) {
    const result = await db.insert(questionPacks).values(pack);
    const packId = Number(result[0].insertId);

    const categoryQuestions = packQuestions[pack.category];
    if (categoryQuestions) {
      for (const q of categoryQuestions) {
        await db.insert(questionPairs).values({
          packId,
          mainWord: q.main,
          impostorWord: q.impostor,
          distractor1: q.d1,
          distractor2: q.d2,
          distractor3: q.d3,
        });
      }
    }

    console.log(`  Pack "${pack.name}" seeded with ${categoryQuestions?.length || 0} question pairs.`);
  }

  console.log("Seeding complete!");
}

seed().catch(console.error);
