const obsidian = require("obsidian");
const { Plugin, PluginSettingTab, Setting, Modal, Notice } = obsidian;

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-explorer.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN explorer
var TUFTE_L10N = {
  "Pin to top": { "zh": "置顶", "ja": "上部にピン留め", "ko": "맨 위에 고정", "fr": "Épingler en haut", "it": "Appunta in alto", "es": "Fijar arriba", "zh-tw": "釘選至頂端", "de": "Oben anheften", "pt": "Fixar no topo", "ru": "Закрепить вверху", "uk": "Закріпити вгорі", "pl": "Przypnij na górze", "nl": "Bovenaan vastzetten", "tr": "En üste iğnele", "pt-br": "Fixar no topo", "cs": "Připnout nahoru", "sk": "Pripnúť navrch", "da": "Fastgør øverst", "ar": "تثبيت في الأعلى", "sr": "Прикачи на врх", "bn": "শীর্ষে পিন করুন", "ca": "Fixa a dalt", "el": "Καρφίτσωμα στην κορυφή", "ro": "Fixează sus", "sv": "Fäst överst", "fi": "Kiinnitä ylimmäksi", "hu": "Rögzítés felülre", "sq": "Ngulit në krye", "no": "Fest øverst", "lv": "Piespraust augšā", "vi": "Ghim lên đầu", "he": "הצמדה למעלה", "ms": "Semat di atas", "id": "Sematkan di atas", "fa": "سنجاق‌کردن در بالا", "be": "Замацаваць уверсе", "ne": "माथि पिन गर्नुहोस्", "th": "ปักหมุดไว้บนสุด", "uz": "Tepaga qadash", "am": "ወደ ላይ ፒን አድርግ", "sa": "शीर्षे कीलयतु", "ga": "Bioráin ag an mbarr", "ka": "ზემოთ მიმაგრება", "kh": "ខ្ទាស់នៅខាងលើ" },
  "Unpin": { "zh": "取消置顶", "ja": "ピンの解除", "ko": "고정 해제", "fr": "Désépingler", "it": "Rilascia", "es": "Desfijar", "zh-tw": "取消釘選", "de": "Anheftung aufheben", "pt": "Desafixar", "ru": "Открепить", "uk": "Відкріпити", "pl": "Odepnij", "nl": "Losmaken", "tr": "İğneyi kaldır", "pt-br": "Desafixar", "cs": "Odepnout", "sk": "Odopnúť", "da": "Frigør", "ar": "إلغاء التثبيت", "sr": "Откачи", "bn": "পিন খুলুন", "ca": "Desfixa", "el": "Ξεκαρφίτσωμα", "ro": "Anulează fixarea", "sv": "Lossa", "fi": "Irrota kiinnitys", "hu": "Rögzítés feloldása", "sq": "Çgozhdo", "no": "Løsne", "lv": "Atspraust", "vi": "Bỏ ghim", "he": "ביטול הצמדה", "ms": "Nyahsemat", "id": "Lepas semat", "fa": "برداشتن سنجاق", "be": "Адмацаваць", "ne": "अनपिन गर्नुहोस्", "th": "ถอดหมุด", "uz": "Qadashni bekor qilish", "am": "ንቀል", "sa": "कीलनं निवारयतु", "ga": "Díbhioráin", "ka": "მიმაგრების მოხსნა", "kh": "ដកខ្ទាស់" },
  "Set icon…": { "zh": "设置图标…", "ja": "アイコンを設定…", "ko": "아이콘 설정…", "fr": "Définir l'icône…", "it": "Imposta icona…", "es": "Asignar icono…", "zh-tw": "設定圖示…", "de": "Symbol festlegen …", "pt": "Definir ícone…", "ru": "Задать иконку…", "uk": "Задати іконку…", "pl": "Ustaw ikonkę…", "nl": "Icoon instellen…", "tr": "Simge ayarla…", "pt-br": "Definir ícone…", "cs": "Nastavit ikonu…", "sk": "Nastaviť ikonu…", "da": "Angiv ikon …", "ar": "تعيين أيقونة…", "sr": "Постави икону…", "bn": "আইকন সেট করুন…", "ca": "Defineix la icona…", "el": "Ορισμός εικονιδίου…", "ro": "Setează pictograma…", "sv": "Ange ikon …", "fi": "Aseta kuvake…", "hu": "Ikon beállítása…", "sq": "Cakto ikonën…", "no": "Angi ikon…", "lv": "Iestatīt ikonu…", "vi": "Đặt biểu tượng…", "he": "הגדרת סמל…", "ms": "Tetapkan ikon…", "id": "Atur ikon…", "fa": "تعیین نماد…", "be": "Задаць значок…", "ne": "आइकन सेट गर्नुहोस्…", "th": "ตั้งไอคอน…", "uz": "Ikonka belgilash…", "am": "አይኮን አዘጋጅ…", "sa": "चित्रकं निर्धारयतु…", "ga": "Socraigh deilbhín…", "ka": "ხატულის დაყენება…", "kh": "កំណត់រូបតំណាង…" },
  "Remove icon": { "zh": "移除图标", "ja": "アイコンを削除", "ko": "아이콘 제거", "fr": "Retirer l'icône", "it": "Rimuovi icona", "es": "Quitar icono", "zh-tw": "移除圖示", "de": "Symbol entfernen", "pt": "Remover ícone", "ru": "Удалить иконку", "uk": "Видалити іконку", "pl": "Usuń ikonkę", "nl": "Icoon verwijderen", "tr": "Simgeyi kaldır", "pt-br": "Remover ícone", "cs": "Odstranit ikonu", "sk": "Odstrániť ikonu", "da": "Fjern ikon", "ar": "إزالة الأيقونة", "sr": "Уклони икону", "bn": "আইকন সরান", "ca": "Treu la icona", "el": "Αφαίρεση εικονιδίου", "ro": "Elimină pictograma", "sv": "Ta bort ikon", "fi": "Poista kuvake", "hu": "Ikon eltávolítása", "sq": "Hiq ikonën", "no": "Fjern ikon", "lv": "Noņemt ikonu", "vi": "Xóa biểu tượng", "he": "הסרת סמל", "ms": "Alih keluar ikon", "id": "Hapus ikon", "fa": "حذف نماد", "be": "Выдаліць значок", "ne": "आइकन हटाउनुहोस्", "th": "ลบไอคอน", "uz": "Ikonkani olib tashlash", "am": "አይኮኑን አስወግድ", "sa": "चित्रकं निष्कासयतु", "ga": "Bain an deilbhín", "ka": "ხატულის წაშლა", "kh": "ដករូបតំណាងចេញ" },
  "Pin or unpin the current file": { "zh": "置顶或取消置顶当前文件", "ja": "現在のファイルをピン留め、またはピンを解除", "ko": "현재 파일 고정 또는 고정 해제", "fr": "Épingler ou désépingler le fichier actuel", "it": "Appunta o rilascia il file corrente", "es": "Fijar o desfijar el archivo actual", "zh-tw": "釘選或取消釘選目前檔案", "de": "Aktuelle Datei anheften oder Anheftung aufheben", "pt": "Fixar ou desafixar o ficheiro atual", "ru": "Закрепить или открепить текущий файл", "uk": "Закріпити або відкріпити поточний файл", "pl": "Przypnij lub odepnij bieżący plik", "nl": "Huidig bestand vastzetten of losmaken", "tr": "Geçerli dosyayı iğnele veya iğneyi kaldır", "pt-br": "Fixar ou desafixar o arquivo atual", "cs": "Připnout nebo odepnout aktuální soubor", "sk": "Pripnúť alebo odopnúť aktuálny súbor", "da": "Fastgør eller frigør den aktuelle fil", "ar": "تثبيت الملف الحالي أو إلغاء تثبيته", "sr": "Прикачи или откачи тренутни фајл", "bn": "বর্তমান ফাইল পিন বা পিন খুলুন", "ca": "Fixa o desfixa el fitxer actual", "el": "Καρφίτσωμα ή ξεκαρφίτσωμα του τρέχοντος αρχείου", "ro": "Fixează sau anulează fixarea fișierului curent", "sv": "Fäst eller lossa den aktuella filen", "fi": "Kiinnitä nykyinen tiedosto tai irrota sen kiinnitys", "hu": "Az aktuális fájl rögzítése vagy a rögzítés feloldása", "sq": "Ngulit ose çgozhdo skedarin aktual", "no": "Fest eller løsne gjeldende fil", "lv": "Piespraust vai atspraust pašreizējo failu", "vi": "Ghim hoặc bỏ ghim tệp hiện tại", "he": "הצמדה או ביטול הצמדה של הקובץ הנוכחי", "ms": "Semat atau nyahsemat fail semasa", "id": "Sematkan atau lepas semat berkas saat ini", "fa": "سنجاق‌کردن یا برداشتن سنجاق فایل کنونی", "be": "Замацаваць або адмацаваць бягучы файл", "ne": "हालको फाइल पिन वा अनपिन गर्नुहोस्", "th": "ปักหมุดหรือถอดหมุดไฟล์ปัจจุบัน", "uz": "Joriy faylni qadash yoki qadashni bekor qilish", "am": "የአሁኑን ፋይል ፒን አድርግ ወይም ንቀል", "sa": "वर्तमानसञ्चयस्य कीलनं निवारणं वा", "ga": "Bioráin nó díbhioráin an comhad reatha", "ka": "მიმდინარე ფაილის მიმაგრება ან მოხსნა", "kh": "ខ្ទាស់ ឬដកខ្ទាស់ឯកសារបច្ចុប្បន្ន" },
  "Set icon for the current file": { "zh": "为当前文件设置图标", "ja": "現在のファイルにアイコンを設定", "ko": "현재 파일의 아이콘 설정", "fr": "Définir l'icône du fichier actuel", "it": "Imposta icona per il file corrente", "es": "Asignar icono al archivo actual", "zh-tw": "為目前檔案設定圖示", "de": "Symbol für aktuelle Datei festlegen", "pt": "Definir ícone para o ficheiro atual", "ru": "Задать иконку для текущего файла", "uk": "Задати іконку для поточного файлу", "pl": "Ustaw ikonkę bieżącego pliku", "nl": "Icoon voor huidig bestand instellen", "tr": "Geçerli dosya için simge ayarla", "pt-br": "Definir ícone para o arquivo atual", "cs": "Nastavit ikonu aktuálního souboru", "sk": "Nastaviť ikonu aktuálneho súboru", "da": "Angiv ikon for den aktuelle fil", "ar": "تعيين أيقونة للملف الحالي", "sr": "Постави икону за тренутни фајл", "bn": "বর্তমান ফাইলের জন্য আইকন সেট করুন", "ca": "Defineix la icona del fitxer actual", "el": "Ορισμός εικονιδίου για το τρέχον αρχείο", "ro": "Setează pictograma fișierului curent", "sv": "Ange ikon för den aktuella filen", "fi": "Aseta kuvake nykyiselle tiedostolle", "hu": "Ikon beállítása az aktuális fájlhoz", "sq": "Cakto ikonën për skedarin aktual", "no": "Angi ikon for gjeldende fil", "lv": "Iestatīt ikonu pašreizējam failam", "vi": "Đặt biểu tượng cho tệp hiện tại", "he": "הגדרת סמל לקובץ הנוכחי", "ms": "Tetapkan ikon untuk fail semasa", "id": "Atur ikon untuk berkas saat ini", "fa": "تعیین نماد برای فایل کنونی", "be": "Задаць значок для бягучага файла", "ne": "हालको फाइलका लागि आइकन सेट गर्नुहोस्", "th": "ตั้งไอคอนให้ไฟล์ปัจจุบัน", "uz": "Joriy fayl uchun ikonka belgilash", "am": "ለአሁኑ ፋይል አይኮን አዘጋጅ", "sa": "वर्तमानसञ्चयाय चित्रकं निर्धारयतु", "ga": "Socraigh deilbhín don chomhad reatha", "ka": "მიმდინარე ფაილისთვის ხატულის დაყენება", "kh": "កំណត់រូបតំណាងសម្រាប់ឯកសារបច្ចុប្បន្ន" },
  "Search icons, or type an emoji": { "zh": "搜索图标，或输入表情符号", "ja": "アイコンを検索、または絵文字を入力", "ko": "아이콘 검색 또는 이모지 입력", "fr": "Rechercher une icône, ou saisir un emoji", "it": "Cerca icone, o digita un'emoji", "es": "Busca iconos o escribe un emoji", "zh-tw": "搜尋圖示，或輸入表情符號", "de": "Symbole suchen oder ein Emoji eingeben", "pt": "Pesquise ícones ou escreva um emoji", "ru": "Поиск иконок или введите эмодзи", "uk": "Шукайте іконки або введіть емодзі", "pl": "Szukaj ikonek lub wpisz emoji", "nl": "Zoek iconen of typ een emoji", "tr": "Simge arayın veya bir emoji yazın", "pt-br": "Pesquise ícones ou digite um emoji", "cs": "Hledat ikony nebo napsat emoji", "sk": "Hľadať ikony alebo napísať emoji", "da": "Søg efter ikoner, eller skriv en emoji", "ar": "ابحث عن الأيقونات، أو اكتب رمزًا تعبيريًا", "sr": "Претражите иконе или унесите емоџи", "bn": "আইকন খুঁজুন, অথবা একটি ইমোজি লিখুন", "ca": "Cerca icones o escriu un emoji", "el": "Αναζητήστε εικονίδια ή πληκτρολογήστε ένα emoji", "ro": "Căutați pictograme sau tastați un emoji", "sv": "Sök ikoner eller skriv en emoji", "fi": "Hae kuvakkeita tai kirjoita emoji", "hu": "Ikonok keresése, vagy írjon be egy emojit", "sq": "Kërko ikona ose shkruaj një emoji", "no": "Søk etter ikoner, eller skriv inn en emoji", "lv": "Meklējiet ikonas vai ierakstiet emocijzīmi", "vi": "Tìm biểu tượng, hoặc gõ một emoji", "he": "חיפוש סמלים, או הקלדת אמוג'י", "ms": "Cari ikon, atau taip emoji", "id": "Cari ikon, atau ketik emoji", "fa": "نمادها را جست‌وجو کنید یا یک ایموجی بنویسید", "be": "Шукайце значкі або ўвядзіце эмодзі", "ne": "आइकन खोज्नुहोस्, वा इमोजी टाइप गर्नुहोस्", "th": "ค้นหาไอคอน หรือพิมพ์อีโมจิ", "uz": "Ikonkalarni qidiring yoki emoji kiriting", "am": "አይኮኖችን ይፈልጉ፣ ወይም ኢሞጂ ይተይቡ", "sa": "चित्रकाणि अन्विष्यतु, अथवा इमोजी लिखतु", "ga": "Cuardaigh deilbhíní, nó clóscríobh emoji", "ka": "მოძებნეთ ხატულები ან აკრიფეთ ემოჯი", "kh": "ស្វែងរករូបតំណាង ឬវាយអេម៉ូជិ" },
  "Icon color": { "zh": "图标颜色", "ja": "アイコンの色", "ko": "아이콘 색상", "fr": "Couleur de l'icône", "it": "Colore dell'icona", "es": "Color del icono", "zh-tw": "圖示顏色", "de": "Symbolfarbe", "pt": "Cor do ícone", "ru": "Цвет иконки", "uk": "Колір іконки", "pl": "Kolor ikonki", "nl": "Icoonkleur", "tr": "Simge rengi", "pt-br": "Cor do ícone", "cs": "Barva ikony", "sk": "Farba ikony", "da": "Ikonfarve", "ar": "لون الأيقونة", "sr": "Боја иконе", "bn": "আইকনের রঙ", "ca": "Color de la icona", "el": "Χρώμα εικονιδίου", "ro": "Culoarea pictogramei", "sv": "Ikonfärg", "fi": "Kuvakkeen väri", "hu": "Ikon színe", "sq": "Ngjyra e ikonës", "no": "Ikonfarge", "lv": "Ikonas krāsa", "vi": "Màu biểu tượng", "he": "צבע הסמל", "ms": "Warna ikon", "id": "Warna ikon", "fa": "رنگ نماد", "be": "Колер значка", "ne": "आइकनको रङ", "th": "สีไอคอน", "uz": "Ikonka rangi", "am": "የአይኮን ቀለም", "sa": "चित्रकवर्णः", "ga": "Dath an deilbhín", "ka": "ხატულის ფერი", "kh": "ពណ៌រូបតំណាង" },
  "Default": { "zh": "默认", "ja": "既定", "ko": "기본값", "fr": "Par défaut", "it": "Predefinito", "es": "Predeterminado", "zh-tw": "預設", "de": "Standard", "pt": "Predefinição", "ru": "По умолчанию", "uk": "Типовий", "pl": "Domyślny", "nl": "Standaard", "tr": "Varsayılan", "pt-br": "Padrão", "cs": "Výchozí", "sk": "Predvolená", "da": "Standard", "ar": "الافتراضي", "sr": "Подразумевано", "bn": "ডিফল্ট", "ca": "Per defecte", "el": "Προεπιλογή", "ro": "Implicit", "sv": "Standard", "fi": "Oletus", "hu": "Alapértelmezett", "sq": "Parazgjedhje", "no": "Standard", "lv": "Noklusējuma", "vi": "Mặc định", "he": "ברירת מחדל", "ms": "Lalai", "id": "Default", "fa": "پیش‌فرض", "be": "Прадвызначаны", "ne": "पूर्वनिर्धारित", "th": "ค่าเริ่มต้น", "uz": "Standart", "am": "ነባሪ", "sa": "पूर्वनिर्धारितम्", "ga": "Réamhshocrú", "ka": "ნაგულისხმევი", "kh": "លំនាំដើម" },
  "Custom color": { "zh": "自定义颜色", "ja": "カスタムカラー", "ko": "사용자 지정 색상", "fr": "Couleur personnalisée", "it": "Colore personalizzato", "es": "Color personalizado", "zh-tw": "自訂顏色", "de": "Eigene Farbe", "pt": "Cor personalizada", "ru": "Свой цвет", "uk": "Власний колір", "pl": "Kolor niestandardowy", "nl": "Aangepaste kleur", "tr": "Özel renk", "pt-br": "Cor personalizada", "cs": "Vlastní barva", "sk": "Vlastná farba", "da": "Tilpasset farve", "ar": "لون مخصّص", "sr": "Прилагођена боја", "bn": "কাস্টম রঙ", "ca": "Color personalitzat", "el": "Προσαρμοσμένο χρώμα", "ro": "Culoare personalizată", "sv": "Anpassad färg", "fi": "Mukautettu väri", "hu": "Egyéni szín", "sq": "Ngjyrë e personalizuar", "no": "Egendefinert farge", "lv": "Pielāgota krāsa", "vi": "Màu tùy chỉnh", "he": "צבע מותאם אישית", "ms": "Warna tersuai", "id": "Warna kustom", "fa": "رنگ سفارشی", "be": "Свой колер", "ne": "अनुकूलन रङ", "th": "สีแบบกำหนดเอง", "uz": "Maxsus rang", "am": "ብጁ ቀለም", "sa": "स्वेच्छावर्णः", "ga": "Dath saincheaptha", "ka": "მორგებული ფერი", "kh": "ពណ៌ផ្ទាល់ខ្លួន" },
  "Red": { "zh": "红色", "ja": "赤", "ko": "빨강", "fr": "Rouge", "it": "Rosso", "es": "Rojo", "zh-tw": "紅色", "de": "Rot", "pt": "Vermelho", "ru": "Красный", "uk": "Червоний", "pl": "Czerwony", "nl": "Rood", "tr": "Kırmızı", "pt-br": "Vermelho", "cs": "Červená", "sk": "Červená", "da": "Rød", "ar": "أحمر", "sr": "Црвена", "bn": "লাল", "ca": "Vermell", "el": "Κόκκινο", "ro": "Roșu", "sv": "Röd", "fi": "Punainen", "hu": "Piros", "sq": "E kuqe", "no": "Rød", "lv": "Sarkana", "vi": "Đỏ", "he": "אדום", "ms": "Merah", "id": "Merah", "fa": "قرمز", "be": "Чырвоны", "ne": "रातो", "th": "แดง", "uz": "Qizil", "am": "ቀይ", "sa": "रक्तः", "ga": "Dearg", "ka": "წითელი", "kh": "ក្រហម" },
  "Orange": { "zh": "橙色", "ja": "オレンジ", "ko": "주황", "fr": "Orange", "it": "Arancione", "es": "Naranja", "zh-tw": "橙色", "de": "Orange", "pt": "Laranja", "ru": "Оранжевый", "uk": "Помаранчевий", "pl": "Pomarańczowy", "nl": "Oranje", "tr": "Turuncu", "pt-br": "Laranja", "cs": "Oranžová", "sk": "Oranžová", "da": "Orange", "ar": "برتقالي", "sr": "Наранџаста", "bn": "কমলা", "ca": "Taronja", "el": "Πορτοκαλί", "ro": "Portocaliu", "sv": "Orange", "fi": "Oranssi", "hu": "Narancs", "sq": "Portokalli", "no": "Oransje", "lv": "Oranža", "vi": "Cam", "he": "כתום", "ms": "Jingga", "id": "Oranye", "fa": "نارنجی", "be": "Аранжавы", "ne": "सुन्तला", "th": "ส้ม", "uz": "To'q sariq", "am": "ብርቱካናማ", "sa": "नारङ्गः", "ga": "Oráiste", "ka": "ნარინჯისფერი", "kh": "ទឹកក្រូច" },
  "Yellow": { "zh": "黄色", "ja": "黄", "ko": "노랑", "fr": "Jaune", "it": "Giallo", "es": "Amarillo", "zh-tw": "黃色", "de": "Gelb", "pt": "Amarelo", "ru": "Жёлтый", "uk": "Жовтий", "pl": "Żółty", "nl": "Geel", "tr": "Sarı", "pt-br": "Amarelo", "cs": "Žlutá", "sk": "Žltá", "da": "Gul", "ar": "أصفر", "sr": "Жута", "bn": "হলুদ", "ca": "Groc", "el": "Κίτρινο", "ro": "Galben", "sv": "Gul", "fi": "Keltainen", "hu": "Sárga", "sq": "E verdhë", "no": "Gul", "lv": "Dzeltena", "vi": "Vàng", "he": "צהוב", "ms": "Kuning", "id": "Kuning", "fa": "زرد", "be": "Жоўты", "ne": "पहेँलो", "th": "เหลือง", "uz": "Sariq", "am": "ቢጫ", "sa": "पीतः", "ga": "Buí", "ka": "ყვითელი", "kh": "លឿង" },
  "Green": { "zh": "绿色", "ja": "緑", "ko": "초록", "fr": "Vert", "it": "Verde", "es": "Verde", "zh-tw": "綠色", "de": "Grün", "pt": "Verde", "ru": "Зелёный", "uk": "Зелений", "pl": "Zielony", "nl": "Groen", "tr": "Yeşil", "pt-br": "Verde", "cs": "Zelená", "sk": "Zelená", "da": "Grøn", "ar": "أخضر", "sr": "Зелена", "bn": "সবুজ", "ca": "Verd", "el": "Πράσινο", "ro": "Verde", "sv": "Grön", "fi": "Vihreä", "hu": "Zöld", "sq": "E gjelbër", "no": "Grønn", "lv": "Zaļa", "vi": "Xanh lá", "he": "ירוק", "ms": "Hijau", "id": "Hijau", "fa": "سبز", "be": "Зялёны", "ne": "हरियो", "th": "เขียว", "uz": "Yashil", "am": "አረንጓዴ", "sa": "हरितः", "ga": "Glas", "ka": "მწვანე", "kh": "បៃតង" },
  "Aqua": { "zh": "青色", "ja": "青緑", "ko": "청록", "fr": "Turquoise", "it": "Acquamarina", "es": "Aguamarina", "zh-tw": "青色", "de": "Türkis", "pt": "Água-marinha", "ru": "Бирюзовый", "uk": "Бірюзовий", "pl": "Turkusowy", "nl": "Turkoois", "tr": "Camgöbeği", "pt-br": "Água-marinha", "cs": "Tyrkysová", "sk": "Tyrkysová", "da": "Turkis", "ar": "فيروزي", "sr": "Тиркизна", "bn": "নীলচে সবুজ", "ca": "Aiguamarina", "el": "Γαλαζοπράσινο", "ro": "Turcoaz", "sv": "Turkos", "fi": "Turkoosi", "hu": "Türkiz", "sq": "Bruz", "no": "Blågrønn", "lv": "Tirkīza", "vi": "Xanh ngọc", "he": "טורקיז", "ms": "Hijau kebiruan", "id": "Hijau toska", "fa": "فیروزه‌ای", "be": "Бірузовы", "ne": "नीलो-हरियो", "th": "เขียวน้ำทะเล", "uz": "Feruza", "am": "ሰማያዊ አረንጓዴ", "sa": "नीलहरितः", "ga": "Turcaid", "ka": "ფირუზისფერი", "kh": "ខៀវបៃតង" },
  "Blue": { "zh": "蓝色", "ja": "青", "ko": "파랑", "fr": "Bleu", "it": "Blu", "es": "Azul", "zh-tw": "藍色", "de": "Blau", "pt": "Azul", "ru": "Синий", "uk": "Синій", "pl": "Niebieski", "nl": "Blauw", "tr": "Mavi", "pt-br": "Azul", "cs": "Modrá", "sk": "Modrá", "da": "Blå", "ar": "أزرق", "sr": "Плава", "bn": "নীল", "ca": "Blau", "el": "Μπλε", "ro": "Albastru", "sv": "Blå", "fi": "Sininen", "hu": "Kék", "sq": "Blu", "no": "Blå", "lv": "Zila", "vi": "Xanh dương", "he": "כחול", "ms": "Biru", "id": "Biru", "fa": "آبی", "be": "Сіні", "ne": "नीलो", "th": "น้ำเงิน", "uz": "Ko'k", "am": "ሰማያዊ", "sa": "नीलः", "ga": "Gorm", "ka": "ლურჯი", "kh": "ខៀវ" },
  "Purple": { "zh": "紫色", "ja": "紫", "ko": "보라", "fr": "Violet", "it": "Viola", "es": "Morado", "zh-tw": "紫色", "de": "Violett", "pt": "Roxo", "ru": "Фиолетовый", "uk": "Фіолетовий", "pl": "Fioletowy", "nl": "Paars", "tr": "Mor", "pt-br": "Roxo", "cs": "Fialová", "sk": "Fialová", "da": "Lilla", "ar": "بنفسجي", "sr": "Љубичаста", "bn": "বেগুনি", "ca": "Lila", "el": "Μωβ", "ro": "Violet", "sv": "Lila", "fi": "Violetti", "hu": "Lila", "sq": "Vjollcë", "no": "Lilla", "lv": "Violeta", "vi": "Tím", "he": "סגול", "ms": "Ungu", "id": "Ungu", "fa": "بنفش", "be": "Фіялетавы", "ne": "बैजनी", "th": "ม่วง", "uz": "Binafsha", "am": "ሐምራዊ", "sa": "नीललोहितः", "ga": "Corcra", "ka": "იისფერი", "kh": "ស្វាយ" },
  "Pin files and folders to the top of their folder in the file explorer, and give any item an icon and a color. Right-click an item in the file explorer to begin. Pinned items are set one size larger, and a gap follows them.": { "zh": "将文件和文件夹置顶于文件列表中其所属文件夹的最上方，并可为任意项目设置图标与颜色。在文件列表中右键单击一个项目即可开始。置顶项目的字号大一级，其后留出一段空白。", "ja": "ファイルやフォルダを、ファイルエクスプローラでそれぞれのフォルダの先頭にピン留めし、どの項目にもアイコンと色を付けられます。ファイルエクスプローラで項目を右クリックして始めてください。ピン留めした項目は一段大きなサイズで組まれ、その後に余白が入ります。", "ko": "파일 탐색기에서 파일과 폴더를 해당 폴더의 맨 위에 고정하고, 어떤 항목에든 아이콘과 색상을 지정합니다. 시작하려면 파일 탐색기에서 항목을 마우스 오른쪽 버튼으로 클릭하세요. 고정된 항목은 한 단계 큰 크기로 조판되며, 그 뒤에 여백이 이어집니다.", "fr": "Épinglez fichiers et dossiers en tête de leur dossier dans l'explorateur de fichiers, et donnez à tout élément une icône et une couleur. Pour commencer, faites un clic droit sur un élément de l'explorateur de fichiers. Les éléments épinglés sont composés un corps au-dessus, et un blanc les suit.", "it": "Appunta file e cartelle in cima alla loro cartella in Esplora file, e assegna a qualsiasi elemento un'icona e un colore. Per cominciare, fai clic destro su un elemento in Esplora file. Gli elementi appuntati sono composti in un corpo più grande, e sono seguiti da uno spazio bianco.", "es": "Fija archivos y carpetas en la parte superior de su carpeta en el explorador de archivos, y asigna a cualquier elemento un icono y un color. Para empezar, haz clic derecho en un elemento del explorador de archivos. Los elementos fijados se componen un cuerpo mayor, y los sigue un espacio en blanco.", "zh-tw": "將檔案與資料夾釘選在檔案瀏覽器中其所屬資料夾的最上方，並可為任何項目設定圖示與顏色。在檔案瀏覽器中以右鍵點按項目即可開始。釘選項目的字級大一級，其後留出一段空白。", "de": "Heftet Dateien und Ordner im Dateiexplorer oben in ihrem Ordner an und gibt jedem Eintrag ein Symbol und eine Farbe. Zum Beginnen einen Eintrag im Dateiexplorer mit der rechten Maustaste anklicken. Angeheftete Einträge werden einen Grad größer gesetzt, und ihnen folgt ein Abstand.", "pt": "Fixe ficheiros e pastas no topo da respetiva pasta no explorador de ficheiros, e atribua a qualquer item um ícone e uma cor. Para começar, clique com o botão direito num item do explorador de ficheiros. Os itens fixados são compostos num corpo acima, e seguidos de um espaço em branco.", "ru": "Закрепляйте файлы и папки в начале их папки в файловом менеджере и назначайте любому элементу иконку и цвет. Чтобы начать, щёлкните элемент в файловом менеджере правой кнопкой мыши. Закреплённые элементы набираются на один кегль крупнее, а после них следует отбивка.", "uk": "Закріплюйте файли й папки на початку їхньої папки у файловому менеджері та призначайте будь-якому елементу іконку й колір. Щоб почати, клацніть елемент у файловому менеджері правою кнопкою миші. Закріплені елементи набираються на один кегль більшими, а після них іде відбивка.", "pl": "Przypinaj pliki i foldery na górze ich folderu w eksploratorze plików i nadawaj dowolnemu elementowi ikonkę oraz kolor. Aby zacząć, kliknij element prawym przyciskiem myszy w eksploratorze plików. Przypięte elementy są składane o stopień większym krojem, a po nich następuje odstęp.", "nl": "Zet bestanden en mappen in de verkenner bovenaan hun map vast, en geef elk item een icoon en een kleur. Klik met de rechtermuisknop op een item in de verkenner om te beginnen. Vastgezette items worden een korps groter gezet, en worden gevolgd door witruimte.", "tr": "Dosya Gezgini'nde dosya ve klasörleri bulundukları klasörün en üstüne iğneleyin ve her öğeye bir simge ile bir renk verin. Başlamak için Dosya Gezgini'nde bir öğeye sağ tıklayın. İğnelenmiş öğeler bir boy büyük dizilir; ardından bir boşluk gelir.", "pt-br": "Fixe arquivos e pastas no topo da pasta deles no explorador de arquivos, e dê a qualquer item um ícone e uma cor. Para começar, clique com o botão direito em um item do explorador de arquivos. Os itens fixados são compostos um corpo acima, e seguidos de um espaço em branco.", "cs": "Připněte soubory a složky na začátek jejich složky v průzkumníku souborů a dejte libovolné položce ikonu a barvu. Začněte kliknutím pravým tlačítkem na položku v průzkumníku souborů. Připnuté položky se sázejí o stupeň větší a následuje za nimi mezera.", "sk": "Pripnite súbory a priečinky na začiatok ich priečinka v prieskumníkovi súborov a dajte ľubovoľnej položke ikonu a farbu. Začnite kliknutím pravým tlačidlom na položku v prieskumníkovi súborov. Pripnuté položky sa sádžu o stupeň väčšie a nasleduje za nimi medzera.", "da": "Fastgør filer og mapper øverst i deres mappe i filstifinderen, og giv ethvert element et ikon og en farve. Højreklik på et element i filstifinderen for at begynde. Fastgjorte elementer sættes én grad større, og et mellemrum følger efter dem.", "ar": "ثبّت الملفات والمجلدات في أعلى مجلدها في مستكشف الملفات، وامنح أي عنصر أيقونة ولونًا. للبدء، انقر بزر الفأرة الأيمن على عنصر في مستكشف الملفات. تُصَفّ العناصر المثبّتة بحجم أكبر بدرجة واحدة، وتليها مسافة فارغة.", "sr": "Прикачите фајлове и фасцикле на врх њихове фасцикле у претраживачу фајлова и доделите било којој ставци икону и боју. Да бисте почели, кликните десним тастером миша на ставку у претраживачу фајлова. Прикачене ставке слажу се за једну величину крупније, а за њима следи размак.", "bn": "ফাইল এক্সপ্লোরারে ফাইল ও ফোল্ডারকে তাদের ফোল্ডারের শীর্ষে পিন করুন, এবং যেকোনো আইটেমকে একটি আইকন ও একটি রঙ দিন। শুরু করতে ফাইল এক্সপ্লোরারে কোনো আইটেমে ডান-ক্লিক করুন। পিন করা আইটেমগুলো এক মাপ বড় করে সেট হয়, এবং তাদের পরে একটি ফাঁকা জায়গা থাকে।", "ca": "Fixa fitxers i carpetes a dalt de tot de la seva carpeta a l’explorador de fitxers, i dona a qualsevol element una icona i un color. Per començar, fes clic amb el botó dret sobre un element de l’explorador de fitxers. Els elements fixats es componen un cos més gran, i els segueix un espai en blanc.", "el": "Καρφιτσώστε αρχεία και φακέλους στην κορυφή του φακέλου τους στην Εξερεύνηση Αρχείων και δώστε σε οποιοδήποτε στοιχείο ένα εικονίδιο και ένα χρώμα. Για να ξεκινήσετε, κάντε δεξί κλικ σε ένα στοιχείο στην Εξερεύνηση Αρχείων. Τα καρφιτσωμένα στοιχεία στοιχειοθετούνται ένα μέγεθος μεγαλύτερα, και ακολουθεί ένα κενό.", "ro": "Fixați fișiere și dosare în partea de sus a dosarului lor în exploratorul de fișiere și dați oricărui element o pictogramă și o culoare. Pentru a începe, faceți clic dreapta pe un element din exploratorul de fișiere. Elementele fixate sunt culese cu un corp mai mare, iar după ele urmează un spațiu liber.", "sv": "Fäst filer och mappar överst i sin mapp i filutforskaren, och ge vilket objekt som helst en ikon och en färg. Högerklicka på ett objekt i filutforskaren för att börja. Fästa objekt sätts en grad större, och följs av ett mellanrum.", "fi": "Kiinnitä tiedostoja ja kansioita kansionsa ylimmiksi tiedostoselaimessa ja anna mille tahansa kohteelle kuvake ja väri. Aloita napsauttamalla kohdetta hiiren oikealla painikkeella tiedostoselaimessa. Kiinnitetyt kohteet ladotaan kokoa suurempina, ja niiden jälkeen jää väli.", "hu": "Rögzítsen fájlokat és mappákat a mappájuk tetejére a fájlkezelőben, és adjon bármely elemnek ikont és színt. A kezdéshez kattintson a jobb gombbal egy elemre a fájlkezelőben. A rögzített elemeket egy fokozattal nagyobb méretben szedi, utánuk pedig térköz következik.", "sq": "Ngulitni skedarë dhe dosje në krye të dosjes së tyre te eksploruesi i dokumenteve, dhe jepini çdo elementi një ikonë dhe një ngjyrë. Për të filluar, klikoni me të djathtën mbi një element te eksploruesi i dokumenteve. Elementet e ngulitura radhiten një madhësi më të mëdha, dhe pas tyre vjen një hapësirë.", "no": "Fest filer og mapper øverst i mappen sin i filutforskeren, og gi et hvilket som helst element et ikon og en farge. Høyreklikk et element i filutforskeren for å begynne. Festede elementer settes én grad større, og etter dem følger et mellomrom.", "lv": "Piespraudiet failus un mapes to mapes augšā failu pārlūkā un piešķiriet jebkuram vienumam ikonu un krāsu. Lai sāktu, failu pārlūkā ar peles labo pogu noklikšķiniet uz vienuma. Piespraustos vienumus saliek par vienu izmēru lielākus, un aiz tiem seko atstarpe.", "vi": "Ghim tệp và thư mục lên đầu thư mục chứa chúng trong trình duyệt tệp, và gán cho bất kỳ mục nào một biểu tượng cùng một màu. Nhấp chuột phải vào một mục trong trình duyệt tệp để bắt đầu. Các mục được ghim được sắp chữ lớn hơn một cỡ, theo sau là một khoảng trống.", "he": "הצמדת קבצים ותיקיות לראש התיקייה שלהם בסייר הקבצים, ומתן סמל וצבע לכל פריט. כדי להתחיל, יש ללחוץ לחיצה ימנית על פריט בסייר הקבצים. פריטים מוצמדים נסדרים בגודל אחד גדול יותר, ואחריהם בא רווח.", "ms": "Semat fail dan folder di bahagian atas folder masing-masing dalam peneroka fail, dan berikan ikon serta warna kepada mana-mana item. Klik kanan pada item dalam peneroka fail untuk bermula. Item yang disemat diset satu saiz lebih besar, dan satu ruang kosong mengikutinya.", "id": "Sematkan berkas dan folder di bagian atas foldernya di penjelajah berkas, dan beri ikon serta warna pada item apa pun. Klik kanan sebuah item di penjelajah berkas untuk memulai. Item yang disematkan disetel satu ukuran lebih besar, lalu diikuti sebuah jarak kosong.", "fa": "فایل‌ها و پوشه‌ها را در بالای پوشهٔ خودشان در مرورگر پرونده سنجاق کنید، و به هر موردی یک نماد و یک رنگ بدهید. برای شروع، روی یک مورد در مرورگر پرونده راست‌کلیک کنید. موردهای سنجاق‌شده یک اندازه بزرگ‌تر حروف‌چینی می‌شوند، و پس از آن‌ها فاصله‌ای می‌آید.", "be": "Замацоўвайце файлы і папкі ў пачатку іх папкі ў правадніку і прызначайце любому элементу значок і колер. Каб пачаць, пстрыкніце элемент у правадніку правай кнопкай мышы. Замацаваныя элементы набіраюцца на адзін кегль буйнейшымі, а пасля іх ідзе адбіўка.", "ne": "फाइल एक्सप्लोररमा फाइल र फोल्डरहरूलाई तिनका फोल्डरको सबैभन्दा माथि पिन गर्नुहोस्, र कुनै पनि वस्तुलाई आइकन र रङ दिनुहोस्। सुरु गर्न फाइल एक्सप्लोररमा कुनै वस्तुमा दायाँ-क्लिक गर्नुहोस्। पिन गरिएका वस्तुहरू एक आकार ठूलो गरी सेट गरिन्छन्, र तिनपछि एउटा खाली ठाउँ रहन्छ।", "th": "ปักหมุดไฟล์และโฟลเดอร์ไว้บนสุดของโฟลเดอร์ที่บรรจุอยู่ในตัวสำรวจไฟล์ และกำหนดไอคอนกับสีให้รายการใดก็ได้ คลิกขวาที่รายการในตัวสำรวจไฟล์เพื่อเริ่มต้น รายการที่ปักหมุดจะเรียงพิมพ์ด้วยขนาดใหญ่ขึ้นหนึ่งขั้น และมีช่องว่างตามหลัง", "uz": "Fayl menejerida fayl va jildlarni o'z jildining tepasiga qadang hamda istalgan elementga ikonka va rang bering. Boshlash uchun fayl menejeridagi elementni sichqonchaning o'ng tugmasi bilan bosing. Qadalgan elementlar bir o'lcham kattaroq teriladi, ulardan keyin esa bo'sh joy qoldiriladi.", "am": "በፋይል አሳሹ ውስጥ ፋይሎችንና አቃፊዎችን በአቃፊያቸው አናት ላይ ፒን ያድርጉ፣ ለማንኛውም ንጥል አይኮንና ቀለም ይስጡ። ለመጀመር በፋይል አሳሹ ውስጥ ያለን ንጥል በቀኝ ጠቅ ያድርጉ። ፒን የተደረጉ ንጥሎች በአንድ መጠን ተልቀው ይቀመጣሉ፤ ከእነሱም በኋላ ክፍተት ይከተላል።", "sa": "सञ्चयान्वेषके सञ्चयान् सञ्चिकाश्च स्वसञ्चिकायाः शीर्षे कीलयतु, किमपि वस्तु चित्रकेण वर्णेन च युनक्तु। आरब्धुं सञ्चयान्वेषके किञ्चिद् वस्तु दक्षिणक्लिकेन नुदतु। कीलितानि वस्तूनि एकेन परिमाणेन बृहत्तराणि मुद्र्यन्ते, तेषां पश्चात् च रिक्तस्थानं भवति।", "ga": "Bioráin comhaid agus fillteáin ag barr a bhfillteáin sa taiscéalaí comhad, agus tabhair deilbhín agus dath d'aon mhír. Deaschliceáil ar mhír sa taiscéalaí comhad chun tosú. Clóchuirtear míreanna bioránta méid amháin níos mó, agus leanann bearna iad.", "ka": "მიამაგრეთ ფაილები და საქაღალდეები მათი საქაღალდის თავში ფაილების მენეჯერში და მიანიჭეთ ნებისმიერ ელემენტს ხატულა და ფერი. დასაწყებად დააწკაპუნეთ მარჯვენა ღილაკით ელემენტზე ფაილების მენეჯერში. მიმაგრებული ელემენტები ერთი ზომით უფრო დიდი შრიფტით იწყობა, მათ შემდეგ კი შუალედი მოდის.", "kh": "ខ្ទាស់ឯកសារ និងថតនៅខាងលើនៃថតរបស់វា ក្នុងកម្មវិធីរុករកឯកសារ ហើយផ្ដល់រូបតំណាង និងពណ៌ដល់ធាតុណាមួយ។ ចុចកណ្ដុរស្ដាំលើធាតុមួយក្នុងកម្មវិធីរុករកឯកសារ ដើម្បីចាប់ផ្ដើម។ ធាតុដែលបានខ្ទាស់ត្រូវបានវាយអក្សរធំជាងមួយកម្រិត ហើយមានចន្លោះទទេមួយនៅបន្ទាប់។" },
  "Import from File Explorer++ and Iconize": { "zh": "从 File Explorer++ 和 Iconize 导入", "ja": "File Explorer++ と Iconize からインポート", "ko": "File Explorer++ 및 Iconize에서 가져오기", "fr": "Importer depuis File Explorer++ et Iconize", "it": "Importa da File Explorer++ e Iconize", "es": "Importar desde File Explorer++ e Iconize", "zh-tw": "從 File Explorer++ 與 Iconize 匯入", "de": "Aus File Explorer++ und Iconize importieren", "pt": "Importar do File Explorer++ e do Iconize", "ru": "Импорт из File Explorer++ и Iconize", "uk": "Імпорт із File Explorer++ та Iconize", "pl": "Importuj z File Explorer++ i Iconize", "nl": "Importeren uit File Explorer++ en Iconize", "tr": "File Explorer++ ve Iconize'dan içe aktar", "pt-br": "Importar do File Explorer++ e do Iconize", "cs": "Importovat z File Explorer++ a Iconize", "sk": "Importovať z File Explorer++ a Iconize", "da": "Importér fra File Explorer++ og Iconize", "ar": "الاستيراد من File Explorer++ وIconize", "sr": "Увоз из File Explorer++ и Iconize", "bn": "File Explorer++ ও Iconize থেকে ইমপোর্ট করুন", "ca": "Importa des de File Explorer++ i Iconize", "el": "Εισαγωγή από File Explorer++ και Iconize", "ro": "Importă din File Explorer++ și Iconize", "sv": "Importera från File Explorer++ och Iconize", "fi": "Tuo File Explorer++:sta ja Iconizesta", "hu": "Importálás a File Explorer++ és az Iconize bővítményből", "sq": "Importo nga File Explorer++ dhe Iconize", "no": "Importer fra File Explorer++ og Iconize", "lv": "Importēt no File Explorer++ un Iconize", "vi": "Nhập từ File Explorer++ và Iconize", "he": "ייבוא מ-File Explorer++ ומ-Iconize", "ms": "Import daripada File Explorer++ dan Iconize", "id": "Impor dari File Explorer++ dan Iconize", "fa": "درون‌ریزی از File Explorer++ و Iconize", "be": "Імпарт з File Explorer++ і Iconize", "ne": "File Explorer++ र Iconize बाट आयात गर्नुहोस्", "th": "นำเข้าจาก File Explorer++ และ Iconize", "uz": "File Explorer++ va Iconize'dan import qilish", "am": "ከFile Explorer++ እና ከIconize አስመጣ", "sa": "File Explorer++ तथा Iconize इत्येताभ्याम् आयातः", "ga": "Iompórtáil ó File Explorer++ agus Iconize", "ka": "იმპორტი File Explorer++-დან და Iconize-დან", "kh": "នាំចូលពី File Explorer++ និង Iconize" },
  "Copies the pins and icons already set up in those two plugins, if they are installed in this vault. Their own settings are left as they are; turn the two plugins off afterwards so that nothing is drawn twice.": { "zh": "复制这两个插件中已经设置好的置顶与图标（如果它们已安装在本库中）。它们自身的设置保持不变；导入后请关闭这两个插件，以免同一内容绘制两次。", "ja": "この二つのプラグインがこの Vault にインストールされていれば、そこで設定済みのピンとアイコンを複製します。プラグイン自体の設定はそのまま残ります。二重に描画されないよう、インポート後は二つのプラグインをオフにしてください。", "ko": "두 플러그인이 이 볼트에 설치되어 있으면, 그 플러그인에서 이미 설정해 둔 고정 항목과 아이콘을 복사합니다. 두 플러그인 자체의 설정은 그대로 남습니다. 같은 내용이 두 번 그려지지 않도록 가져온 뒤에는 두 플러그인을 끄세요.", "fr": "Copie les épingles et les icônes déjà définies dans ces deux modules, s'ils sont installés dans ce coffre. Leurs propres réglages restent inchangés ; désactivez ensuite les deux modules afin que rien ne soit dessiné deux fois.", "it": "Copia gli elementi appuntati e le icone già impostati in quei due plugin, se sono installati in questo vault. Le loro impostazioni restano invariate; disattiva poi i due plugin, così che nulla venga disegnato due volte.", "es": "Copia los elementos fijados y los iconos ya configurados en esos dos complementos, si están instalados en esta bóveda. Sus propios ajustes quedan como están; desactiva después los dos complementos para que nada se dibuje dos veces.", "zh-tw": "複製這兩個外掛中已經設定好的釘選項目與圖示（若它們已安裝在此庫中）。它們本身的設定維持不變；匯入後請關閉這兩個外掛，以免同樣的內容繪製兩次。", "de": "Übernimmt die bereits in diesen beiden Plugins eingerichteten Anheftungen und Symbole, sofern sie in diesem Vault installiert sind. Deren eigene Einstellungen bleiben unverändert; die beiden Plugins danach deaktivieren, damit nichts doppelt gezeichnet wird.", "pt": "Copia as fixações e os ícones já configurados nessas duas extensões, se estiverem instaladas neste cofre. As definições delas ficam como estão; desative depois as duas extensões para que nada seja desenhado duas vezes.", "ru": "Копирует закрепления и иконки, уже настроенные в этих двух плагинах, если они установлены в этом хранилище. Их собственные настройки остаются без изменений; после этого отключите оба плагина, чтобы ничего не отрисовывалось дважды.", "uk": "Копіює закріплення й іконки, уже налаштовані в цих двох плагінах, якщо їх установлено в цьому сховищі. Їхні власні налаштування залишаються без змін; після цього вимкніть обидва плагіни, щоб нічого не малювалося двічі.", "pl": "Kopiuje przypięcia i ikonki już skonfigurowane w tych dwóch wtyczkach, jeśli są zainstalowane w tym magazynie. Ich własne ustawienia pozostają bez zmian; następnie wyłącz obie wtyczki, aby nic nie było rysowane dwukrotnie.", "nl": "Kopieert de vastgezette items en iconen die al in die twee plug-ins zijn ingesteld, als ze in deze kluis zijn geïnstalleerd. Hun eigen instellingen blijven zoals ze zijn; schakel de twee plug-ins daarna uit, zodat niets twee keer wordt getekend.", "tr": "Bu kasada yüklüyse, o iki eklentide önceden ayarlanmış iğnelemeleri ve simgeleri kopyalar. Eklentilerin kendi ayarlarına dokunulmaz; hiçbir şeyin iki kez çizilmemesi için ardından iki eklentiyi de kapatın.", "pt-br": "Copia as fixações e os ícones já configurados nesses dois plugins, se estiverem instalados neste cofre. As configurações deles continuam como estão; depois desative os dois plugins para que nada seja desenhado duas vezes.", "cs": "Zkopíruje připnutí a ikony, které jsou už nastavené v těchto dvou pluginech, pokud jsou v tomto trezoru nainstalované. Jejich vlastní nastavení zůstane beze změny; oba pluginy poté vypněte, aby se nic nevykreslovalo dvakrát.", "sk": "Skopíruje pripnutia a ikony, ktoré sú už nastavené v týchto dvoch pluginoch, ak sú v tomto trezore nainštalované. Ich vlastné nastavenia zostanú bez zmeny; oba pluginy potom vypnite, aby sa nič nevykresľovalo dvakrát.", "da": "Kopierer de fastgørelser og ikoner, der allerede er sat op i de to plugins, hvis de er installeret i dette hvælv. Deres egne indstillinger forbliver som de er; slå bagefter de to plugins fra, så intet tegnes to gange.", "ar": "ينسخ التثبيتات والأيقونات المعدّة مسبقًا في هاتين الإضافتين، إن كانتا منصّبتين في هذه الخزنة. تبقى إعداداتهما على حالها؛ عطّل الإضافتين بعد ذلك كي لا يُرسم شيء مرتين.", "sr": "Копира прикачене ставке и иконе које су већ подешене у та два додатка, ако су инсталирани у овом трезору. Њихова сопствена подешавања остају непромењена; након тога искључите оба додатка, како се ништа не би исцртавало двапут.", "bn": "ওই দুটি প্লাগইন এই ভল্টে ইনস্টল করা থাকলে, সেগুলোতে আগে থেকে সেট করা পিন ও আইকন কপি করে। সেগুলোর নিজস্ব সেটিংস যেমন আছে তেমনই থাকে; পরে দুটি প্লাগইন বন্ধ করে দিন, যাতে কিছুই দুবার আঁকা না হয়।", "ca": "Copia els elements fixats i les icones ja configurats en aquests dos connectors, si estan instal·lats en aquest magatzem. La seva pròpia configuració queda tal com està; després desactiva els dos connectors perquè res no es dibuixi dues vegades.", "el": "Αντιγράφει τα καρφιτσώματα και τα εικονίδια που έχουν ήδη οριστεί σε αυτά τα δύο πρόσθετα, εφόσον είναι εγκατεστημένα σε αυτό το θησαυροφυλάκιο. Οι δικές τους ρυθμίσεις μένουν ως έχουν· απενεργοποιήστε έπειτα τα δύο πρόσθετα, ώστε να μη σχεδιάζεται τίποτα δύο φορές.", "ro": "Copiază fixările și pictogramele deja configurate în aceste două extensii, dacă sunt instalate în acest seif. Setările lor rămân neschimbate; dezactivați apoi cele două extensii, astfel încât nimic să nu fie desenat de două ori.", "sv": "Kopierar de fästningar och ikoner som redan har ställts in i de två insticksprogrammen, om de är installerade i detta valv. Deras egna inställningar lämnas som de är; stäng sedan av de två insticksprogrammen så att inget ritas två gånger.", "fi": "Kopioi kiinnitykset ja kuvakkeet, jotka on jo määritetty näissä kahdessa lisäosassa, jos ne on asennettu tähän holviin. Niiden omat asetukset jätetään ennalleen; poista kaksi lisäosaa käytöstä tämän jälkeen, jotta mitään ei piirretä kahdesti.", "hu": "Átmásolja a két bővítményben már beállított rögzítéseket és ikonokat, ha azok telepítve vannak ebben a tárolóban. Saját beállításaik változatlanok maradnak; utána kapcsolja ki a két bővítményt, hogy semmi ne jelenjen meg kétszer.", "sq": "Kopjon ngulitjet dhe ikonat e caktuara tashmë në ato dy shtojca, nëse janë të instaluara në këtë vault. Cilësimet e tyre lihen siç janë; çaktivizoni më pas të dy shtojcat, që asgjë të mos vizatohet dy herë.", "no": "Kopierer festingene og ikonene som allerede er satt opp i disse to utvidelsene, dersom de er installert i dette hvelvet. Deres egne innstillinger blir stående som de er; slå av de to utvidelsene etterpå, slik at ingenting tegnes to ganger.", "lv": "Kopē piespraudumus un ikonas, kas jau iestatīti šajos divos spraudņos, ja tie ir instalēti šajā krātuvē. To pašu iestatījumi paliek nemainīti; pēc tam izslēdziet abus spraudņus, lai nekas netiktu zīmēts divreiz.", "vi": "Sao chép các ghim và biểu tượng đã được thiết lập sẵn trong hai plugin đó, nếu chúng được cài trong kho lưu trữ này. Cài đặt riêng của chúng được giữ nguyên; sau đó hãy tắt hai plugin này để không có gì bị vẽ hai lần.", "he": "מעתיק את ההצמדות והסמלים שכבר הוגדרו בשני התוספים האלה, אם הם מותקנים בכספת זו. ההגדרות שלהם נשארות כפי שהן; לאחר מכן יש לכבות את שני התוספים, כדי ששום דבר לא יצויר פעמיים.", "ms": "Menyalin semat dan ikon yang telah disediakan dalam kedua-dua pemalam itu, jika ia dipasang dalam vault ini. Tetapan kedua-dua pemalam itu sendiri dibiarkan seperti sedia ada; matikan kedua-dua pemalam selepas itu supaya tiada apa-apa dilukis dua kali.", "id": "Menyalin sematan dan ikon yang sudah diatur di kedua plugin itu, jika keduanya terpasang di vault ini. Pengaturan kedua plugin itu sendiri dibiarkan apa adanya; matikan kedua plugin tersebut sesudahnya agar tidak ada yang tergambar dua kali.", "fa": "سنجاق‌ها و نمادهایی را که پیش‌تر در آن دو افزونه تنظیم شده‌اند کپی می‌کند، اگر در این Vault نصب باشند. تنظیمات خود آن‌ها دست‌نخورده می‌ماند؛ پس از آن، هر دو افزونه را خاموش کنید تا چیزی دو بار کشیده نشود.", "be": "Капіруе замацаванні і значкі, ужо наладжаныя ў гэтых двух плагінах, калі яны ўсталяваныя ў гэтым сховішчы. Іх уласныя налады застаюцца без змен; пасля гэтага выключыце абодва плагіны, каб нічога не малявалася двойчы.", "ne": "यदि ती दुई प्लगइनहरू यस भल्टमा स्थापना गरिएका छन् भने, तिनमा पहिल्यै सेट गरिएका पिन र आइकनहरू प्रतिलिपि गर्छ। तिनका आफ्नै सेटिङहरू जस्ताको तस्तै रहन्छन्; केही पनि दुई पटक नकोरियोस् भनेर त्यसपछि ती दुई प्लगइनहरू बन्द गर्नुहोस्।", "th": "คัดลอกหมุดและไอคอนที่ตั้งไว้แล้วในปลั๊กอินทั้งสองนั้น หากติดตั้งอยู่ในห้องนิรภัยนี้ การตั้งค่าของปลั๊กอินทั้งสองจะคงไว้ตามเดิม หลังจากนั้นให้ปิดใช้งานปลั๊กอินทั้งสองเพื่อไม่ให้มีสิ่งใดถูกวาดซ้ำสองครั้ง", "uz": "Agar ushbu omborga o'rnatilgan bo'lsa, o'sha ikki plaginda allaqachon sozlangan qadashlar va ikonkalarni nusxalaydi. Ularning o'z sozlamalari o'zgarishsiz qoladi; hech narsa ikki marta chizilmasligi uchun keyin ikkala plaginni o'chiring.", "am": "በዚህ ቮልት ውስጥ ከተጫኑ፣ በእነዚያ ሁለት ተጨማሪ ፕሮግራሞች ውስጥ አስቀድመው የተዘጋጁትን ፒን የተደረጉ ንጥሎችና አይኮኖች ይቀዳል። የራሳቸው ቅንብሮች እንዳሉ ይቀራሉ፤ ምንም ነገር ሁለት ጊዜ እንዳይሳል ከዚያ በኋላ ሁለቱን ተጨማሪ ፕሮግራሞች ያሰናክሉ።", "sa": "यदि एतौ द्वौ प्लगिनौ अस्मिन् भाण्डागारे स्थापितौ स्तः, तर्हि तयोः पूर्वमेव निर्धारितानि कीलनानि चित्रकाणि च प्रतिलिखति। तयोः स्वकीयाः विन्यासाः यथावत् तिष्ठन्ति; किमपि द्विवारं न चित्र्येत इति ततः परं तौ द्वौ प्लगिनौ निष्क्रियौ करोतु।", "ga": "Cóipeálann sé na bioráin agus na deilbhíní atá socraithe cheana féin sa dá bhreiseán sin, má tá siad suiteáilte sa stór seo. Fágtar a socruithe féin mar atá; múch an dá bhreiseán ina dhiaidh sin ionas nach dtarraingeofar aon rud faoi dhó.", "ka": "აკოპირებს იმ ორ დანამატში უკვე დაყენებულ მიმაგრებებსა და ხატულებს, თუ ისინი ამ საცავშია დაინსტალირებული. მათი საკუთარი პარამეტრები უცვლელი რჩება; შემდეგ გამორთეთ ორივე დანამატი, რომ არაფერი ორჯერ არ დაიხატოს.", "kh": "ចម្លងការខ្ទាស់ និងរូបតំណាងដែលបានកំណត់រួចហើយក្នុងកម្មវិធីជំនួយទាំងពីរនោះ ប្រសិនបើវាត្រូវបានដំឡើងក្នុងឃ្លាំងនេះ។ ការកំណត់ផ្ទាល់របស់វានៅដដែល។ បន្ទាប់មក សូមបិទកម្មវិធីជំនួយទាំងពីរ ដើម្បីកុំឱ្យមានអ្វីត្រូវបានគូរពីរដង។" },
  "Import": { "zh": "导入", "ja": "インポート", "ko": "가져오기", "fr": "Importer", "it": "Importa", "es": "Importar", "zh-tw": "匯入", "de": "Importieren", "pt": "Importar", "ru": "Импортировать", "uk": "Імпортувати", "pl": "Importuj", "nl": "Importeren", "tr": "İçe aktar", "pt-br": "Importar", "cs": "Importovat", "sk": "Importovať", "da": "Importér", "ar": "استيراد", "sr": "Увези", "bn": "ইমপোর্ট করুন", "ca": "Importa", "el": "Εισαγωγή", "ro": "Importă", "sv": "Importera", "fi": "Tuo", "hu": "Importálás", "sq": "Importo", "no": "Importer", "lv": "Importēt", "vi": "Nhập", "he": "ייבוא", "ms": "Import", "id": "Impor", "fa": "درون‌ریزی", "be": "Імпартаваць", "ne": "आयात गर्नुहोस्", "th": "นำเข้า", "uz": "Import qilish", "am": "አስመጣ", "sa": "आयातयतु", "ga": "Iompórtáil", "ka": "იმპორტი", "kh": "នាំចូល" },
  "Pins imported": { "zh": "已导入置顶", "ja": "インポートしたピン", "ko": "가져온 고정 항목", "fr": "Épingles importées", "it": "Elementi appuntati importati", "es": "Elementos fijados importados", "zh-tw": "已匯入釘選項目", "de": "Anheftungen importiert", "pt": "Fixações importadas", "ru": "Импортировано закреплений", "uk": "Імпортовано закріплень", "pl": "Zaimportowane przypięcia", "nl": "Vastgezette items geïmporteerd", "tr": "İçe aktarılan iğnelemeler", "pt-br": "Fixações importadas", "cs": "Importovaná připnutí", "sk": "Importované pripnutia", "da": "Fastgørelser importeret", "ar": "التثبيتات المستوردة", "sr": "Увезене прикачене ставке", "bn": "ইমপোর্ট করা পিন", "ca": "Elements fixats importats", "el": "Εισαγμένα καρφιτσώματα", "ro": "Fixări importate", "sv": "Fästningar importerade", "fi": "Tuodut kiinnitykset", "hu": "Importált rögzítések", "sq": "Ngulitje të importuara", "no": "Importerte festinger", "lv": "Importētie piespraudumi", "vi": "Số ghim đã nhập", "he": "הצמדות שיובאו", "ms": "Semat diimport", "id": "Sematan diimpor", "fa": "سنجاق‌های درون‌ریزی‌شده", "be": "Імпартавана замацаванняў", "ne": "आयात गरिएका पिनहरू", "th": "หมุดที่นำเข้า", "uz": "Import qilingan qadashlar", "am": "የመጡ ፒን የተደረጉ ንጥሎች", "sa": "आयातितानि कीलनानि", "ga": "Bioráin iompórtáilte", "ka": "იმპორტირებული მიმაგრებები", "kh": "ការខ្ទាស់ដែលបាននាំចូល" },
  "Icons imported": { "zh": "已导入图标", "ja": "インポートしたアイコン", "ko": "가져온 아이콘", "fr": "Icônes importées", "it": "Icone importate", "es": "Iconos importados", "zh-tw": "已匯入圖示", "de": "Symbole importiert", "pt": "Ícones importados", "ru": "Импортировано иконок", "uk": "Імпортовано іконок", "pl": "Zaimportowane ikonki", "nl": "Iconen geïmporteerd", "tr": "İçe aktarılan simgeler", "pt-br": "Ícones importados", "cs": "Importované ikony", "sk": "Importované ikony", "da": "Ikoner importeret", "ar": "الأيقونات المستوردة", "sr": "Увезене иконе", "bn": "ইমপোর্ট করা আইকন", "ca": "Icones importades", "el": "Εισαγμένα εικονίδια", "ro": "Pictograme importate", "sv": "Ikoner importerade", "fi": "Tuodut kuvakkeet", "hu": "Importált ikonok", "sq": "Ikona të importuara", "no": "Importerte ikoner", "lv": "Importētās ikonas", "vi": "Số biểu tượng đã nhập", "he": "סמלים שיובאו", "ms": "Ikon diimport", "id": "Ikon diimpor", "fa": "نمادهای درون‌ریزی‌شده", "be": "Імпартавана значкоў", "ne": "आयात गरिएका आइकनहरू", "th": "ไอคอนที่นำเข้า", "uz": "Import qilingan ikonkalar", "am": "የመጡ አይኮኖች", "sa": "आयातितानि चित्रकाणि", "ga": "Deilbhíní iompórtáilte", "ka": "იმპორტირებული ხატულები", "kh": "រូបតំណាងដែលបាននាំចូល" },
  "Could not be imported": { "zh": "无法导入", "ja": "インポートできなかった項目", "ko": "가져오지 못한 항목", "fr": "Importation impossible", "it": "Impossibile importare", "es": "No se pudieron importar", "zh-tw": "無法匯入", "de": "Nicht importierbar", "pt": "Não foi possível importar", "ru": "Не удалось импортировать", "uk": "Не вдалося імпортувати", "pl": "Nie udało się zaimportować", "nl": "Kon niet worden geïmporteerd", "tr": "İçe aktarılamayanlar", "pt-br": "Não foi possível importar", "cs": "Nepodařilo se importovat", "sk": "Nepodarilo sa importovať", "da": "Kunne ikke importeres", "ar": "تعذّر استيرادها", "sr": "Није могло да се увезе", "bn": "ইমপোর্ট করা যায়নি", "ca": "No s’han pogut importar", "el": "Δεν ήταν δυνατή η εισαγωγή", "ro": "Nu au putut fi importate", "sv": "Kunde inte importeras", "fi": "Ei voitu tuoda", "hu": "Nem sikerült importálni", "sq": "Nuk mund të importoheshin", "no": "Kunne ikke importeres", "lv": "Neizdevās importēt", "vi": "Không thể nhập", "he": "לא ניתן היה לייבא", "ms": "Tidak dapat diimport", "id": "Tidak dapat diimpor", "fa": "درون‌ریزی‌نشده", "be": "Не ўдалося імпартаваць", "ne": "आयात गर्न सकिएन", "th": "นำเข้าไม่ได้", "uz": "Import qilib bo'lmadi", "am": "ማስመጣት ያልተቻሉ", "sa": "आयातयितुं न शक्यम्", "ga": "Níorbh fhéidir a iompórtáil", "ka": "ვერ მოხერხდა იმპორტი", "kh": "មិនអាចនាំចូលបាន" },
  "Nothing to import": { "zh": "没有可导入的内容", "ja": "インポートするものがありません", "ko": "가져올 항목이 없습니다", "fr": "Rien à importer", "it": "Niente da importare", "es": "Nada que importar", "zh-tw": "沒有可匯入的內容", "de": "Nichts zu importieren", "pt": "Nada para importar", "ru": "Нечего импортировать", "uk": "Немає що імпортувати", "pl": "Brak danych do zaimportowania", "nl": "Niets om te importeren", "tr": "İçe aktarılacak bir şey yok", "pt-br": "Nada para importar", "cs": "Není co importovat", "sk": "Nie je čo importovať", "da": "Intet at importere", "ar": "لا شيء للاستيراد", "sr": "Нема шта да се увезе", "bn": "ইমপোর্ট করার কিছু নেই", "ca": "Res a importar", "el": "Δεν υπάρχει τίποτα για εισαγωγή", "ro": "Nimic de importat", "sv": "Inget att importera", "fi": "Ei tuotavaa", "hu": "Nincs mit importálni", "sq": "Asgjë për të importuar", "no": "Ingenting å importere", "lv": "Nav ko importēt", "vi": "Không có gì để nhập", "he": "אין מה לייבא", "ms": "Tiada apa-apa untuk diimport", "id": "Tidak ada yang bisa diimpor", "fa": "چیزی برای درون‌ریزی نیست", "be": "Няма чаго імпартаваць", "ne": "आयात गर्न केही छैन", "th": "ไม่มีสิ่งใดให้นำเข้า", "uz": "Import qilinadigan narsa yo'q", "am": "የሚመጣ ነገር የለም", "sa": "आयातयितुं किमपि नास्ति", "ga": "Níl aon rud le hiompórtáil", "ka": "იმპორტისთვის არაფერია", "kh": "គ្មានអ្វីត្រូវនាំចូលទេ" },
  "Iconize is still enabled. Turn it off, then reload Obsidian.": { "zh": "Iconize 仍处于启用状态。请关闭它，然后重新加载 Obsidian。", "ja": "Iconize がまだ有効です。オフにしてから Obsidian を再読み込みしてください。", "ko": "Iconize가 아직 활성화되어 있습니다. 끈 다음 Obsidian을 새로고침하세요.", "fr": "Iconize est toujours activé. Désactivez-le, puis rechargez Obsidian.", "it": "Iconize è ancora attivo. Disattivalo, poi ricarica Obsidian.", "es": "Iconize sigue activado. Desactívalo y luego recarga Obsidian.", "zh-tw": "Iconize 仍為啟用狀態。請關閉它，然後重新載入 Obsidian。", "de": "Iconize ist noch aktiviert. Deaktivieren und danach Obsidian neu laden.", "pt": "O Iconize ainda está ativado. Desative-o e, em seguida, recarregue o Obsidian.", "ru": "Iconize всё ещё включён. Отключите его, затем перезагрузите Obsidian.", "uk": "Iconize досі ввімкнено. Вимкніть його, а потім перезавантажте Obsidian.", "pl": "Iconize jest nadal włączony. Wyłącz go, a następnie przeładuj Obsidian.", "nl": "Iconize is nog ingeschakeld. Schakel het uit en herlaad daarna Obsidian.", "tr": "Iconize hâlâ etkin. Kapatın, ardından Obsidian'ı yeniden yükleyin.", "pt-br": "O Iconize ainda está ativado. Desative-o e depois recarregue o Obsidian.", "cs": "Iconize je stále zapnutý. Vypněte ho a poté znovu načtěte Obsidian.", "sk": "Iconize je stále zapnutý. Vypnite ho a potom znova načítajte Obsidian.", "da": "Iconize er stadig aktiveret. Slå det fra, og genindlæs derefter Obsidian.", "ar": "لا تزال Iconize مفعّلة. عطّلها، ثم أعد تحميل Obsidian.", "sr": "Iconize је и даље укључен. Искључите га, а затим поново учитајте Obsidian.", "bn": "Iconize এখনও চালু আছে। এটি বন্ধ করুন, তারপর Obsidian রিলোড করুন।", "ca": "Iconize encara està activat. Desactiva'l i després torna a carregar Obsidian.", "el": "Το Iconize είναι ακόμη ενεργοποιημένο. Απενεργοποιήστε το και έπειτα επαναφορτώστε το Obsidian.", "ro": "Iconize este încă activat. Dezactivați-l, apoi reîncărcați Obsidian.", "sv": "Iconize är fortfarande aktiverat. Stäng av det och läs sedan in Obsidian igen.", "fi": "Iconize on yhä käytössä. Poista se käytöstä ja lataa sitten Obsidian uudelleen.", "hu": "Az Iconize még mindig be van kapcsolva. Kapcsolja ki, majd töltse újra az Obsidiant.", "sq": "Iconize është ende i aktivizuar. Çaktivizojeni, pastaj ringarkoni Obsidian-in.", "no": "Iconize er fortsatt aktivert. Slå den av, og last deretter inn Obsidian på nytt.", "lv": "Iconize joprojām ir iespējots. Izslēdziet to un pēc tam pārlādējiet Obsidian.", "vi": "Iconize vẫn đang bật. Tắt plugin này, rồi tải lại Obsidian.", "he": "Iconize עדיין מופעל. יש לכבות אותו ולאחר מכן לטעון מחדש את Obsidian.", "ms": "Iconize masih didayakan. Matikannya, kemudian muat semula Obsidian.", "id": "Iconize masih aktif. Matikan, lalu muat ulang Obsidian.", "fa": "Iconize هنوز فعال است. آن را خاموش کنید و سپس Obsidian را دوباره بارگذاری کنید.", "be": "Iconize усё яшчэ ўключаны. Выключыце яго, а потым перазагрузіце Obsidian.", "ne": "Iconize अझै सक्षम छ। यसलाई बन्द गर्नुहोस्, त्यसपछि Obsidian पुनः लोड गर्नुहोस्।", "th": "Iconize ยังเปิดใช้งานอยู่ ปิดใช้งานแล้วโหลด Obsidian ใหม่", "uz": "Iconize hali ham yoqilgan. Uni o'chiring, so'ng Obsidian'ni qayta yuklang.", "am": "Iconize አሁንም እንደነቃ ነው። ያሰናክሉት፣ ከዚያ Obsidianን እንደገና ይጫኑ።", "sa": "Iconize इदानीमपि सक्रियम् अस्ति। तत् निष्क्रियं कृत्वा Obsidian पुनः आरोपयतु।", "ga": "Tá Iconize fós cumasaithe. Múch é, agus ansin athlódáil Obsidian.", "ka": "Iconize ჯერ კიდევ ჩართულია. გამორთეთ და შემდეგ ხელახლა ჩატვირთეთ Obsidian.", "kh": "Iconize នៅតែបើកដំណើរការ។ បិទវា រួចផ្ទុក Obsidian ឡើងវិញ។" },
  "File Explorer++ is still enabled. Turn off its pinning, or the plugin, then reload Obsidian.": { "zh": "File Explorer++ 仍处于启用状态。请关闭它的置顶功能或整个插件，然后重新加载 Obsidian。", "ja": "File Explorer++ がまだ有効です。ピン留め機能かプラグイン自体をオフにしてから、Obsidian を再読み込みしてください。", "ko": "File Explorer++가 아직 활성화되어 있습니다. 고정 기능이나 플러그인 자체를 끈 다음 Obsidian을 새로고침하세요.", "fr": "File Explorer++ est toujours activé. Désactivez son épinglage, ou le module, puis rechargez Obsidian.", "it": "File Explorer++ è ancora attivo. Disattiva la sua funzione per appuntare, oppure l'intero plugin, poi ricarica Obsidian.", "es": "File Explorer++ sigue activado. Desactiva su función de fijar, o el complemento, y luego recarga Obsidian.", "zh-tw": "File Explorer++ 仍為啟用狀態。請關閉它的釘選功能或整個外掛，然後重新載入 Obsidian。", "de": "File Explorer++ ist noch aktiviert. Die Anheftfunktion oder das Plugin deaktivieren und danach Obsidian neu laden.", "pt": "O File Explorer++ ainda está ativado. Desative a função de fixar dele, ou a extensão, e, em seguida, recarregue o Obsidian.", "ru": "File Explorer++ всё ещё включён. Отключите его функцию закрепления или весь плагин, затем перезагрузите Obsidian.", "uk": "File Explorer++ досі ввімкнено. Вимкніть його функцію закріплення або весь плагін, а потім перезавантажте Obsidian.", "pl": "File Explorer++ jest nadal włączony. Wyłącz jego funkcję przypinania lub całą wtyczkę, a następnie przeładuj Obsidian.", "nl": "File Explorer++ is nog ingeschakeld. Schakel het vastzetten ervan, of de plug-in, uit en herlaad daarna Obsidian.", "tr": "File Explorer++ hâlâ etkin. İğneleme özelliğini ya da eklentinin tamamını kapatın, ardından Obsidian'ı yeniden yükleyin.", "pt-br": "O File Explorer++ ainda está ativado. Desative a função de fixar dele, ou o plugin, e depois recarregue o Obsidian.", "cs": "File Explorer++ je stále zapnutý. Vypněte jeho připínání, nebo celý plugin, a poté znovu načtěte Obsidian.", "sk": "File Explorer++ je stále zapnutý. Vypnite jeho pripínanie alebo celý plugin a potom znova načítajte Obsidian.", "da": "File Explorer++ er stadig aktiveret. Slå dets fastgørelsesfunktion eller hele pluginnet fra, og genindlæs derefter Obsidian.", "ar": "لا تزال File Explorer++ مفعّلة. عطّل ميزة التثبيت فيها، أو الإضافة كلها، ثم أعد تحميل Obsidian.", "sr": "File Explorer++ је и даље укључен. Искључите његово прикачивање или цео додатак, а затим поново учитајте Obsidian.", "bn": "File Explorer++ এখনও চালু আছে। এর পিন করার সুবিধা বা পুরো প্লাগইনটি বন্ধ করুন, তারপর Obsidian রিলোড করুন।", "ca": "File Explorer++ encara està activat. Desactiva'n la funció de fixar, o el connector, i després torna a carregar Obsidian.", "el": "Το File Explorer++ είναι ακόμη ενεργοποιημένο. Απενεργοποιήστε το καρφίτσωμά του ή ολόκληρο το πρόσθετο και έπειτα επαναφορτώστε το Obsidian.", "ro": "File Explorer++ este încă activat. Dezactivați-i funcția de fixare sau întreaga extensie, apoi reîncărcați Obsidian.", "sv": "File Explorer++ är fortfarande aktiverat. Stäng av dess fästfunktion eller hela insticksprogrammet och läs sedan in Obsidian igen.", "fi": "File Explorer++ on yhä käytössä. Poista sen kiinnitystoiminto tai koko lisäosa käytöstä ja lataa sitten Obsidian uudelleen.", "hu": "A File Explorer++ még mindig be van kapcsolva. Kapcsolja ki a rögzítés funkcióját vagy az egész bővítményt, majd töltse újra az Obsidiant.", "sq": "File Explorer++ është ende i aktivizuar. Çaktivizoni funksionin e tij të ngulitjes ose të gjithë shtojcën, pastaj ringarkoni Obsidian-in.", "no": "File Explorer++ er fortsatt aktivert. Slå av festefunksjonen dens eller hele utvidelsen, og last deretter inn Obsidian på nytt.", "lv": "File Explorer++ joprojām ir iespējots. Izslēdziet tā piespraušanas funkciju vai visu spraudni un pēc tam pārlādējiet Obsidian.", "vi": "File Explorer++ vẫn đang bật. Tắt tính năng ghim của nó hoặc cả plugin, rồi tải lại Obsidian.", "he": "File Explorer++ עדיין מופעל. יש לכבות את ההצמדה שלו, או את התוסף כולו, ולאחר מכן לטעון מחדש את Obsidian.", "ms": "File Explorer++ masih didayakan. Matikan ciri sematnya atau keseluruhan pemalam, kemudian muat semula Obsidian.", "id": "File Explorer++ masih aktif. Matikan fitur sematnya atau seluruh plugin, lalu muat ulang Obsidian.", "fa": "File Explorer++ هنوز فعال است. قابلیت سنجاق‌کردن آن یا کل افزونه را خاموش کنید و سپس Obsidian را دوباره بارگذاری کنید.", "be": "File Explorer++ усё яшчэ ўключаны. Выключыце яго функцыю замацавання або ўвесь плагін, а потым перазагрузіце Obsidian.", "ne": "File Explorer++ अझै सक्षम छ। यसको पिन गर्ने सुविधा वा पूरै प्लगइन बन्द गर्नुहोस्, त्यसपछि Obsidian पुनः लोड गर्नुहोस्।", "th": "File Explorer++ ยังเปิดใช้งานอยู่ ปิดใช้งานการปักหมุดของปลั๊กอินนี้หรือปิดทั้งปลั๊กอิน แล้วโหลด Obsidian ใหม่", "uz": "File Explorer++ hali ham yoqilgan. Uning qadash funksiyasini yoki butun plaginni o'chiring, so'ng Obsidian'ni qayta yuklang.", "am": "File Explorer++ አሁንም እንደነቃ ነው። የፒን ማድረጊያ ባህሪውን ወይም ሙሉውን ተጨማሪ ፕሮግራም ያሰናክሉ፣ ከዚያ Obsidianን እንደገና ይጫኑ።", "sa": "File Explorer++ इदानीमपि सक्रियम् अस्ति। तस्य कीलन-सुविधां सम्पूर्णं प्लगिनं वा निष्क्रियं कृत्वा Obsidian पुनः आरोपयतु।", "ga": "Tá File Explorer++ fós cumasaithe. Múch a ghné bioránaithe, nó an breiseán ar fad, agus ansin athlódáil Obsidian.", "ka": "File Explorer++ ჯერ კიდევ ჩართულია. გამორთეთ მისი მიმაგრების ფუნქცია ან მთლიანად დანამატი და შემდეგ ხელახლა ჩატვირთეთ Obsidian.", "kh": "File Explorer++ នៅតែបើកដំណើរការ។ បិទមុខងារខ្ទាស់របស់វា ឬបិទកម្មវិធីជំនួយទាំងមូល រួចផ្ទុក Obsidian ឡើងវិញ។" }
};
// TUFTE-L10N:END explorer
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
   Explorer Pins and Icons — the core of File Explorer++ (pinning) and Iconize
   (icons), set by rules taken from Tufte CSS.

     1. PINS. Right-click a file or folder in the file explorer → "Pin to
        top". Pinned items sort first WITHIN THEIR OWN FOLDER; among
        themselves, and among the rest, the explorer's own order is kept (a
        stable partition of what Obsidian returns). A pinned row is set one
        step up Tufte CSS's scale (its weight is a token in styles.css), and
        white space (no rule) follows the last pinned row of a folder that
        also holds unpinned items.
     2. ICONS. "Set icon…" opens a picker over Obsidian's own icon set
        (Lucide), or takes an emoji typed into its search field, in the
        row's ink or one of seven theme inks or any hex colour.
     3. Pins and icons follow renames and deletions in the vault.
     4. A one-off import copies what File Explorer++ and Iconize already hold.

   Data (this module's data.json, or its section of the Suite's):

     { pins:  { "<vault path>": true },
       icons: { "<vault path>": { icon: "lucide-home" | "emoji:✈",
                                  color: "" | "<palette name>" | "#rrggbb" } } }

   HOW. The explorer view has no public seam for ordering, so the module wraps
   ONE internal method (verified against Obsidian 1.15.1):

     FileExplorerView.prototype.getSortedFolderItems(folder)

   which both view.sort() (the root) and every folder item's own sort() call
   for the rows of one folder. The wrapper partitions the returned rows
   (pinned first) and decorates each row (classes, icon span) on the way
   through; if anything throws it returns Obsidian's result untouched. The
   tree is virtualised and caches each row's height, so every row whose
   height this module changes is re-measured (infinityScroll.invalidate).
   Everything is feature-detected; on unload the method is put back (or, if
   another plugin has wrapped it after us, ours stays as an inert
   pass-through) and every class and icon span is removed.

   Nothing read from data.json, from the two imported plugins' files or from
   the vault reaches the DOM as markup: icon ids are checked against
   getIconIds() before setIcon, colours against the palette or a strict hex
   pattern, and emoji are set as text.
   ============================================================================ */

