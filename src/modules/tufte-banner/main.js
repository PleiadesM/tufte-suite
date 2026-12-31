/*
The banner's geometry and fade (styles.css), the property value formats and
the default measurements derive from Simple Banner, which carries this notice:

MIT License

Copyright (c) 2025 Sandro Ducceschi

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const obsidian = require("obsidian");
const { Plugin, PluginSettingTab, Setting, MarkdownView, TFile } = obsidian;

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-banner.json — edit the JSON,
// never this block.
// TUFTE-L10N:BEGIN banner
var TUFTE_L10N = {
  "To give a note a banner, add the property named below and set it to an image: a link to a file in your vault, or a web address. The image is drawn as a band across the top of the note.": { "zh": "要为笔记加上横幅，请添加下方指定名称的属性，并将其值设为一张图片：库中文件的链接或网址均可。图片会呈带状横贯笔记顶部。", "ja": "ノートにバナーを付けるには、下記の名前のプロパティを追加し、値に画像を指定します。Vault 内のファイルへのリンクでも、Web アドレスでもかまいません。画像はノートの上部に帯状に描画されます。", "ko": "노트에 배너를 넣으려면 아래에 지정된 이름의 속성을 추가하고 값으로 이미지를 지정하세요. 볼트에 있는 파일의 링크나 웹 주소를 쓸 수 있습니다. 이미지는 노트 위쪽을 가로지르는 띠로 그려집니다.", "fr": "Pour donner une bannière à une note, ajoutez-lui la propriété dont le nom figure ci-dessous, avec une image pour valeur : un lien vers un fichier de votre coffre ou une adresse web. L'image est dessinée en bandeau, en haut de la note.", "it": "Per dare un banner a una nota, aggiungi la proprietà indicata qui sotto e assegnale un'immagine: un collegamento a un file del tuo vault oppure un indirizzo web. L'immagine viene disegnata come una fascia lungo la parte superiore della nota.", "es": "Para poner un banner en una nota, añade la propiedad indicada más abajo y asígnale una imagen: un enlace a un archivo de tu bóveda o una dirección web. La imagen se dibuja como una franja en la parte superior de la nota.", "zh-tw": "要為筆記加上橫幅，請新增下方指定名稱的屬性，並將其值設為一張圖片：庫中檔案的連結或網址皆可。圖片會呈帶狀橫貫筆記頂端。", "de": "Damit eine Notiz ein Banner erhält, die unten genannte Eigenschaft hinzufügen und ihr ein Bild zuweisen: einen Link zu einer Datei im Vault oder eine Webadresse. Das Bild wird als Band am oberen Rand der Notiz gezeichnet.", "pt": "Para dar um banner a uma nota, adicione a propriedade indicada abaixo e atribua-lhe uma imagem: uma ligação a um ficheiro do seu cofre ou um endereço web. A imagem é desenhada como uma faixa no topo da nota.", "ru": "Чтобы у заметки появился баннер, добавьте в неё свойство с указанным ниже именем и задайте в нём изображение: ссылку на файл в вашем хранилище или веб-адрес. Изображение выводится полосой в верхней части заметки.", "uk": "Щоб у нотатки з'явився банер, додайте до неї властивість із назвою, указаною нижче, і задайте в ній зображення: посилання на файл у вашому сховищі або вебадресу. Зображення виводиться смугою у верхній частині нотатки.", "pl": "Aby notatka miała baner, dodaj do niej atrybut o nazwie podanej niżej i przypisz mu obraz: odnośnik do pliku w swoim magazynie lub adres internetowy. Obraz jest rysowany jako pas u góry notatki.", "nl": "Om een notitie een banner te geven, voeg je de hieronder genoemde eigenschap toe en stel je die in op een afbeelding: een link naar een bestand in je kluis, of een webadres. De afbeelding wordt als een strook over de bovenkant van de notitie getekend.", "tr": "Bir nota banner eklemek için aşağıda adı verilen özelliği ekleyin ve değer olarak bir görsel belirleyin: kasanızdaki bir dosyaya bağlantı ya da bir web adresi. Görsel, notun üst kısmı boyunca uzanan bir bant olarak çizilir.", "pt-br": "Para dar um banner a uma nota, adicione a propriedade indicada abaixo e atribua a ela uma imagem: um link para um arquivo do seu cofre ou um endereço da web. A imagem é desenhada como uma faixa no topo da nota.", "cs": "Chcete-li dát poznámce banner, přidejte jí vlastnost uvedenou níže a jako hodnotu nastavte obrázek: odkaz na soubor ve vašem trezoru nebo webovou adresu. Obrázek se vykreslí jako pás v horní části poznámky.", "sk": "Ak chcete dať poznámke banner, pridajte jej vlastnosť uvedenú nižšie a ako hodnotu nastavte obrázok: odkaz na súbor vo vašom trezore alebo webovú adresu. Obrázok sa vykreslí ako pás v hornej časti poznámky.", "da": "Giv en note et banner ved at tilføje egenskaben, der er angivet nedenfor, og sætte den til et billede: et link til en fil i dit hvælv eller en webadresse. Billedet tegnes som et bånd hen over toppen af noten.", "ar": "لإضافة لافتة إلى ملاحظة، أضف الخاصية المذكور اسمها أدناه واجعل قيمتها صورة: رابطًا إلى ملف في خزنتك، أو عنوان ويب. تُرسم الصورة شريطًا ممتدًّا في أعلى الملاحظة.", "sr": "Да бисте белешци дали банер, додајте јој својство чије је име наведено испод и доделите му слику: везу ка фајлу у свом трезору или веб-адресу. Слика се исцртава као трака преко врха белешке.", "bn": "কোনো নোটে ব্যানার দিতে নিচে উল্লেখ করা নামের প্রপার্টিটি যোগ করে তার মান হিসেবে একটি ছবি দিন: আপনার ভল্টের কোনো ফাইলের লিংক, অথবা একটি ওয়েব ঠিকানা। ছবিটি নোটের ওপরের অংশজুড়ে একটি আড়াআড়ি ফালি হিসেবে আঁকা হয়।", "ca": "Per posar un bàner a una nota, afegeix la propietat indicada més avall i assigna-li una imatge: un enllaç a un fitxer del teu magatzem o una adreça web. La imatge es dibuixa com una franja a la part superior de la nota.", "el": "Για να προσθέσετε μπάνερ σε μια σημείωση, προσθέστε την ιδιότητα με το όνομα που δίνεται παρακάτω και ορίστε ως τιμή της μια εικόνα: έναν σύνδεσμο προς ένα αρχείο του θησαυροφυλακίου σας ή μια διεύθυνση ιστού. Η εικόνα σχεδιάζεται ως λωρίδα κατά πλάτος στην κορυφή της σημείωσης.", "ro": "Pentru a da unei notițe un banner, adăugați proprietatea numită mai jos și atribuiți-i o imagine: o legătură către un fișier din seiful dumneavoastră sau o adresă web. Imaginea este desenată ca o bandă în partea de sus a notiței.", "sv": "Ge en anteckning en banner genom att lägga till egenskapen som anges nedan och ange en bild som värde: en länk till en fil i ditt valv eller en webbadress. Bilden ritas som ett band tvärs över anteckningens överkant.", "fi": "Jos haluat muistiinpanoon bannerin, lisää alla nimetty määre ja aseta sen arvoksi kuva: linkki holvissasi olevaan tiedostoon tai verkko-osoite. Kuva piirretään vaakasuuntaiseksi nauhaksi muistiinpanon yläreunaan.", "hu": "Ha bannert szeretne egy jegyzethez, adja hozzá az alább megnevezett tulajdonságot, és értékül adjon meg egy képet: a tároló egyik fájljára mutató hivatkozást vagy egy webcímet. A kép a jegyzet tetején végighúzódó sávként jelenik meg.", "sq": "Për t'i vënë një baner një shënimi, shtoni vetinë me emrin e dhënë më poshtë dhe vendosni si vlerë një imazh: një lidhje te një skedar në vault-in tuaj, ose një adresë web-i. Imazhi vizatohet si një brez përgjatë kreut të shënimit.", "no": "Gi et notat et banner ved å legge til egenskapen som er navngitt nedenfor, og sette den til et bilde: en lenke til en fil i hvelvet ditt eller en nettadresse. Bildet tegnes som et bånd langs toppen av notatet.", "lv": "Lai piezīmei būtu baneris, pievienojiet tai tālāk norādīto īpašību un par tās vērtību iestatiet attēlu: saiti uz failu savā krātuvē vai tīmekļa adresi. Attēls tiek zīmēts kā josla piezīmes augšdaļā.", "vi": "Để thêm banner cho ghi chú, hãy thêm thuộc tính có tên ghi bên dưới và đặt giá trị của nó là một ảnh: liên kết đến một tệp trong kho lưu trữ hoặc một địa chỉ web. Ảnh được vẽ thành một dải ngang ở đầu ghi chú.", "he": "כדי להוסיף באנר לפתק, יש להוסיף את המאפיין ששמו מופיע למטה ולקבוע כערכו תמונה: קישור לקובץ בכספת או כתובת אינטרנט. התמונה מצוירת כפס לרוחב ראש הפתק.", "ms": "Untuk memberi sepanduk kepada sesuatu nota, tambahkan sifat yang dinamakan di bawah dan tetapkan nilainya kepada satu imej: pautan ke fail dalam vault anda, atau alamat web. Imej dilukis sebagai jalur yang merentangi bahagian atas nota.", "id": "Untuk memberi banner pada sebuah catatan, tambahkan properti dengan nama di bawah ini dan isi dengan gambar: tautan ke berkas di vault Anda, atau alamat web. Gambar ditampilkan sebagai pita yang membentang di bagian atas catatan.", "fa": "برای افزودن بنر به یک یادداشت، ویژگی‌ای با نامی که در زیر آمده اضافه کنید و مقدار آن را یک تصویر بگذارید: پیوندی به فایلی در Vault خود، یا یک نشانی وب. تصویر به‌صورت نواری در سراسر بالای یادداشت کشیده می‌شود.", "be": "Каб у нататкі з'явіўся банер, дадайце ў яе ўласцівасць з імем, указаным ніжэй, і задайце ў ёй відарыс: спасылку на файл у вашым сховішчы або вэб-адрас. Відарыс выводзіцца паласой у верхняй частцы нататкі.", "ne": "नोटमा ब्यानर राख्न, तल उल्लेख गरिएको नामको गुण थप्नुहोस् र त्यसको मानमा एउटा छवि राख्नुहोस्: तपाईंको भल्टको कुनै फाइलको लिङ्क वा वेब ठेगाना। छवि नोटको माथिल्लो भागमा तेर्सो पट्टीका रूपमा कोरिन्छ।", "th": "หากต้องการใส่แบนเนอร์ให้โน้ต ให้เพิ่มคุณสมบัติตามชื่อที่ระบุด้านล่าง แล้วกำหนดค่าเป็นภาพ ซึ่งเป็นลิงก์ไปยังไฟล์ในห้องนิรภัยหรือที่อยู่เว็บก็ได้ ภาพจะถูกวาดเป็นแถบพาดขวางด้านบนของโน้ต", "uz": "Qaydga banner qo'shish uchun quyida nomi ko'rsatilgan xususiyatni qo'shing va uning qiymatiga rasm belgilang: omboringizdagi faylga havola yoki veb-manzil. Rasm qaydning yuqori qismi bo'ylab tasma shaklida chiziladi.", "am": "ለማስታወሻ ባነር ለመስጠት፣ ከታች የተጠቀሰውን ስም የያዘ ባህሪ ያክሉና እሴቱን ምስል ያድርጉ፦ በቮልትዎ ውስጥ ወዳለ ፋይል የሚወስድ አገናኝ ወይም የድር አድራሻ። ምስሉ በማስታወሻው አናት ላይ እንደ አግድም ሰቅ ይሳላል።", "sa": "टिप्पण्यै शीर्षपटं दातुम् अधः नामितं गुणं योजयतु, तस्य मूल्यरूपेण चित्रं च निर्दिशतु — भवतः भाण्डागारे स्थितस्य सञ्चयस्य सम्बन्धं जालसङ्केतं वा। चित्रं टिप्पण्याः शीर्षे पट्टिकारूपेण प्रदर्श्यते।", "ga": "Chun meirge a thabhairt do nóta, cuir an mhaoin a ainmnítear thíos leis agus tabhair íomhá di mar luach: nasc chuig comhad i do stór, nó seoladh gréasáin. Tarraingítear an íomhá mar bhanda trasna bharr an nóta.", "ka": "ჩანაწერისთვის ბანერის დასამატებლად დაამატეთ თვისება ქვემოთ მითითებული სახელით და მნიშვნელობად მიუთითეთ სურათი: ბმული თქვენს საცავში არსებულ ფაილზე ან ვებმისამართი. სურათი ზოლად იხატება ჩანაწერის თავზე, მის სიგანეზე.", "kh": "ដើម្បីដាក់បដាលើកំណត់ត្រា សូមបន្ថែមលក្ខណៈសម្បត្តិដែលមានឈ្មោះខាងក្រោម ហើយកំណត់តម្លៃរបស់វាជារូបភាព៖ តំណទៅឯកសារក្នុងឃ្លាំងរបស់អ្នក ឬអាសយដ្ឋានគេហទំព័រ។ រូបភាពត្រូវបានគូរជាឆ្នូតផ្ដេកនៅផ្នែកខាងលើនៃកំណត់ត្រា។" },
  "No banner is drawn while another banner plugin is enabled: ": { "zh": "因以下横幅插件已启用，当前不绘制横幅：", "ja": "次のバナープラグインが有効なため、バナーは描画されません：", "ko": "다음 배너 플러그인이 활성화되어 있어 배너를 그리지 않습니다: ", "fr": "Aucune bannière n'est dessinée tant qu'un autre module de bannière est activé : ", "it": "Nessun banner viene disegnato finché è attivo un altro plugin di banner: ", "es": "No se dibuja ningún banner mientras esté activado otro complemento de banners: ", "zh-tw": "因以下橫幅外掛已啟用，目前不繪製橫幅：", "de": "Es wird kein Banner gezeichnet, solange ein anderes Banner-Plugin aktiviert ist: ", "pt": "Nenhum banner é desenhado enquanto outra extensão de banners estiver ativada: ", "ru": "Баннер не отображается, пока включён другой плагин баннеров: ", "uk": "Банер не відображається, поки ввімкнено інший плагін банерів: ", "pl": "Baner nie jest rysowany, gdy włączona jest inna wtyczka do banerów: ", "nl": "Er wordt geen banner getekend zolang een andere bannerplug-in is ingeschakeld: ", "tr": "Başka bir banner eklentisi etkinken banner çizilmez: ", "pt-br": "Nenhum banner é desenhado enquanto outro plugin de banners estiver ativado: ", "cs": "Banner se nevykresluje, dokud je zapnutý jiný plugin pro bannery: ", "sk": "Banner sa nevykresľuje, kým je zapnutý iný plugin na bannery: ", "da": "Der tegnes intet banner, mens et andet bannerplugin er aktiveret: ", "ar": "لا تُرسم أي لافتة ما دامت إضافة لافتات أخرى مفعّلة: ", "sr": "Банер се не исцртава док је укључен други додатак за банере: ", "bn": "অন্য কোনো ব্যানার প্লাগইন চালু থাকলে ব্যানার আঁকা হয় না: ", "ca": "No es dibuixa cap bàner mentre hi hagi activat un altre connector de bàners: ", "el": "Δεν σχεδιάζεται μπάνερ όσο είναι ενεργοποιημένο άλλο πρόσθετο μπάνερ: ", "ro": "Niciun banner nu este desenat cât timp este activată o altă extensie pentru bannere: ", "sv": "Ingen banner ritas så länge ett annat insticksprogram för bannerbilder är aktiverat: ", "fi": "Banneria ei piirretä, kun toinen bannerilisäosa on käytössä: ", "hu": "Nem jelenik meg banner, amíg egy másik bannerbővítmény is be van kapcsolva: ", "sq": "Nuk vizatohet asnjë baner sa kohë që është aktivizuar një shtojcë tjetër baneri: ", "no": "Det tegnes ikke noe banner mens en annen bannerutvidelse er aktivert: ", "lv": "Baneris netiek zīmēts, kamēr ir ieslēgts cits baneru spraudnis: ", "vi": "Banner không được vẽ khi đang bật một plugin banner khác: ", "he": "לא מצויר באנר כל עוד מופעל תוסף באנר אחר: ", "ms": "Sepanduk tidak dilukis selagi ada pemalam sepanduk lain yang didayakan: ", "id": "Banner tidak digambar selama ada plugin banner lain yang aktif: ", "fa": "تا وقتی افزونهٔ بنر دیگری فعال است، بنری کشیده نمی‌شود: ", "be": "Банер не адлюстроўваецца, пакуль уключаны іншы плагін банераў: ", "ne": "अर्को ब्यानर प्लगइन सक्षम हुँदा ब्यानर कोरिँदैन: ", "th": "จะไม่วาดแบนเนอร์ขณะที่เปิดใช้งานปลั๊กอินแบนเนอร์อื่นอยู่: ", "uz": "Boshqa banner plagini yoqilgan paytda banner chizilmaydi: ", "am": "ሌላ የባነር ተጨማሪ ፕሮግራም ነቅቶ እያለ ባነር አይሳልም፦ ", "sa": "शीर्षपटः न प्रदर्श्यते यावद् अन्यः शीर्षपट-प्लगिन् सक्रियः अस्ति: ", "ga": "Ní tharraingítear aon mheirge fad a bhíonn breiseán meirge eile cumasaithe: ", "ka": "ბანერი არ იხატება, სანამ ჩართულია ბანერის სხვა დანამატი: ", "kh": "មិនគូរបដាទេ ខណៈដែលកម្មវិធីជំនួយបដាផ្សេងទៀតកំពុងបើកដំណើរការ៖ " },
  "Property name": { "zh": "属性名称", "ja": "プロパティ名", "ko": "속성 이름", "fr": "Nom de la propriété", "it": "Nome della proprietà", "es": "Nombre de la propiedad", "zh-tw": "屬性名稱", "de": "Name der Eigenschaft", "pt": "Nome da propriedade", "ru": "Имя свойства", "uk": "Назва властивості", "pl": "Nazwa atrybutu", "nl": "Naam van de eigenschap", "tr": "Özellik adı", "pt-br": "Nome da propriedade", "cs": "Název vlastnosti", "sk": "Názov vlastnosti", "da": "Egenskabsnavn", "ar": "اسم الخاصية", "sr": "Име својства", "bn": "প্রপার্টির নাম", "ca": "Nom de la propietat", "el": "Όνομα ιδιότητας", "ro": "Numele proprietății", "sv": "Egenskapsnamn", "fi": "Määreen nimi", "hu": "Tulajdonság neve", "sq": "Emri i vetisë", "no": "Egenskapsnavn", "lv": "Īpašības nosaukums", "vi": "Tên thuộc tính", "he": "שם המאפיין", "ms": "Nama sifat", "id": "Nama properti", "fa": "نام ویژگی", "be": "Імя ўласцівасці", "ne": "गुणको नाम", "th": "ชื่อคุณสมบัติ", "uz": "Xususiyat nomi", "am": "የባህሪ ስም", "sa": "गुणस्य नाम", "ga": "Ainm na maoine", "ka": "თვისების სახელი", "kh": "ឈ្មោះលក្ខណៈសម្បត្តិ" },
  "The property that holds the image.": { "zh": "存放图片的属性。", "ja": "画像を指定するプロパティです。", "ko": "이미지를 지정하는 속성입니다.", "fr": "La propriété qui contient l'image.", "it": "La proprietà che contiene l'immagine.", "es": "La propiedad que contiene la imagen.", "zh-tw": "存放圖片的屬性。", "de": "Die Eigenschaft, die das Bild enthält.", "pt": "A propriedade que contém a imagem.", "ru": "Свойство, в котором указано изображение.", "uk": "Властивість, у якій указано зображення.", "pl": "Atrybut, w którym podany jest obraz.", "nl": "De eigenschap die de afbeelding bevat.", "tr": "Görseli tutan özellik.", "pt-br": "A propriedade que contém a imagem.", "cs": "Vlastnost, ve které je uveden obrázek.", "sk": "Vlastnosť, v ktorej je uvedený obrázok.", "da": "Egenskaben, der indeholder billedet.", "ar": "الخاصية التي تحوي الصورة.", "sr": "Својство које садржи слику.", "bn": "যে প্রপার্টিতে ছবিটি থাকে।", "ca": "La propietat que conté la imatge.", "el": "Η ιδιότητα που περιέχει την εικόνα.", "ro": "Proprietatea care conține imaginea.", "sv": "Egenskapen som innehåller bilden.", "fi": "Määre, joka sisältää kuvan.", "hu": "A képet tartalmazó tulajdonság.", "sq": "Vetia që mban imazhin.", "no": "Egenskapen som inneholder bildet.", "lv": "Īpašība, kurā norādīts attēls.", "vi": "Thuộc tính chứa ảnh.", "he": "המאפיין שמכיל את התמונה.", "ms": "Sifat yang menyimpan imej.", "id": "Properti yang memuat gambar.", "fa": "ویژگی‌ای که تصویر را در خود دارد.", "be": "Уласцівасць, у якой указаны відарыс.", "ne": "छवि राखिने गुण।", "th": "คุณสมบัติที่เก็บภาพ", "uz": "Rasm saqlanadigan xususiyat.", "am": "ምስሉን የሚይዘው ባህሪ።", "sa": "यः गुणः चित्रं धारयति।", "ga": "An mhaoin ina bhfuil an íomhá.", "ka": "თვისება, რომელიც სურათს შეიცავს.", "kh": "លក្ខណៈសម្បត្តិដែលផ្ទុករូបភាព។" },
  "Height": { "zh": "高度", "ja": "高さ", "ko": "높이", "fr": "Hauteur", "it": "Altezza", "es": "Altura", "zh-tw": "高度", "de": "Höhe", "pt": "Altura", "ru": "Высота", "uk": "Висота", "pl": "Wysokość", "nl": "Hoogte", "tr": "Yükseklik", "pt-br": "Altura", "cs": "Výška", "sk": "Výška", "da": "Højde", "ar": "الارتفاع", "sr": "Висина", "bn": "উচ্চতা", "ca": "Alçada", "el": "Ύψος", "ro": "Înălțime", "sv": "Höjd", "fi": "Korkeus", "hu": "Magasság", "sq": "Lartësia", "no": "Høyde", "lv": "Augstums", "vi": "Chiều cao", "he": "גובה", "ms": "Tinggi", "id": "Tinggi", "fa": "ارتفاع", "be": "Вышыня", "ne": "उचाइ", "th": "ความสูง", "uz": "Balandlik", "am": "ቁመት", "sa": "उच्चता", "ga": "Airde", "ka": "სიმაღლე", "kh": "កម្ពស់" },
  "In pixels.": { "zh": "以像素为单位。", "ja": "ピクセル単位。", "ko": "픽셀 단위입니다.", "fr": "En pixels.", "it": "In pixel.", "es": "En píxeles.", "zh-tw": "以畫素為單位。", "de": "In Pixeln.", "pt": "Em píxeis.", "ru": "В пикселях.", "uk": "У пікселях.", "pl": "W pikselach.", "nl": "In pixels.", "tr": "Piksel cinsinden.", "pt-br": "Em pixels.", "cs": "V pixelech.", "sk": "V pixeloch.", "da": "I pixel.", "ar": "بالبكسل.", "sr": "У пикселима.", "bn": "পিক্সেলে।", "ca": "En píxels.", "el": "Σε εικονοστοιχεία.", "ro": "În pixeli.", "sv": "I pixlar.", "fi": "Pikseleinä.", "hu": "Képpontban.", "sq": "Në pikselë.", "no": "I piksler.", "lv": "Pikseļos.", "vi": "Tính bằng pixel.", "he": "בפיקסלים.", "ms": "Dalam piksel.", "id": "Dalam piksel.", "fa": "بر حسب پیکسل.", "be": "У пікселях.", "ne": "पिक्सेलमा।", "th": "หน่วยเป็นพิกเซล", "uz": "Piksellarda.", "am": "በፒክሰል።", "sa": "पिक्सेल्-मानेन।", "ga": "I bpicteilíní.", "ka": "პიქსელებში.", "kh": "គិតជាភីកសែល។" },
  "Note offset": { "zh": "笔记偏移", "ja": "ノートのオフセット", "ko": "노트 오프셋", "fr": "Écart avec la note", "it": "Distanza dalla nota", "es": "Separación de la nota", "zh-tw": "筆記位移", "de": "Abstand zur Notiz", "pt": "Distância até à nota", "ru": "Отступ заметки", "uk": "Відступ нотатки", "pl": "Odstęp notatki", "nl": "Afstand tot de notitie", "tr": "Not kaydırması", "pt-br": "Distância até a nota", "cs": "Odsazení poznámky", "sk": "Odsadenie poznámky", "da": "Afstand til noten", "ar": "إزاحة الملاحظة", "sr": "Размак до белешке", "bn": "নোটের অফসেট", "ca": "Separació de la nota", "el": "Μετατόπιση σημείωσης", "ro": "Distanța până la notiță", "sv": "Avstånd till anteckningen", "fi": "Muistiinpanon siirtymä", "hu": "Jegyzet eltolása", "sq": "Zhvendosja e shënimit", "no": "Avstand til notatet", "lv": "Atstatums līdz piezīmei", "vi": "Độ lệch của ghi chú", "he": "היסט הפתק", "ms": "Anjakan nota", "id": "Geseran catatan", "fa": "جابه‌جایی یادداشت", "be": "Водступ нататкі", "ne": "नोटको अफसेट", "th": "ระยะเลื่อนของโน้ต", "uz": "Qayd siljishi", "am": "የማስታወሻ ርቀት", "sa": "टिप्पण्याः अन्तरम्", "ga": "Bearna roimh an nóta", "ka": "ჩანაწერის წანაცვლება", "kh": "គម្លាតកំណត់ត្រា" },
  "Space between the banner and the note, in pixels. A negative number moves the note up over the banner.": { "zh": "横幅与笔记之间的间距，以像素为单位。设为负数时，笔记会上移并叠在横幅之上。", "ja": "バナーとノートの間隔（ピクセル単位）。負の値にすると、ノートが上へ移動してバナーに重なります。", "ko": "배너와 노트 사이의 간격(픽셀 단위). 음수를 넣으면 노트가 위로 올라가 배너와 겹칩니다.", "fr": "Espace entre la bannière et la note, en pixels. Un nombre négatif fait remonter la note par-dessus la bannière.", "it": "Spazio tra il banner e la nota, in pixel. Un numero negativo fa risalire la nota fino a sovrapporla al banner.", "es": "Espacio entre el banner y la nota, en píxeles. Un número negativo sube la nota hasta superponerla al banner.", "zh-tw": "橫幅與筆記之間的間距，以畫素為單位。設為負數時，筆記會上移並疊在橫幅之上。", "de": "Abstand zwischen Banner und Notiz in Pixeln. Eine negative Zahl schiebt die Notiz nach oben über das Banner.", "pt": "Espaço entre o banner e a nota, em píxeis. Um número negativo faz subir a nota, sobrepondo-a ao banner.", "ru": "Расстояние между баннером и заметкой в пикселях. Отрицательное число сдвигает заметку вверх, поверх баннера.", "uk": "Відстань між банером і нотаткою в пікселях. Від'ємне число зсуває нотатку вгору, поверх банера.", "pl": "Odstęp między banerem a notatką, w pikselach. Liczba ujemna przesuwa notatkę w górę, na baner.", "nl": "Ruimte tussen de banner en de notitie, in pixels. Een negatief getal schuift de notitie omhoog, over de banner heen.", "tr": "Banner ile not arasındaki boşluk, piksel cinsinden. Negatif bir sayı notu yukarı, banner'ın üzerine kaydırır.", "pt-br": "Espaço entre o banner e a nota, em pixels. Um número negativo faz a nota subir, sobrepondo-a ao banner.", "cs": "Mezera mezi bannerem a poznámkou v pixelech. Záporné číslo posune poznámku nahoru přes banner.", "sk": "Medzera medzi bannerom a poznámkou v pixeloch. Záporné číslo posunie poznámku nahor cez banner.", "da": "Afstanden mellem banneret og noten i pixel. Et negativt tal flytter noten op, så den ligger hen over banneret.", "ar": "المسافة بين اللافتة والملاحظة، بالبكسل. القيمة السالبة ترفع الملاحظة إلى أعلى فتتراكب فوق اللافتة.", "sr": "Размак између банера и белешке, у пикселима. Негативан број помера белешку нагоре, преко банера.", "bn": "ব্যানার ও নোটের মাঝের ফাঁকা জায়গা, পিক্সেলে। ঋণাত্মক সংখ্যা দিলে নোটটি ওপরে সরে ব্যানারের ওপর উঠে আসে।", "ca": "Espai entre el bàner i la nota, en píxels. Un nombre negatiu fa pujar la nota fins a superposar-la al bàner.", "el": "Απόσταση ανάμεσα στο μπάνερ και τη σημείωση, σε εικονοστοιχεία. Ένας αρνητικός αριθμός ανεβάζει τη σημείωση, ώστε να επικαλύπτει το μπάνερ.", "ro": "Spațiul dintre banner și notiță, în pixeli. Un număr negativ mută notița în sus, peste banner.", "sv": "Avståndet mellan bannern och anteckningen, i pixlar. Ett negativt tal flyttar anteckningen uppåt så att den överlappar bannern.", "fi": "Bannerin ja muistiinpanon väli pikseleinä. Negatiivinen luku siirtää muistiinpanon ylös bannerin päälle.", "hu": "A banner és a jegyzet közötti távolság képpontban. Negatív szám esetén a jegyzet feljebb, a banner fölé csúszik.", "sq": "Hapësira mes banerit dhe shënimit, në pikselë. Një numër negativ e ngre shënimin lart, mbi baner.", "no": "Avstanden mellom banneret og notatet, i piksler. Et negativt tall flytter notatet opp slik at det overlapper banneret.", "lv": "Atstarpe starp baneri un piezīmi pikseļos. Negatīvs skaitlis pārbīda piezīmi uz augšu, pāri banerim.", "vi": "Khoảng cách giữa banner và ghi chú, tính bằng pixel. Số âm sẽ dời ghi chú lên, chồng lên banner.", "he": "הרווח בין הבאנר לפתק, בפיקסלים. מספר שלילי מזיז את הפתק כלפי מעלה, על גבי הבאנר.", "ms": "Jarak antara sepanduk dengan nota, dalam piksel. Nombor negatif menganjakkan nota ke atas hingga menindih sepanduk.", "id": "Jarak antara banner dan catatan, dalam piksel. Angka negatif menggeser catatan ke atas hingga menindih banner.", "fa": "فاصلهٔ میان بنر و یادداشت، بر حسب پیکسل. عدد منفی یادداشت را بالا می‌برد تا روی بنر قرار گیرد.", "be": "Адлегласць паміж банерам і нататкай у пікселях. Адмоўны лік зрушвае нататку ўверх, паверх банера.", "ne": "ब्यानर र नोटबीचको खाली ठाउँ, पिक्सेलमा। ऋणात्मक संख्याले नोटलाई माथि सारेर ब्यानरमाथि ल्याउँछ।", "th": "ระยะห่างระหว่างแบนเนอร์กับโน้ต หน่วยเป็นพิกเซล ค่าติดลบจะเลื่อนโน้ตขึ้นไปทับแบนเนอร์", "uz": "Banner va qayd orasidagi masofa, piksellarda. Manfiy son qaydni yuqoriga, banner ustiga suradi.", "am": "በባነሩና በማስታወሻው መካከል ያለው ክፍተት፣ በፒክሰል። አሉታዊ ቁጥር ማስታወሻውን ወደ ላይ አንስቶ በባነሩ ላይ ያሳርፈዋል።", "sa": "शीर्षपटस्य टिप्पण्याः च मध्ये अन्तरं, पिक्सेल्-मानेन। ऋणात्मिका सङ्ख्या टिप्पणीम् ऊर्ध्वं सारयति, येन सा शीर्षपटम् आच्छादयति।", "ga": "An spás idir an meirge agus an nóta, i bpicteilíní. Bogann uimhir dhiúltach an nóta suas thar an meirge.", "ka": "მანძილი ბანერსა და ჩანაწერს შორის, პიქსელებში. უარყოფითი რიცხვი ჩანაწერს ზემოთ, ბანერზე გადაანაცვლებს.", "kh": "ចន្លោះរវាងបដា និងកំណត់ត្រា គិតជាភីកសែល។ លេខអវិជ្ជមានរំកិលកំណត់ត្រាឡើងលើ ឱ្យត្រួតលើបដា។" },
  "Corner radius": { "zh": "圆角半径", "ja": "角丸の半径", "ko": "모서리 반경", "fr": "Rayon des angles", "it": "Raggio degli angoli", "es": "Radio de las esquinas", "zh-tw": "圓角半徑", "de": "Eckenradius", "pt": "Raio dos cantos", "ru": "Радиус скругления углов", "uk": "Радіус заокруглення кутів", "pl": "Promień zaokrąglenia rogów", "nl": "Hoekradius", "tr": "Köşe yarıçapı", "pt-br": "Raio dos cantos", "cs": "Poloměr zaoblení rohů", "sk": "Polomer zaoblenia rohov", "da": "Hjørneradius", "ar": "نصف قطر الزوايا", "sr": "Полупречник заобљења углова", "bn": "কোণের ব্যাসার্ধ", "ca": "Radi de les cantonades", "el": "Ακτίνα γωνιών", "ro": "Raza colțurilor", "sv": "Hörnradie", "fi": "Kulmien pyöristyssäde", "hu": "Saroklekerekítés sugara", "sq": "Rrezja e këndeve", "no": "Hjørneradius", "lv": "Stūru noapaļojuma rādiuss", "vi": "Bán kính bo góc", "he": "רדיוס הפינות", "ms": "Jejari sudut", "id": "Radius sudut", "fa": "شعاع گوشه‌ها", "be": "Радыус скруглення вуглоў", "ne": "कुनाको अर्धव्यास", "th": "รัศมีมุมโค้ง", "uz": "Burchak radiusi", "am": "የማዕዘን ራዲየስ", "sa": "कोणानां त्रिज्या", "ga": "Ga na gcúinní", "ka": "კუთხეების რადიუსი", "kh": "កាំជ្រុង" },
  "Side margins": { "zh": "两侧边距", "ja": "左右の余白", "ko": "좌우 여백", "fr": "Marges latérales", "it": "Margini laterali", "es": "Márgenes laterales", "zh-tw": "兩側邊距", "de": "Seitliche Ränder", "pt": "Margens laterais", "ru": "Боковые поля", "uk": "Бічні поля", "pl": "Marginesy boczne", "nl": "Zijmarges", "tr": "Yan kenar boşlukları", "pt-br": "Margens laterais", "cs": "Boční okraje", "sk": "Bočné okraje", "da": "Sidemargener", "ar": "الهوامش الجانبية", "sr": "Бочне маргине", "bn": "দুই পাশের মার্জিন", "ca": "Marges laterals", "el": "Πλευρικά περιθώρια", "ro": "Margini laterale", "sv": "Sidomarginaler", "fi": "Sivumarginaalit", "hu": "Oldalsó margók", "sq": "Margjinat anësore", "no": "Sidemarger", "lv": "Sānu malas", "vi": "Lề hai bên", "he": "שוליים בצדדים", "ms": "Jidar sisi", "id": "Margin samping", "fa": "حاشیه‌های کناری", "be": "Бакавыя палі", "ne": "दायाँ-बायाँ सीमान्त", "th": "ระยะขอบด้านข้าง", "uz": "Yon hoshiyalar", "am": "የጎን ኅዳጎች", "sa": "पार्श्वसीमाः", "ga": "Imill taoibh", "ka": "გვერდითი მინდვრები", "kh": "រឹមសងខាង" },
  "Space on either side of the banner, in pixels.": { "zh": "横幅左右两侧的留白，以像素为单位。", "ja": "バナーの左右それぞれの余白（ピクセル単位）。", "ko": "배너 양옆의 여백(픽셀 단위).", "fr": "Espace de part et d'autre de la bannière, en pixels.", "it": "Spazio ai due lati del banner, in pixel.", "es": "Espacio a cada lado del banner, en píxeles.", "zh-tw": "橫幅左右兩側的留白，以畫素為單位。", "de": "Abstand auf beiden Seiten des Banners in Pixeln.", "pt": "Espaço de cada lado do banner, em píxeis.", "ru": "Отступ с каждой стороны баннера в пикселях.", "uk": "Відступ із кожного боку банера в пікселях.", "pl": "Odstęp po obu stronach banera, w pikselach.", "nl": "Ruimte aan weerszijden van de banner, in pixels.", "tr": "Banner'ın her iki yanındaki boşluk, piksel cinsinden.", "pt-br": "Espaço de cada lado do banner, em pixels.", "cs": "Mezera po obou stranách banneru v pixelech.", "sk": "Medzera po oboch stranách bannera v pixeloch.", "da": "Afstanden på hver side af banneret i pixel.", "ar": "المسافة على جانبي اللافتة، بالبكسل.", "sr": "Размак са обе стране банера, у пикселима.", "bn": "ব্যানারের দুই পাশের ফাঁকা জায়গা, পিক্সেলে।", "ca": "Espai a banda i banda del bàner, en píxels.", "el": "Κενό σε κάθε πλευρά του μπάνερ, σε εικονοστοιχεία.", "ro": "Spațiul de o parte și de alta a bannerului, în pixeli.", "sv": "Utrymmet på vardera sidan om bannern, i pixlar.", "fi": "Tyhjä tila bannerin kummallakin puolella pikseleinä.", "hu": "Üres hely a banner két oldalán, képpontban.", "sq": "Hapësira në të dyja anët e banerit, në pikselë.", "no": "Avstanden på hver side av banneret, i piksler.", "lv": "Atstarpe katrā banera pusē pikseļos.", "vi": "Khoảng trống ở mỗi bên của banner, tính bằng pixel.", "he": "הרווח משני צידי הבאנר, בפיקסלים.", "ms": "Ruang di kedua-dua sisi sepanduk, dalam piksel.", "id": "Ruang di kedua sisi banner, dalam piksel.", "fa": "فضای دو سوی بنر، بر حسب پیکسل.", "be": "Водступ з кожнага боку банера ў пікселях.", "ne": "ब्यानरका दुवैतर्फको खाली ठाउँ, पिक्सेलमा।", "th": "ที่ว่างทั้งสองข้างของแบนเนอร์ หน่วยเป็นพิกเซล", "uz": "Bannerning ikki yonidagi bo'sh joy, piksellarda.", "am": "በባነሩ ግራና ቀኝ ያለው ክፍተት፣ በፒክሰል።", "sa": "शीर्षपटस्य उभयोः पार्श्वयोः रिक्तस्थानं, पिक्सेल्-मानेन।", "ga": "An spás ar gach taobh den mheirge, i bpicteilíní.", "ka": "სივრცე ბანერის ორივე მხარეს, პიქსელებში.", "kh": "ចន្លោះនៅសងខាងបដា គិតជាភីកសែល។" },
  "Fade": { "zh": "渐隐", "ja": "フェード", "ko": "페이드", "fr": "Fondu", "it": "Sfumatura", "es": "Desvanecimiento", "zh-tw": "漸隱", "de": "Weicher Übergang", "pt": "Esbatimento", "ru": "Плавный переход", "uk": "Плавний перехід", "pl": "Zanikanie", "nl": "Overvloeien", "tr": "Solma", "pt-br": "Esmaecimento", "cs": "Plynulý přechod", "sk": "Plynulý prechod", "da": "Udtoning", "ar": "التلاشي", "sr": "Претапање", "bn": "মিলিয়ে যাওয়া", "ca": "Esvaïment", "el": "Ξεθώριασμα", "ro": "Estompare", "sv": "Uttoning", "fi": "Häivytys", "hu": "Elhalványulás", "sq": "Zbehja", "no": "Uttoning", "lv": "Izgaišana", "vi": "Mờ dần", "he": "דהייה", "ms": "Pemudaran", "id": "Pemudaran", "fa": "محوشدگی", "be": "Плаўны пераход", "ne": "क्रमिक विलय", "th": "การไล่จาง", "uz": "So'nish", "am": "መደብዘዝ", "sa": "विलयः", "ga": "Céimniú", "ka": "თანდათანობითი გაქრობა", "kh": "ការរលាយបន្តិចម្តងៗ" },
  "Fade the lower part of the image into the page.": { "zh": "让图片下部逐渐隐入页面。", "ja": "画像の下部を、ページに溶け込むようにフェードさせます。", "ko": "이미지의 아랫부분이 페이지 속으로 서서히 사라지게 합니다.", "fr": "Estompe le bas de l'image pour le fondre dans la page.", "it": "Sfuma la parte inferiore dell'immagine nella pagina.", "es": "Desvanece la parte inferior de la imagen hasta fundirla con la página.", "zh-tw": "讓圖片下部逐漸隱入頁面。", "de": "Lässt den unteren Teil des Bildes in die Seite auslaufen.", "pt": "Esbate a parte inferior da imagem, fundindo-a com a página.", "ru": "Нижняя часть изображения плавно растворяется в фоне страницы.", "uk": "Нижня частина зображення плавно розчиняється в тлі сторінки.", "pl": "Dolna część obrazu stopniowo zanika w tle strony.", "nl": "Laat het onderste deel van de afbeelding overvloeien in de pagina.", "tr": "Görselin alt kısmını sayfaya karışacak biçimde soldurur.", "pt-br": "Esmaece a parte inferior da imagem até ela se fundir com a página.", "cs": "Spodní část obrázku plynule přejde do stránky.", "sk": "Spodná časť obrázka plynule prejde do stránky.", "da": "Lader den nederste del af billedet tone ud i siden.", "ar": "يجعل الجزء السفلي من الصورة يتلاشى تدريجيًا في الصفحة.", "sr": "Доњи део слике постепено се претапа у страницу.", "bn": "ছবির নিচের অংশ ধীরে ধীরে পৃষ্ঠায় মিলিয়ে দেয়।", "ca": "Esvaeix la part inferior de la imatge fins a fondre-la amb la pàgina.", "el": "Το κάτω μέρος της εικόνας ξεθωριάζει σταδιακά μέσα στη σελίδα.", "ro": "Estompează treptat partea de jos a imaginii până se contopește cu pagina.", "sv": "Låter bildens nedre del tona ut i sidan.", "fi": "Häivyttää kuvan alaosan sivuun.", "hu": "A kép alsó része fokozatosan beleolvad az oldalba.", "sq": "E zbeh pjesën e poshtme të imazhit derisa të shkrihet me faqen.", "no": "Lar den nedre delen av bildet tone ut i siden.", "lv": "Attēla apakšdaļa pakāpeniski izgaist, saplūstot ar lapu.", "vi": "Làm phần dưới của ảnh mờ dần vào trang.", "he": "חלקה התחתון של התמונה דוהה בהדרגה אל תוך הדף.", "ms": "Memudarkan bahagian bawah imej hingga menyatu dengan halaman.", "id": "Memudarkan bagian bawah gambar hingga menyatu dengan halaman.", "fa": "بخش پایینی تصویر را به‌تدریج در صفحه محو می‌کند.", "be": "Ніжняя частка відарыса плаўна раствараецца ў фоне старонкі.", "ne": "छविको तल्लो भागलाई बिस्तारै पृष्ठमा विलीन गराउँछ।", "th": "ให้ส่วนล่างของภาพค่อย ๆ จางกลืนไปกับหน้า", "uz": "Rasmning pastki qismini asta-sekin sahifaga singdiradi.", "am": "የምስሉ የታችኛው ክፍል ቀስ በቀስ ደብዝዞ ከገጹ ጋር እንዲዋሃድ ያደርጋል።", "sa": "चित्रस्य अधोभागः क्रमशः पृष्ठे विलीयते।", "ga": "Céimnítear an chuid íochtair den íomhá isteach sa leathanach.", "ka": "სურათის ქვედა ნაწილი თანდათან ერწყმის გვერდს.", "kh": "ធ្វើឱ្យផ្នែកខាងក្រោមនៃរូបភាពរលាយបន្តិចម្តងៗចូលទៅក្នុងទំព័រ។" },
  "Import from Simple Banner": { "zh": "从 Simple Banner 导入", "ja": "Simple Banner からインポート", "ko": "Simple Banner에서 가져오기", "fr": "Importer depuis Simple Banner", "it": "Importa da Simple Banner", "es": "Importar desde Simple Banner", "zh-tw": "從 Simple Banner 匯入", "de": "Aus Simple Banner importieren", "pt": "Importar do Simple Banner", "ru": "Импорт из Simple Banner", "uk": "Імпорт із Simple Banner", "pl": "Importuj z Simple Banner", "nl": "Importeren uit Simple Banner", "tr": "Simple Banner'dan içe aktar", "pt-br": "Importar do Simple Banner", "cs": "Importovat ze Simple Banner", "sk": "Importovať zo Simple Banner", "da": "Importér fra Simple Banner", "ar": "الاستيراد من Simple Banner", "sr": "Увоз из Simple Banner", "bn": "Simple Banner থেকে ইমপোর্ট করুন", "ca": "Importa des de Simple Banner", "el": "Εισαγωγή από Simple Banner", "ro": "Importă din Simple Banner", "sv": "Importera från Simple Banner", "fi": "Tuo Simple Bannerista", "hu": "Importálás a Simple Banner bővítményből", "sq": "Importo nga Simple Banner", "no": "Importer fra Simple Banner", "lv": "Importēt no Simple Banner", "vi": "Nhập từ Simple Banner", "he": "ייבוא מ-Simple Banner", "ms": "Import daripada Simple Banner", "id": "Impor dari Simple Banner", "fa": "درون‌ریزی از Simple Banner", "be": "Імпарт з Simple Banner", "ne": "Simple Banner बाट आयात गर्नुहोस्", "th": "นำเข้าจาก Simple Banner", "uz": "Simple Banner'dan import qilish", "am": "ከSimple Banner አስመጣ", "sa": "Simple Banner इत्यस्मात् आयातः", "ga": "Iompórtáil ó Simple Banner", "ka": "იმპორტი Simple Banner-დან", "kh": "នាំចូលពី Simple Banner" },
  "Copies the property name and the measurements set in Simple Banner. Its own settings are left as they are.": { "zh": "复制在 Simple Banner 中设置的属性名称与各项尺寸。它自身的设置保持不变。", "ja": "Simple Banner で設定したプロパティ名と寸法を複製します。Simple Banner 自体の設定はそのまま残ります。", "ko": "Simple Banner에 설정된 속성 이름과 치수를 복사합니다. Simple Banner 자체의 설정은 그대로 남습니다.", "fr": "Copie le nom de la propriété et les dimensions définis dans Simple Banner. Ses propres réglages restent inchangés.", "it": "Copia da Simple Banner il nome della proprietà e le misure definite. Le sue impostazioni restano invariate.", "es": "Copia de Simple Banner el nombre de la propiedad y las medidas configuradas. Sus propios ajustes quedan como están.", "zh-tw": "複製在 Simple Banner 中設定的屬性名稱與各項尺寸。它本身的設定維持不變。", "de": "Übernimmt den Namen der Eigenschaft und die Maße, die in Simple Banner eingestellt sind. Dessen eigene Einstellungen bleiben unverändert.", "pt": "Copia do Simple Banner o nome da propriedade e as medidas definidas. As definições dele ficam como estão.", "ru": "Копирует имя свойства и размеры, заданные в Simple Banner. Его собственные настройки остаются без изменений.", "uk": "Копіює назву властивості й розміри, задані в Simple Banner. Його власні налаштування залишаються без змін.", "pl": "Kopiuje nazwę atrybutu i wymiary ustawione w Simple Banner. Jego własne ustawienia pozostają bez zmian.", "nl": "Kopieert de eigenschapsnaam en de maten die in Simple Banner zijn ingesteld. De eigen instellingen van Simple Banner blijven zoals ze zijn.", "tr": "Simple Banner'da ayarlanmış özellik adını ve ölçüleri kopyalar. Eklentinin kendi ayarlarına dokunulmaz.", "pt-br": "Copia do Simple Banner o nome da propriedade e as medidas configuradas. As configurações dele continuam como estão.", "cs": "Zkopíruje název vlastnosti a rozměry nastavené v pluginu Simple Banner. Jeho vlastní nastavení zůstane beze změny.", "sk": "Skopíruje názov vlastnosti a rozmery nastavené v plugine Simple Banner. Jeho vlastné nastavenia zostanú bez zmeny.", "da": "Kopierer egenskabsnavnet og de mål, der er angivet i Simple Banner. Dets egne indstillinger forbliver, som de er.", "ar": "ينسخ اسم الخاصية والقياسات المضبوطة في Simple Banner. تبقى إعدادات Simple Banner نفسها على حالها.", "sr": "Копира име својства и мере подешене у додатку Simple Banner. Његова сопствена подешавања остају непромењена.", "bn": "Simple Banner-এ সেট করা প্রপার্টির নাম ও মাপগুলো কপি করে। সেটির নিজস্ব সেটিংস যেমন আছে তেমনই থাকে।", "ca": "Copia de Simple Banner el nom de la propietat i les mides definides. La seva pròpia configuració queda tal com està.", "el": "Αντιγράφει το όνομα της ιδιότητας και τις διαστάσεις που έχουν οριστεί στο Simple Banner. Οι δικές του ρυθμίσεις μένουν ως έχουν.", "ro": "Copiază numele proprietății și dimensiunile configurate în Simple Banner. Setările sale rămân neschimbate.", "sv": "Kopierar egenskapsnamnet och de mått som har ställts in i Simple Banner. Dess egna inställningar lämnas som de är.", "fi": "Kopioi määreen nimen ja mitat, jotka on määritetty Simple Bannerissa. Sen omat asetukset jätetään ennalleen.", "hu": "Átmásolja a Simple Banner bővítményben beállított tulajdonságnevet és méreteket. A bővítmény saját beállításai változatlanok maradnak.", "sq": "Kopjon emrin e vetisë dhe përmasat e caktuara në Simple Banner. Cilësimet e vetë Simple Banner lihen siç janë.", "no": "Kopierer egenskapsnavnet og målene som er satt opp i Simple Banner. Utvidelsens egne innstillinger blir stående som de er.", "lv": "Kopē īpašības nosaukumu un izmērus, kas iestatīti spraudnī Simple Banner. Paša spraudņa iestatījumi paliek nemainīti.", "vi": "Sao chép tên thuộc tính và các kích thước đã đặt trong Simple Banner. Cài đặt riêng của plugin đó được giữ nguyên.", "he": "מעתיק את שם המאפיין ואת המידות שהוגדרו ב-Simple Banner. ההגדרות של Simple Banner עצמו נשארות כפי שהן.", "ms": "Menyalin nama sifat dan ukuran yang ditetapkan dalam Simple Banner. Tetapan Simple Banner sendiri dibiarkan seperti sedia ada.", "id": "Menyalin nama properti dan ukuran yang diatur di Simple Banner. Pengaturan Simple Banner sendiri dibiarkan apa adanya.", "fa": "نام ویژگی و اندازه‌هایی را که در Simple Banner تنظیم شده‌اند کپی می‌کند. تنظیمات خود Simple Banner دست‌نخورده می‌ماند.", "be": "Капіруе імя ўласцівасці і памеры, зададзеныя ў Simple Banner. Яго ўласныя налады застаюцца без змен.", "ne": "Simple Banner मा सेट गरिएको गुणको नाम र नापहरू प्रतिलिपि गर्छ। त्यसका आफ्नै सेटिङहरू जस्ताको तस्तै रहन्छन्।", "th": "คัดลอกชื่อคุณสมบัติและขนาดต่าง ๆ ที่ตั้งไว้ใน Simple Banner การตั้งค่าของ Simple Banner เองจะคงไว้ตามเดิม", "uz": "Simple Banner'da belgilangan xususiyat nomi va o'lchamlarni nusxalaydi. Uning o'z sozlamalari o'zgarishsiz qoladi.", "am": "በSimple Banner ውስጥ የተዘጋጁትን የባህሪ ስምና መጠኖች ይቀዳል። የራሱ ቅንብሮች እንዳሉ ይቀራሉ።", "sa": "Simple Banner इत्यस्मिन् निर्धारितं गुणनाम परिमाणानि च प्रतिलिखति। तस्य स्वकीयाः विन्यासाः यथावत् तिष्ठन्ति।", "ga": "Cóipeálann sé ainm na maoine agus na toisí atá socraithe in Simple Banner. Fágtar a shocruithe féin mar atá.", "ka": "აკოპირებს Simple Banner-ში დაყენებულ თვისების სახელსა და ზომებს. მისი საკუთარი პარამეტრები უცვლელი რჩება.", "kh": "ចម្លងឈ្មោះលក្ខណៈសម្បត្តិ និងទំហំដែលបានកំណត់ក្នុង Simple Banner។ ការកំណត់ផ្ទាល់របស់វានៅដដែល។" },
  "Import": { "zh": "导入", "ja": "インポート", "ko": "가져오기", "fr": "Importer", "it": "Importa", "es": "Importar", "zh-tw": "匯入", "de": "Importieren", "pt": "Importar", "ru": "Импортировать", "uk": "Імпортувати", "pl": "Importuj", "nl": "Importeren", "tr": "İçe aktar", "pt-br": "Importar", "cs": "Importovat", "sk": "Importovať", "da": "Importér", "ar": "استيراد", "sr": "Увези", "bn": "ইমপোর্ট করুন", "ca": "Importa", "el": "Εισαγωγή", "ro": "Importă", "sv": "Importera", "fi": "Tuo", "hu": "Importálás", "sq": "Importo", "no": "Importer", "lv": "Importēt", "vi": "Nhập", "he": "ייבוא", "ms": "Import", "id": "Impor", "fa": "درون‌ریزی", "be": "Імпартаваць", "ne": "आयात गर्नुहोस्", "th": "นำเข้า", "uz": "Import qilish", "am": "አስመጣ", "sa": "आयातयतु", "ga": "Iompórtáil", "ka": "იმპორტი", "kh": "នាំចូល" },
  "Imported from Simple Banner.": { "zh": "已从 Simple Banner 导入。", "ja": "Simple Banner からインポートしました。", "ko": "Simple Banner에서 가져왔습니다.", "fr": "Importé depuis Simple Banner.", "it": "Importato da Simple Banner.", "es": "Importado desde Simple Banner.", "zh-tw": "已從 Simple Banner 匯入。", "de": "Aus Simple Banner importiert.", "pt": "Importado do Simple Banner.", "ru": "Импортировано из Simple Banner.", "uk": "Імпортовано із Simple Banner.", "pl": "Zaimportowano z Simple Banner.", "nl": "Geïmporteerd uit Simple Banner.", "tr": "Simple Banner'dan içe aktarıldı.", "pt-br": "Importado do Simple Banner.", "cs": "Importováno ze Simple Banner.", "sk": "Importované zo Simple Banner.", "da": "Importeret fra Simple Banner.", "ar": "تم الاستيراد من Simple Banner.", "sr": "Увезено из Simple Banner.", "bn": "Simple Banner থেকে ইমপোর্ট করা হয়েছে।", "ca": "S’ha importat des de Simple Banner.", "el": "Η εισαγωγή από το Simple Banner ολοκληρώθηκε.", "ro": "Importat din Simple Banner.", "sv": "Importerat från Simple Banner.", "fi": "Tuotu Simple Bannerista.", "hu": "Importálva a Simple Banner bővítményből.", "sq": "U importua nga Simple Banner.", "no": "Importert fra Simple Banner.", "lv": "Importēts no Simple Banner.", "vi": "Đã nhập từ Simple Banner.", "he": "הייבוא מ-Simple Banner הושלם.", "ms": "Diimport daripada Simple Banner.", "id": "Diimpor dari Simple Banner.", "fa": "از Simple Banner درون‌ریزی شد.", "be": "Імпартавана з Simple Banner.", "ne": "Simple Banner बाट आयात गरियो।", "th": "นำเข้าจาก Simple Banner แล้ว", "uz": "Simple Banner'dan import qilindi.", "am": "ከSimple Banner መጥቷል።", "sa": "Simple Banner इत्यस्मात् आयातितम्।", "ga": "Iompórtáilte ó Simple Banner.", "ka": "იმპორტირებულია Simple Banner-დან.", "kh": "បាននាំចូលពី Simple Banner។" },
  "The settings of Simple Banner could not be read.": { "zh": "无法读取 Simple Banner 的设置。", "ja": "Simple Banner の設定を読み込めませんでした。", "ko": "Simple Banner의 설정을 읽지 못했습니다.", "fr": "Impossible de lire les réglages de Simple Banner.", "it": "Impossibile leggere le impostazioni di Simple Banner.", "es": "No se pudieron leer los ajustes de Simple Banner.", "zh-tw": "無法讀取 Simple Banner 的設定。", "de": "Die Einstellungen von Simple Banner konnten nicht gelesen werden.", "pt": "Não foi possível ler as definições do Simple Banner.", "ru": "Не удалось прочитать настройки Simple Banner.", "uk": "Не вдалося прочитати налаштування Simple Banner.", "pl": "Nie udało się odczytać ustawień Simple Banner.", "nl": "De instellingen van Simple Banner konden niet worden gelezen.", "tr": "Simple Banner'ın ayarları okunamadı.", "pt-br": "Não foi possível ler as configurações do Simple Banner.", "cs": "Nastavení pluginu Simple Banner se nepodařilo načíst.", "sk": "Nastavenia pluginu Simple Banner sa nepodarilo načítať.", "da": "Indstillingerne i Simple Banner kunne ikke læses.", "ar": "تعذّرت قراءة إعدادات Simple Banner.", "sr": "Подешавања додатка Simple Banner није било могуће прочитати.", "bn": "Simple Banner-এর সেটিংস পড়া যায়নি।", "ca": "No s’ha pogut llegir la configuració de Simple Banner.", "el": "Δεν ήταν δυνατή η ανάγνωση των ρυθμίσεων του Simple Banner.", "ro": "Setările Simple Banner nu au putut fi citite.", "sv": "Inställningarna för Simple Banner kunde inte läsas.", "fi": "Simple Bannerin asetuksia ei voitu lukea.", "hu": "A Simple Banner beállításait nem sikerült beolvasni.", "sq": "Cilësimet e Simple Banner nuk u lexuan dot.", "no": "Innstillingene for Simple Banner kunne ikke leses.", "lv": "Neizdevās nolasīt spraudņa Simple Banner iestatījumus.", "vi": "Không thể đọc cài đặt của Simple Banner.", "he": "לא ניתן היה לקרוא את ההגדרות של Simple Banner.", "ms": "Tetapan Simple Banner tidak dapat dibaca.", "id": "Pengaturan Simple Banner tidak dapat dibaca.", "fa": "خواندن تنظیمات Simple Banner ممکن نشد.", "be": "Не ўдалося прачытаць налады Simple Banner.", "ne": "Simple Banner का सेटिङहरू पढ्न सकिएन।", "th": "ไม่สามารถอ่านการตั้งค่าของ Simple Banner ได้", "uz": "Simple Banner sozlamalarini o'qib bo'lmadi.", "am": "የSimple Banner ቅንብሮችን ማንበብ አልተቻለም።", "sa": "Simple Banner इत्यस्य विन्यासान् पठितुं न शक्यम्।", "ga": "Níorbh fhéidir socruithe Simple Banner a léamh.", "ka": "Simple Banner-ის პარამეტრების წაკითხვა ვერ მოხერხდა.", "kh": "មិនអាចអានការកំណត់របស់ Simple Banner បានទេ។" }
};
// TUFTE-L10N:END banner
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
   Note Banner — the image named in a note's "banner" property, drawn as a
   band across the top of the note and fading into the page.

   The band is one absolutely positioned <div> appended to each of a view's
   two scrollers (the editor's .cm-scroller and Reading view's
   .markdown-preview-view); the scroller is padded so that the title starts
   near the band's foot. Everything else is styles.css reading the
   --tufte-banner-* properties set on the scroller.

   Notes are only ever read. The property's value is untrusted text: it can
   name an image file of this vault or an http(s) address, nothing else.
   ========================================================================== */

