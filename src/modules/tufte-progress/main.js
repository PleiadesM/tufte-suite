const obsidian = require("obsidian");
const { Plugin, PluginSettingTab, Setting } = obsidian;

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-progress.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN progress
var TUFTE_L10N = {
  "Progress": { "zh": "进度", "ja": "進捗", "ko": "진행률", "fr": "Avancement", "it": "Avanzamento", "es": "Progreso", "zh-tw": "進度", "de": "Fortschritt", "pt": "Progresso", "ru": "Прогресс", "uk": "Прогрес", "pl": "Postęp", "nl": "Voortgang", "tr": "İlerleme", "pt-br": "Progresso", "cs": "Průběh", "sk": "Priebeh", "da": "Fremskridt", "ar": "تقدّم", "sr": "Напредак", "bn": "অগ্রগতি", "ca": "Progrés", "el": "Πρόοδος", "ro": "Progres", "sv": "Förlopp", "fi": "Edistyminen", "hu": "Előrehaladás", "sq": "Përparim", "no": "Fremdrift", "lv": "Progress", "vi": "Tiến độ", "he": "התקדמות", "ms": "Kemajuan", "id": "Progres", "fa": "پیشرفت", "be": "Прагрэс", "ne": "प्रगति", "th": "ความคืบหน้า", "uz": "Bajarilish", "am": "ሂደት", "sa": "प्रगतिः", "ga": "Dul chun cinn", "ka": "პროგრესი", "kh": "វឌ្ឍនភាព" },
  "Set a property's type to Progress to turn its number into a bar. The value is stored as a number from 0 to 100.": { "zh": "将属性类型设为“进度”，其中的数字便会显示为一条进度条。值以 0 到 100 之间的数字存储。", "ja": "プロパティの種類を「進捗」にすると、その数値がバーで表示されます。値は 0 から 100 までの数値として保存されます。", "ko": "속성 유형을 '진행률'로 설정하면 숫자가 막대로 표시됩니다. 값은 0에서 100 사이의 숫자로 저장됩니다.", "fr": "Donnez à une propriété le type Avancement pour transformer son nombre en barre. La valeur est enregistrée sous forme de nombre de 0 à 100.", "it": "Imposta il tipo di una proprietà su Avanzamento per trasformarne il numero in una barra. Il valore viene salvato come numero da 0 a 100.", "es": "Asigna el tipo Progreso a una propiedad para convertir su número en una barra. El valor se guarda como un número del 0 al 100.", "zh-tw": "將屬性類型設為「進度」，其中的數字便會顯示為一條進度列。值以 0 到 100 之間的數字儲存。", "de": "Wird der Typ einer Eigenschaft auf Fortschritt gesetzt, erscheint ihre Zahl als Balken. Der Wert wird als Zahl von 0 bis 100 gespeichert.", "pt": "Defina o tipo de uma propriedade como Progresso para transformar o seu número numa barra. O valor é guardado como um número de 0 a 100.", "ru": "Задайте свойству тип «Прогресс», чтобы его число превратилось в полосу. Значение хранится как число от 0 до 100.", "uk": "Задайте властивості тип «Прогрес», щоб її число перетворилося на смугу. Значення зберігається як число від 0 до 100.", "pl": "Ustaw rodzaj atrybutu na „Postęp”, aby jego liczba zamieniła się w pasek. Wartość jest zapisywana jako liczba od 0 do 100.", "nl": "Stel het type van een eigenschap in op Voortgang om het getal in een balk te veranderen. De waarde wordt opgeslagen als een getal van 0 tot 100.", "tr": "Bir özelliğin türünü İlerleme olarak ayarlayın; sayısı bir çubuğa dönüşür. Değer, 0 ile 100 arasında bir sayı olarak saklanır.", "pt-br": "Defina o tipo de uma propriedade como Progresso para transformar seu número em uma barra. O valor é armazenado como um número de 0 a 100.", "cs": "Nastavte typ vlastnosti na „Průběh“ a její číslo se změní v pruh. Hodnota se ukládá jako číslo od 0 do 100.", "sk": "Nastavte typ vlastnosti na „Priebeh“ a jej číslo sa zmení na pruh. Hodnota sa ukladá ako číslo od 0 do 100.", "da": "Giv en egenskab typen Fremskridt for at gøre dens tal til en bjælke. Værdien gemmes som et tal fra 0 til 100.", "ar": "اضبط نوع الخاصية على «تقدّم» ليتحوّل رقمها إلى شريط. تُخزَّن القيمة رقمًا من 0 إلى 100.", "sr": "Поставите тип својства на „Напредак“ и његов број ће постати трака. Вредност се чува као број од 0 до 100.", "bn": "কোনো প্রপার্টির ধরন অগ্রগতি করে দিলে তার সংখ্যাটি একটি বার হয়ে দেখা দেয়। মানটি 0 থেকে 100-এর মধ্যে একটি সংখ্যা হিসেবে সংরক্ষিত হয়।", "ca": "Assigna el tipus Progrés a una propietat per convertir-ne el número en una barra. El valor es desa com un número del 0 al 100.", "el": "Ορίστε τον τύπο μιας ιδιότητας σε Πρόοδος, ώστε ο αριθμός της να εμφανίζεται ως γραμμή. Η τιμή αποθηκεύεται ως αριθμός από 0 έως 100.", "ro": "Setați tipul unei proprietăți la Progres pentru a-i transforma numărul într-o bară. Valoarea este stocată ca număr de la 0 la 100.", "sv": "Ge en egenskap typen Förlopp för att göra om dess tal till en stapel. Värdet sparas som ett tal från 0 till 100.", "fi": "Aseta määreen tyypiksi ”Edistyminen”, niin sen luku näkyy palkkina. Arvo tallennetaan lukuna väliltä 0–100.", "hu": "Állítsa egy tulajdonság típusát „Előrehaladás” értékre, hogy a száma sávként jelenjen meg. Az érték 0 és 100 közötti számként tárolódik.", "sq": "Caktojeni llojin e një vetie si Përparim, që numri i saj të shfaqet si shirit. Vlera ruhet si numër nga 0 deri në 100.", "no": "Sett typen til en egenskap til «Fremdrift» for å gjøre tallet om til en linje. Verdien lagres som et tall fra 0 til 100.", "lv": "Izvēlieties īpašībai tipu „Progress”, lai tās skaitlis tiktu attēlots kā josla. Vērtība tiek saglabāta kā skaitlis no 0 līdz 100.", "vi": "Đặt loại của một thuộc tính thành Tiến độ để biến con số của nó thành một thanh. Giá trị được lưu dưới dạng một số từ 0 đến 100.", "he": "הגדר את סוג המאפיין ל\"התקדמות\" כדי להציג את המספר שלו כפס. הערך נשמר כמספר בין 0 ל־100.", "ms": "Tetapkan jenis sesuatu sifat kepada Kemajuan untuk menjadikan nombornya sebuah bar. Nilainya disimpan sebagai nombor dari 0 hingga 100.", "id": "Atur jenis sebuah properti menjadi Progres untuk mengubah angkanya menjadi bilah. Nilainya disimpan sebagai angka dari 0 sampai 100.", "fa": "نوع یک ویژگی را «پیشرفت» بگذارید تا عددش به نوار تبدیل شود. مقدار به‌صورت عددی از 0 تا 100 ذخیره می‌شود.", "be": "Задайце ўласцівасці тып «Прагрэс», каб яе лік ператварыўся ў паласу. Значэнне захоўваецца як лік ад 0 да 100.", "ne": "कुनै गुणको प्रकार प्रगति बनाउनुहोस्, र त्यसको संख्या एउटा पट्टीमा देखिन्छ। मान 0 देखि 100 सम्मको संख्याका रूपमा भण्डारण हुन्छ।", "th": "ตั้งประเภทของคุณสมบัติเป็น ความคืบหน้า เพื่อแสดงตัวเลขเป็นแถบ ค่าจะถูกเก็บเป็นตัวเลขตั้งแต่ 0 ถึง 100", "uz": "Xususiyat turini Bajarilish qilib belgilang, shunda uning soni chiziqqa aylanadi. Qiymat 0 dan 100 gacha bo'lgan son sifatida saqlanadi.", "am": "የአንድን ባህሪ አይነት ሂደት ብለው ያቀናብሩ፤ ቁጥሩ ወደ አሞሌ ይቀየራል። እሴቱ ከ0 እስከ 100 ባለ ቁጥር ይቀመጣል።", "sa": "कस्यचित् गुणस्य प्रकारं प्रगतिः इति निर्दिशतु, येन तस्य सङ्ख्या पट्टिकारूपेण दृश्येत। मूल्यं 0 तः 100 पर्यन्तं सङ्ख्यारूपेण संगृह्यते।", "ga": "Socraigh cineál maoine go Dul chun cinn chun a huimhir a thaispeáint mar bharra. Stóráiltear an luach mar uimhir ó 0 go 100.", "ka": "თვისების ტიპად აირჩიეთ პროგრესი და მისი რიცხვი ზოლად იქცევა. მნიშვნელობა ინახება რიცხვად 0-დან 100-მდე.", "kh": "កំណត់ប្រភេទលក្ខណៈសម្បត្តិទៅជា វឌ្ឍនភាព ដើម្បីបង្ហាញលេខរបស់វាជារបារ។ តម្លៃត្រូវបានរក្សាទុកជាលេខពី 0 ដល់ 100។" },
  "Milestones": { "zh": "里程碑", "ja": "マイルストーン", "ko": "마일스톤", "fr": "Jalons", "it": "Tappe", "es": "Hitos", "zh-tw": "里程碑", "de": "Meilensteine", "pt": "Marcos", "ru": "Вехи", "uk": "Віхи", "pl": "Kamienie milowe", "nl": "Mijlpalen", "tr": "Kilometre taşları", "pt-br": "Marcos", "cs": "Milníky", "sk": "Míľniky", "da": "Milepæle", "ar": "المحطات", "sr": "Прекретнице", "bn": "মাইলফলক", "ca": "Fites", "el": "Ορόσημα", "ro": "Repere", "sv": "Delmål", "fi": "Välitavoitteet", "hu": "Mérföldkövek", "sq": "Etapat", "no": "Milepæler", "lv": "Atskaites punkti", "vi": "Mốc", "he": "אבני דרך", "ms": "Mercu tanda", "id": "Tonggak", "fa": "مرحله‌ها", "be": "Вехі", "ne": "कोसेढुङ्गाहरू", "th": "หลักชัย", "uz": "Bosqichlar", "am": "ደረጃዎች", "sa": "सोपानानि", "ga": "Garspriocanna", "ka": "ეტაპები", "kh": "ចំណុចសម្គាល់" },
  "A dot marks each milestone on the bar.": { "zh": "进度条上的每个里程碑以一个圆点标出。", "ja": "バー上の各マイルストーンを点で示します。", "ko": "막대 위의 각 마일스톤을 점으로 표시합니다.", "fr": "Un point marque chaque jalon sur la barre.", "it": "Un punto segna ogni tappa sulla barra.", "es": "Un punto marca cada hito en la barra.", "zh-tw": "進度列上的每個里程碑以一個圓點標示。", "de": "Ein Punkt markiert jeden Meilenstein auf dem Balken.", "pt": "Um ponto assinala cada marco na barra.", "ru": "Каждая веха отмечена на полосе точкой.", "uk": "Кожну віху на смузі позначено крапкою.", "pl": "Każdy kamień milowy jest oznaczony na pasku kropką.", "nl": "Een stip markeert elke mijlpaal op de balk.", "tr": "Çubuk üzerindeki her kilometre taşını bir nokta gösterir.", "pt-br": "Um ponto indica cada marco na barra.", "cs": "Každý milník je na pruhu označen tečkou.", "sk": "Každý míľnik je na pruhu označený bodkou.", "da": "En prik markerer hver milepæl på bjælken.", "ar": "تُعلِّم نقطةٌ كلَّ محطة على الشريط.", "sr": "Свака прекретница је на траци означена тачком.", "bn": "বারের প্রতিটি মাইলফলক একটি বিন্দু দিয়ে চিহ্নিত।", "ca": "Un punt marca cada fita a la barra.", "el": "Μια κουκκίδα σημειώνει κάθε ορόσημο πάνω στη γραμμή.", "ro": "Un punct marchează fiecare reper pe bară.", "sv": "En punkt markerar varje delmål på stapeln.", "fi": "Jokainen välitavoite on merkitty palkkiin pisteellä.", "hu": "Minden mérföldkövet egy pont jelöl a sávon.", "sq": "Një pikë shënon çdo etapë në shirit.", "no": "En prikk markerer hver milepæl på linjen.", "lv": "Katrs atskaites punkts joslā ir iezīmēts ar punktiņu.", "vi": "Mỗi mốc được đánh dấu bằng một chấm trên thanh.", "he": "נקודה מסמנת כל אבן דרך על הפס.", "ms": "Setiap mercu tanda ditandakan dengan satu titik pada bar.", "id": "Setiap tonggak ditandai dengan sebuah titik pada bilah.", "fa": "نقطه‌ای هر مرحله را روی نوار نشان می‌دهد.", "be": "Кожная веха пазначана на паласе кропкай.", "ne": "पट्टीमा प्रत्येक कोसेढुङ्गालाई एउटा थोप्लाले चिनाउँछ।", "th": "จุดหนึ่งจุดแสดงหลักชัยแต่ละจุดบนแถบ", "uz": "Chiziqdagi har bir bosqich nuqta bilan belgilanadi.", "am": "በአሞሌው ላይ እያንዳንዱን ደረጃ አንድ ነጥብ ያመለክታል።", "sa": "पट्टिकायां प्रत्येकं सोपानं बिन्दुना अङ्क्यते।", "ga": "Marcálann ponc gach garsprioc ar an mbarra.", "ka": "ზოლზე თითოეულ ეტაპს წერტილი აღნიშნავს.", "kh": "ចំណុចមួយសម្គាល់ចំណុចសម្គាល់នីមួយៗនៅលើរបារ។" },
  "Every 25%": { "zh": "每 25%", "ja": "25% ごと", "ko": "25%마다", "fr": "Tous les 25 %", "it": "Ogni 25%", "es": "Cada 25 %", "zh-tw": "每 25%", "de": "Alle 25 %", "pt": "A cada 25%", "ru": "Каждые 25 %", "uk": "Кожні 25 %", "pl": "Co 25%", "nl": "Om de 25%", "tr": "Her %25'te", "pt-br": "A cada 25%", "cs": "Každých 25 %", "sk": "Každých 25 %", "da": "For hver 25 %", "ar": "كل 25%", "sr": "Сваких 25%", "bn": "প্রতি 25%", "ca": "Cada 25 %", "el": "Κάθε 25%", "ro": "La fiecare 25%", "sv": "I steg om 25 %", "fi": "25 %:n välein", "hu": "25%-onként", "sq": "Çdo 25%", "no": "For hver 25 %", "lv": "Ik pēc 25%", "vi": "Mỗi 25%", "he": "כל 25%", "ms": "Setiap 25%", "id": "Setiap 25%", "fa": "هر 25%", "be": "Кожныя 25 %", "ne": "प्रत्येक 25%", "th": "ทุก 25%", "uz": "Har 25%", "am": "በየ25%", "sa": "प्रति 25%", "ga": "Gach 25%", "ka": "ყოველ 25%-ზე", "kh": "រៀងរាល់ 25%" },
  "Every 20%": { "zh": "每 20%", "ja": "20% ごと", "ko": "20%마다", "fr": "Tous les 20 %", "it": "Ogni 20%", "es": "Cada 20 %", "zh-tw": "每 20%", "de": "Alle 20 %", "pt": "A cada 20%", "ru": "Каждые 20 %", "uk": "Кожні 20 %", "pl": "Co 20%", "nl": "Om de 20%", "tr": "Her %20'de", "pt-br": "A cada 20%", "cs": "Každých 20 %", "sk": "Každých 20 %", "da": "For hver 20 %", "ar": "كل 20%", "sr": "Сваких 20%", "bn": "প্রতি 20%", "ca": "Cada 20 %", "el": "Κάθε 20%", "ro": "La fiecare 20%", "sv": "I steg om 20 %", "fi": "20 %:n välein", "hu": "20%-onként", "sq": "Çdo 20%", "no": "For hver 20 %", "lv": "Ik pēc 20%", "vi": "Mỗi 20%", "he": "כל 20%", "ms": "Setiap 20%", "id": "Setiap 20%", "fa": "هر 20%", "be": "Кожныя 20 %", "ne": "प्रत्येक 20%", "th": "ทุก 20%", "uz": "Har 20%", "am": "በየ20%", "sa": "प्रति 20%", "ga": "Gach 20%", "ka": "ყოველ 20%-ზე", "kh": "រៀងរាល់ 20%" },
  "Every 10%": { "zh": "每 10%", "ja": "10% ごと", "ko": "10%마다", "fr": "Tous les 10 %", "it": "Ogni 10%", "es": "Cada 10 %", "zh-tw": "每 10%", "de": "Alle 10 %", "pt": "A cada 10%", "ru": "Каждые 10 %", "uk": "Кожні 10 %", "pl": "Co 10%", "nl": "Om de 10%", "tr": "Her %10'da", "pt-br": "A cada 10%", "cs": "Každých 10 %", "sk": "Každých 10 %", "da": "For hver 10 %", "ar": "كل 10%", "sr": "Сваких 10%", "bn": "প্রতি 10%", "ca": "Cada 10 %", "el": "Κάθε 10%", "ro": "La fiecare 10%", "sv": "I steg om 10 %", "fi": "10 %:n välein", "hu": "10%-onként", "sq": "Çdo 10%", "no": "For hver 10 %", "lv": "Ik pēc 10%", "vi": "Mỗi 10%", "he": "כל 10%", "ms": "Setiap 10%", "id": "Setiap 10%", "fa": "هر 10%", "be": "Кожныя 10 %", "ne": "प्रत्येक 10%", "th": "ทุก 10%", "uz": "Har 10%", "am": "በየ10%", "sa": "प्रति 10%", "ga": "Gach 10%", "ka": "ყოველ 10%-ზე", "kh": "រៀងរាល់ 10%" },
  "Snap to milestones": { "zh": "对齐里程碑", "ja": "マイルストーンにスナップ", "ko": "마일스톤에 맞추기", "fr": "Aimanter aux jalons", "it": "Aggancia alle tappe", "es": "Ajustar a los hitos", "zh-tw": "貼齊里程碑", "de": "An Meilensteinen einrasten", "pt": "Encaixar nos marcos", "ru": "Притягивать к вехам", "uk": "Притягувати до віх", "pl": "Przyciągaj do kamieni milowych", "nl": "Op mijlpalen laten springen", "tr": "Kilometre taşlarına yapıştır", "pt-br": "Encaixar nos marcos", "cs": "Přichytávat k milníkům", "sk": "Prichytávať k míľnikom", "da": "Fastgør til milepæle", "ar": "الانجذاب إلى المحطات", "sr": "Привлачење на прекретнице", "bn": "মাইলফলকে স্ন্যাপ করুন", "ca": "Ajusta a les fites", "el": "Προσκόλληση στα ορόσημα", "ro": "Aliniază la repere", "sv": "Snäpp till delmål", "fi": "Kohdista välitavoitteisiin", "hu": "Illesztés a mérföldkövekhez", "sq": "Ngjitje te etapat", "no": "Fest til milepæler", "lv": "Piesaistīt atskaites punktiem", "vi": "Gắn vào mốc", "he": "הצמדה לאבני דרך", "ms": "Lekap pada mercu tanda", "id": "Kaitkan ke tonggak", "fa": "چسبیدن به مرحله‌ها", "be": "Прыцягваць да вехаў", "ne": "कोसेढुङ्गामा स्न्याप", "th": "ดูดติดกับหลักชัย", "uz": "Bosqichlarga yopishish", "am": "ወደ ደረጃዎች መሳብ", "sa": "सोपानेषु आकर्षणम्", "ga": "Greamú do gharspriocanna", "ka": "ეტაპებზე მიზიდვა", "kh": "ខ្ទាស់ទៅចំណុចសម្គាល់" },
  "While you drag, the bar catches on a milestone when it comes close.": { "zh": "拖动时，进度条靠近里程碑便会停在其上。", "ja": "ドラッグ中、マイルストーンに近づくとバーがそこで止まります。", "ko": "드래그하는 동안 막대가 마일스톤에 가까워지면 그 자리에 걸립니다.", "fr": "Pendant le glissement, la barre s'accroche à un jalon dès qu'elle s'en approche.", "it": "Durante il trascinamento, la barra si aggancia a una tappa quando le si avvicina.", "es": "Mientras arrastras, la barra se ajusta a un hito cuando se acerca a él.", "zh-tw": "拖曳時，進度列靠近里程碑便會停在其上。", "de": "Beim Ziehen rastet der Balken an einem Meilenstein ein, sobald er ihm nahe kommt.", "pt": "Ao arrastar, a barra prende-se a um marco quando se aproxima dele.", "ru": "При перетаскивании полоса цепляется за веху, когда подходит к ней близко.", "uk": "Під час перетягування смуга чіпляється за віху, коли наближається до неї.", "pl": "Podczas przeciągania pasek zatrzymuje się na kamieniu milowym, gdy się do niego zbliży.", "nl": "Tijdens het slepen springt de balk naar een mijlpaal zodra hij er dichtbij komt.", "tr": "Sürüklerken çubuk, bir kilometre taşına yaklaştığında ona takılır.", "pt-br": "Enquanto você arrasta, a barra se prende a um marco quando chega perto dele.", "cs": "Při tažení se pruh zachytí na milníku, když se k němu přiblíží.", "sk": "Pri ťahaní sa pruh zachytí na míľniku, keď sa k nemu priblíži.", "da": "Mens du trækker, fastgøres bjælken til en milepæl, når den kommer tæt på.", "ar": "في أثناء السحب، يستقرّ الشريط على المحطة حين يقترب منها.", "sr": "Док превлачите, трака се задржава на прекретници када јој се приближи.", "bn": "টেনে নেওয়ার সময় বারটি কোনো মাইলফলকের কাছে এলে সেখানে আটকে যায়।", "ca": "Mentre arrossegues, la barra s’ajusta a una fita quan s’hi acosta.", "el": "Καθώς σύρετε, η γραμμή κουμπώνει σε ένα ορόσημο όταν το πλησιάζει.", "ro": "În timpul glisării, bara se fixează pe un reper când se apropie de el.", "sv": "När du drar snäpper stapeln till ett delmål så snart den kommer nära.", "fi": "Vedettäessä palkki tarttuu välitavoitteeseen, kun se tulee lähelle.", "hu": "Húzás közben a sáv megakad egy mérföldkövön, ha a közelébe ér.", "sq": "Ndërsa tërhiqni, shiriti kapet te një etapë kur i afrohet.", "no": "Mens du drar, fester linjen seg til en milepæl når den kommer i nærheten.", "lv": "Velkot josla aizķeras aiz atskaites punkta, kad tam pietuvojas.", "vi": "Khi bạn kéo, thanh sẽ dừng lại ở một mốc khi đến gần.", "he": "בזמן הגרירה, הפס נתפס באבן דרך כשהוא מתקרב אליה.", "ms": "Semasa anda menyeret, bar akan tersangkut pada mercu tanda apabila menghampirinya.", "id": "Saat Anda menyeret, bilah tertahan pada tonggak bila mendekatinya.", "fa": "هنگام کشیدن، نوار وقتی به مرحله‌ای نزدیک شود روی آن می‌نشیند.", "be": "Пры перацягванні паласа чапляецца за веху, калі набліжаецца да яе.", "ne": "तान्दा, पट्टी कोसेढुङ्गा नजिक पुगेपछि त्यहीँ अडिन्छ।", "th": "ขณะลาก แถบจะหยุดที่หลักชัยเมื่อเข้าใกล้", "uz": "Sudrayotganingizda chiziq bosqichga yaqinlashsa, unga ilinib qoladi.", "am": "ሲጎትቱ፣ አሞሌው ወደ አንድ ደረጃ ሲቀርብ እዚያው ይያዛል።", "sa": "कर्षणकाले यदा पट्टिका कस्यचित् सोपानस्य समीपम् आगच्छति, तदा सा तत्रैव लगति।", "ga": "Agus tú ag tarraingt, greamaíonn an barra de gharsprioc nuair a thagann sé gar di.", "ka": "გადათრევისას ზოლი ეტაპს ეკვრის, როცა მას უახლოვდება.", "kh": "ពេលអ្នកអូស របារនឹងជាប់នៅចំណុចសម្គាល់ នៅពេលវាខិតទៅជិត។" }
};
// TUFTE-L10N:END progress
// Locale resolution: exact Obsidian language tag first ("zh-tw"), then the
// base language ("zh-cn" → "zh"), then the English literal itself. Generated
// dict keys are lowercased; so is the localStorage tag before lookup.
function tt(s) {
  try {
    var l = String(window.localStorage.getItem("language") || "").toLowerCase();
    if (!l) return s;
    var row = Object.prototype.hasOwnProperty.call(TUFTE_L10N, s) ? TUFTE_L10N[s] : null;
    if (!row) return s;
    if (row[l] != null) return row[l];
    var base = l.split("-")[0];
    if (base !== l && row[base] != null) return row[base];
  } catch (e) {}
  return s;
}

