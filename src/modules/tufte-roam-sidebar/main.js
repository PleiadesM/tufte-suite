const obsidian = require("obsidian");
const { Plugin, PluginSettingTab, Setting } = obsidian;

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-roam.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN roam
var TUFTE_L10N = {
  "Toggle left and right sidebars": { "zh": "切换左右侧边栏", "ja": "左右のサイドバーを切り替え", "ko": "왼쪽 및 오른쪽 사이드바 토글", "fr": "Afficher ou masquer les barres latérales gauche et droite", "it": "Mostra o nascondi le barre laterali sinistra e destra", "es": "Mostrar u ocultar las barras laterales izquierda y derecha", "zh-tw": "切換左右側邊欄", "de": "Linke und rechte Seitenleiste ein-/ausblenden", "pt": "Mostrar ou ocultar as barras laterais esquerda e direita", "ru": "Переключить левую и правую боковые панели", "uk": "Перемкнути ліву та праву бічні панелі", "pl": "Przełącz lewy i prawy pasek boczny", "nl": "Linker- en rechterzijbalk tonen/verbergen", "tr": "Sol ve sağ kenar çubuklarını aç/kapat", "pt-br": "Alternar as barras laterais esquerda e direita", "cs": "Přepnout levý a pravý postranní panel", "sk": "Prepnúť ľavý a pravý bočný panel", "da": "Vis/skjul venstre og højre sidebjælke", "ar": "تبديل الشريطين الجانبيين الأيسر والأيمن", "sr": "Укључи или искључи леву и десну бочну траку", "bn": "বাম ও ডান সাইডবার টগল করুন", "ca": "Mostra o amaga les barres laterals esquerra i dreta", "el": "Εναλλαγή αριστερής και δεξιάς πλευρικής στήλης", "ro": "Comută barele laterale din stânga și din dreapta", "sv": "Visa/dölj vänster och höger sidofält", "fi": "Näytä tai piilota vasen ja oikea sivupalkki", "hu": "Bal és jobb oldalsáv be- és kikapcsolása", "sq": "Shfaq/fshih shiritat anësorë majtas dhe djathtas", "no": "Vis eller skjul venstre og høyre sidefelt", "lv": "Pārslēgt kreiso un labo sānjoslu", "vi": "Bật/tắt thanh bên trái và phải", "he": "הצגה או הסתרה של סרגלי הצד השמאלי והימני", "ms": "Togol bar sisi kiri dan kanan", "id": "Alihkan bilah sisi kiri dan kanan", "fa": "نمایش یا پنهان‌کردن نوارهای کناری چپ و راست", "be": "Пераключыць левую і правую бакавыя панэлі", "ne": "बायाँ र दायाँ साइडबार टगल गर्नुहोस्", "th": "สลับแถบด้านข้างซ้ายและขวา", "uz": "Chap va o'ng yon panellarni ko'rsatish/yashirish", "am": "የግራና የቀኝ የጎን አሞሌዎችን አሳይ/ደብቅ", "sa": "वामदक्षिणपार्श्वपट्टिकयोः प्रदर्शनं गोपनं च", "ga": "Scoránaigh na barraí taoibh ar chlé agus ar dheis", "ka": "მარცხენა და მარჯვენა გვერდითი ზოლების ჩვენება/დამალვა", "kh": "បិទ/បើករបារចំហៀងឆ្វេង និងស្ដាំ" },
  "Toggle sidebar panel": { "zh": "切换侧栏窗格", "ja": "サイドペインを切り替え", "ko": "사이드 패널 토글", "fr": "Afficher ou masquer le panneau latéral", "it": "Mostra o nascondi il pannello laterale", "es": "Mostrar u ocultar el panel lateral", "zh-tw": "切換側欄窗格", "de": "Seitenpanel ein-/ausblenden", "pt": "Mostrar ou ocultar o painel lateral", "ru": "Переключить боковую колонку", "uk": "Перемкнути бічну колонку", "pl": "Przełącz panel boczny", "nl": "Zijpaneel tonen/verbergen", "tr": "Kenar panelini aç/kapat", "pt-br": "Alternar o painel lateral", "cs": "Přepnout boční sloupec", "sk": "Prepnúť bočný stĺpec", "da": "Vis/skjul sidepanelet", "ar": "تبديل اللوحة الجانبية", "sr": "Укључи или искључи бочни панел", "bn": "পার্শ্ব প্যানেল টগল করুন", "ca": "Mostra o amaga el panell lateral", "el": "Εναλλαγή πλευρικού πλαισίου", "ro": "Comută panoul lateral", "sv": "Visa/dölj sidopanelen", "fi": "Näytä tai piilota sivupaneeli", "hu": "Oldalpanel be- és kikapcsolása", "sq": "Shfaq/fshih panelin anësor", "no": "Vis eller skjul sideruten", "lv": "Pārslēgt sānu paneli", "vi": "Bật/tắt khung bên", "he": "הצגה או הסתרה של חלונית הצד", "ms": "Togol panel sisi", "id": "Alihkan panel samping", "fa": "نمایش یا پنهان‌کردن پنل کناری", "be": "Пераключыць бакавую калонку", "ne": "साइड प्यानल टगल गर्नुहोस्", "th": "สลับแผงข้าง", "uz": "Yon ustunni ko'rsatish/yashirish", "am": "የጎን ፓነልን አሳይ/ደብቅ", "sa": "पार्श्वफलकस्य प्रदर्शनं गोपनं च", "ga": "Scoránaigh an painéal taoibh", "ka": "გვერდითი პანელის ჩვენება/დამალვა", "kh": "បិទ/បើកបន្ទះចំហៀង" },
  "The main area holds at most two panels: a main panel and a sidebar panel beside it. Any further split opens as a tab in the sidebar panel, and Cmd/Ctrl + Shift + Click opens a note there. Stacked tabs become flat bars, top to bottom; the sidebar panel stacks on its own once it holds two tabs.": { "zh": "主区域最多容纳两个窗格：主窗格，以及其旁的侧栏窗格。此后再拆分出的内容都会作为标签页在侧栏窗格中打开；Cmd/Ctrl + Shift + Click 可在其中打开笔记。堆叠标签页呈现为自上而下排列的扁平标题栏；侧栏窗格一旦容纳两个标签页，便会自行堆叠。", "ja": "メイン領域には最大二つのペインを置けます。メインペインと、その横のサイドペインです。それ以上の分割はサイドペインのタブとして開き、Cmd/Ctrl + Shift + Click でノートをそこに開きます。スタックしたタブは上から下へ並ぶ平らなタイトルバーになり、サイドペインはタブが二つになると自動的にスタックされます。", "ko": "메인 영역에는 최대 두 개의 패널, 곧 메인 패널과 그 옆의 사이드 패널만 둡니다. 그 이상의 분할은 사이드 패널의 탭으로 열리며, Cmd/Ctrl + Shift + Click으로 노트를 그곳에 열 수 있습니다. 쌓인 탭은 위에서 아래로 놓인 납작한 막대가 되고, 사이드 패널은 탭이 두 개가 되면 스스로 쌓입니다.", "fr": "La zone principale contient au plus deux panneaux : un panneau principal et, à côté, un panneau latéral. Toute division supplémentaire s'ouvre comme onglet dans le panneau latéral, et Cmd/Ctrl + Shift + Click y ouvre une note. Les onglets empilés deviennent des barres plates, de haut en bas ; le panneau latéral s'empile de lui-même dès qu'il contient deux onglets.", "it": "L'area principale contiene al massimo due pannelli: un pannello principale e, accanto, un pannello laterale. Ogni ulteriore divisione si apre come scheda nel pannello laterale, e Cmd/Ctrl + Shift + Click vi apre una nota. Le schede impilate diventano barre piatte, dall'alto verso il basso; il pannello laterale si impila da sé non appena contiene due schede.", "es": "El área principal contiene como máximo dos paneles: un panel principal y, a su lado, un panel lateral. Cualquier división adicional se abre como pestaña en el panel lateral, y Cmd/Ctrl + Shift + Click abre allí una nota. Las pestañas apiladas se convierten en barras planas, de arriba abajo; el panel lateral se apila por sí solo en cuanto contiene dos pestañas.", "zh-tw": "主區域最多容納兩個窗格：主窗格，以及其旁的側欄窗格。此後再分割出的內容都會以分頁形式在側欄窗格中開啟；Cmd/Ctrl + Shift + Click 可在其中開啟筆記。堆疊分頁呈現為由上而下排列的扁平標題列；側欄窗格一旦容納兩個分頁，便會自行堆疊。", "de": "Der Hauptbereich fasst höchstens zwei Panels: ein Hauptpanel und daneben ein Seitenpanel. Jede weitere Teilung öffnet sich als Tab im Seitenpanel, und Cmd/Ctrl + Shift + Click öffnet dort eine Notiz. Gestapelte Tabs werden zu flachen Streifen, von oben nach unten; das Seitenpanel stapelt sich von selbst, sobald es zwei Tabs enthält.", "pt": "A área principal contém no máximo dois painéis: um painel principal e, ao seu lado, um painel lateral. Qualquer divisão adicional abre como separador no painel lateral, e Cmd/Ctrl + Shift + Click abre aí uma nota. Os separadores empilhados passam a barras planas, de cima para baixo; o painel lateral empilha-se por si só assim que contém dois separadores.", "ru": "Основная область вмещает не более двух колонок: главную колонку и боковую колонку рядом с ней. Любое дальнейшее разделение открывается как вкладка в боковой колонке, а Cmd/Ctrl + Shift + Click открывает там заметку. Вкладки, сложенные стопкой, становятся плоскими строками заголовков, расположенными сверху вниз; боковая колонка сама складывает вкладки в стопку, как только в ней оказываются две вкладки.", "uk": "Основна область вміщує щонайбільше дві колонки: головну колонку й бічну колонку поруч із нею. Будь-який подальший поділ відкривається як вкладка в бічній колонці, а Cmd/Ctrl + Shift + Click відкриває там нотатку. Вкладки, складені стосом, стають пласкими рядками заголовків згори донизу; бічна колонка сама складає вкладки в стос, щойно в ній опиняються дві вкладки.", "pl": "Obszar główny mieści najwyżej dwa panele: panel główny i obok niego panel boczny. Każdy kolejny podział otwiera się jako karta w panelu bocznym, a Cmd/Ctrl + Shift + Click otwiera tam notatkę. Karty ułożone w stos stają się płaskimi belkami tytułowymi, od góry do dołu; panel boczny sam układa karty w stos, gdy tylko zawiera dwie karty.", "nl": "Het hoofdgebied bevat hooguit twee panelen: een hoofdpaneel en daarnaast een zijpaneel. Elke verdere splitsing opent als tabblad in het zijpaneel, en Cmd/Ctrl + Shift + Click opent daar een notitie. Gestapelde tabbladen worden platte balken, van boven naar beneden; het zijpaneel stapelt vanzelf zodra het twee tabbladen bevat.", "tr": "Ana alan en fazla iki panel barındırır: bir ana panel ve yanında bir kenar paneli. Sonraki her bölme kenar panelinde bir sekme olarak açılır; Cmd/Ctrl + Shift + Click ise bir notu orada açar. Yığılmış sekmeler yukarıdan aşağıya dizilen düz başlık şeritlerine dönüşür; kenar paneli iki sekme barındırdığı anda kendiliğinden yığılır.", "pt-br": "A área principal comporta no máximo dois painéis: um painel principal e, ao lado dele, um painel lateral. Qualquer divisão adicional abre como aba no painel lateral, e Cmd/Ctrl + Shift + Click abre uma nota ali. As abas empilhadas viram barras planas, de cima para baixo; o painel lateral se empilha sozinho assim que contém duas abas.", "cs": "Hlavní oblast pojme nejvýše dva sloupce: hlavní sloupec a vedle něj boční sloupec. Každé další rozdělení se otevře jako karta v bočním sloupci a Cmd/Ctrl + Shift + Click tam otevře poznámku. Karty skládané na sebe se mění v ploché titulkové pruhy seřazené shora dolů; boční sloupec začne karty skládat sám, jakmile obsahuje dvě karty.", "sk": "Hlavná oblasť pojme najviac dva stĺpce: hlavný stĺpec a vedľa neho bočný stĺpec. Každé ďalšie rozdelenie sa otvorí ako karta v bočnom stĺpci a Cmd/Ctrl + Shift + Click tam otvorí poznámku. Karty skladané na seba sa menia na ploché titulkové pruhy zoradené zhora nadol; bočný stĺpec začne karty skladať sám, len čo obsahuje dve karty.", "da": "Hovedområdet rummer højst to paneler: et hovedpanel og ved siden af det et sidepanel. Enhver yderligere opdeling åbner som fane i sidepanelet, og Cmd/Ctrl + Shift + Click åbner en note dér. Stablede faner bliver til flade striber, oppefra og ned; sidepanelet stabler sig selv, så snart det rummer to faner.", "ar": "تضمّ المنطقة الرئيسية لوحتين على الأكثر: لوحة رئيسية ولوحة جانبية بجوارها. يُفتح كل تقسيم إضافي علامةَ تبويب في اللوحة الجانبية، ويفتح Cmd/Ctrl + Shift + Click ملاحظةً هناك. تصبح علامات التبويب المكدّسة سطورَ عناوين مسطّحة مرتّبة من الأعلى إلى الأسفل؛ وتتكدّس علامات التبويب في اللوحة الجانبية من تلقاء نفسها حين تضمّ علامتَي تبويب.", "sr": "Главна област садржи највише два панела: главни панел и поред њега бочни панел. Свака даља подела отвара се као картица у бочном панелу, а Cmd/Ctrl + Shift + Click тамо отвара белешку. Сложене картице постају равне насловне линије поређане одозго надоле; бочни панел сам слаже своје картице чим их садржи две.", "bn": "প্রধান এলাকায় সর্বোচ্চ দুটি প্যানেল থাকে: একটি প্রধান প্যানেল এবং তার পাশে একটি পার্শ্ব প্যানেল। এর পরের যেকোনো স্প্লিট পার্শ্ব প্যানেলে একটি ট্যাব হিসেবে খোলে, আর Cmd/Ctrl + Shift + Click সেখানে একটি নোট খোলে। স্ট্যাক করা ট্যাবগুলো ওপর থেকে নিচে সাজানো সমতল বারে পরিণত হয়; পার্শ্ব প্যানেলে দুটি ট্যাব হলেই সেটি নিজে থেকে স্ট্যাক হয়।", "ca": "L’àrea principal conté com a màxim dos panells: un panell principal i, al costat, un panell lateral. Qualsevol divisió addicional s’obre com a pestanya al panell lateral, i Cmd/Ctrl + Shift + Click hi obre una nota. Les pestanyes apilades esdevenen barres planes, de dalt a baix; el panell lateral s’apila tot sol tan bon punt conté dues pestanyes.", "el": "Η κύρια περιοχή περιέχει το πολύ δύο πλαίσια: ένα κύριο πλαίσιο και, δίπλα του, ένα πλευρικό πλαίσιο. Κάθε επιπλέον διαίρεση ανοίγει ως καρτέλα στο πλευρικό πλαίσιο, και το Cmd/Ctrl + Shift + Click ανοίγει εκεί μια σημείωση. Οι στοιβαγμένες καρτέλες γίνονται επίπεδες γραμμές τίτλου, από πάνω προς τα κάτω· το πλευρικό πλαίσιο στοιβάζει τις καρτέλες του από μόνο του μόλις περιέχει δύο.", "ro": "Zona principală cuprinde cel mult două panouri: un panou principal și, alături, un panou lateral. Orice împărțire suplimentară se deschide ca filă în panoul lateral, iar Cmd/Ctrl + Shift + Click deschide acolo o notiță. Filele stivuite devin bare plate, de sus în jos; panoul lateral se stivuiește singur de îndată ce conține două file.", "sv": "Huvudområdet rymmer högst två paneler: en huvudpanel och bredvid den en sidopanel. Varje ytterligare delning öppnas som en flik i sidopanelen, och Cmd/Ctrl + Shift + Click öppnar en anteckning där. Staplade flikar blir platta titelrader, uppifrån och ned; sidopanelen staplas av sig själv så snart den rymmer två flikar.", "fi": "Pääalue sisältää enintään kaksi paneelia: pääpaneelin ja sen vieressä sivupaneelin. Jokainen uusi jako avautuu välilehtenä sivupaneeliin, ja Cmd/Ctrl + Shift + Click avaa muistiinpanon sinne. Pinotut välilehdet muuttuvat litteiksi otsikkoriveiksi ylhäältä alas; sivupaneeli pinoaa välilehtensä itsestään heti, kun siinä on kaksi välilehteä.", "hu": "A fő terület legfeljebb két panelt tartalmaz: egy fő panelt és mellette egy oldalpanelt. Minden további felosztás lapként nyílik meg az oldalpanelen, a Cmd/Ctrl + Shift + Click pedig ott nyit meg egy jegyzetet. A halmozott lapok lapos fejlécekké válnak, felülről lefelé; az oldalpanel magától halmozza a lapjait, amint két lap van benne.", "sq": "Zona kryesore mban më së shumti dy panele: një panel kryesor dhe pranë tij një panel anësor. Çdo ndarje e mëtejshme hapet si skedë te paneli anësor, dhe Cmd/Ctrl + Shift + Click hap një shënim aty. Skedat e grumbulluara bëhen rreshta të sheshtë titujsh, nga lart poshtë; paneli anësor i grumbullon skedat vetë sapo të mbajë dy skeda.", "no": "Hovedområdet rommer høyst to ruter: en hovedrute og ved siden av den en siderute. Hver videre deling åpnes som en fane i sideruten, og Cmd/Ctrl + Shift + Click åpner et notat der. Stablede faner blir flate tittellinjer ordnet ovenfra og ned; sideruten stabler fanene sine av seg selv så snart den rommer to faner.", "lv": "Galvenajā apgabalā ir ne vairāk kā divi paneļi: galvenais panelis un blakus tam sānu panelis. Katrs nākamais sadalījums atveras kā cilne sānu panelī, un Cmd/Ctrl + Shift + Click atver tur piezīmi. Sakrautās cilnes kļūst par plakanām virsrakstu rindām no augšas uz leju; sānu panelis pats sakrauj savas cilnes, tiklīdz tajā ir divas cilnes.", "vi": "Vùng chính chứa tối đa hai khung: một khung chính và một khung bên đặt cạnh nó. Mọi lần chia thêm đều mở thành một thẻ trong khung bên, và Cmd/Ctrl + Shift + Click mở một ghi chú tại đó. Các thẻ xếp chồng trở thành những thanh phẳng, xếp từ trên xuống dưới; khung bên tự xếp chồng khi đã chứa hai thẻ.", "he": "האזור הראשי מכיל לכל היותר שתי חלוניות: חלונית ראשית וחלונית צד לצידה. כל פיצול נוסף נפתח כלשונית בחלונית הצד, ו-Cmd/Ctrl + Shift + Click פותח שם פתק. לשוניות מוערמות הופכות לשורות כותרת שטוחות, מלמעלה למטה; חלונית הצד מערימה את לשוניותיה מעצמה ברגע שיש בה שתי לשוניות.", "ms": "Kawasan utama memuatkan paling banyak dua panel: panel utama dan panel sisi di sebelahnya. Sebarang pemisahan seterusnya dibuka sebagai tab dalam panel sisi, dan Cmd/Ctrl + Shift + Click membuka nota di situ. Tab bertindan menjadi bar rata, tersusun dari atas ke bawah; panel sisi bertindan dengan sendirinya sebaik sahaja ia memuatkan dua tab.", "id": "Area utama memuat paling banyak dua panel: panel utama dan panel samping di sebelahnya. Setiap pemisahan berikutnya terbuka sebagai tab di panel samping, dan Cmd/Ctrl + Shift + Click membuka catatan di sana. Tab bertumpuk menjadi bilah datar, tersusun dari atas ke bawah; panel samping menumpuk dengan sendirinya begitu memuat dua tab.", "fa": "ناحیهٔ اصلی حداکثر دو پنل را در خود جای می‌دهد: یک پنل اصلی و یک پنل کناری در کنار آن. هر تقسیم دیگری به‌صورت یک برگه در پنل کناری باز می‌شود، و Cmd/Ctrl + Shift + Click یادداشتی را همان‌جا باز می‌کند. برگه‌های انباشته به ردیف‌هایی تخت از عنوان‌ها، از بالا به پایین، بدل می‌شوند؛ پنل کناری به‌محض آنکه دو برگه در خود داشته باشد، خودبه‌خود برگه‌هایش را انباشته می‌کند.", "be": "Асноўная вобласць змяшчае не больш за дзве калонкі: галоўную калонку і бакавую калонку побач з ёй. Любы далейшы падзел адкрываецца як укладка ў бакавой калонцы, а Cmd/Ctrl + Shift + Click адкрывае там нататку. Укладкі, складзеныя стосам, становяцца пляскатымі радкамі загалоўкаў зверху ўніз; бакавая калонка сама складае ўкладкі ў стос, як толькі ў ёй апынаюцца дзве ўкладкі.", "ne": "मुख्य क्षेत्रमा बढीमा दुईवटा प्यानल रहन्छन्: एउटा मुख्य प्यानल र त्यसको छेउमा एउटा साइड प्यानल। त्यसपछिको कुनै पनि विभाजन साइड प्यानलमा ट्याबका रूपमा खुल्छ, र Cmd/Ctrl + Shift + Click ले त्यहाँ नोट खोल्छ। थाक लगाइएका ट्याबहरू माथिदेखि तलसम्म मिलाइएका समतल पट्टीहरू बन्छन्; साइड प्यानलमा दुईवटा ट्याब भएपछि त्यो आफैँ थाक लाग्छ।", "th": "พื้นที่หลักมีได้ไม่เกินสองแผง คือแผงหลักและแผงข้างที่อยู่ติดกัน การแยกเพิ่มเติมใด ๆ จะเปิดเป็นแท็บในแผงข้าง และ Cmd/Ctrl + Shift + Click จะเปิดโน้ตในแผงนั้น แท็บที่ซ้อนกันจะกลายเป็นแถบแบนเรียงจากบนลงล่าง ส่วนแผงข้างจะซ้อนแท็บเองเมื่อมีแท็บครบสองแท็บ", "uz": "Asosiy maydonda ko'pi bilan ikkita ustun bo'ladi: asosiy ustun va uning yonida yon ustun. Har qanday qo'shimcha bo'linish yon ustunda yorliq sifatida ochiladi, Cmd/Ctrl + Shift + Click esa qaydni o'sha yerda ochadi. Taxlangan yorliqlar yuqoridan pastga tekis sarlavha qatorlariga aylanadi; yon ustunda ikkita yorliq bo'lishi bilanoq u o'z-o'zidan taxlanadi.", "am": "ዋናው ቦታ ቢበዛ ሁለት ፓነሎችን ይይዛል፦ ዋና ፓነልና ከጎኑ የጎን ፓነል። ማንኛውም ተጨማሪ ክፍፍል በጎን ፓነሉ ውስጥ እንደ ትር ይከፈታል፤ Cmd/Ctrl + Shift + Click ደግሞ ማስታወሻን እዚያው ይከፍታል። የተደራረቡ ትሮች ከላይ ወደ ታች የተደረደሩ ጠፍጣፋ የርዕስ መስመሮች ይሆናሉ፤ የጎን ፓነሉ ሁለት ትሮችን እንደያዘ በራሱ ይደራረባል።", "sa": "मुख्यक्षेत्रे अधिकतमं द्वे फलके भवतः — मुख्यफलकं तस्य पार्श्वे पार्श्वफलकं च। प्रत्येकम् अतिरिक्तं विभाजनं पार्श्वफलके टैब्-रूपेण उद्घाट्यते, Cmd/Ctrl + Shift + Click च टिप्पणीं तत्रैव उद्घाटयति। स्तूपीकृत-टैब्-पत्राणि उपरितः अधः यावत् समतल-शीर्षकरेखाः भवन्ति; पार्श्वफलके टैब्-द्वये सति तत् स्वयमेव स्तूपीभवति।", "ga": "Bíonn dhá phainéal ar a mhéad sa phríomhlimistéar: príomhphainéal agus painéal taoibh lena ais. Osclaítear aon scoilt bhreise mar chluaisín sa phainéal taoibh, agus osclaíonn Cmd/Ctrl + Shift + Click nóta ansin. Déantar stiallacha cothroma teidil de na cluaisíní cruachta, ó bharr go bun; cruachann an painéal taoibh a chluaisíní uaidh féin a luaithe a bhíonn dhá chluaisín ann.", "ka": "მთავარი არე იტევს არაუმეტეს ორ პანელს: მთავარ პანელს და მის გვერდით გვერდით პანელს. ყოველი დამატებითი გაყოფა გვერდით პანელში ჩანართად იხსნება, ხოლო Cmd/Ctrl + Shift + Click ჩანაწერს იქვე ხსნის. დაწყობილი ჩანართები ზემოდან ქვემოთ ბრტყელ სათაურის სტრიქონებად იქცევა; გვერდითი პანელი ჩანართებს თავისით აწყობს, როგორც კი მასში ორი ჩანართი აღმოჩნდება.", "kh": "ផ្ទៃមេផ្ទុកបានយ៉ាងច្រើនពីរបន្ទះ៖ បន្ទះមេ និងបន្ទះចំហៀងនៅក្បែរវា។ ការបំបែកបន្ថែមណាមួយនឹងបើកជាផ្ទាំងក្នុងបន្ទះចំហៀង ហើយ Cmd/Ctrl + Shift + Click បើកកំណត់ចំណាំនៅទីនោះ។ ផ្ទាំងដែលដាក់ជាជង់ក្លាយជារបាររាបស្មើ តម្រៀបពីលើចុះក្រោម។ បន្ទះចំហៀងដាក់ជាជង់ដោយខ្លួនឯង នៅពេលវាមានផ្ទាំងពីរ។" },
  "Sidebar panel width": { "zh": "侧栏窗格宽度", "ja": "サイドペインの幅", "ko": "사이드 패널 너비", "fr": "Largeur du panneau latéral", "it": "Larghezza del pannello laterale", "es": "Ancho del panel lateral", "zh-tw": "側欄窗格寬度", "de": "Breite des Seitenpanels", "pt": "Largura do painel lateral", "ru": "Ширина боковой колонки", "uk": "Ширина бічної колонки", "pl": "Szerokość panelu bocznego", "nl": "Breedte van het zijpaneel", "tr": "Kenar paneli genişliği", "pt-br": "Largura do painel lateral", "cs": "Šířka bočního sloupce", "sk": "Šírka bočného stĺpca", "da": "Sidepanelets bredde", "ar": "عرض اللوحة الجانبية", "sr": "Ширина бочног панела", "bn": "পার্শ্ব প্যানেলের প্রস্থ", "ca": "Amplada del panell lateral", "el": "Πλάτος πλευρικού πλαισίου", "ro": "Lățimea panoului lateral", "sv": "Sidopanelens bredd", "fi": "Sivupaneelin leveys", "hu": "Az oldalpanel szélessége", "sq": "Gjerësia e panelit anësor", "no": "Siderutens bredde", "lv": "Sānu paneļa platums", "vi": "Độ rộng khung bên", "he": "רוחב חלונית הצד", "ms": "Lebar panel sisi", "id": "Lebar panel samping", "fa": "پهنای پنل کناری", "be": "Шырыня бакавой калонкі", "ne": "साइड प्यानलको चौडाइ", "th": "ความกว้างของแผงข้าง", "uz": "Yon ustun kengligi", "am": "የጎን ፓነል ስፋት", "sa": "पार्श्वफलकस्य विस्तारः", "ga": "Leithead an phainéil taoibh", "ka": "გვერდითი პანელის სიგანე", "kh": "ទទឹងបន្ទះចំហៀង" },
  "Share of the main area the sidebar panel takes when it opens, in percent. The main panel takes the rest; drag the divider to change it afterwards.": { "zh": "侧栏窗格打开时占主区域宽度的百分比。其余部分归主窗格；之后可拖动分隔线调整。", "ja": "サイドペインを開いたときにメイン領域に占める割合（パーセント）。残りはメインペインに充てられます。あとから区切り線をドラッグして変更できます。", "ko": "사이드 패널이 열릴 때 메인 영역에서 차지하는 비율(퍼센트)입니다. 나머지는 메인 패널이 차지하며, 이후에는 구분선을 끌어 바꿀 수 있습니다.", "fr": "Part de la zone principale qu'occupe le panneau latéral à son ouverture, en pourcentage. Le panneau principal occupe le reste ; faites glisser le séparateur pour la modifier ensuite.", "it": "Quota dell'area principale occupata dal pannello laterale all'apertura, in percentuale. Il pannello principale occupa il resto; trascina il divisore per modificarla in seguito.", "es": "Proporción del área principal que ocupa el panel lateral al abrirse, en porcentaje. El panel principal ocupa el resto; arrastra el divisor para cambiarla después.", "zh-tw": "側欄窗格開啟時占主區域寬度的百分比。其餘部分歸主窗格；之後可拖曳分隔線調整。", "de": "Anteil des Hauptbereichs, den das Seitenpanel beim Öffnen einnimmt, in Prozent. Das Hauptpanel erhält den Rest; durch Ziehen des Trenners lässt sich die Aufteilung danach ändern.", "pt": "Fração da área principal ocupada pelo painel lateral quando abre, em percentagem. O painel principal ocupa o resto; arraste o divisor para a alterar depois.", "ru": "Доля основной области, которую занимает боковая колонка при открытии, в процентах. Остальное занимает главная колонка; чтобы позже изменить соотношение, перетащите разделитель.", "uk": "Частка основної області, яку бічна колонка займає під час відкриття, у відсотках. Решту займає головна колонка; щоб згодом змінити співвідношення, перетягніть роздільник.", "pl": "Część obszaru głównego, którą panel boczny zajmuje w chwili otwarcia, w procentach. Resztę zajmuje panel główny; aby później zmienić ten podział, przeciągnij separator.", "nl": "Aandeel van het hoofdgebied dat het zijpaneel bij het openen inneemt, in procenten. Het hoofdpaneel neemt de rest; sleep de scheidingslijn om dit achteraf te wijzigen.", "tr": "Kenar panelinin açıldığında ana alandan aldığı pay, yüzde olarak. Geri kalanını ana panel alır; daha sonra değiştirmek için ayırıcıyı sürükleyin.", "pt-br": "Parcela da área principal que o painel lateral ocupa ao abrir, em porcentagem. O painel principal ocupa o restante; arraste o divisor para alterá-la depois.", "cs": "Podíl hlavní oblasti v procentech, který boční sloupec zabere při otevření. Zbytek připadne hlavnímu sloupci; později poměr změníte přetažením oddělovače.", "sk": "Podiel hlavnej oblasti v percentách, ktorý bočný stĺpec zaberie pri otvorení. Zvyšok pripadne hlavnému stĺpcu; neskôr pomer zmeníte potiahnutím oddeľovača.", "da": "Den andel af hovedområdet, som sidepanelet optager, når det åbnes, i procent. Hovedpanelet optager resten; træk i skillelinjen for at ændre det bagefter.", "ar": "حصّة المنطقة الرئيسية التي تشغلها اللوحة الجانبية عند فتحها، بالنسبة المئوية. وتأخذ اللوحة الرئيسية الباقي؛ اسحب الفاصل لتغييرها بعد ذلك.", "sr": "Удео главне области у процентима који бочни панел заузима при отварању. Остатак заузима главни панел; однос касније мењате превлачењем разделника.", "bn": "খোলার সময় পার্শ্ব প্যানেল প্রধান এলাকার যে অংশ নেয়, শতাংশে। বাকিটা প্রধান প্যানেল নেয়; পরে বদলাতে বিভাজক রেখাটি টেনে নিন।", "ca": "Proporció de l’àrea principal que ocupa el panell lateral quan s’obre, en percentatge. El panell principal ocupa la resta; arrossega el separador per canviar-la després.", "el": "Το μερίδιο της κύριας περιοχής, επί τοις εκατό, που καταλαμβάνει το πλευρικό πλαίσιο όταν ανοίγει. Το κύριο πλαίσιο παίρνει το υπόλοιπο· σύρετε τη διαχωριστική γραμμή για να το αλλάξετε έπειτα.", "ro": "Partea din zona principală pe care o ocupă panoul lateral la deschidere, în procente. Panoul principal ocupă restul; trageți separatorul pentru a o modifica ulterior.", "sv": "Den andel av huvudområdet som sidopanelen tar upp när den öppnas, i procent. Huvudpanelen tar resten; dra i avdelaren för att ändra det efteråt.", "fi": "Prosenttiosuus pääalueesta, jonka sivupaneeli vie avautuessaan. Pääpaneeli saa loput; voit muuttaa jakoa myöhemmin vetämällä erotinta.", "hu": "A fő terület százalékban megadott része, amelyet az oldalpanel megnyitáskor elfoglal. A többi a fő panelé; az arányt később az elválasztó húzásával módosíthatja.", "sq": "Pjesa e zonës kryesore që zë paneli anësor kur hapet, në përqindje. Pjesën tjetër e zë paneli kryesor; tërhiqni ndarësin për ta ndryshuar më pas.", "no": "Andelen av hovedområdet, i prosent, som sideruten tar når den åpnes. Hovedruten får resten; dra skillelinjen for å endre fordelingen senere.", "lv": "Galvenā apgabala daļa procentos, ko sānu panelis aizņem, kad tiek atvērts. Pārējo aizņem galvenais panelis; vēlāk attiecību var mainīt, velkot atdalītāju.", "vi": "Tỉ lệ phần trăm của vùng chính mà khung bên chiếm khi mở ra. Khung chính chiếm phần còn lại; sau đó có thể kéo đường phân cách để thay đổi.", "he": "החלק מהאזור הראשי שחלונית הצד תופסת כשהיא נפתחת, באחוזים. החלונית הראשית תופסת את השאר; אפשר לגרור את המפריד כדי לשנות זאת לאחר מכן.", "ms": "Bahagian kawasan utama yang diambil oleh panel sisi apabila dibuka, dalam peratus. Panel utama mengambil bakinya; seret pembahagi untuk mengubahnya kemudian.", "id": "Bagian area utama yang diambil panel samping saat dibuka, dalam persen. Panel utama mengambil sisanya; seret pembatas untuk mengubahnya sesudahnya.", "fa": "سهمی از ناحیهٔ اصلی که پنل کناری هنگام باز شدن می‌گیرد، به درصد. پنل اصلی باقی‌مانده را می‌گیرد؛ برای تغییر آن در ادامه، جداکننده را بکشید.", "be": "Доля асноўнай вобласці, якую бакавая калонка займае пры адкрыцці, у працэнтах. Астатняе займае галоўная калонка; каб пазней змяніць суадносіны, перацягніце раздзяляльнік.", "ne": "खुल्दा साइड प्यानलले लिने मुख्य क्षेत्रको भाग, प्रतिशतमा। बाँकी भाग मुख्य प्यानलले लिन्छ; पछि परिवर्तन गर्न विभाजक रेखा तान्नुहोस्।", "th": "สัดส่วนของพื้นที่หลักที่แผงข้างใช้เมื่อเปิดขึ้น เป็นเปอร์เซ็นต์ แผงหลักใช้ส่วนที่เหลือ หลังจากนั้นลากเส้นแบ่งเพื่อปรับได้", "uz": "Yon ustun ochilganda asosiy maydondan egallaydigan ulush, foizda. Qolganini asosiy ustun egallaydi; keyinroq o'zgartirish uchun ajratgichni torting.", "am": "የጎን ፓነሉ ሲከፈት ከዋናው ቦታ የሚወስደው ድርሻ፣ በመቶኛ። ቀሪውን ዋናው ፓነል ይወስዳል፤ በኋላ ለመቀየር መለያውን ይጎትቱ።", "sa": "उद्घाटनसमये पार्श्वफलकं मुख्यक्षेत्रस्य यम् अंशं गृह्णाति, सः प्रतिशतेन। शेषं मुख्यफलकं गृह्णाति; पश्चात् परिवर्तयितुं विभाजकरेखां कर्षतु।", "ga": "An sciar den phríomhlimistéar a thógann an painéal taoibh nuair a osclaítear é, mar chéatadán. Tógann an príomhphainéal an chuid eile; tarraing an deighilteoir chun é a athrú ina dhiaidh sin.", "ka": "მთავარი არის წილი, რომელსაც გვერდითი პანელი გახსნისას იკავებს, პროცენტებში. დანარჩენს მთავარი პანელი იკავებს; შემდგომ შესაცვლელად გადაათრიეთ გამყოფი.", "kh": "ភាគរយនៃផ្ទៃមេដែលបន្ទះចំហៀងប្រើ នៅពេលវាបើក។ បន្ទះមេប្រើផ្នែកដែលនៅសល់។ ក្រោយមក អូសបន្ទាត់ខណ្ឌដើម្បីផ្លាស់ប្ដូរ។" },
  "Hotkey for hiding both sidebars": { "zh": "隐藏两侧侧边栏的快捷键", "ja": "両サイドバーを隠すホットキー", "ko": "양쪽 사이드바를 숨기는 단축키", "fr": "Raccourci clavier pour masquer les deux barres latérales", "it": "Scorciatoia per nascondere entrambe le barre laterali", "es": "Atajo de teclado para ocultar ambas barras laterales", "zh-tw": "隱藏兩側側邊欄的快捷鍵", "de": "Tastenkürzel zum Ausblenden beider Seitenleisten", "pt": "Atalho de teclado para ocultar ambas as barras laterais", "ru": "Горячая клавиша для скрытия обеих боковых панелей", "uk": "Гаряча клавіша для приховування обох бічних панелей", "pl": "Skrót klawiszowy do ukrywania obu pasków bocznych", "nl": "Sneltoets om beide zijbalken te verbergen", "tr": "İki kenar çubuğunu da gizleme kısayol tuşu", "pt-br": "Atalho para ocultar as duas barras laterais", "cs": "Klávesová zkratka pro skrytí obou postranních panelů", "sk": "Klávesová skratka na skrytie oboch bočných panelov", "da": "Genvejstast til at skjule begge sidebjælker", "ar": "مفتاح اختصار لإخفاء الشريطين الجانبيين كليهما", "sr": "Пречица за скривање обе бочне траке", "bn": "দুটি সাইডবার লুকানোর হটকি", "ca": "Drecera per amagar les dues barres laterals", "el": "Πλήκτρο συντόμευσης για την απόκρυψη και των δύο πλευρικών στηλών", "ro": "Tastă rapidă pentru ascunderea ambelor bare laterale", "sv": "Kortkommando för att dölja båda sidofälten", "fi": "Pikanäppäin molempien sivupalkkien piilottamiseen", "hu": "Gyorsbillentyű mindkét oldalsáv elrejtéséhez", "sq": "Tast i shpejtë për fshehjen e të dy shiritave anësorë", "no": "Hurtigtast for å skjule begge sidefeltene", "lv": "Karstais taustiņš abu sānjoslu paslēpšanai", "vi": "Phím tắt ẩn cả hai thanh bên", "he": "מקש קיצור להסתרת שני סרגלי הצד", "ms": "Kekunci pintas untuk menyembunyikan kedua-dua bar sisi", "id": "Pintasan untuk menyembunyikan kedua bilah sisi", "fa": "کلید میانبر برای پنهان‌کردن هر دو نوار کناری", "be": "Гарачая клавіша для хавання абедзвюх бакавых панэляў", "ne": "दुवै साइडबार लुकाउने हटकी", "th": "ปุ่มลัดสำหรับซ่อนแถบด้านข้างทั้งสอง", "uz": "Ikkala yon panelni yashirish uchun tezkor tugma", "am": "ሁለቱንም የጎን አሞሌዎች ለመደበቅ አቋራጭ ቁልፍ", "sa": "उभयोः पार्श्वपट्टिकयोः गोपनाय शीघ्रकुञ्जी", "ga": "Aicearra chun an dá bharra taoibh a fholú", "ka": "ცხელი კლავიში ორივე გვერდითი ზოლის დასამალად", "kh": "គ្រាប់ចុចកាត់សម្រាប់លាក់របារចំហៀងទាំងពីរ" },
  "Bind a key to the command 'Toggle left and right sidebars', which hides Obsidian's left and right sidebars and brings them back.": { "zh": "为命令“切换左右侧边栏”绑定按键，用于隐藏并恢复 Obsidian 的左右侧边栏。", "ja": "コマンド「左右のサイドバーを切り替え」にキーを割り当てます。このコマンドは Obsidian の左右のサイドバーを隠し、また元に戻します。", "ko": "'왼쪽 및 오른쪽 사이드바 토글' 명령어에 키를 지정합니다. 이 명령어는 Obsidian의 왼쪽과 오른쪽 사이드바를 숨기고 다시 표시합니다.", "fr": "Associez une touche à la commande « Afficher ou masquer les barres latérales gauche et droite », qui masque les barres latérales gauche et droite d'Obsidian puis les rétablit.", "it": "Assegna un tasto al comando «Mostra o nascondi le barre laterali sinistra e destra», che nasconde le barre laterali sinistra e destra di Obsidian e poi le ripristina.", "es": "Asigna una tecla al comando «Mostrar u ocultar las barras laterales izquierda y derecha», que oculta las barras laterales izquierda y derecha de Obsidian y las vuelve a mostrar.", "zh-tw": "為命令「切換左右側邊欄」綁定按鍵，用於隱藏並恢復 Obsidian 的左右側邊欄。", "de": "Belegt den Befehl „Linke und rechte Seitenleiste ein-/ausblenden“ mit einer Taste; der Befehl blendet Obsidians linke und rechte Seitenleiste aus und wieder ein.", "pt": "Associe uma tecla ao comando «Mostrar ou ocultar as barras laterais esquerda e direita», que oculta as barras laterais esquerda e direita do Obsidian e as volta a mostrar.", "ru": "Назначьте клавишу команде «Переключить левую и правую боковые панели», которая скрывает левую и правую боковые панели Obsidian и возвращает их.", "uk": "Призначте клавішу команді «Перемкнути ліву та праву бічні панелі», яка приховує ліву та праву бічні панелі Obsidian і повертає їх.", "pl": "Przypisz klawisz do polecenia „Przełącz lewy i prawy pasek boczny”, które ukrywa lewy i prawy pasek boczny Obsidian i przywraca je.", "nl": "Koppel een toets aan het commando ‘Linker- en rechterzijbalk tonen/verbergen’, dat de linker- en rechterzijbalk van Obsidian verbergt en weer terugbrengt.", "tr": "“Sol ve sağ kenar çubuklarını aç/kapat” komutuna bir tuş atayın; bu komut Obsidian'ın sol ve sağ kenar çubuklarını gizler ve geri getirir.", "pt-br": "Atribua uma tecla ao comando “Alternar as barras laterais esquerda e direita”, que oculta as barras laterais esquerda e direita do Obsidian e as traz de volta.", "cs": "Přiřaďte klávesu příkazu „Přepnout levý a pravý postranní panel“, který skrývá a znovu zobrazuje levý a pravý postranní panel Obsidianu.", "sk": "Priraďte kláves príkazu „Prepnúť ľavý a pravý bočný panel“, ktorý skrýva a znova zobrazuje ľavý a pravý bočný panel Obsidianu.", "da": "Tildel en tast til kommandoen »Vis/skjul venstre og højre sidebjælke«, som skjuler Obsidians venstre og højre sidebjælke og viser dem igen.", "ar": "اربط مفتاحًا بالأمر «تبديل الشريطين الجانبيين الأيسر والأيمن»، الذي يُخفي الشريطين الجانبيين الأيسر والأيمن في Obsidian ثم يعيدهما.", "sr": "Доделите тастер наредби „Укључи или искључи леву и десну бочну траку“, која скрива леву и десну бочну траку Obsidian-а и враћа их.", "bn": "‘বাম ও ডান সাইডবার টগল করুন’ কমান্ডে একটি কী নির্ধারণ করুন; কমান্ডটি Obsidian-এর বাম ও ডান সাইডবার লুকায় এবং আবার ফিরিয়ে আনে।", "ca": "Assigna una tecla a l’ordre «Mostra o amaga les barres laterals esquerra i dreta», que amaga les barres laterals esquerra i dreta d’Obsidian i les torna a mostrar.", "el": "Αντιστοιχίστε ένα πλήκτρο στην εντολή «Εναλλαγή αριστερής και δεξιάς πλευρικής στήλης», η οποία κρύβει την αριστερή και τη δεξιά πλευρική στήλη του Obsidian και τις επαναφέρει.", "ro": "Atribuiți o tastă comenzii „Comută barele laterale din stânga și din dreapta”, care ascunde barele laterale din stânga și din dreapta ale Obsidian și apoi le readuce.", "sv": "Tilldela en tangent till kommandot ”Visa/dölj vänster och höger sidofält”, som döljer Obsidians vänstra och högra sidofält och tar fram dem igen.", "fi": "Määritä näppäin komennolle ”Näytä tai piilota vasen ja oikea sivupalkki”, joka piilottaa Obsidianin vasemman ja oikean sivupalkin ja tuo ne takaisin.", "hu": "Rendeljen billentyűt a „Bal és jobb oldalsáv be- és kikapcsolása” parancshoz, amely elrejti, majd visszahozza az Obsidian bal és jobb oldalsávját.", "sq": "Caktoni një tast për komandën «Shfaq/fshih shiritat anësorë majtas dhe djathtas», e cila fsheh shiritat anësorë të majtë dhe të djathtë të Obsidian dhe i rikthen.", "no": "Knytt en tast til kommandoen «Vis eller skjul venstre og høyre sidefelt», som skjuler Obsidians venstre og høyre sidefelt og henter dem fram igjen.", "lv": "Piesaistiet taustiņu komandai „Pārslēgt kreiso un labo sānjoslu”, kas paslēpj Obsidian kreiso un labo sānjoslu un atjauno tās.", "vi": "Gán một phím cho lệnh “Bật/tắt thanh bên trái và phải”, lệnh này ẩn thanh bên trái và phải của Obsidian rồi hiện lại chúng.", "he": "הקצאת מקש לפקודה \"הצגה או הסתרה של סרגלי הצד השמאלי והימני\", המסתירה את סרגלי הצד השמאלי והימני של Obsidian ומחזירה אותם.", "ms": "Tetapkan kekunci bagi arahan “Togol bar sisi kiri dan kanan”, yang menyembunyikan bar sisi kiri dan kanan Obsidian lalu memaparkannya semula.", "id": "Tetapkan tombol untuk perintah “Alihkan bilah sisi kiri dan kanan”, yang menyembunyikan bilah sisi kiri dan kanan Obsidian lalu menampilkannya kembali.", "fa": "کلیدی را به فرمان «نمایش یا پنهان‌کردن نوارهای کناری چپ و راست» اختصاص دهید؛ این فرمان نوارهای کناری چپ و راست Obsidian را پنهان می‌کند و دوباره بازمی‌گرداند.", "be": "Прызначце клавішу камандзе «Пераключыць левую і правую бакавыя панэлі», якая хавае левую і правую бакавыя панэлі Obsidian і вяртае іх.", "ne": "‘बायाँ र दायाँ साइडबार टगल गर्नुहोस्’ आदेशमा एउटा कुञ्जी तोक्नुहोस्; यो आदेशले Obsidian का बायाँ र दायाँ साइडबार लुकाउँछ र फेरि देखाउँछ।", "th": "กำหนดปุ่มให้คำสั่ง “สลับแถบด้านข้างซ้ายและขวา” ซึ่งซ่อนแถบด้านข้างซ้ายและขวาของ Obsidian และนำกลับมาแสดง", "uz": "«Chap va o'ng yon panellarni ko'rsatish/yashirish» buyrug'iga tugma biriktiring; bu buyruq Obsidian'ning chap va o'ng yon panellarini yashiradi va qaytaradi.", "am": "ለ«የግራና የቀኝ የጎን አሞሌዎችን አሳይ/ደብቅ» ትእዛዝ ቁልፍ ይመድቡ፤ ይህ ትእዛዝ የObsidianን የግራና የቀኝ የጎን አሞሌዎች ይደብቃል፣ መልሶም ያመጣቸዋል።", "sa": "'वामदक्षिणपार्श्वपट्टिकयोः प्रदर्शनं गोपनं च' इति आदेशाय कुञ्जीं योजयतु; अयम् आदेशः Obsidian-इत्यस्य वामदक्षिणपार्श्वपट्टिके गोपयति पुनश्च प्रत्यानयति।", "ga": "Ceangail eochair leis an ordú 'Scoránaigh na barraí taoibh ar chlé agus ar dheis', a fholaíonn barraí taoibh Obsidian ar chlé agus ar dheis agus a thugann ar ais iad.", "ka": "მიაბით კლავიში ბრძანებას „მარცხენა და მარჯვენა გვერდითი ზოლების ჩვენება/დამალვა“, რომელიც მალავს Obsidian-ის მარცხენა და მარჯვენა გვერდით ზოლებს და აბრუნებს მათ.", "kh": "ភ្ជាប់គ្រាប់ចុចមួយទៅនឹងពាក្យបញ្ជា «បិទ/បើករបារចំហៀងឆ្វេង និងស្ដាំ» ដែលលាក់របារចំហៀងឆ្វេង និងស្ដាំរបស់ Obsidian ហើយនាំវាត្រឡប់មកវិញ។" },
  "Set hotkey": { "zh": "设置快捷键", "ja": "ホットキーを設定", "ko": "단축키 설정", "fr": "Définir le raccourci", "it": "Imposta scorciatoia", "es": "Asignar atajo", "zh-tw": "設定快捷鍵", "de": "Tastenkürzel festlegen", "pt": "Definir atalho", "ru": "Назначить горячую клавишу", "uk": "Призначити гарячу клавішу", "pl": "Ustaw skrót klawiszowy", "nl": "Sneltoets instellen", "tr": "Kısayol tuşu ata", "pt-br": "Definir atalho", "cs": "Nastavit klávesovou zkratku", "sk": "Nastaviť klávesovú skratku", "da": "Angiv genvejstast", "ar": "تعيين مفتاح اختصار", "sr": "Постави пречицу", "bn": "হটকি সেট করুন", "ca": "Defineix la drecera", "el": "Ορισμός πλήκτρου συντόμευσης", "ro": "Setează tasta rapidă", "sv": "Ange kortkommando", "fi": "Aseta pikanäppäin", "hu": "Gyorsbillentyű beállítása", "sq": "Cakto tastin e shpejtë", "no": "Angi hurtigtast", "lv": "Iestatīt karsto taustiņu", "vi": "Đặt phím tắt", "he": "הגדרת מקש קיצור", "ms": "Tetapkan kekunci pintas", "id": "Atur pintasan", "fa": "تعیین کلید میانبر", "be": "Прызначыць гарачую клавішу", "ne": "हटकी सेट गर्नुहोस्", "th": "ตั้งปุ่มลัด", "uz": "Tezkor tugmani belgilash", "am": "አቋራጭ ቁልፍ አዘጋጅ", "sa": "शीघ्रकुञ्जीं निर्धारयतु", "ga": "Socraigh aicearra", "ka": "ცხელი კლავიშის მინიჭება", "kh": "កំណត់គ្រាប់ចុចកាត់" }
};
// TUFTE-L10N:END roam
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
   Roam Research Sidebar Mode — a two-panel main area for the Tufte vault.

   With the module on, Obsidian's main area (the root split) behaves like
   Roam Research's page-plus-sidebar:

     1. TWO PANELS. The root holds at most two tab groups side by side: the
        MAIN panel (the first) and the SIDEBAR panel (the second). The first
        split creates the sidebar panel at a set share of the width (40% by
        default, so main : sidebar = 6 : 4); every later split request —
        Split right, Split down, a tab dragged to an edge, Mod+Alt+Click —
        lands as a tab in the sidebar panel instead of a third group. A
        layout that already holds more is folded into the two panels.
     2. ONE COMMAND hides Obsidian's own left and right sidebars and brings
        back the ones it hid. No default hotkey; the settings row opens the
        Hotkeys page at the command.
     3. Mod+Shift+Click on anything that opens a note — a link, a file
        explorer row, a search result — opens it as a new tab in the sidebar
        panel (stock Obsidian treats it as Mod+Click). Results in the
        Omnisearch plugin's windows are included; see steerOmnisearch().
     4. FLAT STACKS. "Stack tabs" draws each tab's title as a flat bar, the
        bars running top to bottom with the open page between them, instead
        of Obsidian's side-by-side sliding panes. The sidebar panel stacks on
        its own once it holds two tabs; a stack the reader undoes is left
        alone (remembered across sessions, by the tab group's id) until the
        panel empties to one tab, and only stacks the module made are undone
        when the mode goes off. A click on the OPEN page's own bar folds it
        (no pane shown, activity handed to the other panel); a second click,
        or choosing another bar, opens a page again.

     5. HIDING THE SIDEBAR PANEL. A button at the far end of the main
        panel's tab strip (and a command) takes the sidebar panel out of
        the layout and brings it back; its tabs are kept, not closed. It
        comes back by itself when something opens in it or one of its
        pages is activated. With no sidebar panel yet, the button opens one.

   HOW. Obsidian's public API has no seam for any of this, so the module
   wraps a handful of INTERNAL methods (verified against Obsidian 1.15.1):

     Workspace.prototype.splitLeaf            every split funnels through it
     Workspace.prototype.getLeaf              where a click's new pane is chosen
     Keymap.isModEvent (static)               what a modified click means
     WorkspaceTabs.prototype.updateSlidingTabs / onContainerScroll /
       scrollIntoView / getTabInsertLocation  the stacked-tab layout
     Workspace.prototype.updateFrameless      where the corner controls go

   Each wrap is feature-detected: a missing method switches that one
   behaviour off (with a console note) and leaves the rest working. Every
   wrap is undone on unload; if another plugin has wrapped the same method
   after us, ours stays in place as an inert pass-through rather than
   cutting theirs out of the chain. Phones have neither splits nor stacked
   tabs in Obsidian, so there only the sidebars command applies.

   The flat stack itself is CSS (styles.css, scoped to the body class
   below): a column flexbox in which only the current tab's pane is laid
   out. The wrapped layout methods merely stop Obsidian's horizontal
   bookkeeping (sticky offsets, off-screen hiding by scrollLeft) from
   fighting it.
   ============================================================================ */

const MODE_CLASS = "tufte-roam-sidebar-mode";
const COMMAND_ID = "toggle-sidebars";
const PANEL_COMMAND_ID = "toggle-sidebar-panel";
// On the sidebar panel's own element while the reader has it hidden.
const HIDDEN_CLASS = "tufte-roam-panel-hidden";
// The module's button in the main panel's tab strip.
const TOGGLE_CLASS = "tufte-roam-panel-toggle";
const DEFAULT_SETTINGS = { sidebarWidth: 40 };
const WIDTH_MIN = 20;
const WIDTH_MAX = 60;
const WIDTH_STEP = 5;
// How long a Mod+Shift click stays "armed" for the getLeaf() that follows it.
// Most handlers call the two back to back, but the editor opens a clicked
// link from a 100 ms timer (app.js, triggerClickableToken), so the arming
// has to outlive the click. What ends it early: the first getLeaf() of any
// kind, or the start of a new gesture (a mouse press that is not the second
// press of a double-click, or a key that is not a held modifier) — so a
// click that opened no note cannot steer a later, unrelated new tab into
// the sidebar panel.
const ARM_WINDOW_MS = 400;
const ARMING_EVENTS = {
  click: 1, auxclick: 1, dblclick: 1, mousedown: 1, mouseup: 1,
  pointerdown: 1, pointerup: 1, touchend: 1
};
const MODIFIER_KEYS = { Control: 1, Shift: 1, Meta: 1, Alt: 1, AltGraph: 1, OS: 1 };
// A result in the Omnisearch plugin's windows (vault and in-file search).
const OMNISEARCH_RESULT = ".omnisearch-modal .omnisearch-result";
// How many tab-group ids to remember per list (see autoStack).
const STACK_MEMORY = 50;

const INTRO =
  "The main area holds at most two panels: a main panel and a sidebar panel beside it. " +
  "Any further split opens as a tab in the sidebar panel, and Cmd/Ctrl + Shift + Click " +
  "opens a note there. Stacked tabs become flat bars, top to bottom; the sidebar panel " +
  "stacks on its own once it holds two tabs.";

function clampWidth(v) {
  const n = Number(v);
  if (!isFinite(n)) return DEFAULT_SETTINGS.sidebarWidth;
  return Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, n));
}