const HOST_CLASS = "tufte-banner-host";
const BAND_CLASS = "tufte-banner";
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "svg", "webp", "avif", "bmp"];

const DEFAULTS = { property: "banner", height: 240, noteOffset: 0, radius: 8, padding: 8, fade: true };
const LIMITS = {
  height: [40, 1000],
  noteOffset: [-400, 400],
  radius: [0, 200],
  padding: [0, 200]
};
// The settings that become custom properties on the scroller.
const VARS = {
  "--tufte-banner-height": "height",
  "--tufte-banner-note-offset": "noteOffset",
  "--tufte-banner-radius": "radius",
  "--tufte-banner-padding": "padding"
};

// Other plugins that draw a banner in the same place. The name is only used
// when the app does not know the plugin's own.
const CONFLICTS = {
  "simple-banner": "Simple Banner",
  "pretty-properties": "Pretty Properties",
  "obsidian-banners": "Banners",
  "banners-reloaded": "Banners Reloaded",
  "pexels-banner": "Pixel Banner"
};

// Both scrollers of a Markdown view, by the exact path from .view-content, so
// that an embedded note's own preview view inside them never matches.
const HOSTS =
  ":scope > .markdown-source-view > .cm-editor > .cm-scroller, " +
  ":scope > .markdown-reading-view > .markdown-preview-view";