/* ============================================================================
   Progress Property — a property type, "Progress", whose value is a number
   from 0 to 100 drawn as a bar: a hairline rule, the done part as a heavier
   line, a dot at each milestone, the figure after it. At 100% the line, the
   dots and the figure take the accent.

   Obsidian keeps its property types in app.metadataTypeManager
   .registeredTypeWidgets, a plain object keyed by type id. Every "Property
   type" menu (the Properties panel, the All properties view, a Bases column
   header, the Bases property settings) lists that object, and both the
   Properties panel and a Bases table cell render a value through the
   assigned type's render(el, value, ctx). So one registered entry serves
   both places.

   The bar is drawn with plain elements; the one interactive element is a
   native range input laid invisibly over the drawn track. It gives pointer
   drag, touch, arrow keys, Home/End and accessibility. A pointer drag
   writes the value when it is released; a key press writes at once, and a
   key held down writes when it is let go.

   Every write happens inside the user's own event, never from a timer. A
   Bases table reuses its row objects: the same bar can stand in for
   another note a moment later (unchanged, if the two values are equal),
   and ctx.onChange always writes to whichever note the row shows now. A
   write that waited could land on the wrong note; a write made while the
   user's finger is on the key cannot. A bar the app has re-rendered over
   is shut down at once and never writes again.

   A row that scrolls out of a Bases table is detached and kept in a pool,
   and may come back showing another note. So a bar is never shut down for
   being out of the document (a pooled one must still work when it comes
   back), but whatever it held unwritten at that moment (a drag not yet
   released, a held key's run) is dropped: it belonged to the note the row
   showed then. While anything is unwritten the widget watches for its own
   removal from the document; the rest of the time it watches nothing.

   Bases cards, list rows and kanban cards do not go through the registry:
   every value there is drawn by one internal read-only renderer. Its
   render() is wrapped (once, on the prototype, found through any Bases
   view's createRenderer) so that a note property whose type is Progress is
   drawn as the same bar, without the slider: read-only, like every value
   in those views. A click on it goes to the card or the row.

   Data (this module's data.json, or its section of the Suite's):

     { step: 25 | 20 | 10,  snap: true | false }

   The property values themselves live in the notes' front matter, written
   by the app through ctx.onChange; nothing about them is stored here.
   ============================================================================ */