const PIN_CLASS = "tufte-explorer-pinned";
const LAST_CLASS = "tufte-explorer-pin-last";
const ICON_CLASS = "tufte-explorer-icon";
const EMOJI_CLASS = "is-emoji";
const SIG_ATTR = "data-tufte-explorer-sig";
const PICKER_CLASS = "tufte-explorer-picker";
const EXPLORER_SOURCE = "file-explorer-context-menu";
const EXPLORER_VIEW = "file-explorer";
const METHOD = "getSortedFolderItems";

// The seven named inks (styles.css maps each to the Tufte theme's token,
// with a fallback for other themes). "accent" is the Tufte red.
const PALETTE = ["accent", "orange", "yellow", "green", "aqua", "blue", "purple"];
function colorLabel(name) {
  switch (name) {
    case "accent": return tt("Red");
    case "orange": return tt("Orange");
    case "yellow": return tt("Yellow");
    case "green": return tt("Green");
    case "aqua": return tt("Aqua");
    case "blue": return tt("Blue");
    case "purple": return tt("Purple");
  }
  return name;
}

const HEX_STORED = /^#[0-9a-f]{6}$/;
const HEX_INPUT = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const EMOJI_PREFIX = "emoji:";
const MAX_PATH = 1000;
const MAX_ENTRIES = 10000;
const MAX_ICON_ID = 200;
const MAX_EMOJI = 32;
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_LISTED_FAILURES = 50;
const SAVE_DELAY_MS = 500;
const CHUNK = 200;
// Keys that must never become map keys, even in a null-prototype map: a
// later spread or Object.assign by someone else would turn them into
// prototype writes. (A Set, not an object literal: a "__proto__" key in a
// literal sets the prototype instead of making a key.)
const BAD_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const IMPORT_SOURCES = {
  fep: "file-explorer-plus",
  iconize: "obsidian-icon-folder"
};