const CONTENT = ":scope > .cm-sizer, :scope > .markdown-preview-sizer";

function inLimits(key, n) {
  return typeof n === "number" && n >= LIMITS[key][0] && n <= LIMITS[key][1];
}

function sanitize(data) {
  const d = data && typeof data === "object" ? data : {};
  const out = Object.assign({}, DEFAULTS);
  if (typeof d.property === "string" && d.property.trim()) out.property = d.property.trim();
  for (const key of Object.keys(LIMITS)) {
    if (typeof d[key] !== "number" || !isFinite(d[key])) continue;
    out[key] = Math.min(LIMITS[key][1], Math.max(LIMITS[key][0], Math.round(d[key])));
  }
  if (typeof d.fade === "boolean") out.fade = d.fade;
  out.imported = d.imported === true;
  return out;
}

// ---- the property's value ---------------------------------------------------

// "20" (down), "20x20" (right, down), "repeat", or both separated by a comma.
// Anything else is an ordinary link text or fragment: null.
function parseOptions(text) {
  const out = { x: 0, y: 0, repeat: false };
  const numbers = [];
  for (const part of String(text).toLowerCase().split(",")) {
    const token = part.trim();
    if (token === "repeat") {
      out.repeat = true;
      continue;
    }
    const m = token.match(/^(-?\d{1,5})(?:px)?(?:\s*x\s*(-?\d{1,5})(?:px)?)?$/);
    if (!m) return null;
    numbers.push(Number(m[1]));
    if (m[2] !== undefined) numbers.push(Number(m[2]));
  }
  if (numbers.length > 2) return null;
  if (numbers.length === 2) out.x = numbers.shift();
  if (numbers.length === 1) out.y = numbers[0];
  return out;
}