const TYPE = "progress";
// Not "tufte-progress": Obsidian puts an icon's id on its <svg> as a class,
// and that is the class of the bar itself, whose rules would then lay the
// icon out as a grid.
const ICON_ID = "tufte-progress-icon";
const ICON_FALLBACK = "lucide-percent";
const STEPS = [25, 20, 10];
const DEFAULTS = { step: 25, snap: true };
const SNAP_DISTANCE = 2;
// The icon drawn on Obsidian's 100 × 100 icon canvas: the bar in miniature,
// a rule with two reached dots and one still to come. The stroke matches
// Lucide's 2 px on its 24 px grid at this scale.
const ICON_SVG =
  '<g fill="none" stroke="currentColor" stroke-width="8.33">' +
  '<line x1="16" y1="50" x2="68" y2="50"/>' +
  '<circle cx="82" cy="50" r="9.5"/>' +
  "</g>" +
  '<circle cx="16" cy="50" r="11" fill="currentColor"/>' +
  '<circle cx="50" cy="50" r="11" fill="currentColor"/>';

function sanitize(data) {
  const d = data && typeof data === "object" && !Array.isArray(data) ? data : {};
  return {
    step: STEPS.indexOf(d.step) !== -1 ? d.step : DEFAULTS.step,
    snap: typeof d.snap === "boolean" ? d.snap : DEFAULTS.snap
  };
}