function isPlainObject(v) {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

function isValidPath(p) {
  return (
    typeof p === "string" &&
    p.length > 0 &&
    p.length <= MAX_PATH &&
    p !== "/" &&
    !BAD_KEYS.has(p)
  );
}

// A pictographic emoji (or a flag / keycap sequence), and nothing that
// could read as a word or as markup.
function isEmoji(s) {
  if (typeof s !== "string" || !s.length || s.length > MAX_EMOJI) return false;
  if (/[A-Za-z<>&"'`=\/\\\s]/.test(s)) return false;
  return /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u.test(s);
}

// "" | palette name | "#rrggbb" — or null when the value is not a colour.
function normalizeColor(c) {
  if (c === "" || c === undefined || c === null) return "";
  if (typeof c !== "string") return null;
  if (PALETTE.indexOf(c) !== -1) return c;
  if (!HEX_INPUT.test(c)) return null;
  let h = c.slice(1).toLowerCase();
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return "#" + h;
}

// The stored shape of an icon value, or null.
function normalizeIconValue(v) {
  if (!isPlainObject(v)) return null;
  const icon = v.icon;
  if (typeof icon !== "string" || !icon.length || icon.length > MAX_ICON_ID) return null;
  if (icon.indexOf(EMOJI_PREFIX) === 0 && !isEmoji(icon.slice(EMOJI_PREFIX.length))) return null;
  const color = normalizeColor(v.color);
  return { icon: icon, color: color === null ? "" : color };
}

// Rebuild the persisted data from scratch; anything off-shape is dropped.
// Icon ids are NOT checked against getIconIds() here: an id unknown to this
// Obsidian version may be known to the next (renderIcon refuses it meanwhile).
function sanitize(raw) {
  const pins = Object.create(null);
  const icons = Object.create(null);
  if (isPlainObject(raw)) {
    if (isPlainObject(raw.pins)) {
      let n = 0;
      for (const k of Object.keys(raw.pins)) {
        if (n >= MAX_ENTRIES) break;
        if (isValidPath(k) && raw.pins[k] === true) {
          pins[k] = true;
          n++;
        }
      }
    }
    if (isPlainObject(raw.icons)) {
      let n = 0;
      for (const k of Object.keys(raw.icons)) {
        if (n >= MAX_ENTRIES) break;
        if (!isValidPath(k)) continue;
        const v = normalizeIconValue(raw.icons[k]);
        if (v) {
          icons[k] = v;
          n++;
        }
      }
    }
  }
  return { pins, icons };
}

// Iconize's Lucide names: "Li" + PascalCase → Obsidian's "lucide-" + kebab,
// with a hyphen before a run of digits ("LiTable2" → "lucide-table-2").
function lucideFromIconize(name) {
  const m = /^Li([A-Z0-9][A-Za-z0-9]*)$/.exec(name);
  if (!m) return null;
  const kebab = m[1]
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Za-z])([0-9])/g, "$1-$2")
    .toLowerCase();
  return "lucide-" + kebab;
}