// A path that may be looked up in the vault. Colons are refused, which Obsidian
// does not allow in file names, because vault.getAbstractFileByPath() resolves
// "file:" strings to files outside the vault; backslashes and a leading "//"
// because they can name a network share.
function isLocalPath(path) {
  return (
    path !== "" &&
    !/[\u0000-\u001f\u007f\\:]/.test(path) &&
    !path.startsWith("//")
  );
}

function decoded(text) {
  try {
    return decodeURIComponent(text);
  } catch (e) {
    return text;
  }
}

// → { url } or { paths } (vault paths or link paths to try in order), with
// { x, y, repeat }; null when the value names nothing that may be drawn.
function parseValue(value) {
  let v = value;
  // A list uses its first item. An unquoted [[link]] is itself read by YAML as
  // a list in a list.
  for (let i = 0; i < 3 && Array.isArray(v); i++) v = v[0];
  if (typeof v !== "string") return null;

  let target = v.trim();
  let label = "";
  let m;
  if ((m = target.match(/^!?\[\[([^\]]+)\]\]$/))) {
    const bar = m[1].indexOf("|");
    target = bar < 0 ? m[1] : m[1].slice(0, bar);
    label = bar < 0 ? "" : m[1].slice(bar + 1);
  } else if ((m = target.match(/^!?\[([^\]]*)\]\((.+)\)$/))) {
    label = m[1];
    target = m[2].trim().replace(/^<(.+)>$/, "$1");
  } else if ((m = target.match(/^!?<([^>]+)>$/))) {
    target = m[1];
  }
  target = target.trim();

  const parsed = {};
  let options = parseOptions(label);
  // Web and obsidian:// addresses can carry the options as a fragment.
  const splitFragment = () => {
    const hash = target.indexOf("#");
    const fromHash = hash < 0 ? null : parseOptions(target.slice(hash + 1));
    if (!fromHash) return;
    target = target.slice(0, hash);
    options = options || fromHash;
  };

  if (/^https?:/i.test(target)) {
    splitFragment();
    try {
      const url = new URL(target);
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
      parsed.url = url.href;
    } catch (e) {
      return null;
    }
  } else {
    if (/^obsidian:\/\/open\/?\?/i.test(target)) {
      splitFragment();
      target = new URLSearchParams(target.slice(target.indexOf("?") + 1)).get("file") || "";
      parsed.paths = [target];
    } else {
      parsed.paths = [target, decoded(target)];
    }
    parsed.paths = parsed.paths.filter((p, i, all) => isLocalPath(p) && all.indexOf(p) === i);
    if (!parsed.paths.length) return null;
  }
  return Object.assign(parsed, options || { x: 0, y: 0, repeat: false });
}