function isProgress(value) {
  return typeof value === "number" && isFinite(value) && value >= 0 && value <= 100;
}

// The value a widget draws: a valid number as it is (a stored 37.5 stays
// 37.5), anything else as empty. The app calls render() only with values
// that pass validate() or with null, so the second branch is a backstop.
function toValue(value) {
  return isProgress(value) ? value : null;
}

function percent(value) {
  return Math.round(value) + "%";
}

function nearestMilestone(value, step) {
  return Math.round(value / step) * step;
}

// The bar without the slider, for the places that only show a value
// (Bases cards, list rows, kanban cards). All spans: in a list row it sits
// in running text.
const STATIC_CLASS = "is-readonly";
const STATIC_PROBE = "formula.tufte-progress-probe";

function buildStatic(doc, value, step, name) {
  const make = (cls, parent) => {
    const node = doc.createElement("span");
    node.className = cls;
    if (parent) parent.appendChild(node);
    return node;
  };
  const root = make("tufte-progress " + STATIC_CLASS, null);
  root.setAttribute("data-value", String(value));
  root.setAttribute("data-step", String(step));
  // Which property this is, for the bars no view can be asked to redraw
  // (a base embedded in a note): see sweepStatic.
  if (name != null) root.setAttribute("data-name", String(name));
  if (value >= 100) root.setAttribute("data-done", "true");
  root.setAttribute("role", "img");
  root.setAttribute("aria-label", tt("Progress") + " " + percent(value));
  const track = make("tufte-progress-track", root);
  make("tufte-progress-rule", track);
  make("tufte-progress-fill", track).style.width = value + "%";
  for (let k = 0; k * step <= 100; k++) {
    const dot = make("tufte-progress-dot", track);
    dot.style.insetInlineStart = k * step + "%";
    const point = k * step;
    if (point === 0 ? value > 0 : value >= point) dot.classList.add("is-reached");
  }
  make("tufte-progress-figure", root).textContent = percent(value);
  return root;
}