// The first user-perceived character of s.
function firstGrapheme(s) {
  if (!s) return "";
  try {
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      const it = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)[Symbol.iterator]();
      const first = it.next();
      return first.done ? "" : first.value.segment;
    }
  } catch (e) {}
  return Array.from(s)[0] || "";
}

function iconLabel(id) {
  return id.indexOf("lucide-") === 0 ? id.slice(7) : id;
}

// Wrap owner[name]. `factory(callOriginal)` returns the replacement, where
// callOriginal(self, args) runs the method being wrapped. Returns an undo
// function, or null when there is nothing to wrap.
function wrapMethod(owner, name, factory) {
  if (!owner || typeof owner[name] !== "function") return null;
  const original = owner[name];
  const hadOwn = Object.prototype.hasOwnProperty.call(owner, name);
  let active = true;
  const replacement = factory(function (self, args) {
    return original.apply(self, args);
  });
  const wrapped = function () {
    return active ? replacement.apply(this, arguments) : original.apply(this, arguments);
  };
  owner[name] = wrapped;
  return function undo() {
    active = false;
    // Only unhook if we are still the outermost wrap; otherwise stay as a
    // pass-through so a later wrapper's chain is not broken.
    if (owner[name] === wrapped) {
      if (hadOwn) owner[name] = original;
      else delete owner[name];
    }
  };
}