// A CSS url() token that ends where it should whatever the address contains:
// every character with a meaning inside url("…") becomes a hex escape.
function cssUrl(url) {
  return (
    'url("' +
    String(url).replace(/[\u0000-\u001f\u007f"'()\\<>]/g, (c) => "\\" + c.charCodeAt(0).toString(16) + " ") +
    '")'
  );
}

function isImage(file) {
  return (
    file instanceof TFile &&
    IMAGE_EXTENSIONS.includes(String(file.extension).toLowerCase()) &&
    isLocalPath(file.path)
  );
}

class TufteBannerPlugin extends Plugin {
  async onload() {
    this.unloaded = false;
    this.drawn = new Map(); // scroller → { view, band, key }
    this.probes = new WeakMap(); // view → { path, id, src, img, failed }
    this.timer = null;
    this.settings = sanitize(await this.loadData());
    // Unloaded while data.json was being read: register nothing.
    if (this.unloaded) return;

    this.addSettingTab(new BannerSettingTab(this.app, this));

    const { workspace, metadataCache, vault } = this.app;
    this.registerEvent(workspace.on("file-open", () => this.refresh()));
    // Also covers a mode switch, a new pane or window, and another plugin's
    // banner being turned off.
    this.registerEvent(workspace.on("layout-change", () => this.refresh()));
    this.registerEvent(
      metadataCache.on("changed", (file) => {
        if (this.views().some((view) => view.file === file)) this.refresh();
      })
    );
    workspace.onLayoutReady(() => {
      // Obsidian still runs a queued callback after an unload.
      if (this.unloaded) return;
      // Registered only now: the vault announces every file while it loads.
      const onImage = (file) => {
        if (isImage(file)) this.refreshSoon();
      };
      this.registerEvent(vault.on("create", onImage));
      this.registerEvent(vault.on("delete", onImage));
      this.registerEvent(vault.on("rename", () => this.refreshSoon()));
      this.refresh();
    });
  }

  onunload() {
    this.unloaded = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (this.drawn) for (const host of Array.from(this.drawn.keys())) this.strip(host);
  }

  // The enabled plugins this module stands aside for, by name. An id that is
  // still on the enabled list but no longer installed does not count.
  conflicts() {
    const plugins = this.app.plugins;
    const enabled = plugins && plugins.enabledPlugins;
    if (!enabled || typeof enabled.has !== "function") return [];
    const manifests = plugins.manifests;
    return Object.keys(CONFLICTS)
      .filter((id) => enabled.has(id) && (!manifests || manifests[id]))
      .map((id) => (manifests && manifests[id].name) || CONFLICTS[id]);
  }

  views() {
    const out = [];
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (leaf.view instanceof MarkdownView) out.push(leaf.view);
    });
    return out;
  }

  // File events come in bursts, and before the link index has caught up.
  refreshSoon() {
    if (this.unloaded || this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.refresh();
    }, 50);
  }

  refresh() {
    if (this.unloaded) return;
    const wanted = new Set();
    if (!this.conflicts().length) {
      for (const view of this.views()) {
        const image = this.imageFor(view);
        if (!image || !view.contentEl) continue;
        for (const host of view.contentEl.querySelectorAll(HOSTS)) {
          wanted.add(host);
          this.draw(host, view, image);
        }
      }
    }
    for (const host of Array.from(this.drawn.keys())) if (!wanted.has(host)) this.strip(host);
  }

  // What a view's note asks for: { id, src, x, y, repeat } or null.
  imageFor(view) {
    const file = view.file;
    const probe = this.probes.get(view);
    const image = file ? this.imageOf(file) : null;
    if (!image) {
      this.probes.delete(view);
      return null;
    }
    if (probe && probe.path === file.path && probe.id === image.id) {
      image.src = probe.src;
      return probe.failed ? null : image;
    }
    // A CSS background does not say when it could not be loaded; an <img> of
    // the same address does. The band is then taken away again.
    const next = { path: file.path, id: image.id, src: image.src, img: document.createElement("img"), failed: false };
    next.img.onerror = () => {
      next.failed = true;
      if (this.probes.get(view) === next) this.refresh();
    };
    next.img.src = image.src;
    this.probes.set(view, next);
    return image;
  }

  imageOf(file) {
    const cache = this.app.metadataCache.getFileCache(file);
    const fm = cache && cache.frontmatter;
    if (!fm || !Object.prototype.hasOwnProperty.call(fm, this.settings.property)) return null;
    const parsed = parseValue(fm[this.settings.property]);
    if (!parsed) return null;
    let src = parsed.url;
    // What the image is known by from one refresh to the next. Not the address:
    // Obsidian puts the present time in it when the file has no date, and a file
    // that cannot be shown would then be tried again without end.
    let id = src;
    if (!src) {
      const found = this.resolve(parsed.paths, file.path);
      if (!found) return null;
      src = this.app.vault.getResourcePath(found);
      id = found.path + "?" + (found.stat ? found.stat.mtime : "");
    }
    return { id, src, x: parsed.x, y: parsed.y, repeat: parsed.repeat };
  }

  resolve(paths, sourcePath) {
    for (const path of paths) {
      const linked = this.app.metadataCache.getFirstLinkpathDest(path, sourcePath);
      if (isImage(linked)) return linked;
      const exact = path.replace(/^\//, "");
      const file = this.app.vault.getAbstractFileByPath(exact);
      if (isImage(file) && file.path === exact) return file;
    }
    return null;
  }

  // ---- the band ---------------------------------------------------------

  draw(host, view, image) {
    const s = this.settings;
    const key = JSON.stringify([image, s.height, s.noteOffset, s.radius, s.padding, s.fade]);
    const before = this.drawn.get(host);
    if (before && before.key === key && before.band.parentNode === host) return;
    this.keepPlace(host, view, () => {
      const band = before ? before.band : host.ownerDocument.createElement("div");
      band.className = BAND_CLASS;
      band.classList.toggle("is-repeating", image.repeat);
      band.classList.toggle("is-faded", s.fade);
      band.setAttribute("aria-hidden", "true");
      band.style.setProperty("--tufte-banner-image", cssUrl(image.src));
      band.style.setProperty("--tufte-banner-x", image.x + "px");
      band.style.setProperty("--tufte-banner-y", image.y + "px");
      for (const name of Object.keys(VARS)) host.style.setProperty(name, s[VARS[name]] + "px");
      host.classList.add(HOST_CLASS);
      if (band.parentNode !== host) host.appendChild(band);
      this.drawn.set(host, { view, band, key });
    });
  }

  strip(host) {
    const { view, band } = this.drawn.get(host);
    this.drawn.delete(host);
    this.keepPlace(host, view, () => {
      band.remove();
      host.classList.remove(HOST_CLASS);
      for (const name of Object.keys(VARS)) host.style.removeProperty(name);
      if (host.getAttribute("style") === "") host.removeAttribute("style");
    });
  }

  // The band changes the space above the text. A note that is scrolled down
  // keeps its place, and both modes re-measure where their text starts.
  keepPlace(host, view, change) {
    const content = host.querySelector(CONTENT);
    const top = content ? content.offsetTop : 0;
    const scroll = host.scrollTop;
    change();
    const delta = content ? content.offsetTop - top : 0;
    if (!delta) return;
    if (scroll > 0) host.scrollTop = scroll + delta;
    try {
      if (host.classList.contains("cm-scroller")) view.editor.cm.requestMeasure();
      else view.previewMode.renderer.measureAttachedSections();
    } catch (e) {
      // Internals of the app; without them it measures on its next render.
    }
  }

  // ---- settings ---------------------------------------------------------

  async setSettings(changes) {
    this.settings = sanitize(Object.assign({}, this.settings, changes));
    this.refresh();
    await this.saveData(this.settings);
  }

  simpleBannerPath() {
    return this.app.vault.configDir + "/plugins/simple-banner/data.json";
  }

  async canImport() {
    if (this.settings.imported) return false;
    try {
      return await this.app.vault.adapter.exists(this.simpleBannerPath());
    } catch (e) {
      return false;
    }
  }

  // Returns whether Simple Banner's settings could be read.
  async importSimpleBanner() {
    let data;
    try {
      data = JSON.parse(await this.app.vault.adapter.read(this.simpleBannerPath()));
    } catch (e) {
      return false;
    }
    const from = data && data.desktop;
    if (!from || typeof from !== "object") return false;
    // Simple Banner stores an offset (-32 from the start) but applies it only
    // with its autohide option on: taken over regardless, it would move notes
    // that stand just below their image.
    const autohide = !!data.properties && data.properties.autohide === true;
    const changes = {
      height: from.height,
      noteOffset: autohide ? from.noteOffset : 0,
      radius: Array.isArray(from.bannerRadius) ? from.bannerRadius[0] : from.bannerRadius,
      padding: from.bannerPadding,
      fade: from.bannerFade,
      property: data.properties && data.properties.image
    };
    // What the file does not say keeps its present value.
    for (const key of Object.keys(changes)) if (typeof changes[key] !== typeof DEFAULTS[key]) delete changes[key];
    await this.setSettings(Object.assign(changes, { imported: true }));
    return true;
  }
}

class BannerSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(message) {
    const containerEl = this.containerEl;
    const plugin = this.plugin;
    containerEl.empty();

    containerEl.createEl("p", {
      cls: "setting-item-description",
      text: tt(
        "To give a note a banner, add the property named below and set it to an image: a link to a " +
          "file in your vault, or a web address. The image is drawn as a band across the top of the note."
      )
    });
    const conflicts = plugin.conflicts();
    if (conflicts.length) {
      containerEl.createEl("p", {
        cls: "setting-item-description tufte-banner-conflict",
        text: tt("No banner is drawn while another banner plugin is enabled: ") + conflicts.join(", ")
      });
    }

    new Setting(containerEl)
      .setName(tt("Property name"))
      .setDesc(tt("The property that holds the image."))
      .addText((text) =>
        text
          .setPlaceholder(DEFAULTS.property)
          .setValue(plugin.settings.property)
          .onChange((v) => plugin.setSettings({ property: v.trim() || DEFAULTS.property }))
      );
    this.addNumber("height", tt("Height"), tt("In pixels."));
    this.addNumber(
      "noteOffset",
      tt("Note offset"),
      tt("Space between the banner and the note, in pixels. A negative number moves the note up over the banner.")
    );
    this.addNumber("radius", tt("Corner radius"), tt("In pixels."));
    this.addNumber("padding", tt("Side margins"), tt("Space on either side of the banner, in pixels."));
    new Setting(containerEl)
      .setName(tt("Fade"))
      .setDesc(tt("Fade the lower part of the image into the page."))
      .addToggle((t) => t.setValue(plugin.settings.fade).onChange((v) => plugin.setSettings({ fade: !!v })));