class ProgressWidget {
  constructor(plugin, el, value, ctx) {
    this.plugin = plugin;
    this.ctx = ctx || {};
    this.containerEl = el;
    this.type = TYPE;
    this.dead = false;
    this.dragging = false;
    this.keying = false;
    this.repeating = false;
    this.cut = false;
    this.observer = null;
    this.value = toValue(value);
    this.committed = this.value;
    this.dotStep = 0;
    this.dots = [];
    this.listeners = [];

    const doc = el.ownerDocument || document;
    this.doc = doc;
    const make = (tag, cls, parent) => {
      const node = doc.createElement(tag);
      node.className = cls;
      parent.appendChild(node);
      return node;
    };
    this.rootEl = make("div", "tufte-progress", el);
    this.trackEl = make("div", "tufte-progress-track", this.rootEl);
    make("div", "tufte-progress-rule", this.trackEl);
    this.fillEl = make("div", "tufte-progress-fill", this.trackEl);
    this.thumbEl = doc.createElement("span");
    this.thumbEl.className = "tufte-progress-thumb";
    this.inputEl = make("input", "tufte-progress-input", this.rootEl);
    this.inputEl.type = "range";
    this.inputEl.min = "0";
    this.inputEl.max = "100";
    this.inputEl.step = "1";
    this.inputEl.setAttribute("aria-label", tt("Progress"));
    this.figureEl = make("span", "tufte-progress-figure", this.rootEl);

    const input = this.inputEl;
    this.on(input, "pointerdown", (e) => this.onPointerDown(e));
    this.on(input, "input", () => this.onInput());
    this.on(input, "change", () => this.onChange());
    this.on(input, "keydown", (e) => this.onKeyDown(e));
    this.on(input, "keyup", () => {
      this.repeating = false;
      this.commitNow();
    });
    this.on(input, "blur", () => {
      this.keying = false;
      this.repeating = false;
      this.setActive(this.rootEl.matches(":hover"));
      this.commitNow();
    });
    // The bar sits inside a Bases table cell (or a Properties row), whose
    // own pointer handling selects cells, starts a range selection or a
    // drag. A press on the bar is the bar's: it goes no further up.
    // "pointermove" is in the list for the table's sake. A Bases table
    // takes every press on a cell in the capture phase (which nothing here
    // can stop) and from then on follows the pointer from a listener on
    // the window: once the pointer is over another cell it blurs the
    // active element, selects the range and redraws, which throws this
    // bar away in the middle of its drag. While the bar is dragged the
    // native slider holds the pointer capture, so every move is targeted
    // at the input; stopped here, it never reaches the window, and a hand
    // that wanders into the next row just keeps dragging.
    for (const type of ["pointerdown", "pointermove", "mousedown", "touchstart", "click", "dblclick"]) {
      this.on(input, type, (e) => e.stopPropagation());
    }
    this.on(this.rootEl, "dragstart", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    this.on(this.rootEl, "pointerenter", () => this.setActive(true));
    this.on(this.rootEl, "pointerleave", () => this.setActive(false));

    this.draw(this.value);
  }

  on(target, type, fn, options) {
    target.addEventListener(type, fn, options);
    this.listeners.push([target, type, fn, options]);
  }

  off(target, type, fn, options) {
    target.removeEventListener(type, fn, options);
    this.listeners = this.listeners.filter(
      (l) => !(l[0] === target && l[1] === type && l[2] === fn)
    );
  }

  // ---- drawing ------------------------------------------------------------

  draw(value) {
    if (this.dead) return;
    const step = this.plugin.settings.step;
    if (step !== this.dotStep) this.buildDots(step);
    const v = value == null ? 0 : value;
    const root = this.rootEl;
    if (value != null && value >= 100) root.setAttribute("data-done", "true");
    else root.removeAttribute("data-done");
    if (value == null) root.setAttribute("data-empty", "true");
    else root.removeAttribute("data-empty");
    this.fillEl.style.width = v + "%";
    this.thumbEl.style.insetInlineStart = v + "%";
    for (const dot of this.dots) {
      const reached = value != null && (dot.point === 0 ? value > 0 : value >= dot.point);
      dot.el.classList.toggle("is-reached", reached);
    }
    // Only a value the input does not already hold is written back, so a
    // drag in progress is never disturbed by its own redraw.
    if (Number(this.inputEl.value) !== Math.round(v)) this.inputEl.value = String(Math.round(v));
    if (value == null) {
      this.inputEl.removeAttribute("aria-valuetext");
      this.figureEl.textContent = "";
    } else {
      this.inputEl.setAttribute("aria-valuetext", percent(value));
      this.figureEl.textContent = percent(value);
    }
  }

  buildDots(step) {
    for (const dot of this.dots) dot.el.remove();
    this.dots = [];
    const doc = this.doc;
    for (let k = 0; k * step <= 100; k++) {
      const el = doc.createElement("span");
      el.className = "tufte-progress-dot";
      el.style.insetInlineStart = k * step + "%";
      this.trackEl.insertBefore(el, this.thumbEl.parentNode === this.trackEl ? this.thumbEl : null);
      this.dots.push({ el, point: k * step });
    }
    if (this.thumbEl.parentNode !== this.trackEl) this.trackEl.appendChild(this.thumbEl);
    this.dotStep = step;
  }

  // The thumb shows while the pointer is on the bar, while it is dragged,
  // and from the first key pressed on it until it loses the focus (a mouse
  // press followed by arrow keys leaves no :focus-visible to go by).
  setActive(on) {
    if (on || this.dragging || this.keying) this.rootEl.setAttribute("data-active", "true");
    else this.rootEl.removeAttribute("data-active");
  }

  // ---- input --------------------------------------------------------------

  onPointerDown(e) {
    if (this.dead) return;
    if (e && typeof e.button === "number" && e.button !== 0) return;
    if (e && e.isPrimary === false) return;
    this.cut = false;
    // A second press before the first was released (another finger): the
    // listeners of the first are taken down before new ones go up.
    this.dropEndListeners();
    this.dragging = true;
    this.setActive(true);
    const end = () => this.endDrag();
    this.endListener = end;
    this.on(this.doc, "pointerup", end, true);
    this.on(this.doc, "pointercancel", end, true);
    this.watch();
  }

  dropEndListeners() {
    if (!this.endListener) return;
    this.off(this.doc, "pointerup", this.endListener, true);
    this.off(this.doc, "pointercancel", this.endListener, true);
    this.endListener = null;
  }

  endDrag() {
    if (!this.dragging) return;
    this.dragging = false;
    this.dropEndListeners();
    if (this.dead) return;
    // A press on an empty bar sets it, even where the pointer never moved
    // (a click on the very start of an empty bar means 0).
    if (this.value == null && this.attached()) {
      const v = Number(this.inputEl.value);
      this.value = isFinite(v) ? Math.max(0, Math.min(100, v)) : 0;
      this.draw(this.value);
    }
    this.setActive(this.rootEl.matches(":hover"));
    this.commitNow();
    this.watch();
  }

  onInput() {
    if (this.dead) return;
    // Cut off from its row in the middle of a gesture (see abandon): what
    // is left of that gesture is ignored until a new press or key.
    if (this.cut) {
      this.draw(this.value);
      return;
    }
    let v = Number(this.inputEl.value);
    if (!isFinite(v)) return;
    // Snapping catches only a pointer: arrow keys must be able to walk
    // past a milestone one point at a time.
    if (this.dragging && this.plugin.settings.snap) {
      const m = nearestMilestone(v, this.plugin.settings.step);
      if (m !== v && Math.abs(v - m) <= SNAP_DISTANCE) {
        v = m;
        this.inputEl.value = String(m);
      }
    }
    this.value = v;
    this.draw(v);
    this.watch();
  }

  // The native slider fires "change" when a drag is released and after
  // every key. A key that is being held down repeats; its run is written
  // once, on keyup.
  onChange() {
    if (this.dead || this.cut) return;
    if (this.dragging || !this.repeating) this.commitNow();
  }

  onKeyDown(e) {
    if (!e.repeat) this.cut = false;
    if (!this.dead && !this.keying && e.key !== "Tab" && e.key !== "Enter" && e.key !== "Escape") {
      this.keying = true;
      this.setActive(true);
    }
    this.repeating = !!e.repeat;
    if (e.key === "Enter" || e.key === "Escape") {
      e.preventDefault();
      this.repeating = false;
      this.commitNow();
      try {
        if (typeof this.ctx.blur === "function") this.ctx.blur();
      } catch (err) {
        console.error("Progress Property: blur failed", err);
      }
    }
  }

  // ---- committing -----------------------------------------------------------

  // Still the bar the app put in this container, and in the document?
  attached() {
    return !this.dead && this.rootEl.isConnected && this.rootEl.parentNode === this.containerEl;
  }

  commitNow() {
    if (!this.attached()) return;
    // Removals the observer has queued but not yet delivered (the row went
    // to the pool and came back within this very turn) are read now.
    if (this.observer && this.cutBy(this.observer.takeRecords())) {
      this.abandon();
      return;
    }
    const v = this.value;
    if (v == null || v === this.committed) return;
    // Marked written before the call: the app may blur this very input
    // from inside onChange, which lands here again.
    const before = this.committed;
    this.committed = v;
    try {
      if (typeof this.ctx.onChange === "function") this.ctx.onChange(v);
    } catch (e) {
      this.committed = before; // not written: the next event tries again
      console.error("Progress Property: could not write the value", e);
    }
    this.watch();
  }

  // ---- unwritten state and the pool -----------------------------------------

  // While a drag is in progress or a value is unwritten, watch for this
  // bar (or anything around it) being taken out of the document; when
  // nothing is pending, stop watching.
  watch() {
    const pending = !this.dead && (this.dragging || this.value !== this.committed);
    if (!pending) {
      this.unwatch();
      return;
    }
    if (this.observer) return;
    const view = this.doc.defaultView;
    const Observer =
      (view && view.MutationObserver) || (typeof MutationObserver === "function" ? MutationObserver : null);
    if (!Observer) return;
    this.observer = new Observer((records) => {
      if (!this.dead && (!this.attached() || this.cutBy(records))) this.abandon();
    });
    this.observer.observe(this.doc, { childList: true, subtree: true });
  }

  // Was this bar, or anything around it, removed in these records? A row
  // detached and put back within one turn is attached again by the time
  // anyone looks, but the removal is still on record.
  cutBy(records) {
    for (let i = 0; i < records.length; i++) {
      const removed = records[i].removedNodes;
      for (let j = 0; j < removed.length; j++) {
        const node = removed[j];
        if (node === this.rootEl || (node.nodeType === 1 && node.contains(this.rootEl))) return true;
      }
    }
    return false;
  }

  unwatch() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  // The bar left the document with something unwritten. That belonged to
  // the note its row showed then; the row may show another when it comes
  // back. Drop it and return to the last written (or received) value.
  abandon() {
    this.cut = true;
    this.dragging = false;
    this.repeating = false;
    this.keying = false;
    this.dropEndListeners();
    this.unwatch();
    this.value = this.committed;
    this.draw(this.value);
    this.rootEl.removeAttribute("data-active");
  }

  // ---- the component surface the app expects ------------------------------

  focus() {
    if (!this.dead) this.inputEl.focus();
  }

  // Obsidian 1.16 calls this on every property widget, without checking
  // that it is there: on each row of the Properties panel before the tab
  // moves to another file, and on a Bases cell before its row takes
  // another note. Missing, it threw, and the tab stayed on the old note. It
  // asks a widget to close its popover; the bar has none. A value not yet
  // written is seen to by the blur that follows, or dropped with the row.
  finishPopoverEdit() {}

  setValue(value) {
    if (this.dead) return;
    this.value = toValue(value);
    this.committed = this.value;
    this.draw(this.value);
    this.watch();
  }

  redraw() {
    this.draw(this.value);
  }

  // Nothing is written on the way out: by the time a widget is destroyed
  // its ctx may already belong to another note.
  destroy() {
    if (this.dead) return;
    this.dragging = false;
    this.repeating = false;
    this.endListener = null;
    this.unwatch();
    for (const [target, type, fn, options] of this.listeners) {
      target.removeEventListener(type, fn, options);
    }
    this.listeners = [];
    this.dead = true;
  }
}

module.exports = class TufteProgressPlugin extends Plugin {
  async onload() {
    this.unloaded = false;
    // Live widgets, held weakly: the app owns a widget for as long as it
    // keeps the value it rendered (a Bases cell in a pooled row included),
    // and a widget the app has let go of should simply be collected.
    this.refs = new Set();
    this.tracked = 0;
    this.byEl = new WeakMap();
    this.entry = null;
    this.ownIcon = false;
    this.rendererHook = null;
    this.factoryHooks = [];
    this.wrappedReg = null;
    this.layoutRef = null;
    this.refreshTimer = null;
    this.settings = sanitize(await this.loadData());
    // Unloaded while data.json was being read: register nothing.
    if (this.unloaded) return;
    // No property-type registry in this app: nothing to offer, no settings.
    if (!this.manager()) return;

    this.addSettingTab(new ProgressSettingTab(this.app, this));
    this.registerType();
    if (this.entry) this.watchViews();
  }

  onunload() {
    this.unloaded = true;
    this.unhookViews();
    for (const w of this.live()) w.destroy();
    if (this.refs) this.refs.clear();
    this.unregisterType();
  }

  manager() {
    const m = this.app && this.app.metadataTypeManager;
    if (!m || !m.registeredTypeWidgets || typeof m.registeredTypeWidgets !== "object") return null;
    return m;
  }

  registerType() {
    const m = this.manager();
    if (!m) return;
    // Another plugin already owns the "progress" type: leave it alone.
    if (Object.prototype.hasOwnProperty.call(m.registeredTypeWidgets, TYPE)) return;
    let icon = ICON_FALLBACK;
    if (typeof obsidian.addIcon === "function") {
      try {
        obsidian.addIcon(ICON_ID, ICON_SVG);
        icon = ICON_ID;
        this.ownIcon = true;
      } catch (e) {
        icon = ICON_FALLBACK;
      }
    }
    const plugin = this;
    this.entry = {
      type: TYPE,
      name: () => tt("Progress"),
      icon: icon,
      validate: (value) => isProgress(value),
      render: (el, value, ctx) => plugin.render(el, value, ctx)
    };
    m.registeredTypeWidgets[TYPE] = this.entry;
    this.refreshAssigned(m);
  }

  unregisterType() {
    const m = this.manager();
    if (!m || !this.entry) return;
    if (m.registeredTypeWidgets[TYPE] === this.entry) {
      delete m.registeredTypeWidgets[TYPE];
      this.refreshAssigned(m);
    }
    this.entry = null;
    if (this.ownIcon && typeof obsidian.removeIcon === "function") {
      try {
        obsidian.removeIcon(ICON_ID);
      } catch (e) {}
    }
    this.ownIcon = false;
  }

  // Open Properties panels and Bases cells redraw a property when the
  // manager announces it; announce every property assigned our type.
  refreshAssigned(m) {
    try {
      const assigned = m.assignedWidgets || {};
      if (typeof m.trigger !== "function") return;
      for (const key of Object.keys(assigned)) {
        const info = assigned[key];
        if (info && info.widget === TYPE) m.trigger("changed", key);
      }
    } catch (e) {
      console.error("Progress Property: could not refresh properties", e);
    }
  }

  render(el, value, ctx) {
    // The app re-renders a value into the same container (emptied first):
    // the widget that was there is over, whatever it was in the middle of.
    const before = this.byEl.get(el);
    if (before) before.destroy();
    const widget = new ProgressWidget(this, el, value, ctx);
    if (!this.unloaded) {
      this.byEl.set(el, widget);
      this.track(widget);
    }
    return widget;
  }

  track(widget) {
    this.refs.add(typeof WeakRef === "function" ? new WeakRef(widget) : { deref: () => widget });
    // Now and then, clear out the references whose widget is gone.
    if (++this.tracked % 256 === 0) this.live();
  }

  // The widgets still in use, dropping the references to those that are
  // not (destroyed, or collected).
  live() {
    const out = [];
    for (const ref of Array.from(this.refs || [])) {
      const w = ref.deref();
      if (!w || w.dead) this.refs.delete(ref);
      else out.push(w);
    }
    return out;
  }

  // ---- Bases cards, list and kanban: the read-only bar ----------------------

  owns() {
    const m = this.manager();
    return !!(m && this.entry && m.registeredTypeWidgets[TYPE] === this.entry);
  }

  basesViews() {
    const out = [];
    try {
      const ws = this.app.workspace;
      const leaves = ws && typeof ws.getLeavesOfType === "function" ? ws.getLeavesOfType("bases") : [];
      for (const leaf of leaves || []) {
        const view = leaf && leaf.view && leaf.view.controller && leaf.view.controller.view;
        if (view) out.push(view);
      }
    } catch (e) {}
    return out;
  }

  registrations() {
    try {
      const ip = this.app.internalPlugins;
      const bases = ip && typeof ip.getPluginById === "function" ? ip.getPluginById("bases") : null;
      const reg = bases && bases.instance && bases.instance.registrations;
      return reg && typeof reg === "object" ? reg : null;
    } catch (e) {
      return null;
    }
  }

  // The read-only renderer's prototype, from any Bases view: every view
  // builds its renderers through createRenderer(), and for a property
  // that is neither the file name nor a note's it returns the generic one.
  rendererProto(view) {
    try {
      if (!view || typeof view.createRenderer !== "function") return null;
      const doc = (view.containerEl && view.containerEl.ownerDocument) || document;
      const el = doc.createElement("div");
      const probe = view.createRenderer(STATIC_PROBE, el);
      if (!probe || probe.el !== el || probe.prop !== STATIC_PROBE) return null;
      const proto = Object.getPrototypeOf(probe);
      if (!proto || proto === Object.prototype) return null;
      if (!Object.prototype.hasOwnProperty.call(proto, "render") || typeof proto.render !== "function") return null;
      // The app's own read-only renderer also carries its formula editor; a
      // look-alike from another plugin's view is passed over.
      if (typeof proto.showFormulaEditor !== "function") return null;
      return proto;
    } catch (e) {
      return null;
    }
  }

  // Hook now if a Bases view is open; otherwise wait for the first one:
  // the view factories are wrapped, and every layout change looks again
  // (the Bases core plugin may be switched on later, which replaces its
  // registrations). Type changes are followed too, so a property given or
  // stripped of the Progress type is redrawn in the views that are open.
  watchViews() {
    const start = () => {
      if (this.unloaded || !this.owns()) return;
      const ws = this.app.workspace;
      const m = this.manager();
      if (m && typeof m.on === "function" && typeof this.registerEvent === "function") {
        try {
          this.registerEvent(
            m.on("changed", () => {
              this.tryHook();
              this.refreshViewsSoon();
            })
          );
        } catch (e) {}
      }
      this.tryHook();
      if (!this.rendererHook && ws && typeof ws.on === "function" && typeof this.registerEvent === "function") {
        try {
          this.layoutRef = ws.on("layout-change", () => this.tryHook());
          this.registerEvent(this.layoutRef);
        } catch (e) {
          this.layoutRef = null;
        }
      }
    };
    const ws = this.app.workspace;
    if (ws && typeof ws.onLayoutReady === "function") ws.onLayoutReady(start);
    else start();
  }

  tryHook() {
    if (this.unloaded || this.rendererHook || !this.owns()) return;
    for (const view of this.basesViews()) {
      if (this.hookRenderer(this.rendererProto(view))) return;
    }
    // Not yet: make sure every factory registered now is a wrapped one. The
    // Bases core plugin fills its registrations object in place when it is
    // switched on, and starts a new one when it is switched off, so both
    // the object and its entries are looked at each time.
    if (this.registrations() !== this.wrappedReg) this.unwrapFactories();
    this.wrapFactories();
  }

  stopLooking() {
    this.unwrapFactories();
    const ref = this.layoutRef;
    this.layoutRef = null;
    if (!ref) return;
    try {
      const ws = this.app.workspace;
      if (ws && typeof ws.offref === "function") ws.offref(ref);
      else if (typeof ref.off === "function") ref.off();
    } catch (e) {}
  }

  wrapFactories() {
    const reg = this.registrations();
    this.wrappedReg = reg;
    if (!reg) return;
    const plugin = this;
    for (const type of Object.keys(reg)) {
      const slot = reg[type];
      if (!slot || typeof slot.factory !== "function") continue;
      // Already wrapped (this runs again on every look).
      if (this.factoryHooks.some((h) => h.slot === slot && h.wrapped === slot.factory)) continue;
      const orig = slot.factory;
      const wrapped = function () {
        const view = orig.apply(this, arguments);
        try {
          plugin.onViewCreated(view);
        } catch (e) {}
        return view;
      };
      slot.factory = wrapped;
      this.factoryHooks.push({ slot, orig, wrapped });
    }
  }

  unwrapFactories() {
    for (const h of this.factoryHooks) {
      // Wrapped again by someone else since: leave the chain, go inert.
      if (h.slot.factory === h.wrapped) h.slot.factory = h.orig;
    }
    this.factoryHooks = [];
    this.wrappedReg = null;
  }

  onViewCreated(view) {
    if (this.unloaded || this.rendererHook) return;
    this.hookRenderer(this.rendererProto(view));
  }

  hookRenderer(proto) {
    if (!proto || this.rendererHook || this.unloaded) return false;
    const plugin = this;
    const orig = proto.render;
    const hook = { proto, orig, wrapped: null, off: false };
    hook.wrapped = function (entry) {
      const out = orig.apply(this, arguments);
      if (!hook.off) {
        try {
          plugin.decorate(this, entry, hook);
        } catch (e) {}
      }
      return out;
    };
    proto.render = hook.wrapped;
    this.rendererHook = hook;
    this.stopLooking();
    this.refreshViews();
    return true;
  }

  // After the app has drawn a value: if it is a note property typed
  // Progress holding a valid number, the bar stands in its place; if a bar
  // of ours stands where it no longer should, the app draws again.
  decorate(renderer, entry, hook) {
    const el = renderer && renderer.el;
    if (!el || !entry || typeof el.querySelector !== "function") return;
    let want = null;
    let name = null;
    const prop = renderer.prop;
    if (typeof prop === "string" && prop.indexOf("note.") === 0 && this.owns()) {
      name = prop.slice(5);
      const m = this.manager();
      if (typeof m.getAssignedWidget === "function" && m.getAssignedWidget(name) === TYPE) {
        const raw = typeof entry.getRawProperty === "function" ? entry.getRawProperty(name) : undefined;
        if (isProgress(raw)) want = raw;
      }
    }
    let have = null;
    for (const child of Array.from(el.children || [])) {
      if (child.classList.contains("tufte-progress") && child.classList.contains(STATIC_CLASS)) have = child;
    }
    if (want == null) {
      if (have) {
        // Forget what the renderer thinks it has drawn; it draws afresh.
        renderer.value = null;
        hook.orig.call(renderer, entry);
      }
      return;
    }
    const step = this.settings.step;
    if (
      have &&
      el.childNodes.length === 1 &&
      have.getAttribute("data-value") === String(want) &&
      have.getAttribute("data-step") === String(step)
    ) {
      return;
    }
    while (el.firstChild) el.removeChild(el.firstChild);
    el.appendChild(buildStatic(el.ownerDocument, want, step, name));
  }

  // Every document the app has a window on.
  allDocs() {
    const docs = new Set();
    try {
      docs.add(document);
      const ws = this.app.workspace;
      if (ws && typeof ws.iterateAllLeaves === "function") {
        ws.iterateAllLeaves((leaf) => {
          const el = leaf && leaf.view && leaf.view.containerEl;
          if (el && el.ownerDocument) docs.add(el.ownerDocument);
        });
      }
    } catch (e) {}
    return docs;
  }

  // The bars standing in the documents, whoever drew the view they are in.
  // A base embedded in a note has no leaf of its own and cannot be asked
  // to redraw; its bars are put right in place: taken out where the
  // property is no longer typed Progress (or the module is leaving),
  // rebuilt where the milestones changed.
  sweepStatic(leaving) {
    const m = this.manager();
    const step = this.settings.step;
    const owns = !leaving && this.owns();
    for (const doc of this.allDocs()) {
      let bars = [];
      try {
        bars = Array.from(doc.querySelectorAll(".tufte-progress." + STATIC_CLASS));
      } catch (e) {}
      for (const bar of bars) {
        const host = bar.parentNode;
        if (!host) continue;
        const value = Number(bar.getAttribute("data-value"));
        const name = bar.getAttribute("data-name");
        const typed =
          owns && name != null && typeof m.getAssignedWidget === "function" && m.getAssignedWidget(name) === TYPE;
        if (!typed || !isProgress(value)) {
          // The plain number the app would show; its renderer does not
          // draw again until the value changes.
          host.textContent = bar.getAttribute("data-value") || "";
        } else if (bar.getAttribute("data-step") !== String(step)) {
          host.replaceChild(buildStatic(doc, value, step, name), bar);
        }
      }
    }
  }

  // Ask the open Bases views to go over their rows again; the wrapped
  // renderer then puts each bar in (or takes it out, or redraws its dots).
  refreshViews() {
    if (!this.rendererHook) return;
    for (const view of this.basesViews()) {
      try {
        if (typeof view.updateVirtualDisplay === "function") view.updateVirtualDisplay();
      } catch (e) {}
    }
    this.sweepStatic(false);
  }

  refreshViewsSoon() {
    if (this.refreshTimer || this.unloaded) return;
    this.refreshTimer = setTimeout(() => {
      this.refreshTimer = null;
      if (!this.unloaded) this.refreshViews();
    }, 50);
  }

  unhookViews() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    this.stopLooking();
    const hook = this.rendererHook;
    this.rendererHook = null;
    if (!hook) return;
    hook.off = true;
    // Wrapped again by someone else since: leave the chain, stay inert.
    if (hook.proto.render === hook.wrapped) hook.proto.render = hook.orig;
    this.sweepStatic(true);
  }