function isRealExplorer(view) {
  return !!(
    view &&
    typeof view[METHOD] === "function" &&
    view.fileItems &&
    typeof view.fileItems === "object"
  );
}

function childOfClass(el, cls) {
  if (!el || !el.children) return null;
  for (const c of Array.from(el.children)) {
    if (c.classList && c.classList.contains(cls)) return c;
  }
  return null;
}

module.exports = class TufteExplorerPlugin extends Plugin {
  async onload() {
    this.unloaded = false;
    const data = sanitize(await this.loadData());
    // Unloaded while data.json was being read: register nothing, or the
    // commands, events and explorer wrapper would outlive the module.
    if (this.unloaded) return;
    this.pins = data.pins;
    this.icons = data.icons;
    this.undo = null;
    this.sortedViews = new WeakSet();
    this.saveTimer = null;
    this.lastImport = null;
    this.picker = null;
    this.iconCache = null;
    this.warned = false;

    this.addCommand({
      id: "toggle-pin",
      name: tt("Pin or unpin the current file"),
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!this.isEligible(file)) return false;
        if (!checking) this.setPinned([file.path], !this.pins[file.path]);
        return true;
      }
    });
    this.addCommand({
      id: "set-icon",
      name: tt("Set icon for the current file"),
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!this.isEligible(file)) return false;
        if (!checking) this.openPicker(file);
        return true;
      }
    });

    this.addSettingTab(new ExplorerSettingTab(this.app, this));

    const ws = this.app.workspace;
    const vault = this.app.vault;
    this.registerEvent(ws.on("file-menu", (menu, file, source) => this.onFileMenu(menu, file, source)));
    this.registerEvent(ws.on("files-menu", (menu, files, source) => this.onFilesMenu(menu, files, source)));
    if (vault && typeof vault.on === "function") {
      this.registerEvent(vault.on("rename", (file, oldPath) => this.onRename(file, oldPath)));
      this.registerEvent(vault.on("delete", (file) => this.onDelete(file)));
    }
    // An explorer leaf can be deferred (a placeholder view) until its tab is
    // first shown; the real view is patched when it appears.
    this.registerEvent(ws.on("layout-change", () => this.patch()));
    this.registerEvent(ws.on("css-change", () => this.remeasure()));
    ws.onLayoutReady(() => this.patch());

    // Obsidian inserts a plugin's stylesheet after onload has finished and
    // announces nothing, so the rows decorated at load are first measured
    // without it; re-measure them whenever a stylesheet arrives or leaves.
    if (typeof MutationObserver === "function" && typeof document !== "undefined" && document.head) {
      const observer = new MutationObserver((records) => {
        if (this.unloaded) return;
        const isSheet = (n) => n && (n.nodeName === "STYLE" || n.nodeName === "LINK");
        for (const r of records) {
          if (Array.from(r.addedNodes).some(isSheet) || Array.from(r.removedNodes).some(isSheet)) {
            this.remeasure();
            return;
          }
        }
      });
      observer.observe(document.head, { childList: true });
      this.register(() => observer.disconnect());
    }
  }

  onunload() {
    this.unloaded = true;
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
      this.saveNow();
    }
    if (this.picker) {
      try {
        this.picker.close();
      } catch (e) {}
      this.picker = null;
    }
    if (this.undo) {
      this.undo();
      this.undo = null;
    }
    for (const view of this.views()) {
      let any = false;
      for (const path of Object.keys(view.fileItems)) {
        const item = view.fileItems[path];
        if (this.strip(item)) {
          any = true;
          this.invalidate(view, item);
        }
      }
      if (any) this.resort(view);
    }
  }

  // ---- the explorer views ---------------------------------------------

  views() {
    const ws = this.app.workspace;
    if (!ws || typeof ws.getLeavesOfType !== "function") return [];
    let leaves = [];
    try {
      leaves = ws.getLeavesOfType(EXPLORER_VIEW) || [];
    } catch (e) {
      return [];
    }
    const out = [];
    for (const leaf of leaves) {
      const view = leaf && leaf.view;
      if (isRealExplorer(view)) out.push(view);
    }
    return out;
  }

  patch() {
    // Obsidian still runs an onLayoutReady callback queued before an unload;
    // a wrapper installed then would never be taken off again.
    if (this.unloaded) return;
    const views = this.views();
    if (!views.length) return;
    if (!this.undo) {
      const plugin = this;
      this.undo = wrapMethod(Object.getPrototypeOf(views[0]), METHOD, (callOriginal) =>
        function () {
          const result = callOriginal(this, arguments);
          try {
            return plugin.arrange(this, result);
          } catch (e) {
            plugin.warnOnce(e);
            return result;
          }
        }
      );
      if (!this.undo) return;
    }
    // Draw each real view once through the wrapper (its rows were sorted
    // before we arrived).
    for (const view of views) {
      if (this.sortedViews.has(view)) continue;
      this.sortedViews.add(view);
      this.resort(view);
    }
  }

  resort(view) {
    try {
      if (typeof view.requestSort === "function") view.requestSort();
      else if (typeof view.sort === "function") view.sort();
    } catch (e) {
      this.warnOnce(e);
    }
  }

  refresh() {
    for (const view of this.views()) this.resort(view);
  }

  // Re-measure every decorated row (pinned or iconed) after the CSS changed.
  remeasure() {
    if (this.unloaded) return;
    try {
      const paths = new Set(Object.keys(this.pins).concat(Object.keys(this.icons)));
      for (const view of this.views()) {
        for (const path of paths) {
          if (!Object.prototype.hasOwnProperty.call(view.fileItems, path)) continue;
          const item = view.fileItems[path];
          if (item) this.invalidate(view, item);
        }
      }
    } catch (e) {
      this.warnOnce(e);
    }
  }

  warnOnce(e) {
    if (this.warned) return;
    this.warned = true;
    console.warn("Explorer Pins and Icons: the file explorer did not behave as expected", e);
  }

  // The wrapper's body: a stable partition (pinned first) of one folder's
  // rows, plus each row's decoration.
  arrange(view, items) {
    if (!Array.isArray(items)) return items;
    const pinned = [];
    const rest = [];
    const flags = [];
    for (const item of items) {
      const path = item && item.file ? item.file.path : null;
      const on = typeof path === "string" && this.pins[path] === true;
      flags.push(on);
      (on ? pinned : rest).push(item);
    }
    const last = pinned.length && rest.length ? pinned[pinned.length - 1] : null;
    for (let i = 0; i < items.length; i++) {
      try {
        this.decorate(view, items[i], flags[i], items[i] === last);
      } catch (e) {
        this.warnOnce(e);
      }
    }
    return pinned.length ? pinned.concat(rest) : items;
  }

  decorate(view, item, pinned, last) {
    if (!item || !item.el || !item.el.classList) return;
    const cl = item.el.classList;
    let changed = false;
    if (cl.contains(PIN_CLASS) !== pinned) {
      cl.toggle(PIN_CLASS, pinned);
      changed = true;
    }
    if (cl.contains(LAST_CLASS) !== last) {
      cl.toggle(LAST_CLASS, last);
      changed = true;
    }
    if (this.renderIcon(item)) changed = true;
    if (changed) this.invalidate(view, item);
  }

  // Re-measure one row of the virtualised tree.
  invalidate(view, item) {
    try {
      const inf = view && view.tree && view.tree.infinityScroll;
      if (!inf) return;
      if (typeof inf.invalidate === "function" && item && item.info) inf.invalidate(item);
      else if (typeof inf.invalidateAll === "function") inf.invalidateAll();
    } catch (e) {
      this.warnOnce(e);
    }
  }

  // Remove every trace of the module from one row; true when anything was there.
  strip(item) {
    if (!item) return false;
    let changed = false;
    const cl = item.el && item.el.classList;
    if (cl) {
      if (cl.contains(PIN_CLASS) || cl.contains(LAST_CLASS)) changed = true;
      cl.remove(PIN_CLASS, LAST_CLASS);
    }
    let span;
    while ((span = childOfClass(item.selfEl, ICON_CLASS))) {
      span.remove();
      changed = true;
    }
    return changed;
  }

  // ---- icons ----------------------------------------------------------

  iconIds() {
    if (typeof obsidian.getIconIds !== "function") return [];
    try {
      const ids = obsidian.getIconIds();
      return Array.isArray(ids) ? ids.filter((x) => typeof x === "string") : [];
    } catch (e) {
      return [];
    }
  }

  isKnownIcon(id) {
    if (typeof id !== "string" || !id) return false;
    const ids = this.iconIds();
    if (!this.iconCache || this.iconCache.length !== ids.length) {
      this.iconCache = { length: ids.length, set: new Set(ids) };
    }
    return this.iconCache.set.has(id);
  }

  // Draw (or remove) the icon span of one row. Returns true when the row's
  // height may have changed (a span added, removed, or switched kind).
  renderIcon(item) {
    const selfEl = item.selfEl;
    if (!selfEl || typeof selfEl.insertBefore !== "function") return false;
    const innerEl = item.innerEl && item.innerEl.parentNode === selfEl ? item.innerEl : null;
    const path = item.file ? item.file.path : null;
    const spec = typeof path === "string" && this.icons[path] ? this.icons[path] : null;
    const existing = childOfClass(selfEl, ICON_CLASS);

    if (!spec) {
      if (!existing) return false;
      existing.remove();
      return true;
    }
    const sig = spec.icon + "|" + spec.color;
    const anchor = innerEl || selfEl.firstChild;
    if (existing && existing.getAttribute(SIG_ATTR) === sig && (!innerEl || existing.nextSibling === innerEl)) {
      return false;
    }

    const emoji = spec.icon.indexOf(EMOJI_PREFIX) === 0 ? spec.icon.slice(EMOJI_PREFIX.length) : null;
    const valid = emoji !== null
      ? isEmoji(emoji)
      : typeof obsidian.setIcon === "function" && this.isKnownIcon(spec.icon);
    if (!valid) {
      if (!existing) return false;
      existing.remove();
      return true;
    }

    const doc = selfEl.ownerDocument || document;
    const span = existing || doc.createElement("span");
    const wasEmoji = existing ? existing.classList.contains(EMOJI_CLASS) : null;
    span.className = ICON_CLASS;
    span.textContent = "";
    span.removeAttribute("data-color");
    span.style.color = "";
    if (emoji !== null) {
      span.classList.add(EMOJI_CLASS);
      span.textContent = emoji;
    } else {
      obsidian.setIcon(span, spec.icon);
    }
    applyColor(span, spec.color);
    span.setAttribute(SIG_ATTR, sig);
    if (innerEl) {
      if (span.nextSibling !== innerEl || span.parentNode !== selfEl) selfEl.insertBefore(span, innerEl);
    } else if (span.parentNode !== selfEl) {
      selfEl.insertBefore(span, anchor);
    }
    return !existing || wasEmoji !== (emoji !== null);
  }

  // ---- data -----------------------------------------------------------

  isEligible(file) {
    if (!file || typeof file !== "object") return false;
    const path = file.path;
    if (!isValidPath(path)) return false;
    try {
      if (typeof file.isRoot === "function" && file.isRoot()) return false;
    } catch (e) {}
    return true;
  }

  serialize() {
    const pins = {};
    const icons = {};
    for (const k of Object.keys(this.pins)) pins[k] = true;
    for (const k of Object.keys(this.icons)) {
      icons[k] = { icon: this.icons[k].icon, color: this.icons[k].color };
    }
    return { pins, icons };
  }

  scheduleSave() {
    // Backstop: a dead instance never arms a save (onunload flushes a
    // pending one itself, through saveNow, before this matters).
    if (this.unloaded) return;
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.saveNow();
    }, SAVE_DELAY_MS);
  }

  saveNow() {
    try {
      const p = this.saveData(this.serialize());
      if (p && typeof p.catch === "function") {
        p.catch((e) => console.error("Explorer Pins and Icons: could not save", e));
      }
    } catch (e) {
      console.error("Explorer Pins and Icons: could not save", e);
    }
  }

  changed() {
    this.scheduleSave();
    this.refresh();
  }

  setPinned(paths, on) {
    let any = false;
    for (const p of paths) {
      if (!isValidPath(p)) continue;
      if (on && this.pins[p] !== true) {
        this.pins[p] = true;
        any = true;
      } else if (!on && this.pins[p] === true) {
        delete this.pins[p];
        any = true;
      }
    }
    if (any) this.changed();
    return any;
  }

  setIconFor(path, icon, color) {
    if (!isValidPath(path)) return false;
    const v = normalizeIconValue({ icon: icon, color: color });
    if (!v) return false;
    // A new choice must be drawable now (sanitize() on load stays lenient).
    if (v.icon.indexOf(EMOJI_PREFIX) !== 0 && !this.isKnownIcon(v.icon)) return false;
    this.icons[path] = v;
    this.changed();
    return true;
  }

  removeIcon(path) {
    if (typeof path !== "string" || !this.icons[path]) return false;
    delete this.icons[path];
    this.changed();
    return true;
  }

  // Move the keys at oldPath, and every key under oldPath + "/", to newPath.
  // Prefix-based, so it stays correct whether or not Obsidian also fires a
  // rename for each child of a renamed folder (by then there is nothing left
  // at the child's old path).
  //
  // Obsidian (1.15.1, both adapters) fires the renamed folder's event first,
  // after re-keying it in the vault, then one event per descendant in its
  // file table's order (a subfolder not necessarily before its files), and it
  // refuses a rename onto an existing path. So at a ROOT event (every
  // ancestor folder of oldPath still in the vault) anything already keyed at
  // newPath is stale and is cleared. At a DESCENDANT ECHO (some ancestor of
  // oldPath is gone: renamed in this same operation, its event already ran)
  // an ancestor's prefix move may have put the keys there, so nothing beyond
  // the moves' own destinations is cleared. Accepted residue: an UNKEYED
  // descendant whose destination holds a stale key keeps that key (its own
  // event is an echo). Never clears whole prefixes; no state, no timers.
  onRename(file, oldPath) {
    if (!file || typeof file.path !== "string" || typeof oldPath !== "string") return;
    const newPath = file.path;
    if (newPath === oldPath || !oldPath) return;
    // Each destination must carry exactly what its source carried, in both
    // maps: compute both maps' moves, clear every destination key in BOTH
    // maps (stale keys left by changes made while the module was off), then
    // apply.
    const pinMoves = movesFor(this.pins, oldPath, newPath);
    const iconMoves = movesFor(this.icons, oldPath, newPath);
    const clearDest =
      this.isRootRename(oldPath) && (this.pins[newPath] !== undefined || this.icons[newPath] !== undefined);
    if (!pinMoves.length && !iconMoves.length && !clearDest) return;
    const pinVals = pinMoves.map((m) => this.pins[m[0]]);
    const iconVals = iconMoves.map((m) => this.icons[m[0]]);
    for (const m of pinMoves.concat(iconMoves)) {
      delete this.pins[m[0]];
      delete this.icons[m[0]];
    }
    for (const m of pinMoves.concat(iconMoves)) {
      delete this.pins[m[1]];
      delete this.icons[m[1]];
    }
    if (clearDest) {
      delete this.pins[newPath];
      delete this.icons[newPath];
    }
    pinMoves.forEach((m, i) => {
      if (isValidPath(m[1])) this.pins[m[1]] = pinVals[i];
    });
    iconMoves.forEach((m, i) => {
      if (isValidPath(m[1])) this.icons[m[1]] = iconVals[i];
    });
    this.changed();
  }

  // True when every ancestor folder of oldPath still exists (a root event,
  // not the echo of an ancestor's rename). A top-level path has none. With
  // no usable vault lookup (missing, or throwing — inVault answers false)
  // the event counts as an echo: the conservative side, no extra clearing.
  isRootRename(oldPath) {
    const vault = this.app.vault;
    if (!vault || typeof vault.getAbstractFileByPath !== "function") return false;
    let cut = oldPath.lastIndexOf("/");
    while (cut > 0) {
      const ancestor = oldPath.slice(0, cut);
      if (!this.inVault(ancestor)) return false;
      cut = ancestor.lastIndexOf("/");
    }
    return true;
  }

  onDelete(file) {
    if (!file || typeof file.path !== "string" || !file.path) return;
    const a = dropPrefix(this.pins, file.path);
    const b = dropPrefix(this.icons, file.path);
    // Re-sort too: the folder's gap may now belong to another row, or to none.
    if (a || b) this.changed();
  }

  // ---- menus ----------------------------------------------------------

  onFileMenu(menu, file, source) {
    if (source !== EXPLORER_SOURCE || !menu || typeof menu.addItem !== "function") return;
    if (!this.isEligible(file)) return;
    const pinned = this.pins[file.path] === true;
    menu.addItem((item) =>
      item
        .setTitle(pinned ? tt("Unpin") : tt("Pin to top"))
        .setIcon(pinned ? "lucide-pin-off" : "lucide-pin")
        .onClick(() => this.setPinned([file.path], !pinned))
    );
    menu.addItem((item) =>
      item
        .setTitle(tt("Set icon…"))
        .setIcon("lucide-image-plus")
        .onClick(() => this.openPicker(file))
    );
    if (this.icons[file.path]) {
      menu.addItem((item) =>
        item
          .setTitle(tt("Remove icon"))
          .setIcon("lucide-image-off")
          .onClick(() => this.removeIcon(file.path))
      );
    }
  }

  onFilesMenu(menu, files, source) {
    if (source !== EXPLORER_SOURCE || !menu || typeof menu.addItem !== "function") return;
    if (!Array.isArray(files)) return;
    const chosen = files.filter((f) => this.isEligible(f));
    if (!chosen.length) return;
    const allPinned = chosen.every((f) => this.pins[f.path] === true);
    menu.addItem((item) =>
      item
        .setTitle(allPinned ? tt("Unpin") : tt("Pin to top"))
        .setIcon(allPinned ? "lucide-pin-off" : "lucide-pin")
        .onClick(() => this.setPinned(chosen.map((f) => f.path), !allPinned))
    );
  }

  openPicker(file) {
    if (!this.isEligible(file)) return null;
    if (this.picker) {
      try {
        this.picker.close();
      } catch (e) {}
    }
    const modal = new IconPickerModal(this.app, this, file);
    this.picker = modal;
    modal.open();
    return modal;
  }

  // ---- import ---------------------------------------------------------

  async readForeign(id) {
    const adapter = this.app.vault && this.app.vault.adapter;
    if (!adapter || typeof adapter.exists !== "function" || typeof adapter.read !== "function") return null;
    const p = (this.app.vault.configDir || ".obsidian") + "/plugins/" + id + "/data.json";
    try {
      if (!(await adapter.exists(p))) return null;
      if (typeof adapter.stat === "function") {
        const st = await adapter.stat(p);
        if (st && typeof st.size === "number" && st.size > MAX_IMPORT_BYTES) return null;
      }
      const text = await adapter.read(p);
      if (typeof text !== "string" || text.length > MAX_IMPORT_BYTES) return null;
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  }

  // A path inside the vault, and nothing else. On desktop
  // getAbstractFileByPath also resolves a "file:" URL to a file anywhere on
  // disk (it lstats the target; on Windows "file://host/share/…" goes out over
  // SMB), so such strings from the imported files are refused before the
  // lookup, and a hit must be the vault's own entry for exactly this path.
  inVault(path) {
    if (!isValidPath(path) || /^file:/i.test(path)) return false;
    try {
      const f = this.app.vault.getAbstractFileByPath(path);
      return !!f && f.path === path;
    } catch (e) {
      return false;
    }
  }

  async runImport() {
    let found = 0;
    let pinsN = 0;
    let iconsN = 0;
    const failed = [];

    // Read both files before touching anything, and stop if the module was
    // unloaded meanwhile (a Suite toggle reloads every module): a dead
    // instance must neither change its maps nor schedule a save.
    const aborted = () => ({ found: 0, pins: 0, icons: 0, failed: [], lines: [], hints: [], aborted: true });
    const fep = await this.readForeign(IMPORT_SOURCES.fep);
    if (this.unloaded) return aborted();
    const ico = await this.readForeign(IMPORT_SOURCES.iconize);
    if (this.unloaded) return aborted();
    const filters = isPlainObject(fep) && isPlainObject(fep.pinFilters) ? fep.pinFilters.paths : null;
    if (Array.isArray(filters)) {
      for (const f of filters.slice(0, MAX_ENTRIES)) {
        if (!isPlainObject(f) || f.active === false || f.patternType !== "STRICT") continue;
        const p = f.pattern;
        if (typeof p !== "string" || !p.length) continue;
        found++;
        if (!this.inVault(p) || this.pins[p] === true) continue;
        this.pins[p] = true;
        pinsN++;
      }
    }

    if (isPlainObject(ico)) {
      const keys = Object.keys(ico).filter((k) => k !== "settings").slice(0, MAX_ENTRIES);
      for (const path of keys) {
        const v = ico[path];
        let name = null;
        let color = "";
        if (typeof v === "string") name = v;
        else if (isPlainObject(v) && typeof v.iconName === "string") {
          name = v.iconName;
          const c = typeof v.iconColor === "string" && HEX_INPUT.test(v.iconColor) ? normalizeColor(v.iconColor) : "";
          color = c || "";
        }
        if (name === null || !name.length || name.length > MAX_ICON_ID) continue;
        found++;
        if (!this.inVault(path) || this.icons[path]) continue;
        let icon = null;
        if (isEmoji(name)) icon = EMOJI_PREFIX + name;
        else {
          const id = lucideFromIconize(name);
          if (id && this.isKnownIcon(id)) icon = id;
          // Iconize's "native" mode also uses Li for Obsidian's own
          // unprefixed icons (sheets-in-box, vault, dice, …).
          else if (id && this.isKnownIcon(id.slice(7))) icon = id.slice(7);
        }
        if (!icon) {
          failed.push(path);
          continue;
        }
        this.icons[path] = { icon: icon, color: color };
        iconsN++;
      }
    }

    const lines = [];
    if (!found) lines.push(tt("Nothing to import"));
    else {
      lines.push(tt("Pins imported") + ": " + pinsN);
      lines.push(tt("Icons imported") + ": " + iconsN);
      if (failed.length) {
        const shown = failed.slice(0, MAX_LISTED_FAILURES).join(", ");
        lines.push(tt("Could not be imported") + ": " + shown + (failed.length > MAX_LISTED_FAILURES ? ", …" : ""));
      }
    }
    this.lastImport = lines;
    if (pinsN || iconsN) this.changed();
    const hints = this.foreignStillOn();
    try {
      new Notice(lines.concat(hints).join("\n"));
    } catch (e) {}
    return { found, pins: pinsN, icons: iconsN, failed, lines, hints };
  }

  // One line per source plugin that still draws into rows this module marks:
  // Iconize while this module holds an icon, File Explorer++ while it holds a
  // pin and File Explorer++'s own pinning is not known to be off.
  foreignStillOn() {
    try {
      const plugins = this.app.plugins;
      const enabled = plugins && plugins.enabledPlugins;
      if (!enabled || typeof enabled.has !== "function") return [];
      const out = [];
      if (enabled.has(IMPORT_SOURCES.iconize) === true && Object.keys(this.icons).length > 0)
        out.push(tt("Iconize is still enabled. Turn it off, then reload Obsidian."));
      if (enabled.has(IMPORT_SOURCES.fep) === true && Object.keys(this.pins).length > 0 && !this.fepPinningOff())
        out.push(tt("File Explorer++ is still enabled. Turn off its pinning, or the plugin, then reload Obsidian."));
      return out;
    } catch (e) {
      return [];
    }
  }

  // True only when File Explorer++'s live settings say its pinning is off;
  // anything missing, mistyped or throwing counts as not known to be off.
  fepPinningOff() {
    try {
      const inst = this.app.plugins.plugins[IMPORT_SOURCES.fep];
      const pf = inst && inst.settings && inst.settings.pinFilters;
      return !!pf && typeof pf === "object" && pf.active === false;
    } catch (e) {
      return false;
    }
  }
};