// The object in obj's prototype chain that actually owns method `name`.
function ownerOf(obj, name) {
  let o = obj;
  while (o && !Object.prototype.hasOwnProperty.call(o, name)) o = Object.getPrototypeOf(o);
  return o && typeof o[name] === "function" ? o : null;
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

function isModShift(evt) {
  if (!evt || !evt.shiftKey || evt.altKey) return false;
  const K = obsidian.Keymap;
  if (K && typeof K.isModifier === "function") return !!K.isModifier(evt, "Mod");
  return !!(evt.metaKey || evt.ctrlKey);
}

module.exports = class TufteRoamSidebarPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.settings.sidebarWidth = clampWidth(this.settings.sidebarWidth);

    this.undos = [];
    this.features = { cap: false, click: false, stack: false };
    this.flatActive = false;
    this.disarm();
    this.enforcing = false;
    this.foldGaveUpOn = null;
    this.enforceTimer = null;
    this.hiddenSides = null;
    this.wasStacked = new WeakMap();
    this.autoStacked = new WeakSet();
    this.leftAlone = new WeakSet();
    this.folded = new WeakMap(); // tab group → its current leaf, when folded
    this.barClick = null;
    this.lastActive = null;
    this.toggleEl = null;
    this.corner = null;
    this.cornerHook = false;

    this.addCommand({
      id: COMMAND_ID,
      name: tt("Toggle left and right sidebars"),
      icon: "lucide-sidebar",
      callback: () => this.toggleSidebars()
    });
    this.addSettingTab(new RoamSidebarSettingTab(this.app, this));

    // Everything else needs the workspace layout, and on a cold start there
    // is none yet: Obsidian loads plugins first and only then builds the
    // root split from workspace.json (rootSplit is null until setLayout).
    // So the panels wait for the layout; when it is already there (the
    // module switched on later, or reloaded), onLayoutReady runs at once.
    this.app.workspace.onLayoutReady(() => this.startPanels());
  }

  // The layout-dependent half of loading: the hooks, the panel command, the
  // listeners, and a first pass over the layout as it now stands.
  startPanels() {
    if (!this.undos) return; // unloaded before the layout was ready
    if (!this.panelsSupported()) return;
    this.installHooks();
    this.addCommand({
      id: PANEL_COMMAND_ID,
      name: tt("Toggle sidebar panel"),
      icon: "lucide-panel-right",
      callback: () => this.togglePanel()
    });

    const ws = this.app.workspace;
    if (this.features.click) {
      // A new gesture cancels an arming nothing consumed. Both listeners
      // only disarm: they never stop or prevent the event.
      this.registerDomEvent(
        document,
        "mousedown",
        (evt) => {
          if (!(evt.detail > 1)) this.disarm();
        },
        { capture: true }
      );
      this.registerDomEvent(
        document,
        "keydown",
        (evt) => {
          if (!evt.repeat && MODIFIER_KEYS[evt.key] !== 1) this.disarm();
        },
        { capture: true }
      );
      // Omnisearch opens its window in whichever Obsidian window has the
      // focus, pop-outs included.
      const watch = (doc) =>
        this.registerDomEvent(doc, "click", (evt) => this.steerOmnisearch(evt), { capture: true });
      watch(document);
      for (const popout of (ws.floatingSplit && ws.floatingSplit.children) || []) {
        if (popout.win && popout.win.document) watch(popout.win.document);
      }
      this.registerEvent(ws.on("window-open", (popout, win) => watch(win.document)));
    }
    if (this.features.stack) {
      // Folding: Obsidian's own handler (delegated on the tab group) selects
      // and activates the clicked tab, and cannot tell a click on the tab
      // that is already current from any other re-activation. So the click
      // is read twice here, both times without touching the event: on the
      // way down, to note whether the bar was the current tab's BEFORE
      // Obsidian acted; on the way up, after it, to fold or unfold.
      this.registerDomEvent(document, "click", (evt) => this.noteBarClick(evt), { capture: true });
      this.registerDomEvent(document, "click", (evt) => this.finishBarClick(evt));
    }
    // A page that is out of sight — folded, or in the hidden sidebar panel —
    // and becomes the active one some other way (a keyboard move between
    // panels) is brought back: nobody should end up typing into a pane they
    // cannot see.
    this.lastActive = ws.activeLeaf || null;
    this.registerEvent(ws.on("active-leaf-change", (leaf) => this.onActiveLeaf(leaf)));
    this.registerEvent(ws.on("layout-change", () => this.scheduleEnforce()));
    if (this.features.stack) {
      this.flatActive = true;
      document.body.classList.add(MODE_CLASS);
    }
    this.enforce();
    this.refreshStacks();
  }

  onunload() {
    if (this.enforceTimer != null) {
      window.clearTimeout(this.enforceTimer);
      this.enforceTimer = null;
    }
    const wasFlat = this.flatActive;
    this.flatActive = false;
    if (wasFlat) document.body.classList.remove(MODE_CLASS);

    // Panels the module stacked on its own go back to ordinary tabs; a
    // stack the reader chose stays, and returns to Obsidian's own layout.
    // "Ours" is forgotten either way: the next load decides afresh.
    let groups = [];
    try {
      groups = this.rootGroups();
      let dirty = false;
      for (const g of groups) {
        if (this.isOurStack(g) && g.isStacked && typeof g.setStacked === "function") {
          g.setStacked(false);
        }
        if (this.setMark("ours", g, false)) dirty = true;
      }
      if (dirty) this.saveSoon();
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not unstack on unload", e);
    }

    // A hidden sidebar panel shows again while the module is away (that it
    // was hidden stays on record for the next load); the button goes, and
    // Obsidian's corner controls return to where it keeps them.
    try {
      this.releaseCorner();
      for (const g of groups) {
        if (g.containerEl) g.containerEl.classList.remove(HIDDEN_CLASS);
      }
      this.removeToggle();
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not restore the sidebar panel", e);
    }

    // Empty when the module goes before the layout was ready (or on a
    // phone): nothing was wrapped, so there is nothing to put back.
    const undos = this.undos || [];
    this.undos = null;
    for (let i = undos.length - 1; i >= 0; i--) {
      try {
        undos[i]();
      } catch (e) {
        console.error("Roam Research Sidebar Mode: could not restore a hook", e);
      }
    }

    try {
      // Nothing unwrapped, nothing to re-place (and before the layout is
      // ready Obsidian has no corners to work out).
      const ws = undos.length ? this.app.workspace : null;
      if (ws && typeof ws.updateFrameless === "function") ws.updateFrameless();
      if (ws && typeof ws.requestResize === "function") ws.requestResize();
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not restore the corner controls", e);
    }

    if (wasFlat) {
      // Hand every group back to Obsidian's own layout: no pane keeps the
      // "hidden" mark the flat stack gave it, and a group that is still
      // stacked (the reader's choice) is laid out sideways again.
      for (const g of groups) {
        try {
          for (const leaf of g.children) {
            if (leaf.containerEl) leaf.containerEl.classList.remove("is-hidden");
          }
          if (!g.isStacked) continue;
          if (typeof g.updateSlidingTabs === "function") g.updateSlidingTabs();
          if (typeof g.scrollIntoView === "function") g.scrollIntoView(g.currentTab);
        } catch (e) {
          console.error("Roam Research Sidebar Mode: could not restore a stack", e);
        }
      }
    }
  }

  // ── What this Obsidian can do ──────────────────────────────────────────

  panelsSupported() {
    const ws = this.app && this.app.workspace;
    if (!ws || !ws.rootSplit || !Array.isArray(ws.rootSplit.children)) return false;
    if (obsidian.Platform && obsidian.Platform.isPhone) return false;
    return true;
  }

  installHooks() {
    const plugin = this;
    const ws = this.app.workspace;
    const note = (what) =>
      console.warn(
        "Roam Research Sidebar Mode: " + what + " is unavailable in this version of Obsidian; that part of the mode is off."
      );
    const add = (undo) => {
      if (undo) this.undos.push(undo);
      return !!undo;
    };

    // 1 · the two-panel cap
    const splitOwner = ownerOf(ws, "splitLeaf");
    if (splitOwner && typeof ws.rootSplit.insertChild === "function") {
      this.features.cap = add(
        wrapMethod(splitOwner, "splitLeaf", (callOriginal) =>
          function (target, incoming, direction, before) {
            if (this !== ws || !plugin.isRootItem(target)) return callOriginal(this, arguments);
            const groups = plugin.rootGroups();
            if (groups.length >= 2) {
              if (!incoming || plugin.isTabs(incoming)) {
                // Not a leaf: let Obsidian do it and fold afterwards.
                const result = callOriginal(this, arguments);
                plugin.scheduleEnforce();
                return result;
              }
              plugin.adopt(groups[1], incoming);
              return undefined;
            }
            // One panel so far: this split creates the sidebar panel. It is
            // always a column; left/right is honoured, up/down is not.
            const result = callOriginal(this, [
              target,
              incoming,
              "vertical",
              direction === "horizontal" ? false : !!before
            ]);
            plugin.applyRatio();
            return result;
          }
        )
      );
    }
    if (!this.features.cap) note("the two-panel limit");

    // 3 · Mod+Shift+Click → the sidebar panel
    const K = obsidian.Keymap;
    const leafOwner = ownerOf(ws, "getLeaf");
    if (
      K &&
      typeof K.isModEvent === "function" &&
      leafOwner &&
      typeof ws.createLeafInTabGroup === "function" &&
      typeof ws.createLeafBySplit === "function"
    ) {
      const a = wrapMethod(K, "isModEvent", (callOriginal) =>
        function (evt) {
          const result = callOriginal(this, arguments);
          if (result === "tab" && evt && ARMING_EVENTS[evt.type] === 1 && isModShift(evt)) {
            plugin.armedAt = Date.now();
          }
          return result;
        }
      );
      const b = wrapMethod(leafOwner, "getLeaf", (callOriginal) =>
        function (newLeaf) {
          // Any getLeaf() spends the arming, so a click that ends up asking
          // for something else cannot leak into a later, unrelated call.
          const focus = plugin.armedFocus;
          const armed = this === ws && plugin.takeArmed();
          if (armed && (newLeaf === "tab" || newLeaf === true)) {
            const leaf = plugin.openInSidebar();
            if (leaf && focus && ws.activeLeaf !== leaf) ws.setActiveLeaf(leaf, { focus: true });
            if (leaf) return leaf;
          }
          return callOriginal(this, arguments);
        }
      );
      if (a && b) {
        this.undos.push(a, b);
        this.features.click = true;
      } else {
        if (a) a();
        if (b) b();
      }
    }
    if (!this.features.click) note("Cmd/Ctrl + Shift + Click");

    // 4 · flat stacks
    const Tabs = obsidian.WorkspaceTabs;
    const proto = Tabs && Tabs.prototype;
    if (
      proto &&
      typeof proto.updateSlidingTabs === "function" &&
      typeof proto.onContainerScroll === "function" &&
      typeof proto.scrollIntoView === "function" &&
      typeof proto.setStacked === "function"
    ) {
      const flatOr = (callOriginal) =>
        function () {
          if (plugin.isFlat(this)) {
            plugin.applyFlat(this);
            return undefined;
          }
          plugin.dropFold(this); // no longer a flat stack: nothing stays folded
          return callOriginal(this, arguments);
        };
      const u1 = wrapMethod(ownerOf(proto, "updateSlidingTabs"), "updateSlidingTabs", flatOr);
      const u2 = wrapMethod(ownerOf(proto, "onContainerScroll"), "onContainerScroll", flatOr);
      const u3 = wrapMethod(ownerOf(proto, "scrollIntoView"), "scrollIntoView", flatOr);
      if (u1 && u2 && u3) {
        this.undos.push(u1, u2, u3);
        this.features.stack = true;
        // Dropping a tab into a flat stack: place it by height, not by x.
        add(
          wrapMethod(ownerOf(proto, "getTabInsertLocation"), "getTabInsertLocation", (callOriginal) =>
            function () {
              if (plugin.isFlat(this)) {
                const spot = plugin.flatInsertLocation(this);
                if (spot) return spot;
              }
              return callOriginal(this, arguments);
            }
          )
        );
      } else {
        if (u1) u1();
        if (u2) u2();
        if (u3) u3();
      }
    }
    if (!this.features.stack) note("flat stacked tabs");

    // 5 · the corner controls while the sidebar panel is hidden. Obsidian
    // re-places them in updateFrameless(); ours are put back first, so it
    // finds them where it left them (no move, no animation), and taken
    // again afterwards.
    const frameOwner = ownerOf(ws, "updateFrameless");
    if (frameOwner) {
      this.cornerHook = add(
        wrapMethod(frameOwner, "updateFrameless", (callOriginal) =>
          function () {
            if (this !== ws) return callOriginal(this, arguments);
            plugin.releaseCorner();
            const result = callOriginal(this, arguments);
            plugin.claimCorner();
            return result;
          }
        )
      );
    }
  }

  // ── The root split, read as panels ─────────────────────────────────────

  isTabs(item) {
    if (!item) return false;
    const Tabs = obsidian.WorkspaceTabs;
    if (Tabs) return item instanceof Tabs;
    return !!item.tabsContainerEl;
  }

  isRootItem(item) {
    try {
      const ws = this.app.workspace;
      return !!item && typeof item.getRoot === "function" && item.getRoot() === ws.rootSplit;
    } catch (e) {
      return false;
    }
  }

  // Every tab group under the root split, in reading order. [0] is the main
  // panel, [1] the sidebar panel.
  rootGroups() {
    const out = [];
    const walk = (item) => {
      if (!item) return;
      if (this.isTabs(item)) {
        out.push(item);
        return;
      }
      if (Array.isArray(item.children)) item.children.forEach(walk);
    };
    walk(this.app.workspace.rootSplit);
    return out;
  }

  // Put a loose leaf into a tab group, after its most recently active tab —
  // where Obsidian's own new tabs go.
  adopt(group, leaf) {
    if (!group || !leaf || leaf.parent === group) return;
    if (this.isHiddenGroup(group)) this.setPanelHidden(false);
    let index = group.children.length;
    let latest = -Infinity;
    group.children.forEach((child, i) => {
      const t = child.activeTime || 0;
      if (t >= latest) {
        latest = t;
        index = i + 1;
      }
    });
    if (leaf.parent && typeof leaf.parent.removeChild === "function") leaf.parent.removeChild(leaf);
    if (typeof leaf.setDimension === "function") leaf.setDimension(null);
    group.insertChild(index, leaf);
    if (typeof group.selectTab === "function") group.selectTab(leaf);
  }

  // The 6 : 4 default, applied once when the sidebar panel is created.
  applyRatio() {
    const groups = this.rootGroups();
    if (groups.length !== 2) return;
    const parent = groups[0].parent;
    if (!parent || groups[1].parent !== parent || parent.children.length !== 2) return;
    if (parent.direction !== "vertical") return;
    const w = clampWidth(this.settings.sidebarWidth);
    groups[0].setDimension(100 - w);
    groups[1].setDimension(w);
    if (typeof parent.recomputeChildrenDimensions === "function") parent.recomputeChildrenDimensions();
    const ws = this.app.workspace;
    if (typeof ws.requestSaveLayout === "function") ws.requestSaveLayout();
  }

  // Two columns that were made before the mode came on, and whose divider
  // nobody has dragged (Obsidian keeps no dimension for them), take the
  // default ratio too. A divider the reader has placed is theirs.
  defaultRatioIfUnset() {
    const groups = this.rootGroups();
    if (groups.length !== 2) return;
    if (groups[0].dimension != null || groups[1].dimension != null) return;
    this.applyRatio();
  }

  // A new leaf in the sidebar panel, creating the panel if there is none.
  openInSidebar() {
    const ws = this.app.workspace;
    const groups = this.rootGroups();
    if (!groups.length) return null;
    if (groups.length >= 2) {
      if (this.isHiddenGroup(groups[1])) this.setPanelHidden(false);
      return ws.createLeafInTabGroup(groups[1]);
    }
    const main = groups[0];
    const anchor = main.children[main.currentTab] || main.children[0];
    if (!anchor) return null;
    const previous = ws.activeLeaf;
    const leaf = ws.createLeafBySplit(anchor, "vertical", false);
    // createLeafBySplit always activates the new leaf; a new TAB only does so
    // when "Always focus new tabs" is on. Keep the two consistent.
    let focusNew = true;
    try {
      focusNew = !!this.app.vault.getConfig("focusNewTab");
    } catch (e) {}
    if (leaf && previous && previous !== leaf && !focusNew) ws.setActiveLeaf(previous, { focus: true });
    return leaf;
  }

  // Omnisearch never asks Keymap.isModEvent what a click means. Up to 1.28
  // it reads evt.ctrlKey alone to choose between a new tab and the current
  // one, so Cmd is ignored on a Mac; 1.33 reads Cmd there. Both ignore Shift
  // and ask for the new tab without an arming. A Mod+Shift+Click on one of its results is
  // therefore armed here, on the way down, and shown to Omnisearch with Ctrl
  // held; everything after that (history, the jump to the match, closing the
  // window) stays Omnisearch's own. It jumps to the match in the ACTIVE note,
  // so the new card is made active even when "Always focus new tabs" is off:
  // otherwise the note being read would scroll instead.
  steerOmnisearch(evt) {
    const target = evt.target;
    if (!isModShift(evt) || !target || typeof target.closest !== "function") return;
    if (!target.closest(OMNISEARCH_RESULT)) return;
    if (!evt.ctrlKey) Object.defineProperty(evt, "ctrlKey", { value: true });
    this.armedAt = Date.now();
    this.armedFocus = true;
  }

  disarm() {
    this.armedAt = 0;
    this.armedFocus = false;
  }

  takeArmed() {
    const at = this.armedAt;
    this.disarm();
    return at > 0 && Date.now() - at <= ARM_WINDOW_MS;
  }

  // ── Keeping the root to two panels ─────────────────────────────────────

  scheduleEnforce() {
    if (this.enforceTimer != null || !this.undos) return;
    this.enforceTimer = window.setTimeout(() => {
      this.enforceTimer = null;
      if (this.undos) this.enforce();
    }, 0);
  }

  // true when the root is [tabs] or [tabs, tabs] with nothing nested.
  conforming() {
    const root = this.app.workspace.rootSplit;
    return root.children.length <= 2 && root.children.every((child) => this.isTabs(child));
  }

  // The root's shape as a string: which groups, how many tabs, how nested.
  rootSignature() {
    const sig = (item) =>
      this.isTabs(item)
        ? "t" + (typeof item.id === "string" ? item.id : "") + ":" + item.children.length
        : "s" + (item.direction || "") + "[" + (item.children || []).map(sig).join(",") + "]";
    return sig(this.app.workspace.rootSplit);
  }

  enforce() {
    const ws = this.app.workspace;
    if (this.enforcing || ws.layoutReady === false) return;
    this.enforcing = true;
    try {
      if (this.features.cap) {
        if (this.conforming()) {
          this.foldGaveUpOn = null;
        } else if (this.rootSignature() !== this.foldGaveUpOn) {
          this.foldIntoTwoPanels();
          // A fold that could not finish is not retried on the very layout
          // it left behind — its own layout-change must not start a loop.
          this.foldGaveUpOn = this.conforming() ? null : this.rootSignature();
        }
        this.defaultRatioIfUnset();
      }
      if (this.features.stack) this.autoStack();
      this.syncPanel();
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not tidy the layout", e);
    } finally {
      this.enforcing = false;
    }
  }

  // Fold every extra tab group into the sidebar panel. Nothing is closed:
  // leaves are moved whole, in reading order, one at a time — each given
  // its new home before the next is lifted, so nothing can be left detached
  // part-way. The sidebar panel is a group that already sits as a direct
  // column of the root, or else a new one added at the root's end (never a
  // split made beside the main panel, which may itself be nested).
  foldIntoTwoPanels() {
    const ws = this.app.workspace;
    const root = ws.rootSplit;
    const groups = this.rootGroups();
    if (groups.length < 2) return;
    const main = groups[0];
    const rest = groups.slice(1);
    let sidebar = rest.find((g) => g.parent === root) || null;
    let built = false;
    const active = ws.activeLeaf;
    const loose = [];
    for (const g of rest) {
      if (g === sidebar) continue;
      for (const leaf of g.children.slice()) loose.push(leaf);
    }
    for (const leaf of loose) {
      if (main.children.length === 0 && this.isRootItem(main)) {
        this.lift(leaf);
        main.insertChild(0, leaf); // an empty main panel takes the first one
        continue;
      }
      if (sidebar && this.isRootItem(sidebar)) {
        this.lift(leaf);
        sidebar.insertChild(sidebar.children.length, leaf);
        continue;
      }
      sidebar = this.newRootColumn(main, leaf);
      if (!sidebar) break; // could not make a column: the rest stay where they are
      built = true;
    }
    if (built) this.applyRatio();
    // Tabs folded into a hidden sidebar panel would simply vanish: show it.
    if (loose.length && sidebar && this.isHiddenGroup(sidebar)) this.setPanelHidden(false);
    if (active && this.isRootItem(active) && typeof ws.setActiveLeaf === "function") {
      ws.setActiveLeaf(active, { focus: true });
    }
  }

  lift(leaf) {
    if (leaf.parent && typeof leaf.parent.removeChild === "function") leaf.parent.removeChild(leaf);
    if (typeof leaf.setDimension === "function") leaf.setDimension(null);
  }

  // A new tab group holding `leaf`, added as the root's last column. The
  // group is made first, so a failure leaves the leaf where it was.
  newRootColumn(main, leaf) {
    const ws = this.app.workspace;
    const root = ws.rootSplit;
    const Tabs = main && main.constructor;
    if (typeof Tabs !== "function") return null;
    let column = null;
    try {
      column = new Tabs(ws);
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not make the sidebar panel", e);
      return null;
    }
    if (!column || typeof column.insertChild !== "function") return null;
    this.lift(leaf);
    column.insertChild(0, leaf);
    root.insertChild(root.children.length, column);
    return column;
  }

  // The sidebar panel stacks itself whenever it holds two tabs or more and
  // is not stacked — unless the reader unstacked it, in which case it is
  // left alone until it empties to a single tab. Two short id lists in the
  // module's data carry this across sessions and Suite reloads (Obsidian
  // persists a tab group's id and its stacked flag in workspace.json):
  //   stacks.ours  groups the MODULE stacked — the only ones unload undoes;
  //   stacks.left  sidebar panels the READER unstacked.
  autoStack() {
    const groups = this.rootGroups();
    const sidebar = groups[1];
    let dirty = false;
    for (const g of groups) {
      const was = this.wasStacked.get(g);
      this.wasStacked.set(g, !!g.isStacked);
      if (g.isStacked) continue;
      // no longer stacked, so no longer ours
      this.autoStacked.delete(g);
      if (this.setMark("ours", g, false)) dirty = true;
      // …and if it was stacked when last seen, the reader undid it
      if (was === true && g === sidebar && g.children.length >= 2) {
        this.leftAlone.add(g);
        if (this.setMark("left", g, true)) dirty = true;
      }
    }
    // The main panel is never stacked for the reader: a stack of ours that
    // has become the main panel (the old one was closed) is undone.
    const main = groups[0];
    if (main && main.isStacked && this.isOurStack(main) && typeof main.setStacked === "function") {
      main.setStacked(false);
      this.autoStacked.delete(main);
      this.wasStacked.set(main, !!main.isStacked);
      if (this.setMark("ours", main, false)) dirty = true;
    }
    if (sidebar) {
      if (sidebar.children.length < 2) {
        this.leftAlone.delete(sidebar);
        if (this.setMark("left", sidebar, false)) dirty = true;
      } else if (!sidebar.isStacked && !this.isLeftAlone(sidebar) && typeof sidebar.setStacked === "function") {
        sidebar.setStacked(true);
        if (sidebar.isStacked) {
          this.autoStacked.add(sidebar);
          this.wasStacked.set(sidebar, true);
          if (this.setMark("ours", sidebar, true)) dirty = true;
        }
      }
    }
    if (dirty) this.saveSoon();
  }

  isOurStack(group) {
    return this.autoStacked.has(group) || this.hasMark("ours", group);
  }

  isLeftAlone(group) {
    return this.leftAlone.has(group) || this.hasMark("left", group);
  }

  markList(kind) {
    let stacks = this.settings.stacks;
    if (!stacks || typeof stacks !== "object" || Array.isArray(stacks)) {
      stacks = this.settings.stacks = {};
    }
    if (!Array.isArray(stacks[kind])) stacks[kind] = [];
    return stacks[kind];
  }

  hasMark(kind, group) {
    const id = group && group.id;
    return typeof id === "string" && this.markList(kind).indexOf(id) !== -1;
  }

  // Returns true when the stored list changed.
  setMark(kind, group, on) {
    const id = group && group.id;
    if (typeof id !== "string") return false;
    const list = this.markList(kind);
    const at = list.indexOf(id);
    if (on && at === -1) {
      list.push(id);
      if (list.length > STACK_MEMORY) list.splice(0, list.length - STACK_MEMORY);
      return true;
    }
    if (!on && at !== -1) {
      list.splice(at, 1);
      return true;
    }
    return false;
  }

  saveSoon() {
    Promise.resolve()
      .then(() => this.saveData(this.settings))
      .catch((e) => console.error("Roam Research Sidebar Mode: could not save", e));
  }

  // ── Flat stacks ────────────────────────────────────────────────────────

  isFlat(group) {
    return !!(this.flatActive && group && group.isStacked && this.isRootItem(group));
  }

  // The CSS lays the stack out; this keeps at most one pane (the current
  // tab's, unless the reader folded it) in it and clears the sticky offsets
  // Obsidian wrote for its own horizontal stack. A fold belongs to the leaf
  // that was current when it was made: once another tab is current, or that
  // leaf is gone, it lapses.
  applyFlat(group) {
    const kids = group.children || [];
    const current = group.currentTab;
    const foldedLeaf = this.folded.get(group);
    if (foldedLeaf && kids[current] !== foldedLeaf) this.folded.delete(group);
    const folded = this.folded.has(group);
    for (let i = 0; i < kids.length; i++) {
      const header = kids[i].tabHeaderEl;
      const pane = kids[i].containerEl;
      if (header && header.style) {
        header.style.left = "";
        header.style.right = "";
      }
      if (pane && pane.style) {
        pane.style.left = "";
        pane.style.minWidth = "";
        pane.style.maxWidth = "";
        pane.classList.toggle("is-hidden", folded || i !== current);
      }
    }
  }

  // Obsidian fires active-leaf-change from a zero-delay debounce, once, with
  // whichever leaf is active by then. The click that folds a page also
  // activates it (Obsidian's handler), and that notice arrives after the
  // fold — so finishBarClick() records the active leaf it leaves behind as
  // already seen, and only a later, separate activation opens the page.
  onActiveLeaf(leaf) {
    const previous = this.lastActive;
    this.lastActive = leaf || null;
    if (!leaf || leaf === previous) return;
    const group = leaf.parent;
    if (!group) return;
    if (this.isHiddenGroup(group)) this.setPanelHidden(false);
    if (this.folded.get(group) !== leaf) return;
    this.folded.delete(group);
    if (this.isFlat(group)) this.applyFlat(group);
  }

  // A group that stops being a flat stack while folded: forget the fold and
  // take the hidden mark off its current pane (Obsidian's own tab display
  // only clears that mark where its sideways stack would).
  dropFold(group) {
    if (!this.folded.has(group)) return;
    this.folded.delete(group);
    for (const leaf of group.children || []) {
      if (leaf.containerEl) leaf.containerEl.classList.remove("is-hidden");
    }
  }

  // The flat-stacked root group whose bar `barEl` is, with the tab's index.
  barOwner(barEl) {
    for (const group of this.rootGroups()) {
      if (!this.isFlat(group)) continue;
      const kids = group.children || [];
      for (let i = 0; i < kids.length; i++) {
        if (kids[i].tabHeaderEl === barEl) return { group, index: i, leaf: kids[i] };
      }
    }
    return null;
  }

  // Capture phase: remember whether the clicked bar belonged to the tab that
  // was current at that moment. Clicks on the bar's close button or status
  // icons are theirs, not a fold.
  noteBarClick(evt) {
    this.barClick = null;
    if (!this.flatActive || evt.button !== 0) return;
    const target = evt.target;
    if (!target || typeof target.closest !== "function") return;
    const bar = target.closest(".workspace-tab-header");
    if (!bar) return;
    if (target.closest(".workspace-tab-header-inner-close-button, .workspace-tab-header-status-container")) return;
    const owner = this.barOwner(bar);
    if (!owner) return;
    this.barClick = {
      evt,
      group: owner.group,
      leaf: owner.leaf,
      wasCurrent: owner.index === owner.group.currentTab
    };
  }

  // Bubble phase, after Obsidian's handler: a click on the bar of the tab
  // that was already current toggles its fold. (A click on any other bar
  // has just made that tab current, which unfolds by itself in applyFlat.)
  finishBarClick(evt) {
    const click = this.barClick;
    this.barClick = null;
    if (!click || click.evt !== evt || !click.wasCurrent) return;
    const { group, leaf } = click;
    if (!this.isFlat(group) || group.children[group.currentTab] !== leaf) return;
    const ws = this.app.workspace;
    if (this.folded.get(group) === leaf) {
      this.folded.delete(group);
      this.applyFlat(group);
      // Obsidian tried to focus the pane while it was still hidden: again.
      if (typeof ws.setActiveLeaf === "function") ws.setActiveLeaf(leaf, { focus: true });
      this.lastActive = ws.activeLeaf || null;
      return;
    }
    this.folded.set(group, leaf);
    this.applyFlat(group);
    // A folded page should not stay the place commands act on: hand the
    // activity to the other panel's open page, if there is one.
    if (ws.activeLeaf === leaf && typeof ws.setActiveLeaf === "function") {
      const other = this.rootGroups().find(
        (g) => g !== group && !this.folded.has(g) && !this.isHiddenGroup(g)
      );
      const next = other && other.children[other.currentTab];
      if (next) ws.setActiveLeaf(next, { focus: true });
    }
    // Whatever is active now is this click's doing, not a fresh activation:
    // the notice Obsidian has queued for it must not reopen the fold (it
    // would when the click came from a sidebar and no other panel took over).
    this.lastActive = ws.activeLeaf || null;
  }

  // Where a tab dragged over a flat stack would land, by the pointer's
  // height. Shape matches WorkspaceTabs.getTabInsertLocation's result.
  flatInsertLocation(group) {
    const el = group.tabsContainerEl;
    const win = (el && el.ownerDocument && el.ownerDocument.defaultView) || window;
    const evt = win.event;
    const kids = group.children || [];
    if (!evt || typeof evt.clientY !== "number" || !kids.length || !el) return null;
    const y = evt.clientY;
    const thickness = 10;
    const box = el.getBoundingClientRect();
    for (let i = 0; i < kids.length; i++) {
      const bar = kids[i].tabHeaderEl.getBoundingClientRect();
      const slotEnd = i + 1 < kids.length ? kids[i + 1].tabHeaderEl.getBoundingClientRect().top : box.bottom;
      if (i < kids.length - 1 && y > slotEnd) continue;
      const middle = (bar.top + bar.bottom) / 2;
      const after = y > middle;
      const onBar = bar.height > 0 && Math.abs(y - middle) / bar.height < 0.25;
      return {
        rect: {
          x: bar.left,
          y: (after ? bar.bottom : bar.top) - thickness / 2,
          width: bar.width,
          height: thickness
        },
        index: after ? i + 1 : i,
        droppedIndex: onBar ? i : null
      };
    }
    return null;
  }

  // Re-run the stacked layout of every stacked root group (after the mode's
  // class is set, so each one takes the flat path).
  refreshStacks() {
    if (!this.features.stack) return;
    for (const g of this.rootGroups()) {
      if (g.isStacked && typeof g.updateSlidingTabs === "function") g.updateSlidingTabs();
    }
  }

  // ── Hiding the sidebar panel ───────────────────────────────────────────

  isHiddenGroup(group) {
    return !!(group && group.containerEl && group.containerEl.classList.contains(HIDDEN_CLASS));
  }

  // The button and the command. With no sidebar panel yet, open one.
  togglePanel() {
    const ws = this.app.workspace;
    const groups = this.rootGroups();
    if (groups.length < 2) {
      const leaf = this.openInSidebar();
      if (leaf && typeof ws.setActiveLeaf === "function") ws.setActiveLeaf(leaf, { focus: true });
      this.syncToggle();
      return;
    }
    this.setPanelHidden(!this.isHiddenGroup(groups[1]));
  }

  // Hidden = the sidebar panel's element out of the layout (styles.css);
  // its leaves stay real workspace leaves, so renames, the saved layout and
  // each page's own state carry on as if it were shown. The group's id is
  // kept in the module's data so that the state survives a restart.
  setPanelHidden(hidden) {
    const ws = this.app.workspace;
    const groups = this.rootGroups();
    const sidebar = groups[1] || null;
    const hide = !!(hidden && sidebar);
    this.releaseCorner();
    for (const g of groups) {
      if (g.containerEl && (g !== sidebar || !hide)) g.containerEl.classList.remove(HIDDEN_CLASS);
    }
    if (hide) {
      sidebar.containerEl.classList.add(HIDDEN_CLASS);
      // a page nobody can see should not be where commands act
      const active = ws.activeLeaf;
      if (active && active.parent === sidebar && typeof ws.setActiveLeaf === "function") {
        const main = groups[0];
        const next = main.children[main.currentTab] || main.children[0];
        if (next) {
          // …nor should the activity land on a page the reader folded: the
          // main panel is all there is to see now, so that fold ends.
          if (this.folded.get(main) === next) {
            this.folded.delete(main);
            if (this.isFlat(main)) this.applyFlat(main);
          }
          ws.setActiveLeaf(next, { focus: true });
        }
      }
      this.lastActive = ws.activeLeaf || null;
    }
    const id = hide && typeof sidebar.id === "string" ? sidebar.id : null;
    if ((this.settings.hiddenPanel || null) !== id) {
      this.settings.hiddenPanel = id;
      this.saveSoon();
    }
    // Obsidian re-places its corner controls (ours are claimed in the wrap)
    // and the views that gained or lost room re-measure.
    if (this.cornerHook && typeof ws.updateFrameless === "function") ws.updateFrameless();
    else this.claimCorner();
    if (typeof ws.requestResize === "function") ws.requestResize();
    this.syncToggle();
  }

  // Called on every layout pass: the hidden mark belongs on the sidebar
  // panel and nowhere else, a panel hidden in an earlier session is hidden
  // again, and a record of a panel that no longer exists is dropped.
  syncPanel() {
    const groups = this.rootGroups();
    const sidebar = groups[1] || null;
    const wanted = typeof this.settings.hiddenPanel === "string" ? this.settings.hiddenPanel : null;
    const stray = groups.some((g) => g !== sidebar && this.isHiddenGroup(g));
    const marked = !!sidebar && this.isHiddenGroup(sidebar);
    const shouldHide = !!sidebar && (marked || (wanted !== null && sidebar.id === wanted));
    if (stray || marked !== shouldHide || (!shouldHide && wanted !== null)) this.setPanelHidden(shouldHide);
    else this.syncToggle();
  }

  // Obsidian parks its right-sidebar toggle button, and the class that
  // makes room for the window's corner, in the root's LAST top tab group —
  // the sidebar panel. While that panel is hidden they sit on the main
  // panel instead…
  claimCorner() {
    const groups = this.rootGroups();
    const main = groups[0];
    const sidebar = groups[1];
    if (!main || !sidebar || !this.isHiddenGroup(sidebar)) return;
    const from = sidebar.tabHeaderContainerEl;
    const to = main.tabHeaderContainerEl;
    if (!from || !to || !main.containerEl) return;
    // Obsidian's own two buttons, taken by IDENTITY. When it moves one of
    // them it leaves a short-lived clone behind for the exit animation
    // (same classes, no handler); a clone must never be adopted, or it would
    // be carried along and re-attached for good.
    const ws = this.app.workspace;
    const moved = [];
    for (const el of [ws.rightSidebarToggleButtonEl, ws.leftSidebarToggleButtonEl]) {
      if (el && el.parentNode === from) {
        to.appendChild(el);
        moved.push(el);
      }
    }
    const classes = [];
    for (const cls of ["mod-top-left-space", "mod-top-right-space"]) {
      if (sidebar.containerEl.classList.contains(cls) && !main.containerEl.classList.contains(cls)) {
        main.containerEl.classList.add(cls);
        classes.push(cls);
      }
    }
    this.corner = { moved, from, to, main, sidebar, classes };
    this.syncToggle();
  }

  // …and go back before Obsidian next works the corners out.
  releaseCorner() {
    const corner = this.corner;
    this.corner = null;
    if (!corner) return;
    // Back into the sidebar panel's strip — unless that panel has gone, in
    // which case Obsidian will find the button where it is and re-place it.
    if (corner.from && this.isRootItem(corner.sidebar)) {
      for (const el of corner.moved) {
        if (el.parentNode === corner.to) corner.from.appendChild(el); // still where we put it
      }
    }
    if (corner.main && corner.main.containerEl) {
      for (const cls of corner.classes) corner.main.containerEl.classList.remove(cls);
    }
  }

  // One button, at the far end of the main panel's tab strip (inside the
  // right-sidebar toggle when Obsidian keeps that one there).
  syncToggle() {
    const groups = this.rootGroups();
    const main = groups[0];
    const header = main && main.tabHeaderContainerEl;
    if (!this.undos || !header || typeof header.insertBefore !== "function") {
      this.removeToggle();
      return;
    }
    let el = this.toggleEl;
    if (!el) {
      el = this.toggleEl = document.createElement("div");
      el.className = TOGGLE_CLASS;
      const icon = document.createElement("span");
      icon.className = "clickable-icon";
      el.appendChild(icon);
      el.addEventListener("click", () => this.togglePanel());
    }
    const open = !!groups[1] && !this.isHiddenGroup(groups[1]);
    const iconName = open ? "lucide-panel-right-close" : "lucide-panel-right-open";
    if (el.getAttribute("data-icon") !== iconName) {
      el.setAttribute("data-icon", iconName);
      const icon = el.firstChild;
      while (icon.firstChild) icon.removeChild(icon.firstChild);
      if (typeof obsidian.setIcon === "function") obsidian.setIcon(icon, iconName);
    }
    el.setAttribute("aria-label", tt("Toggle sidebar panel"));
    el.classList.toggle("is-open", open);
    // inside Obsidian's right-sidebar toggle when that one is in this strip
    // (the real button, not an animation clone of it)
    const right = this.app.workspace.rightSidebarToggleButtonEl;
    const edge = right && right.parentNode === header ? right : null;
    if (el.parentNode !== header || el.nextSibling !== edge) header.insertBefore(el, edge);
  }

  removeToggle() {
    const el = this.toggleEl;
    this.toggleEl = null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  // ── The sidebars command ───────────────────────────────────────────────

  toggleSidebars() {
    const ws = this.app.workspace;
    const left = ws.leftSplit;
    const right = ws.rightSplit;
    const open = (side) => !!side && side.collapsed === false;
    const can = (side, fn) => !!side && typeof side[fn] === "function";
    if (open(left) || open(right)) {
      this.hiddenSides = { left: open(left), right: open(right) };
      if (open(left) && can(left, "collapse")) left.collapse();
      if (open(right) && can(right, "collapse")) right.collapse();
      return;
    }
    const back = this.hiddenSides || { left: true, right: true };
    this.hiddenSides = null;
    if (back.left && can(left, "expand")) left.expand();
    if (back.right && can(right, "expand")) right.expand();
  }

  // Obsidian's Hotkeys page, filtered to the sidebars command.
  openHotkeySettings() {
    try {
      const setting = this.app.setting;
      if (!setting || typeof setting.openTabById !== "function") return;
      if (typeof setting.open === "function") setting.open();
      const tab = setting.openTabById("hotkeys");
      const id = this.manifest.id + ":" + COMMAND_ID;
      const cmd = this.app.commands && this.app.commands.commands && this.app.commands.commands[id];
      const query = (cmd && cmd.name) || tt("Toggle left and right sidebars");
      if (tab && typeof tab.setQuery === "function") tab.setQuery(query);
    } catch (e) {
      console.error("Roam Research Sidebar Mode: could not open the hotkey settings", e);
    }
  }
};

class RoamSidebarSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const containerEl = this.containerEl;
    const plugin = this.plugin;
    containerEl.empty();

    containerEl.createEl("p", { cls: "setting-item-description", text: tt(INTRO) });

    new Setting(containerEl)
      .setName(tt("Sidebar panel width"))
      .setDesc(
        tt(
          "Share of the main area the sidebar panel takes when it opens, in percent. " +
            "The main panel takes the rest; drag the divider to change it afterwards."
        )
      )
      .addSlider((slider) =>
        slider
          .setLimits(WIDTH_MIN, WIDTH_MAX, WIDTH_STEP)
          .setValue(clampWidth(plugin.settings.sidebarWidth))
          .setDynamicTooltip()
          .onChange(async (value) => {
            plugin.settings.sidebarWidth = clampWidth(value);
            await plugin.saveData(plugin.settings);
          })
      );

    new Setting(containerEl)
      .setName(tt("Hotkey for hiding both sidebars"))
      .setDesc(
        tt(
          "Bind a key to the command 'Toggle left and right sidebars', which hides " +
            "Obsidian's left and right sidebars and brings them back."
        )
      )
      .addButton((button) =>
        button.setButtonText(tt("Set hotkey")).onClick(() => plugin.openHotkeySettings())
      );
  }
}