  async setSetting(key, value) {
    this.settings = sanitize(Object.assign({}, this.settings, { [key]: value }));
    for (const w of this.live()) w.redraw();
    this.refreshViews();
    try {
      await this.saveData({ step: this.settings.step, snap: this.settings.snap });
    } catch (e) {
      console.error("Progress Property: could not save", e);
    }
  }
};

class ProgressSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const containerEl = this.containerEl;
    const plugin = this.plugin;
    containerEl.empty();

    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: tt(
        "Set a property's type to Progress to turn its number into a bar. The value is stored " +
          "as a number from 0 to 100."
      )
    });

    new Setting(containerEl)
      .setName(tt("Milestones"))
      .setDesc(tt("A dot marks each milestone on the bar."))
      .addDropdown((dd) =>
        dd
          .addOption("25", tt("Every 25%"))
          .addOption("20", tt("Every 20%"))
          .addOption("10", tt("Every 10%"))
          .setValue(String(plugin.settings.step))
          .onChange((v) => plugin.setSetting("step", Number(v)))
      );

    new Setting(containerEl)
      .setName(tt("Snap to milestones"))
      .setDesc(tt("While you drag, the bar catches on a milestone when it comes close."))
      .addToggle((t) =>
        t.setValue(plugin.settings.snap).onChange((v) => plugin.setSetting("snap", !!v))
      );
  }
}