function applyColor(el, color) {
  if (PALETTE.indexOf(color) !== -1) el.setAttribute("data-color", color);
  else if (typeof color === "string" && HEX_STORED.test(color)) el.style.color = color;
}

// [from, to] for the key at oldPath and every key under oldPath + "/".
function movesFor(map, oldPath, newPath) {
  const prefix = oldPath + "/";
  const moves = [];
  for (const k of Object.keys(map)) {
    if (k === oldPath) moves.push([k, newPath]);
    else if (k.indexOf(prefix) === 0) moves.push([k, newPath + "/" + k.slice(prefix.length)]);
  }
  return moves;
}

function dropPrefix(map, path) {
  const prefix = path + "/";
  let any = false;
  for (const k of Object.keys(map)) {
    if (k === path || k.indexOf(prefix) === 0) {
      delete map[k];
      any = true;
    }
  }
  return any;
}

class IconPickerModal extends Modal {
  constructor(app, plugin, file) {
    super(app);
    this.plugin = plugin;
    this.file = file;
    this.path = file.path;
    const current = plugin.icons[this.path];
    this.color = current ? current.color : "";
    this.results = [];
    this.emoji = null;
    this.shown = 0;
  }

  onOpen() {
    const plugin = this.plugin;
    const { contentEl } = this;
    contentEl.empty();
    if (this.modalEl && this.modalEl.classList) this.modalEl.classList.add(PICKER_CLASS);
    const title = String(this.file.name || this.path);
    if (typeof this.setTitle === "function") this.setTitle(title);
    else if (this.titleEl) this.titleEl.textContent = title;

    this.inputEl = contentEl.createEl("input", {
      cls: "tufte-explorer-search",
      type: "text",
      attr: { placeholder: tt("Search icons, or type an emoji"), spellcheck: "false" }
    });
    this.inputEl.addEventListener("input", () => this.renderResults());
    this.inputEl.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" && !evt.isComposing) {
        evt.preventDefault();
        this.pickFirst();
      }
    });

    const row = contentEl.createDiv({ cls: "tufte-explorer-colors" });
    row.createSpan({ cls: "tufte-explorer-colors-label", text: tt("Icon color") });
    this.swatches = [];
    const addSwatch = (color, label) => {
      const b = row.createEl("button", {
        cls: "tufte-explorer-swatch",
        attr: { type: "button", "aria-label": label }
      });
      if (color === "") b.classList.add("is-default");
      else b.setAttribute("data-color", color);
      b.addEventListener("click", () => this.chooseColor(color));
      this.swatches.push({ color, el: b });
      return b;
    };
    addSwatch("", tt("Default"));
    for (const name of PALETTE) addSwatch(name, colorLabel(name));
    this.customEl = row.createEl("input", {
      cls: "tufte-explorer-swatch tufte-explorer-custom",
      type: "color",
      attr: { "aria-label": tt("Custom color") }
    });
    if (HEX_STORED.test(this.color)) this.customEl.value = this.color;
    const onCustom = () => {
      const c = normalizeColor(this.customEl.value);
      if (c && HEX_STORED.test(c)) this.chooseColor(c);
    };
    this.customEl.addEventListener("input", onCustom);
    this.customEl.addEventListener("change", onCustom);

    this.gridEl = contentEl.createDiv({ cls: "tufte-explorer-grid" });
    this.gridEl.addEventListener("scroll", () => {
      const g = this.gridEl;
      if (g.scrollTop + g.clientHeight >= g.scrollHeight - 120) this.renderMore();
    });

    if (plugin.icons[this.path]) {
      const foot = contentEl.createDiv({ cls: "tufte-explorer-picker-footer" });
      this.removeEl = foot.createEl("button", { text: tt("Remove icon"), attr: { type: "button" } });
      this.removeEl.addEventListener("click", () => {
        plugin.removeIcon(this.path);
        this.close();
      });
    }

    this.paintColor();
    this.renderResults();
    try {
      this.inputEl.focus();
    } catch (e) {}
  }

  onClose() {
    if (this.contentEl) this.contentEl.empty();
    if (this.plugin.picker === this) this.plugin.picker = null;
  }

  query() {
    return this.inputEl ? String(this.inputEl.value || "") : "";
  }

  computeResults() {
    const q = this.query().trim();
    const g = firstGrapheme(q);
    this.emoji = isEmoji(g) ? g : null;
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const ids = this.plugin.iconIds();
    this.results = terms.length
      ? ids.filter((id) => {
          const s = iconLabel(id).toLowerCase();
          return terms.every((t) => s.indexOf(t) !== -1);
        })
      : ids;
  }

  renderResults() {
    this.computeResults();
    this.gridEl.empty();
    this.shown = 0;
    if (this.emoji) {
      const b = this.gridEl.createEl("button", {
        cls: "tufte-explorer-tile is-emoji",
        attr: { type: "button", "aria-label": this.emoji }
      });
      b.textContent = this.emoji;
      const e = this.emoji;
      b.addEventListener("click", () => this.chooseIcon(EMOJI_PREFIX + e));
    }
    this.renderMore();
  }

  // Append the next chunk of tiles, so that opening is instant even with
  // Obsidian's ~1,500 icons.
  renderMore() {
    if (typeof obsidian.setIcon !== "function") return;
    const end = Math.min(this.results.length, this.shown + CHUNK);
    for (let i = this.shown; i < end; i++) {
      const id = this.results[i];
      const label = iconLabel(id);
      const b = this.gridEl.createEl("button", {
        cls: "tufte-explorer-tile",
        attr: { type: "button", "aria-label": label, "data-icon": id }
      });
      obsidian.setIcon(b, id);
      b.addEventListener("click", () => this.chooseIcon(id));
    }
    this.shown = end;
  }

  pickFirst() {
    if (this.emoji) return this.chooseIcon(EMOJI_PREFIX + this.emoji);
    if (this.results.length) return this.chooseIcon(this.results[0]);
  }

  chooseIcon(icon) {
    const ok = this.plugin.setIconFor(this.path, icon, this.color);
    if (ok) this.close();
    return ok;
  }

  chooseColor(color) {
    const c = normalizeColor(color);
    if (c === null) return;
    this.color = c;
    this.paintColor();
    const current = this.plugin.icons[this.path];
    if (current && current.color !== c) this.plugin.setIconFor(this.path, current.icon, c);
  }

  // The grid previews the chosen colour; the chosen swatch carries a ring.
  paintColor() {
    if (this.gridEl) {
      this.gridEl.removeAttribute("data-color");
      this.gridEl.style.color = "";
      applyColor(this.gridEl, this.color);
    }
    for (const s of this.swatches || []) s.el.classList.toggle("is-selected", s.color === this.color);
    if (this.customEl) this.customEl.classList.toggle("is-selected", HEX_STORED.test(this.color));
  }
}

class ExplorerSettingTab extends PluginSettingTab {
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
        "Pin files and folders to the top of their folder in the file explorer, and give any " +
          "item an icon and a color. Right-click an item in the file explorer to begin. Pinned " +
          "items are set one size larger, and a gap follows them."
      )
    });

    let resultEl = null;
    new Setting(containerEl)
      .setName(tt("Import from File Explorer++ and Iconize"))
      .setDesc(
        tt(
          "Copies the pins and icons already set up in those two plugins, if they are installed " +
            "in this vault. Their own settings are left as they are; turn the two plugins off " +
            "afterwards so that nothing is drawn twice."
        )
      )
      .addButton((button) =>
        button.setButtonText(tt("Import")).onClick(async () => {
          await plugin.runImport();
          this.renderImport(resultEl);
        })
      );
    resultEl = containerEl.createDiv({ cls: "tufte-explorer-import-result setting-item-description" });
    this.renderImport(resultEl);
  }

  renderImport(el) {
    if (!el) return;
    el.empty();
    const lines = (this.plugin.lastImport || []).concat(this.plugin.foreignStillOn());
    for (const line of lines) el.createDiv({ text: line });
  }
}