    const importEl = containerEl.createDiv({ cls: "tufte-banner-import" });
    if (message) importEl.createEl("p", { cls: "setting-item-description", text: message });
    this.offerImport(importEl);
  }

  addNumber(key, name, desc) {
    const plugin = this.plugin;
    new Setting(this.containerEl)
      .setName(name)
      .setDesc(desc)
      .addText((text) => {
        const input = text.inputEl;
        input.type = "number";
        input.min = String(LIMITS[key][0]);
        input.max = String(LIMITS[key][1]);
        text
          .setPlaceholder(String(DEFAULTS[key]))
          .setValue(String(plugin.settings[key]))
          .onChange((v) => {
            // A number still being typed can be out of range: wait for it.
            const n = v.trim() === "" ? DEFAULTS[key] : Number(v);
            if (inLimits(key, n)) return plugin.setSettings({ [key]: n });
          });
        input.addEventListener("change", () => text.setValue(String(plugin.settings[key])));
      });
  }

  // Shown once, and only where Simple Banner has left its settings.
  async offerImport(el) {
    const plugin = this.plugin;
    if (!(await plugin.canImport())) return;
    new Setting(el)
      .setName(tt("Import from Simple Banner"))
      .setDesc(
        tt("Copies the property name and the measurements set in Simple Banner. Its own settings are left as they are.")
      )
      .addButton((button) =>
        button.setButtonText(tt("Import")).onClick(async () => {
          const ok = await plugin.importSimpleBanner();
          this.display(ok ? tt("Imported from Simple Banner.") : tt("The settings of Simple Banner could not be read."));
        })
      );
  }
}

module.exports = TufteBannerPlugin;
module.exports.parseValue = parseValue;
module.exports.cssUrl = cssUrl;
