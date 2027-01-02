const {
  MarkdownRenderer,
  Plugin,
  Modal,
  Setting,
  PluginSettingTab,
  Notice,
  editorEditorField,
  editorLivePreviewField
} = require("obsidian");
const { Decoration, EditorView, ViewPlugin } = require("@codemirror/view");
const { StateField } = require("@codemirror/state");
const { syntaxTree } = require("@codemirror/language");

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-figures.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN figures
var TUFTE_L10N = {
  "Insert figure": { "zh": "插入图", "ja": "図を挿入", "ko": "그림 삽입", "fr": "Insérer une figure", "it": "Inserisci figura", "es": "Insertar figura", "zh-tw": "插入圖", "de": "Abbildung einfügen", "pt": "Inserir figura", "ru": "Вставить рисунок", "uk": "Вставити рисунок", "pl": "Wstaw rycinę", "nl": "Figuur invoegen", "tr": "Şekil ekle", "pt-br": "Inserir figura", "cs": "Vložit obrázek", "sk": "Vložiť obrázok", "da": "Indsæt figur", "ar": "إدراج شكل", "sr": "Уметни слику", "bn": "চিত্র সন্নিবেশ করুন", "ca": "Insereix una figura", "el": "Εισαγωγή εικόνας", "ro": "Inserează figură", "sv": "Infoga figur", "fi": "Lisää kuva", "hu": "Ábra beszúrása", "sq": "Vendos figurë", "no": "Sett inn figur", "lv": "Ievietot attēlu", "vi": "Chèn hình", "he": "הוספת איור", "ms": "Sisip rajah", "id": "Sisipkan gambar", "fa": "درج شکل", "be": "Уставіць малюнак", "ne": "फिगर घुसाउनुहोस्", "th": "แทรกภาพประกอบ", "uz": "Rasm kiritish", "am": "ስዕል አስገባ", "sa": "चित्रसन्निवेशः", "ga": "Ionsáigh figiúr", "ka": "ფიგურის ჩასმა", "kh": "បញ្ចូលរូបភាព" },
  "Edit figure at cursor": { "zh": "编辑光标处的图", "ja": "カーソル位置の図を編集", "ko": "커서 위치의 그림 편집", "fr": "Modifier la figure au curseur", "it": "Modifica la figura al cursore", "es": "Editar figura en el cursor", "zh-tw": "編輯游標處的圖", "de": "Abbildung an der Cursorposition bearbeiten", "pt": "Editar a figura no cursor", "ru": "Редактировать рисунок в позиции курсора", "uk": "Редагувати рисунок під курсором", "pl": "Edytuj rycinę przy kursorze", "nl": "Figuur bij cursor bewerken", "tr": "İmleçteki şekli düzenle", "pt-br": "Editar figura no cursor", "cs": "Upravit obrázek na pozici kurzoru", "sk": "Upraviť obrázok na mieste kurzora", "da": "Rediger figur ved markøren", "ar": "تحرير الشكل عند المؤشر", "sr": "Уреди слику на положају курсора", "bn": "কার্সারের অবস্থানে চিত্র সম্পাদনা করুন", "ca": "Edita la figura al cursor", "el": "Επεξεργασία εικόνας στον δρομέα", "ro": "Editează figura de la cursor", "sv": "Redigera figur vid markören", "fi": "Muokkaa kohdistimen kohdalla olevaa kuvaa", "hu": "Ábra szerkesztése a kurzornál", "sq": "Redakto figurën te kursori", "no": "Rediger figur ved markøren", "lv": "Rediģēt attēlu pie kursora", "vi": "Sửa hình tại con trỏ", "he": "עריכת האיור בסמן", "ms": "Sunting rajah pada kursor", "id": "Sunting gambar di kursor", "fa": "ویرایش شکل در مکان‌نما", "be": "Рэдагаваць малюнак пад курсорам", "ne": "कर्सरमा रहेको फिगर सम्पादन गर्नुहोस्", "th": "แก้ไขภาพประกอบที่ตำแหน่งเคอร์เซอร์", "uz": "Kursordagi rasmni tahrirlash", "am": "ጠቋሚው ላይ ያለውን ስዕል አርትዕ", "sa": "कर्सरस्थाने चित्रसम्पादनम्", "ga": "Cuir figiúr in eagar ag an gcúrsóir", "ka": "კურსორთან ფიგურის რედაქტირება", "kh": "កែសម្រួលរូបភាពត្រង់ទស្សន៍ទ្រនិច" },
  "Insert image quilt": { "zh": "插入图像拼图", "ja": "画像キルトを挿入", "ko": "이미지 퀼트 삽입", "fr": "Insérer une mosaïque d'images", "it": "Inserisci mosaico di immagini", "es": "Insertar mosaico de imágenes", "zh-tw": "插入影像拼圖", "de": "Bildmosaik einfügen", "pt": "Inserir mosaico de imagens", "ru": "Вставить фотоколлаж", "uk": "Вставити мозаїку зображень", "pl": "Wstaw mozaikę obrazów", "nl": "Beeldquilt invoegen", "tr": "Görsel kolajı ekle", "pt-br": "Inserir mosaico de imagens", "cs": "Vložit mozaiku obrázků", "sk": "Vložiť mozaiku obrázkov", "da": "Indsæt billedquilt", "ar": "إدراج لُحمة صور", "sr": "Уметни мозаик слика", "bn": "ছবির কুইল্ট সন্নিবেশ করুন", "ca": "Insereix un mosaic d’imatges", "el": "Εισαγωγή κολάζ εικόνων", "ro": "Inserează mozaic de imagini", "sv": "Infoga bildmosaik", "fi": "Lisää kuvatilkkuisto", "hu": "Képmozaik beszúrása", "sq": "Vendos jorgan imazhesh", "no": "Sett inn bildemosaikk", "lv": "Ievietot attēlu kolāžu", "vi": "Chèn ảnh ghép", "he": "הוספת פסיפס תמונות", "ms": "Sisip kuilt imej", "id": "Sisipkan quilt gambar", "fa": "درج موزاییک تصویر", "be": "Уставіць мазаіку відарысаў", "ne": "छवि क्विल्ट घुसाउनुहोस्", "th": "แทรกภาพปะติด", "uz": "Rasmlar kolajini kiritish", "am": "የምስል ስፌት አስገባ", "sa": "चित्रजालसन्निवेशः", "ga": "Ionsáigh cuilt íomhánna", "ka": "სურათების მოზაიკის ჩასმა", "kh": "បញ្ចូលក្បឿងរូបភាព" },
  "Insert figure reference": { "zh": "插入图引用", "ja": "図の参照を挿入", "ko": "그림 참조 삽입", "fr": "Insérer une référence de figure", "it": "Inserisci riferimento alla figura", "es": "Insertar referencia de figura", "zh-tw": "插入圖引用", "de": "Abbildungsverweis einfügen", "pt": "Inserir referência à figura", "ru": "Вставить ссылку на рисунок", "uk": "Вставити посилання на рисунок", "pl": "Wstaw odwołanie do ryciny", "nl": "Figuurverwijzing invoegen", "tr": "Şekil referansı ekle", "pt-br": "Inserir referência de figura", "cs": "Vložit odkaz na obrázek", "sk": "Vložiť odkaz na obrázok", "da": "Indsæt figurhenvisning", "ar": "إدراج مرجع الشكل", "sr": "Уметни упућивање на слику", "bn": "চিত্রের উল্লেখ সন্নিবেশ করুন", "ca": "Insereix una referència a la figura", "el": "Εισαγωγή παραπομπής εικόνας", "ro": "Inserează referință la figură", "sv": "Infoga figurhänvisning", "fi": "Lisää kuvaviite", "hu": "Ábrahivatkozás beszúrása", "sq": "Vendos referencë figure", "no": "Sett inn figurhenvisning", "lv": "Ievietot atsauci uz attēlu", "vi": "Chèn tham chiếu hình", "he": "הוספת הפניה לאיור", "ms": "Sisip rujukan rajah", "id": "Sisipkan rujukan gambar", "fa": "درج ارجاع به شکل", "be": "Уставіць спасылку на малюнак", "ne": "फिगर सन्दर्भ घुसाउनुहोस्", "th": "แทรกการอ้างอิงภาพประกอบ", "uz": "Rasm havolasini kiritish", "am": "የስዕል ማጣቀሻ አስገባ", "sa": "चित्रनिर्देशसन्निवेशः", "ga": "Ionsáigh tagairt figiúir", "ka": "ფიგურაზე მითითების ჩასმა", "kh": "បញ្ចូលការយោងរូបភាព" },
  "Renumber all figures": { "zh": "重新编号所有图", "ja": "すべての図を再採番", "ko": "모든 그림 번호 다시 매기기", "fr": "Renuméroter toutes les figures", "it": "Rinumera tutte le figure", "es": "Renumerar todas las figuras", "zh-tw": "重新編號所有圖", "de": "Alle Abbildungen neu nummerieren", "pt": "Renumerar todas as figuras", "ru": "Перенумеровать все рисунки", "uk": "Перенумерувати всі рисунки", "pl": "Przenumeruj wszystkie ryciny", "nl": "Alle figuren hernummeren", "tr": "Tüm şekilleri yeniden numaralandır", "pt-br": "Renumerar todas as figuras", "cs": "Přečíslovat všechny obrázky", "sk": "Prečíslovať všetky obrázky", "da": "Omnummerer alle figurer", "ar": "إعادة ترقيم جميع الأشكال", "sr": "Поново нумериши све слике", "bn": "সব চিত্রের নম্বর পুনরায় দিন", "ca": "Renumera totes les figures", "el": "Επαναρίθμηση όλων των εικόνων", "ro": "Renumerotează toate figurile", "sv": "Numrera om alla figurer", "fi": "Numeroi kaikki kuvat uudelleen", "hu": "Minden ábra újraszámozása", "sq": "Rinumëro të gjitha figurat", "no": "Omnummerer alle figurer", "lv": "Pārnumurēt visus attēlus", "vi": "Đánh số lại tất cả hình", "he": "מספור מחדש של כל האיורים", "ms": "Nomborkan semula semua rajah", "id": "Beri ulang nomor semua gambar", "fa": "شماره‌گذاری مجدد همهٔ شکل‌ها", "be": "Перанумараваць усе малюнкі", "ne": "सबै फिगरहरू पुनः क्रमांकन गर्नुहोस्", "th": "เรียงเลขภาพประกอบใหม่ทั้งหมด", "uz": "Barcha rasmlarni qayta raqamlash", "am": "ሁሉንም ስዕሎች እንደገና ቁጥር ስጥ", "sa": "सर्वचित्राणां पुनःक्रमाङ्कनम्", "ga": "Athuimhrigh gach figiúr", "ka": "ყველა ფიგურის ხელახლა დანომვრა", "kh": "រៀបលេខរូបភាពទាំងអស់ឡើងវិញ" },
  "Renumbered": { "zh": "已重新编号", "ja": "再採番しました", "ko": "번호를 다시 매겼습니다", "fr": "Renuméroté", "it": "Rinumerate", "es": "Renumerado", "zh-tw": "已重新編號", "de": "Neu nummeriert", "pt": "Renumerado", "ru": "Перенумеровано", "uk": "Перенумеровано", "pl": "Przenumerowano", "nl": "Hernummerd", "tr": "Yeniden numaralandırıldı", "pt-br": "Renumerado", "cs": "Přečíslováno", "sk": "Prečíslované", "da": "Omnummereret", "ar": "أُعيد الترقيم", "sr": "Поново нумерисано", "bn": "নম্বর পুনরায় দেওয়া হয়েছে", "ca": "Renumerat", "el": "Έγινε επαναρίθμηση", "ro": "Renumerotat", "sv": "Omnumrerad", "fi": "Numeroitu uudelleen", "hu": "Újraszámozva", "sq": "Rinumëruar", "no": "Omnummerert", "lv": "Pārnumurēts", "vi": "Đã đánh số lại", "he": "מוספר מחדש", "ms": "Telah dinomborkan semula", "id": "Sudah diberi ulang nomor", "fa": "شماره‌گذاری مجدد شد", "be": "Перанумаравана", "ne": "पुनः क्रमांकन गरियो", "th": "เรียงเลขใหม่แล้ว", "uz": "Qayta raqamlandi", "am": "እንደገና ቁጥር ተሰጥቷል", "sa": "पुनःक्रमाङ्कितम्", "ga": "Athuimhrithe", "ka": "ხელახლა დანომრილია", "kh": "បានរៀបលេខឡើងវិញ" },
  "No figures found to renumber": { "zh": "未找到可重新编号的图", "ja": "再採番できる図が見つかりません", "ko": "번호를 다시 매길 그림을 찾지 못했습니다", "fr": "Aucune figure à renuméroter", "it": "Nessuna figura da rinumerare", "es": "No se encontraron figuras para renumerar", "zh-tw": "未找到可重新編號的圖", "de": "Keine Abbildungen zum Neunummerieren gefunden", "pt": "Nenhuma figura encontrada para renumerar", "ru": "Не найдено рисунков для перенумерации", "uk": "Не знайдено рисунків для перенумерації", "pl": "Nie znaleziono rycin do przenumerowania", "nl": "Geen figuren gevonden om te hernummeren", "tr": "Yeniden numaralandırılacak şekil bulunamadı", "pt-br": "Nenhuma figura encontrada para renumerar", "cs": "Nebyly nalezeny žádné obrázky k přečíslování", "sk": "Nenašli sa žiadne obrázky na prečíslovanie", "da": "Ingen figurer fundet at omnummerere", "ar": "لم يُعثر على أشكال لإعادة ترقيمها", "sr": "Није пронађена ниједна слика за поновну нумерацију", "bn": "নম্বর পুনরায় দেওয়ার মতো কোনো চিত্র পাওয়া যায়নি", "ca": "No s’ha trobat cap figura per renumerar", "el": "Δεν βρέθηκαν εικόνες προς επαναρίθμηση", "ro": "Nu s-au găsit figuri de renumerotat", "sv": "Inga figurer att numrera om hittades", "fi": "Uudelleennumeroitavia kuvia ei löytynyt", "hu": "Nincs újraszámozható ábra", "sq": "Nuk u gjetën figura për t'u rinumëruar", "no": "Fant ingen figurer å omnummerere", "lv": "Nav atrasts neviens attēls, ko pārnumurēt", "vi": "Không tìm thấy hình nào để đánh số lại", "he": "לא נמצאו איורים למספור מחדש", "ms": "Tiada rajah ditemui untuk dinomborkan semula", "id": "Tidak ada gambar yang ditemukan untuk diberi ulang nomor", "fa": "شکلی برای شماره‌گذاری مجدد یافت نشد", "be": "Не знойдзена малюнкаў для перанумарацыі", "ne": "पुनः क्रमांकन गर्न कुनै फिगर फेला परेन", "th": "ไม่พบภาพประกอบที่จะเรียงเลขใหม่", "uz": "Qayta raqamlash uchun rasmlar topilmadi", "am": "እንደገና ቁጥር የሚሰጥ ስዕል አልተገኘም", "sa": "पुनःक्रमाङ्कनार्थं चित्राणि न लब्धानि", "ga": "Níor aimsíodh aon fhigiúr le hathuimhriú", "ka": "დასანომრი ფიგურა ვერ მოიძებნა", "kh": "រកមិនឃើញរូបភាពសម្រាប់រៀបលេខឡើងវិញទេ" },
  "Tufte Figures: couldn't save the image.": { "zh": "Tufte Figures：无法保存图片。", "ja": "Tufte Figures：画像を保存できませんでした。", "ko": "Tufte Figures: 이미지를 저장하지 못했습니다.", "fr": "Tufte Figures : impossible d'enregistrer l'image.", "it": "Tufte Figures: impossibile salvare l'immagine.", "es": "Tufte Figures: no se pudo guardar la imagen.", "zh-tw": "Tufte Figures：無法儲存圖片。", "de": "Tufte Figures: Das Bild konnte nicht gespeichert werden.", "pt": "Tufte Figures: não foi possível guardar a imagem.", "ru": "Tufte Figures: не удалось сохранить изображение.", "uk": "Tufte Figures: не вдалося зберегти зображення.", "pl": "Tufte Figures: nie udało się zapisać obrazu.", "nl": "Tufte Figures: kon de afbeelding niet opslaan.", "tr": "Tufte Figures: görsel kaydedilemedi.", "pt-br": "Tufte Figures: não foi possível salvar a imagem.", "cs": "Tufte Figures: obrázek se nepodařilo uložit.", "sk": "Tufte Figures: obrázok sa nepodarilo uložiť.", "da": "Tufte Figures: kunne ikke gemme billedet.", "ar": "Tufte Figures: تعذّر حفظ الصورة.", "sr": "Tufte Figures: чување слике није успело.", "bn": "Tufte Figures: ছবিটি সংরক্ষণ করা যায়নি।", "ca": "Tufte Figures: no s’ha pogut desar la imatge.", "el": "Tufte Figures: δεν ήταν δυνατή η αποθήκευση της εικόνας.", "ro": "Tufte Figures: nu s-a putut salva imaginea.", "sv": "Tufte Figures: kunde inte spara bilden.", "fi": "Tufte Figures: kuvaa ei voitu tallentaa.", "hu": "Tufte Figures: a kép mentése nem sikerült.", "sq": "Tufte Figures: nuk u ruajt dot imazhi.", "no": "Tufte Figures: kunne ikke lagre bildet.", "lv": "Tufte Figures: neizdevās saglabāt attēlu.", "vi": "Tufte Figures: không thể lưu ảnh.", "he": "Tufte Figures: לא ניתן היה לשמור את התמונה.", "ms": "Tufte Figures: gagal menyimpan imej.", "id": "Tufte Figures: gambar tidak dapat disimpan.", "fa": "Tufte Figures: ذخیرهٔ تصویر ممکن نشد.", "be": "Tufte Figures: не ўдалося захаваць відарыс.", "ne": "Tufte Figures: छवि सुरक्षित गर्न सकिएन।", "th": "Tufte Figures: ไม่สามารถบันทึกภาพได้", "uz": "Tufte Figures: rasmni saqlab bo'lmadi.", "am": "Tufte Figures፦ ምስሉን ማስቀመጥ አልተቻለም።", "sa": "Tufte Figures: चित्रं रक्षितुं न शक्तम्।", "ga": "Tufte Figures: níorbh fhéidir an íomhá a shábháil.", "ka": "Tufte Figures: სურათის შენახვა ვერ მოხერხდა.", "kh": "Tufte Figures៖ មិនអាចរក្សាទុករូបភាពបានទេ។" },
  "Tufte Figures: enter a figure number.": { "zh": "Tufte Figures：请输入图编号。", "ja": "Tufte Figures：図番号を入力してください。", "ko": "Tufte Figures: 그림 번호를 입력하세요.", "fr": "Tufte Figures : saisissez un numéro de figure.", "it": "Tufte Figures: inserisci un numero di figura.", "es": "Tufte Figures: introduce un número de figura.", "zh-tw": "Tufte Figures：請輸入圖編號。", "de": "Tufte Figures: Bitte eine Abbildungsnummer eingeben.", "pt": "Tufte Figures: introduza um número de figura.", "ru": "Tufte Figures: введите номер рисунка.", "uk": "Tufte Figures: введіть номер рисунка.", "pl": "Tufte Figures: podaj numer ryciny.", "nl": "Tufte Figures: voer een figuurnummer in.", "tr": "Tufte Figures: bir şekil numarası girin.", "pt-br": "Tufte Figures: informe um número de figura.", "cs": "Tufte Figures: zadejte číslo obrázku.", "sk": "Tufte Figures: zadajte číslo obrázka.", "da": "Tufte Figures: angiv et figurnummer.", "ar": "Tufte Figures: أدخل رقم الشكل.", "sr": "Tufte Figures: унесите број слике.", "bn": "Tufte Figures: একটি চিত্র নম্বর লিখুন।", "ca": "Tufte Figures: introdueix un número de figura.", "el": "Tufte Figures: εισαγάγετε έναν αριθμό εικόνας.", "ro": "Tufte Figures: introduceți un număr de figură.", "sv": "Tufte Figures: ange ett figurnummer.", "fi": "Tufte Figures: anna kuvan numero.", "hu": "Tufte Figures: adjon meg egy ábraszámot.", "sq": "Tufte Figures: shkruani një numër figure.", "no": "Tufte Figures: angi et figurnummer.", "lv": "Tufte Figures: ievadiet attēla numuru.", "vi": "Tufte Figures: hãy nhập số thứ tự hình.", "he": "Tufte Figures: יש להזין מספר איור.", "ms": "Tufte Figures: masukkan nombor rajah.", "id": "Tufte Figures: masukkan nomor gambar.", "fa": "Tufte Figures: شمارهٔ شکل را وارد کنید.", "be": "Tufte Figures: увядзіце нумар малюнка.", "ne": "Tufte Figures: फिगर नम्बर प्रविष्ट गर्नुहोस्।", "th": "Tufte Figures: กรุณาใส่หมายเลขภาพประกอบ", "uz": "Tufte Figures: rasm raqamini kiriting.", "am": "Tufte Figures፦ የስዕል ቁጥር ያስገቡ።", "sa": "Tufte Figures: चित्राङ्कं प्रविशतु।", "ga": "Tufte Figures: cuir isteach uimhir fhigiúir.", "ka": "Tufte Figures: შეიყვანეთ ფიგურის ნომერი.", "kh": "Tufte Figures៖ សូមបញ្ចូលលេខរូបភាព។" },
  "Tufte Figures: a row holds at most 5 images.": { "zh": "Tufte Figures：一行最多容纳 5 张图片。", "ja": "Tufte Figures：1 行に入れられる画像は最大 5 枚です。", "ko": "Tufte Figures: 한 행에는 이미지를 최대 5개까지 넣을 수 있습니다.", "fr": "Tufte Figures : une rangée contient au plus 5 images.", "it": "Tufte Figures: una riga contiene al massimo 5 immagini.", "es": "Tufte Figures: una fila admite como máximo 5 imágenes.", "zh-tw": "Tufte Figures：一行最多容納 5 張圖片。", "de": "Tufte Figures: Eine Reihe fasst höchstens 5 Bilder.", "pt": "Tufte Figures: uma linha comporta no máximo 5 imagens.", "ru": "Tufte Figures: в ряду не более 5 изображений.", "uk": "Tufte Figures: у рядку може бути щонайбільше 5 зображень.", "pl": "Tufte Figures: wiersz mieści najwyżej 5 obrazów.", "nl": "Tufte Figures: een rij bevat ten hoogste 5 afbeeldingen.", "tr": "Tufte Figures: bir satır en fazla 5 görsel alır.", "pt-br": "Tufte Figures: uma linha comporta no máximo 5 imagens.", "cs": "Tufte Figures: řádek pojme nejvýše 5 obrázků.", "sk": "Tufte Figures: riadok pojme najviac 5 obrázkov.", "da": "Tufte Figures: en række rummer højst 5 billeder.", "ar": "Tufte Figures: يسع الصف 5 صور على الأكثر.", "sr": "Tufte Figures: ред може да садржи највише 5 слика.", "bn": "Tufte Figures: একটি সারিতে সর্বোচ্চ 5টি ছবি রাখা যায়।", "ca": "Tufte Figures: una fila admet com a màxim 5 imatges.", "el": "Tufte Figures: μια σειρά χωράει το πολύ 5 εικόνες.", "ro": "Tufte Figures: un rând conține cel mult 5 imagini.", "sv": "Tufte Figures: en rad rymmer högst 5 bilder.", "fi": "Tufte Figures: rivillä voi olla enintään 5 kuvaa.", "hu": "Tufte Figures: egy sor legfeljebb 5 képet tartalmazhat.", "sq": "Tufte Figures: një rresht mban më së shumti 5 imazhe.", "no": "Tufte Figures: en rad rommer høyst 5 bilder.", "lv": "Tufte Figures: rindā drīkst būt ne vairāk kā 5 attēli.", "vi": "Tufte Figures: một hàng chứa tối đa 5 ảnh.", "he": "Tufte Figures: שורה מכילה עד 5 תמונות לכל היותר.", "ms": "Tufte Figures: satu baris memuatkan paling banyak 5 imej.", "id": "Tufte Figures: satu baris menampung maksimal 5 gambar.", "fa": "Tufte Figures: هر ردیف حداکثر ۵ تصویر می‌گیرد.", "be": "Tufte Figures: у радку можа быць не больш за 5 відарысаў.", "ne": "Tufte Figures: एउटा पङ्क्तिमा बढीमा ५ वटा छवि अटाउँछन्।", "th": "Tufte Figures: หนึ่งแถวบรรจุภาพได้สูงสุด 5 ภาพ", "uz": "Tufte Figures: qatorda ko'pi bilan 5 ta rasm bo'ladi.", "am": "Tufte Figures፦ አንድ ረድፍ ቢበዛ 5 ምስሎችን ይይዛል።", "sa": "Tufte Figures: पङ्क्तौ अधिकतमं पञ्च चित्राणि भवन्ति।", "ga": "Tufte Figures: ní bhíonn ach 5 íomhá ar a mhéad i ró.", "ka": "Tufte Figures: რიგში ეტევა მაქსიმუმ 5 სურათი.", "kh": "Tufte Figures៖ មួយជួរផ្ទុករូបភាពបានយ៉ាងច្រើន ៥ សន្លឹក។" },
  "Tufte Figures: add at least 2 images, or use the Basic tab.": { "zh": "Tufte Figures：请至少添加 2 张图片，或使用“基础”选项卡。", "ja": "Tufte Figures：画像を 2 枚以上追加するか、「基本」タブを使ってください。", "ko": "Tufte Figures: 이미지를 2개 이상 추가하거나 '기본' 탭을 사용하세요.", "fr": "Tufte Figures : ajoutez au moins 2 images, ou utilisez l'onglet « Basique ».", "it": "Tufte Figures: aggiungi almeno 2 immagini, oppure usa la scheda Base.", "es": "Tufte Figures: añade al menos 2 imágenes, o usa la pestaña Básico.", "zh-tw": "Tufte Figures：請至少新增 2 張圖片，或使用「基礎」選項卡。", "de": "Tufte Figures: Bitte mindestens 2 Bilder hinzufügen oder den Reiter „Einfach“ verwenden.", "pt": "Tufte Figures: adicione pelo menos 2 imagens, ou use o separador Básico.", "ru": "Tufte Figures: добавьте не менее 2 изображений либо используйте вкладку «Основное».", "uk": "Tufte Figures: додайте щонайменше 2 зображення або скористайтеся вкладкою «Базові».", "pl": "Tufte Figures: dodaj co najmniej 2 obrazy albo użyj karty Podstawowe.", "nl": "Tufte Figures: voeg ten minste 2 afbeeldingen toe, of gebruik het tabblad Basis.", "tr": "Tufte Figures: en az 2 görsel ekleyin veya Temel sekmesini kullanın.", "pt-br": "Tufte Figures: adicione ao menos 2 imagens, ou use a aba Básico.", "cs": "Tufte Figures: přidejte alespoň 2 obrázky, nebo použijte kartu Základní.", "sk": "Tufte Figures: pridajte aspoň 2 obrázky, alebo použite kartu Základné.", "da": "Tufte Figures: tilføj mindst 2 billeder, eller brug fanen Grundlæggende.", "ar": "Tufte Figures: أضف صورتين على الأقل، أو استخدم علامة التبويب «أساسي».", "sr": "Tufte Figures: додајте бар 2 слике или користите картицу „Основно“.", "bn": "Tufte Figures: কমপক্ষে 2টি ছবি যোগ করুন, অথবা 'বেসিক' ট্যাব ব্যবহার করুন।", "ca": "Tufte Figures: afegeix com a mínim 2 imatges, o utilitza la pestanya Bàsic.", "el": "Tufte Figures: προσθέστε τουλάχιστον 2 εικόνες, ή χρησιμοποιήστε την καρτέλα «Βασικό».", "ro": "Tufte Figures: adăugați cel puțin 2 imagini, sau folosiți fila „De bază”.", "sv": "Tufte Figures: lägg till minst 2 bilder, eller använd fliken Enkel.", "fi": "Tufte Figures: lisää vähintään 2 kuvaa tai käytä Perus-välilehteä.", "hu": "Tufte Figures: adjon hozzá legalább 2 képet, vagy használja az Alap fület.", "sq": "Tufte Figures: shtoni të paktën 2 imazhe, ose përdorni skedën Bazë.", "no": "Tufte Figures: legg til minst 2 bilder, eller bruk fanen «Grunnleggende».", "lv": "Tufte Figures: pievienojiet vismaz 2 attēlus vai izmantojiet cilni “Pamata”.", "vi": "Tufte Figures: hãy thêm ít nhất 2 ảnh, hoặc dùng thẻ Cơ bản.", "he": "Tufte Figures: יש להוסיף לפחות 2 תמונות, או להשתמש בלשונית 'בסיסי'.", "ms": "Tufte Figures: tambah sekurang-kurangnya 2 imej, atau guna tab Asas.", "id": "Tufte Figures: tambahkan setidaknya 2 gambar, atau gunakan tab Dasar.", "fa": "Tufte Figures: دست‌کم ۲ تصویر اضافه کنید، یا از برگهٔ «پایه» استفاده کنید.", "be": "Tufte Figures: дадайце не менш за 2 відарысы або скарыстайцеся ўкладкай «Базавыя».", "ne": "Tufte Figures: कम्तीमा २ वटा छवि थप्नुहोस्, वा 'आधारभूत' ट्याब प्रयोग गर्नुहोस्।", "th": "Tufte Figures: เพิ่มภาพอย่างน้อย 2 ภาพ หรือใช้แท็บ “พื้นฐาน”", "uz": "Tufte Figures: kamida 2 ta rasm qo'shing yoki Asosiy yorlig'idan foydalaning.", "am": "Tufte Figures፦ ቢያንስ 2 ምስሎችን ያክሉ፣ ወይም «መሠረታዊ» ትርን ይጠቀሙ።", "sa": "Tufte Figures: न्यूनातिन्यूनं द्वे चित्रे योजयतु, अथवा मौलिक-टैब् उपयुज्यताम्।", "ga": "Tufte Figures: cuir leis 2 íomhá ar a laghad, nó úsáid an cluaisín Bunúsach.", "ka": "Tufte Figures: დაამატეთ სულ მცირე 2 სურათი ან გამოიყენეთ ჩანართი „ძირითადი“.", "kh": "Tufte Figures៖ សូមបន្ថែមរូបភាពយ៉ាងតិច ២ សន្លឹក ឬប្រើផ្ទាំង «មូលដ្ឋាន»។" },
  "Tufte Figures: couldn't read the image.": { "zh": "Tufte Figures：无法读取图片。", "ja": "Tufte Figures：画像を読み込めませんでした。", "ko": "Tufte Figures: 이미지를 읽지 못했습니다.", "fr": "Tufte Figures : impossible de lire l'image.", "it": "Tufte Figures: impossibile leggere l'immagine.", "es": "Tufte Figures: no se pudo leer la imagen.", "zh-tw": "Tufte Figures：無法讀取圖片。", "de": "Tufte Figures: Das Bild konnte nicht gelesen werden.", "pt": "Tufte Figures: não foi possível ler a imagem.", "ru": "Tufte Figures: не удалось прочитать изображение.", "uk": "Tufte Figures: не вдалося прочитати зображення.", "pl": "Tufte Figures: nie udało się odczytać obrazu.", "nl": "Tufte Figures: kon de afbeelding niet lezen.", "tr": "Tufte Figures: görsel okunamadı.", "pt-br": "Tufte Figures: não foi possível ler a imagem.", "cs": "Tufte Figures: obrázek se nepodařilo načíst.", "sk": "Tufte Figures: obrázok sa nepodarilo načítať.", "da": "Tufte Figures: kunne ikke læse billedet.", "ar": "Tufte Figures: تعذّرت قراءة الصورة.", "sr": "Tufte Figures: читање слике није успело.", "bn": "Tufte Figures: ছবিটি পড়া যায়নি।", "ca": "Tufte Figures: no s’ha pogut llegir la imatge.", "el": "Tufte Figures: δεν ήταν δυνατή η ανάγνωση της εικόνας.", "ro": "Tufte Figures: nu s-a putut citi imaginea.", "sv": "Tufte Figures: kunde inte läsa bilden.", "fi": "Tufte Figures: kuvaa ei voitu lukea.", "hu": "Tufte Figures: a kép beolvasása nem sikerült.", "sq": "Tufte Figures: nuk u lexua dot imazhi.", "no": "Tufte Figures: kunne ikke lese bildet.", "lv": "Tufte Figures: neizdevās nolasīt attēlu.", "vi": "Tufte Figures: không thể đọc ảnh.", "he": "Tufte Figures: לא ניתן היה לקרוא את התמונה.", "ms": "Tufte Figures: gagal membaca imej.", "id": "Tufte Figures: gambar tidak dapat dibaca.", "fa": "Tufte Figures: خواندن تصویر ممکن نشد.", "be": "Tufte Figures: не ўдалося прачытаць відарыс.", "ne": "Tufte Figures: छवि पढ्न सकिएन।", "th": "Tufte Figures: ไม่สามารถอ่านภาพได้", "uz": "Tufte Figures: rasmni o'qib bo'lmadi.", "am": "Tufte Figures፦ ምስሉን ማንበብ አልተቻለም።", "sa": "Tufte Figures: चित्रं पठितुं न शक्तम्।", "ga": "Tufte Figures: níorbh fhéidir an íomhá a léamh.", "ka": "Tufte Figures: სურათის წაკითხვა ვერ მოხერხდა.", "kh": "Tufte Figures៖ មិនអាចអានរូបភាពបានទេ។" },
  "Tufte Figures: add at least one image to the quilt.": { "zh": "Tufte Figures：请至少向拼图添加一张图片。", "ja": "Tufte Figures：キルトに画像を 1 枚以上追加してください。", "ko": "Tufte Figures: 퀼트에 이미지를 하나 이상 추가하세요.", "fr": "Tufte Figures : ajoutez au moins une image à la mosaïque.", "it": "Tufte Figures: aggiungi almeno un'immagine al mosaico.", "es": "Tufte Figures: añade al menos una imagen al mosaico.", "zh-tw": "Tufte Figures：請至少向拼圖新增一張圖片。", "de": "Tufte Figures: Bitte mindestens ein Bild zum Mosaik hinzufügen.", "pt": "Tufte Figures: adicione pelo menos uma imagem ao mosaico.", "ru": "Tufte Figures: добавьте в коллаж хотя бы одно изображение.", "uk": "Tufte Figures: додайте до мозаїки хоча б одне зображення.", "pl": "Tufte Figures: dodaj do mozaiki co najmniej jeden obraz.", "nl": "Tufte Figures: voeg ten minste één afbeelding aan de quilt toe.", "tr": "Tufte Figures: kolaja en az bir görsel ekleyin.", "pt-br": "Tufte Figures: adicione ao menos uma imagem ao mosaico.", "cs": "Tufte Figures: do mozaiky přidejte alespoň jeden obrázek.", "sk": "Tufte Figures: pridajte do mozaiky aspoň jeden obrázok.", "da": "Tufte Figures: tilføj mindst ét billede til quilten.", "ar": "Tufte Figures: أضف صورة واحدة على الأقل إلى اللُحمة.", "sr": "Tufte Figures: додајте бар једну слику у мозаик.", "bn": "Tufte Figures: কুইল্টে কমপক্ষে একটি ছবি যোগ করুন।", "ca": "Tufte Figures: afegeix com a mínim una imatge al mosaic.", "el": "Tufte Figures: προσθέστε τουλάχιστον μία εικόνα στο κολάζ.", "ro": "Tufte Figures: adăugați cel puțin o imagine în mozaic.", "sv": "Tufte Figures: lägg till minst en bild i mosaiken.", "fi": "Tufte Figures: lisää tilkkuistoon vähintään yksi kuva.", "hu": "Tufte Figures: adjon hozzá legalább egy képet a mozaikhoz.", "sq": "Tufte Figures: shtoni të paktën një imazh në jorgan.", "no": "Tufte Figures: legg til minst ett bilde i mosaikken.", "lv": "Tufte Figures: pievienojiet kolāžai vismaz vienu attēlu.", "vi": "Tufte Figures: hãy thêm ít nhất một ảnh vào ảnh ghép.", "he": "Tufte Figures: יש להוסיף לפחות תמונה אחת לפסיפס.", "ms": "Tufte Figures: tambah sekurang-kurangnya satu imej ke kuilt.", "id": "Tufte Figures: tambahkan setidaknya satu gambar ke quilt.", "fa": "Tufte Figures: دست‌کم یک تصویر به موزاییک اضافه کنید.", "be": "Tufte Figures: дадайце ў мазаіку хаця б адзін відарыс.", "ne": "Tufte Figures: क्विल्टमा कम्तीमा एउटा छवि थप्नुहोस्।", "th": "Tufte Figures: เพิ่มภาพอย่างน้อยหนึ่งภาพลงในภาพปะติด", "uz": "Tufte Figures: kolajga kamida bitta rasm qo'shing.", "am": "Tufte Figures፦ ወደ ስፌቱ ቢያንስ አንድ ምስል ያክሉ።", "sa": "Tufte Figures: चित्रजाले न्यूनातिन्यूनम् एकं चित्रं योजयतु।", "ga": "Tufte Figures: cuir íomhá amháin ar a laghad leis an gcuilt.", "ka": "Tufte Figures: მოზაიკას დაამატეთ სულ მცირე ერთი სურათი.", "kh": "Tufte Figures៖ សូមបន្ថែមរូបភាពយ៉ាងតិចមួយសន្លឹកទៅក្នុងក្បឿងរូបភាព។" },
  "Tufte Figures: images still loading — try again in a moment.": { "zh": "Tufte Figures：图片仍在加载 — 请稍候重试。", "ja": "Tufte Figures：画像を読み込み中です — しばらくしてから再試行してください。", "ko": "Tufte Figures: 이미지를 아직 불러오는 중입니다 — 잠시 후 다시 시도하세요.", "fr": "Tufte Figures : les images se chargent encore — réessayez dans un instant.", "it": "Tufte Figures: le immagini sono ancora in caricamento — riprova tra un momento.", "es": "Tufte Figures: las imágenes aún se están cargando — inténtalo de nuevo en un momento.", "zh-tw": "Tufte Figures：圖片仍在載入 — 請稍候重試。", "de": "Tufte Figures: Die Bilder werden noch geladen – bitte gleich erneut versuchen.", "pt": "Tufte Figures: as imagens ainda estão a carregar — tente novamente dentro de instantes.", "ru": "Tufte Figures: изображения ещё загружаются — повторите попытку через мгновение.", "uk": "Tufte Figures: зображення ще завантажуються — спробуйте за мить.", "pl": "Tufte Figures: obrazy wciąż się wczytują — spróbuj ponownie za chwilę.", "nl": "Tufte Figures: afbeeldingen worden nog geladen — probeer het zo opnieuw.", "tr": "Tufte Figures: görseller hâlâ yükleniyor — bir süre sonra tekrar deneyin.", "pt-br": "Tufte Figures: as imagens ainda estão carregando — tente novamente em instantes.", "cs": "Tufte Figures: obrázky se stále načítají — zkuste to za chvíli znovu.", "sk": "Tufte Figures: obrázky sa ešte načítavajú — skúste to o chvíľu znova.", "da": "Tufte Figures: billederne indlæses stadig — prøv igen om lidt.", "ar": "Tufte Figures: الصور لا تزال قيد التحميل — أعد المحاولة بعد لحظة.", "sr": "Tufte Figures: слике се још учитавају — покушајте поново за тренутак.", "bn": "Tufte Figures: ছবিগুলি এখনও লোড হচ্ছে — একটু পরে আবার চেষ্টা করুন।", "ca": "Tufte Figures: les imatges encara s’estan carregant — torna-ho a provar d’aquí a un moment.", "el": "Tufte Figures: οι εικόνες φορτώνονται ακόμη — δοκιμάστε ξανά σε λίγο.", "ro": "Tufte Figures: imaginile încă se încarcă — încercați din nou peste puțin timp.", "sv": "Tufte Figures: bilderna laddas fortfarande — försök igen om en stund.", "fi": "Tufte Figures: kuvat latautuvat vielä — yritä hetken kuluttua uudelleen.", "hu": "Tufte Figures: a képek még töltődnek — próbálja újra egy pillanat múlva.", "sq": "Tufte Figures: imazhet ende po ngarkohen — provoni përsëri pas pak.", "no": "Tufte Figures: bildene lastes fortsatt inn — prøv igjen om et øyeblikk.", "lv": "Tufte Figures: attēli vēl tiek ielādēti — mēģiniet vēlreiz pēc brīža.", "vi": "Tufte Figures: ảnh vẫn đang tải — hãy thử lại sau giây lát.", "he": "Tufte Figures: התמונות עדיין נטענות — יש לנסות שוב בעוד רגע.", "ms": "Tufte Figures: imej masih dimuatkan — cuba lagi sebentar.", "id": "Tufte Figures: gambar masih dimuat — coba lagi sesaat lagi.", "fa": "Tufte Figures: تصاویر هنوز بارگذاری می‌شوند — کمی بعد دوباره تلاش کنید.", "be": "Tufte Figures: відарысы яшчэ загружаюцца — паспрабуйце праз момант.", "ne": "Tufte Figures: छविहरू अझै लोड हुँदैछन् — केही क्षणपछि फेरि प्रयास गर्नुहोस्।", "th": "Tufte Figures: ภาพยังโหลดไม่เสร็จ — ลองใหม่อีกครั้งในอีกสักครู่", "uz": "Tufte Figures: rasmlar hali yuklanmoqda — birozdan so'ng qayta urinib ko'ring.", "am": "Tufte Figures፦ ምስሎቹ አሁንም እየተጫኑ ነው — ትንሽ ቆይተው ደግመው ይሞክሩ።", "sa": "Tufte Figures: चित्राणि अद्यापि आरोप्यन्ते — क्षणात् पुनः प्रयतताम्।", "ga": "Tufte Figures: na híomhánna fós á lódáil — bain triail eile as i gceann nóiméid.", "ka": "Tufte Figures: სურათები ჯერ იტვირთება — სცადეთ ცოტა ხანში.", "kh": "Tufte Figures៖ រូបភាពកំពុងផ្ទុកនៅឡើយ — សូមព្យាយាមម្ដងទៀតក្នុងពេលបន្តិចទៀត។" },
  "Tufte Figures: couldn't render the quilt.": { "zh": "Tufte Figures：无法渲染拼图。", "ja": "Tufte Figures：キルトを描画できませんでした。", "ko": "Tufte Figures: 퀼트를 렌더링하지 못했습니다.", "fr": "Tufte Figures : impossible d'afficher la mosaïque.", "it": "Tufte Figures: impossibile visualizzare il mosaico.", "es": "Tufte Figures: no se pudo renderizar el mosaico.", "zh-tw": "Tufte Figures：無法渲染拼圖。", "de": "Tufte Figures: Das Mosaik konnte nicht dargestellt werden.", "pt": "Tufte Figures: não foi possível gerar o mosaico.", "ru": "Tufte Figures: не удалось отрисовать коллаж.", "uk": "Tufte Figures: не вдалося відобразити мозаїку.", "pl": "Tufte Figures: nie udało się wyrenderować mozaiki.", "nl": "Tufte Figures: kon de quilt niet renderen.", "tr": "Tufte Figures: kolaj oluşturulamadı.", "pt-br": "Tufte Figures: não foi possível renderizar o mosaico.", "cs": "Tufte Figures: mozaiku se nepodařilo vykreslit.", "sk": "Tufte Figures: mozaiku sa nepodarilo vykresliť.", "da": "Tufte Figures: kunne ikke gengive quilten.", "ar": "Tufte Figures: تعذّر عرض اللُحمة.", "sr": "Tufte Figures: исцртавање мозаика није успело.", "bn": "Tufte Figures: কুইল্টটি রেন্ডার করা যায়নি।", "ca": "Tufte Figures: no s’ha pogut representar el mosaic.", "el": "Tufte Figures: δεν ήταν δυνατή η απόδοση του κολάζ.", "ro": "Tufte Figures: nu s-a putut reda mozaicul.", "sv": "Tufte Figures: kunde inte rendera mosaiken.", "fi": "Tufte Figures: tilkkuistoa ei voitu piirtää.", "hu": "Tufte Figures: a mozaik megjelenítése nem sikerült.", "sq": "Tufte Figures: nuk u vizatua dot jorgani.", "no": "Tufte Figures: kunne ikke gjengi mosaikken.", "lv": "Tufte Figures: neizdevās atveidot kolāžu.", "vi": "Tufte Figures: không thể hiển thị ảnh ghép.", "he": "Tufte Figures: לא ניתן היה לעבד את הפסיפס.", "ms": "Tufte Figures: gagal memaparkan kuilt.", "id": "Tufte Figures: quilt tidak dapat dirender.", "fa": "Tufte Figures: نمایش موزاییک ممکن نشد.", "be": "Tufte Figures: не ўдалося адлюстраваць мазаіку.", "ne": "Tufte Figures: क्विल्ट रेन्डर गर्न सकिएन।", "th": "Tufte Figures: ไม่สามารถแสดงผลภาพปะติดได้", "uz": "Tufte Figures: kolajni chizib bo'lmadi.", "am": "Tufte Figures፦ ስፌቱን ማሳየት አልተቻለም።", "sa": "Tufte Figures: चित्रजालं प्रदर्शयितुं न शक्तम्।", "ga": "Tufte Figures: níorbh fhéidir an chuilt a rindreáil.", "ka": "Tufte Figures: მოზაიკის ვიზუალიზაცია ვერ მოხერხდა.", "kh": "Tufte Figures៖ មិនអាចបង្ហាញក្បឿងរូបភាពបានទេ។" },
  "Tufte Figures: couldn't generate the quilt.": { "zh": "Tufte Figures：无法生成拼图。", "ja": "Tufte Figures：キルトを生成できませんでした。", "ko": "Tufte Figures: 퀼트를 생성하지 못했습니다.", "fr": "Tufte Figures : impossible de générer la mosaïque.", "it": "Tufte Figures: impossibile generare il mosaico.", "es": "Tufte Figures: no se pudo generar el mosaico.", "zh-tw": "Tufte Figures：無法生成拼圖。", "de": "Tufte Figures: Das Mosaik konnte nicht erzeugt werden.", "pt": "Tufte Figures: não foi possível criar o mosaico.", "ru": "Tufte Figures: не удалось создать коллаж.", "uk": "Tufte Figures: не вдалося створити мозаїку.", "pl": "Tufte Figures: nie udało się wygenerować mozaiki.", "nl": "Tufte Figures: kon de quilt niet genereren.", "tr": "Tufte Figures: kolaj üretilemedi.", "pt-br": "Tufte Figures: não foi possível gerar o mosaico.", "cs": "Tufte Figures: mozaiku se nepodařilo vygenerovat.", "sk": "Tufte Figures: mozaiku sa nepodarilo vytvoriť.", "da": "Tufte Figures: kunne ikke generere quilten.", "ar": "Tufte Figures: تعذّر توليد اللُحمة.", "sr": "Tufte Figures: израда мозаика није успела.", "bn": "Tufte Figures: কুইল্টটি তৈরি করা যায়নি।", "ca": "Tufte Figures: no s’ha pogut generar el mosaic.", "el": "Tufte Figures: δεν ήταν δυνατή η δημιουργία του κολάζ.", "ro": "Tufte Figures: nu s-a putut genera mozaicul.", "sv": "Tufte Figures: kunde inte generera mosaiken.", "fi": "Tufte Figures: tilkkuistoa ei voitu luoda.", "hu": "Tufte Figures: a mozaik létrehozása nem sikerült.", "sq": "Tufte Figures: nuk u gjenerua dot jorgani.", "no": "Tufte Figures: kunne ikke generere mosaikken.", "lv": "Tufte Figures: neizdevās izveidot kolāžu.", "vi": "Tufte Figures: không thể tạo ảnh ghép.", "he": "Tufte Figures: לא ניתן היה ליצור את הפסיפס.", "ms": "Tufte Figures: gagal menjana kuilt.", "id": "Tufte Figures: quilt tidak dapat dibuat.", "fa": "Tufte Figures: ساخت موزاییک ممکن نشد.", "be": "Tufte Figures: не ўдалося стварыць мазаіку.", "ne": "Tufte Figures: क्विल्ट उत्पन्न गर्न सकिएन।", "th": "Tufte Figures: ไม่สามารถสร้างภาพปะติดได้", "uz": "Tufte Figures: kolajni yaratib bo'lmadi.", "am": "Tufte Figures፦ ስፌቱን መፍጠር አልተቻለም።", "sa": "Tufte Figures: चित्रजालं निर्मातुं न शक्तम्।", "ga": "Tufte Figures: níorbh fhéidir an chuilt a ghiniúint.", "ka": "Tufte Figures: მოზაიკის გენერირება ვერ მოხერხდა.", "kh": "Tufte Figures៖ មិនអាចបង្កើតក្បឿងរូបភាពបានទេ។" },
  "Tufte Figures: couldn't load the saved quilt.": { "zh": "Tufte Figures：无法载入已保存的拼图。", "ja": "Tufte Figures：保存済みのキルトを読み込めませんでした。", "ko": "Tufte Figures: 저장된 퀼트를 불러오지 못했습니다.", "fr": "Tufte Figures : impossible de charger la mosaïque enregistrée.", "it": "Tufte Figures: impossibile caricare il mosaico salvato.", "es": "Tufte Figures: no se pudo cargar el mosaico guardado.", "zh-tw": "Tufte Figures：無法載入已儲存的拼圖。", "de": "Tufte Figures: Das gespeicherte Mosaik konnte nicht geladen werden.", "pt": "Tufte Figures: não foi possível carregar o mosaico guardado.", "ru": "Tufte Figures: не удалось загрузить сохранённый коллаж.", "uk": "Tufte Figures: не вдалося завантажити збережену мозаїку.", "pl": "Tufte Figures: nie udało się wczytać zapisanej mozaiki.", "nl": "Tufte Figures: kon de opgeslagen quilt niet laden.", "tr": "Tufte Figures: kaydedilmiş kolaj yüklenemedi.", "pt-br": "Tufte Figures: não foi possível carregar o mosaico salvo.", "cs": "Tufte Figures: uloženou mozaiku se nepodařilo načíst.", "sk": "Tufte Figures: uloženú mozaiku sa nepodarilo načítať.", "da": "Tufte Figures: kunne ikke indlæse den gemte quilt.", "ar": "Tufte Figures: تعذّر تحميل اللُحمة المحفوظة.", "sr": "Tufte Figures: учитавање сачуваног мозаика није успело.", "bn": "Tufte Figures: সংরক্ষিত কুইল্টটি লোড করা যায়নি।", "ca": "Tufte Figures: no s’ha pogut carregar el mosaic desat.", "el": "Tufte Figures: δεν ήταν δυνατή η φόρτωση του αποθηκευμένου κολάζ.", "ro": "Tufte Figures: nu s-a putut încărca mozaicul salvat.", "sv": "Tufte Figures: kunde inte läsa in den sparade mosaiken.", "fi": "Tufte Figures: tallennettua tilkkuistoa ei voitu ladata.", "hu": "Tufte Figures: a mentett mozaik betöltése nem sikerült.", "sq": "Tufte Figures: nuk u ngarkua dot jorgani i ruajtur.", "no": "Tufte Figures: kunne ikke laste inn den lagrede mosaikken.", "lv": "Tufte Figures: neizdevās ielādēt saglabāto kolāžu.", "vi": "Tufte Figures: không thể tải ảnh ghép đã lưu.", "he": "Tufte Figures: לא ניתן היה לטעון את הפסיפס השמור.", "ms": "Tufte Figures: gagal memuatkan kuilt yang disimpan.", "id": "Tufte Figures: quilt tersimpan tidak dapat dimuat.", "fa": "Tufte Figures: بارگذاری موزاییک ذخیره‌شده ممکن نشد.", "be": "Tufte Figures: не ўдалося загрузіць захаваную мазаіку.", "ne": "Tufte Figures: सुरक्षित क्विल्ट लोड गर्न सकिएन।", "th": "Tufte Figures: ไม่สามารถโหลดภาพปะติดที่บันทึกไว้ได้", "uz": "Tufte Figures: saqlangan kolajni yuklab bo'lmadi.", "am": "Tufte Figures፦ የተቀመጠውን ስፌት መጫን አልተቻለም።", "sa": "Tufte Figures: रक्षितं चित्रजालम् आरोपयितुं न शक्तम्।", "ga": "Tufte Figures: níorbh fhéidir an chuilt shábháilte a lódáil.", "ka": "Tufte Figures: შენახული მოზაიკის ჩატვირთვა ვერ მოხერხდა.", "kh": "Tufte Figures៖ មិនអាចផ្ទុកក្បឿងរូបភាពដែលបានរក្សាទុកបានទេ។" },
  "Tufte Figures: the image link is empty.": { "zh": "Tufte Figures：图片链接为空。", "ja": "Tufte Figures：画像リンクが空です。", "ko": "Tufte Figures: 이미지 링크가 비어 있습니다.", "fr": "Tufte Figures : le lien de l'image est vide.", "it": "Tufte Figures: il collegamento all'immagine è vuoto.", "es": "Tufte Figures: el enlace de la imagen está vacío.", "zh-tw": "Tufte Figures：圖片連結為空。", "de": "Tufte Figures: Der Bildlink ist leer.", "pt": "Tufte Figures: a ligação da imagem está vazia.", "ru": "Tufte Figures: ссылка на изображение пуста.", "uk": "Tufte Figures: посилання на зображення порожнє.", "pl": "Tufte Figures: odnośnik do obrazu jest pusty.", "nl": "Tufte Figures: de afbeeldingslink is leeg.", "tr": "Tufte Figures: görsel bağlantısı boş.", "pt-br": "Tufte Figures: o link da imagem está vazio.", "cs": "Tufte Figures: odkaz na obrázek je prázdný.", "sk": "Tufte Figures: odkaz na obrázok je prázdny.", "da": "Tufte Figures: billedlinket er tomt.", "ar": "Tufte Figures: رابط الصورة فارغ.", "sr": "Tufte Figures: веза ка слици је празна.", "bn": "Tufte Figures: ছবির লিংকটি খালি।", "ca": "Tufte Figures: l’enllaç d’imatge és buit.", "el": "Tufte Figures: ο σύνδεσμος της εικόνας είναι κενός.", "ro": "Tufte Figures: legătura imaginii este goală.", "sv": "Tufte Figures: bildlänken är tom.", "fi": "Tufte Figures: kuvalinkki on tyhjä.", "hu": "Tufte Figures: a képhivatkozás üres.", "sq": "Tufte Figures: lidhja e imazhit është bosh.", "no": "Tufte Figures: bildelenken er tom.", "lv": "Tufte Figures: attēla saite ir tukša.", "vi": "Tufte Figures: liên kết ảnh đang trống.", "he": "Tufte Figures: קישור התמונה ריק.", "ms": "Tufte Figures: pautan imej kosong.", "id": "Tufte Figures: tautan gambar kosong.", "fa": "Tufte Figures: پیوند تصویر خالی است.", "be": "Tufte Figures: спасылка на відарыс пустая.", "ne": "Tufte Figures: छवि लिङ्क खाली छ।", "th": "Tufte Figures: ลิงก์ภาพว่างเปล่า", "uz": "Tufte Figures: rasm havolasi bo'sh.", "am": "Tufte Figures፦ የምስሉ አገናኝ ባዶ ነው።", "sa": "Tufte Figures: चित्रसम्बन्धः रिक्तः अस्ति।", "ga": "Tufte Figures: tá nasc na híomhá folamh.", "ka": "Tufte Figures: სურათის ბმული ცარიელია.", "kh": "Tufte Figures៖ តំណរូបភាពគឺទទេ។" },
  "Figure reference copied": { "zh": "已复制图引用", "ja": "図の参照をコピーしました", "ko": "그림 참조를 복사했습니다", "fr": "Référence de figure copiée", "it": "Riferimento alla figura copiato", "es": "Referencia de figura copiada", "zh-tw": "已複製圖引用", "de": "Abbildungsverweis kopiert", "pt": "Referência à figura copiada", "ru": "Ссылка на рисунок скопирована", "uk": "Посилання на рисунок скопійовано", "pl": "Skopiowano odwołanie do ryciny", "nl": "Figuurverwijzing gekopieerd", "tr": "Şekil referansı kopyalandı", "pt-br": "Referência de figura copiada", "cs": "Odkaz na obrázek zkopírován", "sk": "Odkaz na obrázok skopírovaný", "da": "Figurhenvisning kopieret", "ar": "نُسخ مرجع الشكل", "sr": "Упућивање на слику копирано", "bn": "চিত্রের উল্লেখ কপি করা হয়েছে", "ca": "Referència a la figura copiada", "el": "Η παραπομπή εικόνας αντιγράφηκε", "ro": "Referința la figură a fost copiată", "sv": "Figurhänvisning kopierad", "fi": "Kuvaviite kopioitu", "hu": "Ábrahivatkozás vágólapra másolva", "sq": "Referenca e figurës u kopjua", "no": "Figurhenvisning kopiert", "lv": "Atsauce uz attēlu nokopēta", "vi": "Đã sao chép tham chiếu hình", "he": "הפניית האיור הועתקה", "ms": "Rujukan rajah disalin", "id": "Rujukan gambar disalin", "fa": "ارجاع شکل کپی شد", "be": "Спасылку на малюнак скапіявана", "ne": "फिगर सन्दर्भ प्रतिलिपि गरियो", "th": "คัดลอกการอ้างอิงภาพประกอบแล้ว", "uz": "Rasm havolasi nusxalandi", "am": "የስዕል ማጣቀሻ ተቀድቷል", "sa": "चित्रनिर्देशः प्रतिलिपितः", "ga": "Tagairt fhigiúir cóipeáilte", "ka": "ფიგურაზე მითითება დაკოპირდა", "kh": "បានចម្លងការយោងរូបភាព" },
  "Couldn't access the clipboard": { "zh": "无法访问剪贴板", "ja": "クリップボードにアクセスできませんでした", "ko": "클립보드에 접근하지 못했습니다", "fr": "Impossible d'accéder au presse-papiers", "it": "Impossibile accedere agli appunti", "es": "No se pudo acceder al portapapeles", "zh-tw": "無法訪問剪貼簿", "de": "Kein Zugriff auf die Zwischenablage", "pt": "Não foi possível aceder à área de transferência", "ru": "Не удалось получить доступ к буферу обмена", "uk": "Не вдалося отримати доступ до буфера обміну", "pl": "Nie udało się uzyskać dostępu do schowka", "nl": "Kon geen toegang krijgen tot het klembord", "tr": "Panoya erişilemedi", "pt-br": "Não foi possível acessar a área de transferência", "cs": "Ke schránce se nepodařilo získat přístup", "sk": "Nepodarilo sa získať prístup k schránke", "da": "Kunne ikke tilgå udklipsholderen", "ar": "تعذّر الوصول إلى الحافظة", "sr": "Приступ клипборду није успео", "bn": "ক্লিপবোর্ড অ্যাক্সেস করা যায়নি", "ca": "No s’ha pogut accedir al porta-retalls", "el": "Δεν ήταν δυνατή η πρόσβαση στο πρόχειρο", "ro": "Nu s-a putut accesa clipboard-ul", "sv": "Kunde inte komma åt urklipp", "fi": "Leikepöytää ei voitu käyttää", "hu": "A vágólap nem érhető el", "sq": "Nuk u arrit qasja te kujtesa e fragmenteve", "no": "Fikk ikke tilgang til utklippstavlen", "lv": "Neizdevās piekļūt starpliktuvei", "vi": "Không thể truy cập bảng nhớ tạm", "he": "לא ניתן היה לגשת ללוח ההעתקה", "ms": "Gagal mengakses papan keratan", "id": "Tidak dapat mengakses papan klip", "fa": "دسترسی به کلیپ‌بورد ممکن نشد", "be": "Не ўдалося атрымаць доступ да буфера абмену", "ne": "क्लिपबोर्डमा पहुँच गर्न सकिएन", "th": "ไม่สามารถเข้าถึงคลิปบอร์ดได้", "uz": "Almashish buferiga kirib bo'lmadi", "am": "ቅንጥብ ሰሌዳውን ማግኘት አልተቻለም", "sa": "क्लिपबोर्ड-प्रवेशः असाध्यः", "ga": "Níorbh fhéidir rochtain a fháil ar an ngearrthaisce", "ka": "ბუფერთან წვდომა ვერ მოხერხდა", "kh": "មិនអាចចូលប្រើក្តារតម្បៀតខ្ទាស់បានទេ" },
  "Quilt updated": { "zh": "拼图已更新", "ja": "キルトを更新しました", "ko": "퀼트를 업데이트했습니다", "fr": "Mosaïque mise à jour", "it": "Mosaico aggiornato", "es": "Mosaico actualizado", "zh-tw": "拼圖已更新", "de": "Mosaik aktualisiert", "pt": "Mosaico atualizado", "ru": "Коллаж обновлён", "uk": "Мозаїку оновлено", "pl": "Zaktualizowano mozaikę", "nl": "Quilt bijgewerkt", "tr": "Kolaj güncellendi", "pt-br": "Mosaico atualizado", "cs": "Mozaika aktualizována", "sk": "Mozaika aktualizovaná", "da": "Quilt opdateret", "ar": "حُدِّثت اللُحمة", "sr": "Мозаик ажуриран", "bn": "কুইল্ট হালনাগাদ হয়েছে", "ca": "Mosaic actualitzat", "el": "Το κολάζ ενημερώθηκε", "ro": "Mozaic actualizat", "sv": "Mosaik uppdaterad", "fi": "Tilkkuisto päivitetty", "hu": "Mozaik frissítve", "sq": "Jorgani u përditësua", "no": "Mosaikk oppdatert", "lv": "Kolāža atjaunināta", "vi": "Đã cập nhật ảnh ghép", "he": "הפסיפס עודכן", "ms": "Kuilt dikemas kini", "id": "Quilt diperbarui", "fa": "موزاییک به‌روزرسانی شد", "be": "Мазаіку абноўлена", "ne": "क्विल्ट अद्यावधिक गरियो", "th": "อัปเดตภาพปะติดแล้ว", "uz": "Kolaj yangilandi", "am": "ስፌቱ ተዘምኗል", "sa": "चित्रजालम् नूतनीकृतम्", "ga": "Cuilt nuashonraithe", "ka": "მოზაიკა განახლდა", "kh": "ក្បឿងរូបភាពត្រូវបានធ្វើបច្ចុប្បន្នភាព" },
  "Quilt inserted": { "zh": "拼图已插入", "ja": "キルトを挿入しました", "ko": "퀼트를 삽입했습니다", "fr": "Mosaïque insérée", "it": "Mosaico inserito", "es": "Mosaico insertado", "zh-tw": "拼圖已插入", "de": "Mosaik eingefügt", "pt": "Mosaico inserido", "ru": "Коллаж вставлен", "uk": "Мозаїку вставлено", "pl": "Wstawiono mozaikę", "nl": "Quilt ingevoegd", "tr": "Kolaj eklendi", "pt-br": "Mosaico inserido", "cs": "Mozaika vložena", "sk": "Mozaika vložená", "da": "Quilt indsat", "ar": "أُدرجت اللُحمة", "sr": "Мозаик уметнут", "bn": "কুইল্ট সন্নিবেশ করা হয়েছে", "ca": "Mosaic inserit", "el": "Το κολάζ εισήχθη", "ro": "Mozaic inserat", "sv": "Mosaik infogad", "fi": "Tilkkuisto lisätty", "hu": "Mozaik beszúrva", "sq": "Jorgani u vendos", "no": "Mosaikk satt inn", "lv": "Kolāža ievietota", "vi": "Đã chèn ảnh ghép", "he": "הפסיפס הוכנס", "ms": "Kuilt disisipkan", "id": "Quilt disisipkan", "fa": "موزاییک درج شد", "be": "Мазаіку ўстаўлена", "ne": "क्विल्ट घुसाइयो", "th": "แทรกภาพปะติดแล้ว", "uz": "Kolaj kiritildi", "am": "ስፌቱ ገብቷል", "sa": "चित्रजालं सन्निवेशितम्", "ga": "Cuilt ionsáite", "ka": "მოზაიკა ჩასმულია", "kh": "ក្បឿងរូបភាពត្រូវបានបញ្ចូល" },
  "Intercept image drops and pastes": { "zh": "拦截图片拖放与粘贴", "ja": "画像のドロップと貼り付けを捕捉する", "ko": "이미지 드롭 및 붙여넣기 가로채기", "fr": "Intercepter les dépôts et collages d'images", "it": "Intercetta il trascinamento e l'incolla di immagini", "es": "Interceptar imágenes arrastradas y pegadas", "zh-tw": "攔截圖片拖放與貼上", "de": "Abgelegte und eingefügte Bilder abfangen", "pt": "Intercetar arrastamentos e colagens de imagens", "ru": "Перехватывать перетаскивание и вставку изображений", "uk": "Перехоплювати перетягування та вставлення зображень", "pl": "Przechwytuj upuszczanie i wklejanie obrazów", "nl": "Sleep- en plakacties met afbeeldingen onderscheppen", "tr": "Görsel bırakma ve yapıştırmayı yakala", "pt-br": "Interceptar arrastar e colar de imagens", "cs": "Zachytávat přetažené a vložené obrázky", "sk": "Zachytávať pretiahnutie a vloženie obrázkov", "da": "Opfang billeder der slippes eller indsættes", "ar": "اعتراض إفلات الصور ولصقها", "sr": "Пресретни превлачење и лепљење слика", "bn": "ছবি টেনে-ছাড়া ও পেস্ট করা আটকে দিন", "ca": "Intercepta les imatges arrossegades i enganxades", "el": "Παρεμπόδιση απόθεσης και επικόλλησης εικόνων", "ro": "Interceptează plasările și lipirile de imagini", "sv": "Fånga upp bildsläpp och inklistringar", "fi": "Ota kiinni kuvien pudotukset ja liittämiset", "hu": "Behúzott és beillesztett képek elfogása", "sq": "Përgjo lëshimet dhe ngjitjet e imazheve", "no": "Fang opp bilder som slippes eller limes inn", "lv": "Pārtvert attēlu nomešanu un ielīmēšanu", "vi": "Chặn thao tác thả và dán ảnh", "he": "יירוט גרירת והדבקת תמונות", "ms": "Pintas jatuhan dan tampalan imej", "id": "Cegat gambar yang diseret dan ditempel", "fa": "رهگیری رهاسازی و چسباندن تصاویر", "be": "Перахопліваць перацягванне і ўстаўку відарысаў", "ne": "छवि ड्रप र पेस्टलाई अवरोध गर्नुहोस्", "th": "ดักจับการลากวางและการวางภาพ", "uz": "Rasm tashlash va joylashtirishni ushlab qolish", "am": "የምስል መጣልና መለጠፍ ጣልቃ ግባ", "sa": "चित्रक्षेपं संश्लेषणं च अवरुध्यताम्", "ga": "Ceap íomhánna a scaoiltear nó a ghreamaítear", "ka": "სურათის ჩამოგდებისა და ჩასმის ჩაჭერა", "kh": "ស្ទាក់ចាប់ការអូស និងបិទភ្ជាប់រូបភាព" },
  "When on, dragging or pasting an image into the editor opens the figure modal. Turn off to use plain Obsidian embedding and the 'Insert figure' command only.": { "zh": "开启后，将图片拖入或粘贴到编辑器会打开图的对话框。关闭则仅使用 Obsidian 原生嵌入，并只能通过“插入图”命令。", "ja": "オンにすると、エディタへ画像をドラッグまたは貼り付けたときに図のダイアログが開きます。オフにすると Obsidian 標準の埋め込みのみが使われ、「図を挿入」コマンドだけで図を作成できます。", "ko": "켜면 편집기에 이미지를 드래그하거나 붙여넣을 때 그림 대화상자가 열립니다. 끄면 Obsidian 기본 임베드와 '그림 삽입' 명령만 사용합니다.", "fr": "Activé, glisser-déposer ou coller une image dans l'éditeur ouvre la fenêtre de figure. Désactivez pour utiliser l'intégration native d'Obsidian et uniquement la commande « Insérer une figure ».", "it": "Se attivo, trascinare o incollare un'immagine nell'editor apre la finestra della figura. Disattiva per usare l'incorporamento nativo di Obsidian e solo il comando 'Inserisci figura'.", "es": "Cuando está activado, arrastrar o pegar una imagen en el editor abre el cuadro de diálogo de la figura. Desactívalo para usar solo la incrustación nativa de Obsidian y el comando «Insertar figura».", "zh-tw": "開啟後，將圖片拖入或貼上到編輯器會開啟圖的對話方塊。關閉則僅使用 Obsidian 原生嵌入，並只能透過「插入圖」命令。", "de": "Ist dies aktiv, öffnet das Ziehen oder Einfügen eines Bildes in den Editor den Abbildungsdialog. Ausgeschaltet bleibt es bei der schlichten Einbettung von Obsidian und allein beim Befehl „Abbildung einfügen“.", "pt": "Quando ativo, arrastar ou colar uma imagem no editor abre a caixa de diálogo da figura. Desative para usar apenas a incorporação nativa do Obsidian e o comando 'Inserir figura'.", "ru": "При включении перетаскивание или вставка изображения в редактор открывает диалог рисунка. Отключите, чтобы использовать только обычное встраивание Obsidian и команду «Вставить рисунок».", "uk": "Коли ввімкнено, перетягування або вставлення зображення в редактор відкриває вікно рисунка. Вимкніть, щоб користуватися лише звичайним вбудовуванням Obsidian і командою «Вставити рисунок».", "pl": "Gdy włączone, przeciągnięcie lub wklejenie obrazu do edytora otwiera okno ryciny. Wyłącz, aby korzystać wyłącznie ze zwykłego osadzania Obsidian i polecenia „Wstaw rycinę”.", "nl": "Indien ingeschakeld opent het slepen of plakken van een afbeelding in de editor het figuurvenster. Schakel uit om alleen gewone Obsidian-inbedding en het commando 'Figuur invoegen' te gebruiken.", "tr": "Açıkken düzenleyiciye bir görsel sürükleyip bırakmak veya yapıştırmak şekil penceresini açar. Kapatırsanız yalnızca Obsidian'ın kendi gömme yöntemi ve 'Şekil ekle' komutu kullanılır.", "pt-br": "Quando ativado, arrastar ou colar uma imagem no editor abre a janela de figura. Desative para usar apenas a incorporação nativa do Obsidian e o comando 'Inserir figura'.", "cs": "Když je zapnuto, přetažení nebo vložení obrázku do editoru otevře dialog obrázku. Vypněte, chcete-li používat pouze obyčejné vkládání Obsidianu a příkaz „Vložit obrázek“.", "sk": "Keď je zapnuté, pretiahnutie alebo vloženie obrázka do editora otvorí dialóg obrázka. Vypnite, ak chcete používať iba čisté vkladanie Obsidianu a príkaz „Vložiť obrázok“.", "da": "Når slået til, åbner det at trække eller indsætte et billede i editoren figurdialogen. Slå fra for kun at bruge almindelig Obsidian-indlejring og kommandoen 'Indsæt figur'.", "ar": "عند التفعيل، يؤدي سحب صورة أو لصقها في المحرر إلى فتح نافذة الشكل. أوقف هذا الخيار لاستخدام التضمين المعتاد في Obsidian والاكتفاء بأمر «إدراج شكل».", "sr": "Када је укључено, превлачење или лепљење слике у уређивач отвара прозор за слику. Искључите да бисте користили обично Obsidian уграђивање и само наредбу „Уметни слику“.", "bn": "চালু থাকলে, সম্পাদকে ছবি টেনে আনলে বা পেস্ট করলে চিত্রের ডায়ালগ খুলবে। বন্ধ করলে শুধু Obsidian-এর সাধারণ এমবেডিং এবং 'চিত্র সন্নিবেশ করুন' কমান্ড ব্যবহৃত হবে।", "ca": "Quan està activat, arrossegar o enganxar una imatge a l’editor obre el diàleg de figura. Desactiva-ho per fer servir la incrustació normal d’Obsidian i només l’ordre «Insereix una figura».", "el": "Όταν είναι ενεργό, η μεταφορά ή επικόλληση μιας εικόνας στον επεξεργαστή ανοίγει το παράθυρο εικόνας. Απενεργοποιήστε το για να χρησιμοποιείτε μόνο την απλή ενσωμάτωση του Obsidian και την εντολή «Εισαγωγή εικόνας».", "ro": "Când este activă, tragerea sau lipirea unei imagini în editor deschide fereastra figurii. Dezactivați pentru a folosi doar încorporarea nativă Obsidian și comanda „Inserează figură”.", "sv": "När aktiverat öppnar det figurfönstret när en bild dras eller klistras in i editorn. Stäng av för att endast använda vanlig Obsidian-inbäddning och kommandot 'Infoga figur'.", "fi": "Kun asetus on päällä, kuvan raahaaminen tai liittäminen editoriin avaa kuvan muokkausikkunan. Poista käytöstä, jos haluat käyttää pelkkää Obsidianin upotusta ja vain komentoa 'Lisää kuva'.", "hu": "Ha be van kapcsolva, egy kép szerkesztőbe húzása vagy beillesztése megnyitja az ábra párbeszédablakát. Kapcsolja ki, ha a sima Obsidian-beágyazást és csak az „Ábra beszúrása” parancsot szeretné használni.", "sq": "Kur është aktive, tërheqja ose ngjitja e një imazhi në redaktues hap dritaren modale të figurës. Çaktivizojeni për të përdorur trupëzimin e thjeshtë të Obsidian-it dhe vetëm komandën 'Vendos figurë'.", "no": "Når dette er på, åpner det å dra eller lime inn et bilde i redigeringsvinduet figurdialogen. Slå av for å bruke ren Obsidian-innbygging og kun kommandoen «Sett inn figur».", "lv": "Ja ieslēgts, attēla ievilkšana vai ielīmēšana redaktorā atver attēla logu. Izslēdziet, lai izmantotu vienkāršu Obsidian iegulšanu un tikai komandu ‘Ievietot attēlu’.", "vi": "Khi bật, kéo hoặc dán ảnh vào trình soạn thảo sẽ mở hộp thoại hình. Tắt để chỉ dùng cách nhúng thuần của Obsidian và lệnh 'Chèn hình'.", "he": "כשמופעל, גרירה או הדבקה של תמונה לתוך העורך פותחת את חלון האיור. יש לכבות כדי להשתמש בהטמעה הרגילה של Obsidian ובפקודה 'הוספת איור' בלבד.", "ms": "Apabila dihidupkan, menyeret atau menampal imej ke dalam penyunting membuka tetingkap modal rajah. Matikan untuk menggunakan pembenaman biasa Obsidian dan hanya arahan 'Sisip rajah'.", "id": "Saat aktif, menyeret atau menempel gambar ke editor akan membuka dialog gambar. Matikan untuk memakai penyematan bawaan Obsidian dan hanya perintah 'Sisipkan gambar'.", "fa": "هنگام روشن بودن، کشیدن یا چسباندن تصویر در ویرایشگر، پنجرهٔ شکل را باز می‌کند. برای استفاده از جای‌گذاری سادهٔ Obsidian و تنها فرمان «درج شکل»، آن را خاموش کنید.", "be": "Калі ўключана, перацягванне або ўстаўка відарыса ў рэдактар адкрывае акно малюнка. Выключыце, каб карыстацца толькі звычайным убудаваннем Obsidian і камандай «Уставіць малюнак».", "ne": "अन गरिएमा, सम्पादकमा छवि तान्दा वा पेस्ट गर्दा फिगर मोडल खुल्छ। बन्द गरे शुद्ध Obsidian एम्बेडिङ र केवल 'फिगर घुसाउनुहोस्' आदेश प्रयोग हुन्छ।", "th": "เมื่อเปิดใช้งาน การลากหรือวางภาพลงในตัวแก้ไขจะเปิดหน้าต่างภาพประกอบขึ้นมา ปิดใช้งานเพื่อใช้การฝังแบบปกติของ Obsidian และใช้เฉพาะคำสั่ง 'แทรกภาพประกอบ' เท่านั้น", "uz": "Yoqilganda, tahrirlovchiga rasm tortib tashlash yoki joylashtirish rasm oynasini ochadi. Oddiy Obsidian ichiga joylashtirishdan va faqat 'Rasm kiritish' buyrug'idan foydalanish uchun o'chiring.", "am": "ሲበራ፣ ወደ አርታዒው ምስል መጎተት ወይም መለጠፍ የስዕል መስኮት ይከፍታል። ለማጥፋት፣ ተራ የObsidian ማካተትን እና «ስዕል አስገባ» የሚለውን ትእዛዝ ብቻ ይጠቀሙ።", "sa": "यदा सक्रियं तदा सम्पादके चित्रस्य कर्षणं संश्लेषणं वा चित्र-विधानं (modal) उद्घाटयति। केवलम् साधारण-Obsidian-अन्तर्ग्रथनं तथा 'चित्रसन्निवेशः' आदेशः एव उपयोक्तुं निष्क्रियं कुर्यात्।", "ga": "Nuair atá sé ar siúl, osclaíonn tarraingt nó greamú íomhá isteach san eagarthóir modhlann an fhigiúir. Múch é chun leabú simplí Obsidian agus an t-ordú 'Ionsáigh figiúr' amháin a úsáid.", "ka": "ჩართვისას რედაქტორში სურათის გადათრევა ან ჩასმა ხსნის ფიგურის ფანჯარას. გამორთეთ, რომ გამოიყენოთ მხოლოდ Obsidian-ის ჩვეულებრივი ჩაშენება და ბრძანება „ფიგურის ჩასმა“.", "kh": "នៅពេលបើក ការអូស ឬបិទភ្ជាប់រូបភាពទៅក្នុងកម្មវិធីនិពន្ធនឹងបើកប្រអប់រូបភាព។ បិទដើម្បីប្រើតែការបង្កប់ធម្មតារបស់ Obsidian និងពាក្យបញ្ជា «Insert figure» ប៉ុណ្ណោះ។" },
  "Figure label prefix": { "zh": "图标签前缀", "ja": "図ラベルの接頭辞", "ko": "그림 라벨 접두사", "fr": "Préfixe d'étiquette de figure", "it": "Prefisso dell'etichetta della figura", "es": "Prefijo de la etiqueta de figura", "zh-tw": "圖標籤前綴", "de": "Präfix der Abbildungsbezeichnung", "pt": "Prefixo do rótulo da figura", "ru": "Префикс подписи рисунка", "uk": "Префікс підпису рисунка", "pl": "Przedrostek etykiety ryciny", "nl": "Voorvoegsel figuurlabel", "tr": "Şekil etiketi öneki", "pt-br": "Prefixo do rótulo da figura", "cs": "Předpona popisku obrázku", "sk": "Predpona označenia obrázka", "da": "Præfiks for figuretiket", "ar": "بادئة تسمية الشكل", "sr": "Префикс ознаке слике", "bn": "চিত্র-লেবেলের প্রিফিক্স", "ca": "Prefix de l’etiqueta de figura", "el": "Πρόθεμα ετικέτας εικόνας", "ro": "Prefixul etichetei figurii", "sv": "Prefix för figuretikett", "fi": "Kuvan otsikon etuliite", "hu": "Ábrafelirat-előtag", "sq": "Parashtesa e etiketës së figurës", "no": "Prefiks for figuretikett", "lv": "Attēla apzīmējuma prefikss", "vi": "Tiền tố nhãn hình", "he": "קידומת תווית האיור", "ms": "Awalan label rajah", "id": "Awalan label gambar", "fa": "پیشوند برچسب شکل", "be": "Прэфікс подпісу малюнка", "ne": "फिगर लेबल उपसर्ग", "th": "คำนำหน้าป้ายชื่อภาพประกอบ", "uz": "Rasm yorlig'i prefiksi", "am": "የስዕል መለያ ቅድመ-ቅጥያ", "sa": "चित्रसंज्ञा-पूर्वप्रत्ययः", "ga": "Réimír lipéid figiúir", "ka": "ფიგურის ნიშნულის პრეფიქსი", "kh": "បុព្វបទស្លាកសញ្ញារូបភាព" },
  "Prefix shown before the number in margin-figure captions, e.g. 'Fig.' → 'Fig. 1.'": { "zh": "边栏图注中显示在编号前的前缀，例如 'Fig.' → 'Fig. 1.'", "ja": "余白図のキャプションで番号の前に表示する接頭辞。例：'Fig.' → 'Fig. 1.'", "ko": "여백 그림 캡션에서 번호 앞에 표시되는 접두사, 예: 'Fig.' → 'Fig. 1.'", "fr": "Préfixe affiché avant le numéro dans les légendes de figures en marge, par ex. 'Fig.' → 'Fig. 1.'", "it": "Prefisso mostrato prima del numero nelle didascalie delle figure a margine, ad es. 'Fig.' → 'Fig. 1.'", "es": "Prefijo mostrado antes del número en las leyendas de las figuras al margen, p. ej. 'Fig.' → 'Fig. 1.'", "zh-tw": "邊欄圖注中顯示在編號前的字首，例如 'Fig.' → 'Fig. 1.'", "de": "Präfix, das in den Bildunterschriften von Randabbildungen vor der Nummer steht, z. B. 'Fig.' → 'Fig. 1.'", "pt": "Prefixo apresentado antes do número nas legendas de figuras de margem, por exemplo 'Fig.' → 'Fig. 1.'", "ru": "Префикс, показываемый перед номером в подписях к рисункам на полях, например 'Fig.' → 'Fig. 1.'", "uk": "Префікс, що показується перед номером у підписах рисунків на полях, наприклад 'Fig.' → 'Fig. 1.'", "pl": "Przedrostek wyświetlany przed numerem w podpisach rycin na marginesie, np. „Fig.” → „Fig. 1.”", "nl": "Voorvoegsel dat vóór het nummer in bijschriften van margefiguren verschijnt, bijv. 'Fig.' → 'Fig. 1.'", "tr": "Marj şekli resim yazılarında numaradan önce gösterilen önek, örn. 'Fig.' → 'Fig. 1.'", "pt-br": "Prefixo exibido antes do número nas legendas de figuras de margem, por exemplo 'Fig.' → 'Fig. 1.'", "cs": "Předpona zobrazená před číslem v popiscích okrajových obrázků, např. 'Fig.' → 'Fig. 1.'", "sk": "Predpona zobrazená pred číslom v popisoch obrázkov na okraji, napr. 'Fig.' → 'Fig. 1.'", "da": "Præfiks vist før nummeret i billedtekster til margenfigurer, fx 'Fig.' → 'Fig. 1.'", "ar": "البادئة الظاهرة قبل الرقم في تعليقات الأشكال الهامشية، مثل 'Fig.' → 'Fig. 1.'", "sr": "Префикс приказан испред броја у легендама слика на маргини, нпр. 'Fig.' → 'Fig. 1.'", "bn": "মার্জিন-চিত্রের ক্যাপশনে নম্বরের আগে দেখানো প্রিফিক্স, যেমন 'Fig.' → 'Fig. 1.'", "ca": "Prefix que es mostra abans del número als peus de figura al marge, p. ex. «Fig.» → «Fig. 1.»", "el": "Πρόθεμα που εμφανίζεται πριν από τον αριθμό στις λεζάντες εικόνων περιθωρίου, π.χ. 'Fig.' → 'Fig. 1.'", "ro": "Prefixul afișat înaintea numărului în legendele figurilor din margine, de ex. 'Fig.' → 'Fig. 1.'", "sv": "Prefix som visas före numret i bildtexter för marginalfigurer, t.ex. 'Fig.' → 'Fig. 1.'", "fi": "Etuliite, joka näytetään numeron edellä marginaalikuvien kuvateksteissä, esim. 'Fig.' → 'Fig. 1.'", "hu": "A lapszéli ábrák képaláírásában a szám előtt megjelenő előtag, pl. 'Fig.' → 'Fig. 1.'", "sq": "Parashtesa e shfaqur para numrit në legjendat e figurave në margjinë, p.sh. 'Fig.' → 'Fig. 1.'", "no": "Prefiks vist foran nummeret i bildetekster for margfigurer, f.eks. 'Fig.' → 'Fig. 1.'", "lv": "Prefikss, kas malas attēlu parakstos tiek rādīts pirms numura, piem., ‘Fig.’ → ‘Fig. 1.’", "vi": "Tiền tố hiển thị trước số trong chú thích hình lề, ví dụ 'Fig.' → 'Fig. 1.'", "he": "הקידומת המוצגת לפני המספר בכיתובי איורי שוליים, למשל 'Fig.' ← 'Fig. 1.'", "ms": "Awalan yang dipaparkan sebelum nombor dalam kapsyen rajah pinggir, cth. 'Fig.' → 'Fig. 1.'", "id": "Awalan yang ditampilkan sebelum nomor pada keterangan gambar pinggir, misalnya 'Fig.' → 'Fig. 1.'", "fa": "پیشوندی که پیش از شماره در شرح تصویرهای حاشیه نمایش داده می‌شود، مثلاً 'Fig.' → 'Fig. 1.'", "be": "Прэфікс, які паказваецца перад нумарам у подпісах малюнкаў на палях, напрыклад 'Fig.' → 'Fig. 1.'", "ne": "सीमान्त-फिगर क्याप्सनमा नम्बरअघि देखिने उपसर्ग, जस्तै 'Fig.' → 'Fig. 1.'", "th": "คำนำหน้าที่แสดงก่อนหมายเลขในคำบรรยายภาพประกอบริมขอบ เช่น 'Fig.' → 'Fig. 1.'", "uz": "Hoshiya rasm izohlarida raqamdan oldin ko'rsatiladigan prefiks, masalan 'Fig.' → 'Fig. 1.'", "am": "በኅዳግ-ስዕል መግለጫ ጽሑፎች ውስጥ ከቁጥሩ በፊት የሚታይ ቅድመ-ቅጥያ፣ ለምሳሌ 'Fig.' → 'Fig. 1.'", "sa": "सीमाचित्र-शीर्षकेषु अङ्कात् पूर्वं दर्श्यमानः पूर्वप्रत्ययः, यथा 'Fig.' → 'Fig. 1.'", "ga": "An réimír a thaispeántar roimh an uimhir i bhfoscríbhinní figiúr imill, m.sh. 'Fig.' → 'Fig. 1.'", "ka": "პრეფიქსი, რომელიც ჩნდება ნომრის წინ მინდვრის ფიგურების წარწერებში, მაგ. 'Fig.' → 'Fig. 1.'", "kh": "បុព្វបទបង្ហាញមុនលេខនៅក្នុងចំណងជើងរូបភាពរឹម ឧទាហរណ៍ 'Fig.' → 'Fig. 1.'" },
  "Image quilt output folder": { "zh": "图像拼图输出文件夹", "ja": "画像キルトの出力フォルダ", "ko": "이미지 퀼트 출력 폴더", "fr": "Dossier de sortie des mosaïques d'images", "it": "Cartella di destinazione del mosaico di immagini", "es": "Carpeta de salida del mosaico de imágenes", "zh-tw": "影像拼圖輸出資料夾", "de": "Ausgabeordner für Bildmosaike", "pt": "Pasta de saída dos mosaicos de imagens", "ru": "Папка для фотоколлажей", "uk": "Папка для збереження мозаїк зображень", "pl": "Folder wyjściowy mozaik obrazów", "nl": "Uitvoermap voor beeldquilts", "tr": "Görsel kolajı çıktı klasörü", "pt-br": "Pasta de saída do mosaico de imagens", "cs": "Výstupní složka mozaiky obrázků", "sk": "Výstupný priečinok pre mozaiku obrázkov", "da": "Outputmappe for billedquilt", "ar": "مجلد إخراج لُحمة الصور", "sr": "Излазна фасцикла за мозаике слика", "bn": "ছবির কুইল্ট আউটপুট ফোল্ডার", "ca": "Carpeta de sortida del mosaic d’imatges", "el": "Φάκελος εξόδου κολάζ εικόνων", "ro": "Folderul de ieșire pentru mozaicurile de imagini", "sv": "Utdatamapp för bildmosaik", "fi": "Kuvatilkkuiston tuloskansio", "hu": "Képmozaik kimeneti mappája", "sq": "Dosja e daljes për jorganin e imazheve", "no": "Utdatamappe for bildemosaikker", "lv": "Attēlu kolāžas izvades mape", "vi": "Thư mục xuất ảnh ghép", "he": "תיקיית הפלט של פסיפס התמונות", "ms": "Folder output kuilt imej", "id": "Folder keluaran quilt gambar", "fa": "پوشهٔ خروجی موزاییک تصویر", "be": "Папка для захавання мазаік відарысаў", "ne": "छवि क्विल्ट निर्गत फोल्डर", "th": "โฟลเดอร์ผลลัพธ์ของภาพปะติด", "uz": "Rasm kolaji chiqish jildi", "am": "የምስል ስፌት ውጤት አቃፊ", "sa": "चित्रजाल-निर्गम-सञ्चिका", "ga": "Fillteán aschuir na gcuiltí íomhánna", "ka": "სურათების მოზაიკის გამოსატანი საქაღალდე", "kh": "ថតលទ្ធផលក្បឿងរូបភាព" },
  "Vault-relative folder where generated image-quilt PNGs are saved (created if missing). Leave blank for the vault root. Default: img/quilt.": { "zh": "保存生成的图像拼图 PNG 的文件夹（相对于库根目录，不存在时自动创建）。留空则保存到库根目录。默认：img/quilt。", "ja": "生成した画像キルトの PNG を保存する、Vault からの相対フォルダ（存在しない場合は自動作成）。空欄にすると Vault のルートに保存されます。既定値：img/quilt。", "ko": "생성된 이미지 퀼트 PNG가 저장되는 볼트 기준 상대 폴더(없으면 자동 생성). 볼트 루트에 저장하려면 비워 두세요. 기본값: img/quilt.", "fr": "Dossier relatif au coffre où les PNG de mosaïques générées sont enregistrés (créé s'il n'existe pas). Laissez vide pour la racine du coffre. Par défaut : img/quilt.", "it": "Cartella relativa al vault in cui vengono salvati i PNG dei mosaici generati (creata se assente). Lascia vuoto per la radice del vault. Predefinito: img/quilt.", "es": "Carpeta relativa a la bóveda donde se guardan los PNG generados del mosaico de imágenes (se crea si no existe). Déjalo en blanco para la raíz de la bóveda. Predeterminado: img/quilt.", "zh-tw": "儲存生成的影像拼圖 PNG 的資料夾（相對於庫根目錄，不存在時自動建立）。留空則儲存到庫根目錄。預設：img/quilt。", "de": "Ordner relativ zum Vault, in dem die erzeugten Mosaik-PNGs gespeichert werden (wird angelegt, falls er fehlt). Leer lassen für die Vault-Wurzel. Standard: img/quilt.", "pt": "Pasta relativa ao cofre onde os PNG de mosaicos gerados são guardados (criada se não existir). Deixe em branco para a raiz do cofre. Predefinição: img/quilt.", "ru": "Папка (относительно хранилища), куда сохраняются созданные PNG-файлы коллажей (создаётся автоматически, если отсутствует). Оставьте пустым для корня хранилища. По умолчанию: img/quilt.", "uk": "Папка відносно сховища, куди зберігаються згенеровані PNG-мозаїки (створюється, якщо відсутня). Залиште порожнім для кореня сховища. Типово: img/quilt.", "pl": "Folder względem magazynu, w którym zapisywane są wygenerowane pliki PNG mozaik obrazów (tworzony, jeśli nie istnieje). Pozostaw puste, aby użyć katalogu głównego magazynu. Domyślnie: img/quilt.", "nl": "Map, relatief aan de kluis, waar gegenereerde beeldquilt-PNG's worden opgeslagen (wordt aangemaakt indien afwezig). Laat leeg voor de hoofdmap van de kluis. Standaard: img/quilt.", "tr": "Oluşturulan görsel kolajı PNG'lerinin kaydedildiği, kasa köküne göreli klasör (yoksa oluşturulur). Kasa kökü için boş bırakın. Varsayılan: img/quilt.", "pt-br": "Pasta relativa ao cofre onde os PNGs gerados do mosaico de imagens são salvos (criada se não existir). Deixe em branco para a raiz do cofre. Padrão: img/quilt.", "cs": "Složka relativní ke trezoru, kam se ukládají vygenerované PNG mozaiky obrázků (vytvoří se, pokud chybí). Ponechte prázdné pro kořen trezoru. Výchozí: img/quilt.", "sk": "Priečinok relatívny k trezoru, kam sa ukladajú vygenerované PNG súbory mozaiky obrázkov (ak neexistuje, vytvorí sa). Ponechajte prázdne pre koreň trezoru. Predvolené: img/quilt.", "da": "Mappe relativt til hvælvet, hvor genererede billedquilt-PNG'er gemmes (oprettes hvis den mangler). Lad stå tomt for hvælvets rod. Standard: img/quilt.", "ar": "مجلد نسبي إلى الخزنة تُحفظ فيه ملفات PNG الخاصة بلُحمة الصور المولَّدة (يُنشأ إن لم يكن موجودًا). اتركه فارغًا لاستخدام جذر الخزنة. الافتراضي: img/quilt.", "sr": "Фасцикла, релативна у односу на трезор, где се чувају генерисани PNG мозаици (прави се ако не постоји). Оставите празно за корен трезора. Подразумевано: img/quilt.", "bn": "যেখানে তৈরি হওয়া ছবির কুইল্ট PNG সংরক্ষিত হয়, ভল্টের সাপেক্ষে সেই ফোল্ডার (না থাকলে তৈরি হবে)। ভল্টের মূলে রাখতে ফাঁকা রাখুন। ডিফল্ট: img/quilt।", "ca": "Carpeta relativa al magatzem on es desen els PNG generats del mosaic d’imatges (es crea si no existeix). Deixa-ho en blanc per a l’arrel del magatzem. Per defecte: img/quilt.", "el": "Φάκελος σχετικός με το θησαυροφυλάκιο όπου αποθηκεύονται τα δημιουργούμενα PNG κολάζ εικόνων (δημιουργείται αν λείπει). Αφήστε το κενό για τη ρίζα του θησαυροφυλακίου. Προεπιλογή: img/quilt.", "ro": "Folder relativ la seif în care sunt salvate PNG-urile mozaicurilor de imagini generate (creat dacă lipsește). Lăsați necompletat pentru rădăcina seifului. Implicit: img/quilt.", "sv": "Valvrelativ mapp där genererade PNG-bildmosaiker sparas (skapas om den saknas). Lämna tom för valvets rot. Standard: img/quilt.", "fi": "Holviin suhteutettu kansio, johon luodut kuvatilkkuisto-PNG:t tallennetaan (luodaan tarvittaessa). Jätä tyhjäksi, jos haluat holvin juuren. Oletus: img/quilt.", "hu": "A tárolóhoz viszonyított mappa, ahová a létrehozott képmozaik PNG-k mentődnek (ha nem létezik, létrejön). Hagyja üresen a tároló gyökeréhez. Alapértelmezett: img/quilt.", "sq": "Dosja relative ndaj vault-it ku ruhen PNG-të e gjeneruara të jorganit të imazheve (krijohet nëse mungon). Lëreni bosh për rrënjën e vault-it. Parazgjedhje: img/quilt.", "no": "Mappe relativt til hvelvet der genererte PNG-er for bildemosaikker lagres (opprettes hvis den mangler). La stå tomt for hvelvets rot. Standard: img/quilt.", "lv": "Mape attiecībā pret krātuvi, kurā tiek saglabāti izveidotie attēlu kolāžas PNG faili (izveido, ja nav). Atstājiet tukšu, lai izmantotu krātuves sakni. Noklusējums: img/quilt.", "vi": "Thư mục tương đối trong kho lưu trữ nơi lưu các tệp PNG ảnh ghép được tạo ra (sẽ được tạo nếu chưa có). Để trống để dùng thư mục gốc của kho. Mặc định: img/quilt.", "he": "תיקייה יחסית לכספת, שבה נשמרים קובצי ה-PNG של פסיפסי התמונות שנוצרו (נוצרת אם אינה קיימת). יש להשאיר ריק לשורש הכספת. ברירת מחדל: img/quilt.", "ms": "Folder relatif kepada vault tempat PNG kuilt imej yang dijana disimpan (dicipta jika tiada). Biarkan kosong untuk root vault. Lalai: img/quilt.", "id": "Folder relatif terhadap vault tempat PNG quilt gambar yang dihasilkan disimpan (dibuat jika belum ada). Kosongkan untuk akar vault. Default: img/quilt.", "fa": "پوشه‌ای نسبت به Vault که فایل‌های PNG موزاییک تصویر تولیدشده در آن ذخیره می‌شوند (در صورت نبود، ساخته می‌شود). برای ریشهٔ Vault خالی بگذارید. پیش‌فرض: img/quilt.", "be": "Папка адносна сховішча, куды захоўваюцца згенераваныя PNG-мазаікі (ствараецца, калі адсутнічае). Пакіньце пустым для кораня сховішча. Прадвызначана: img/quilt.", "ne": "उत्पन्न गरिएका छवि-क्विल्ट PNG हरू सुरक्षित हुने भल्ट-सापेक्ष फोल्डर (नभएमा सिर्जना गरिन्छ)। भल्टको मूलका लागि खाली छोड्नुहोस्। पूर्वनिर्धारित: img/quilt।", "th": "โฟลเดอร์ (อ้างอิงจากรากของห้องนิรภัย) ที่ใช้บันทึกไฟล์ PNG ของภาพปะติดที่สร้างขึ้น (จะถูกสร้างขึ้นหากยังไม่มี) เว้นว่างไว้เพื่อบันทึกที่รากของห้องนิรภัย ค่าเริ่มต้น: img/quilt.", "uz": "Yaratilgan rasm-kolaj PNG fayllari saqlanadigan, ombor(vault)ga nisbatan jild (mavjud bo'lmasa yaratiladi). Ombor ildizi uchun bo'sh qoldiring. Standart: img/quilt.", "am": "የተፈጠሩ የምስል-ስፌት PNG ፋይሎች የሚቀመጡበት ከቮልት አንጻር ያለ አቃፊ (ከሌለ ይፈጠራል)። ለቮልት ስር ባዶ ይተውት። ነባሪ፦ img/quilt።", "sa": "यत्र निर्मिताः चित्रजाल-PNG-सञ्चयाः रक्ष्यन्ते सा भाण्डागार-सापेक्षा सञ्चिका (अविद्यमाना चेत् निर्मीयते)। भाण्डागार-मूलार्थं रिक्तं तिष्ठतु। पूर्वनिर्धारितम्: img/quilt।", "ga": "Fillteán, i gcoibhneas leis an stór, ina sábháiltear comhaid PNG na gcuiltí íomhánna a ghintear (cruthaítear é mura bhfuil sé ann). Fág folamh le haghaidh fhréamh an stóir. Réamhshocrú: img/quilt.", "ka": "საცავის მიმართ ფარდობითი საქაღალდე, სადაც ინახება გენერირებული მოზაიკის PNG ფაილები (თუ არ არსებობს, შეიქმნება). დატოვეთ ცარიელი საცავის ძირისთვის. ნაგულისხმევი: img/quilt.", "kh": "ថតដែលទាក់ទងនឹងឃ្លាំង ជាកន្លែងរក្សាទុកឯកសារ PNG របស់ក្បឿងរូបភាពដែលបានបង្កើត (នឹងបង្កើតឡើងបើគ្មាន)។ ទុកទទេសម្រាប់ឫសគល់ឃ្លាំង។ លំនាំដើម៖ img/quilt។" },
  "Figure number": { "zh": "图编号", "ja": "図番号", "ko": "그림 번호", "fr": "Numéro de figure", "it": "Numero della figura", "es": "Número de figura", "zh-tw": "圖編號", "de": "Abbildungsnummer", "pt": "Número da figura", "ru": "Номер рисунка", "uk": "Номер рисунка", "pl": "Numer ryciny", "nl": "Figuurnummer", "tr": "Şekil numarası", "pt-br": "Número da figura", "cs": "Číslo obrázku", "sk": "Číslo obrázka", "da": "Figurnummer", "ar": "رقم الشكل", "sr": "Број слике", "bn": "চিত্র নম্বর", "ca": "Número de figura", "el": "Αριθμός εικόνας", "ro": "Număr de figură", "sv": "Figurnummer", "fi": "Kuvan numero", "hu": "Ábraszám", "sq": "Numri i figurës", "no": "Figurnummer", "lv": "Attēla numurs", "vi": "Số thứ tự hình", "he": "מספר איור", "ms": "Nombor rajah", "id": "Nomor gambar", "fa": "شمارهٔ شکل", "be": "Нумар малюнка", "ne": "फिगर नम्बर", "th": "หมายเลขภาพประกอบ", "uz": "Rasm raqami", "am": "የስዕል ቁጥር", "sa": "चित्राङ्कः", "ga": "Uimhir fhigiúir", "ka": "ფიგურის ნომერი", "kh": "លេខរូបភាព" },
  "Detected figures:": { "zh": "已检测到的图：", "ja": "検出された図：", "ko": "감지된 그림:", "fr": "Figures détectées :", "it": "Figure rilevate:", "es": "Figuras detectadas:", "zh-tw": "已檢測到的圖：", "de": "Erkannte Abbildungen:", "pt": "Figuras detetadas:", "ru": "Обнаруженные рисунки:", "uk": "Виявлені рисунки:", "pl": "Wykryte ryciny:", "nl": "Gedetecteerde figuren:", "tr": "Algılanan şekiller:", "pt-br": "Figuras detectadas:", "cs": "Rozpoznané obrázky:", "sk": "Zistené obrázky:", "da": "Registrerede figurer:", "ar": "الأشكال المكتشَفة:", "sr": "Откривене слике:", "bn": "শনাক্ত হওয়া চিত্র:", "ca": "Figures detectades:", "el": "Εντοπισμένες εικόνες:", "ro": "Figuri detectate:", "sv": "Upptäckta figurer:", "fi": "Havaitut kuvat:", "hu": "Felismert ábrák:", "sq": "Figurat e zbuluara:", "no": "Oppdagede figurer:", "lv": "Atrastie attēli:", "vi": "Các hình đã phát hiện:", "he": "איורים שזוהו:", "ms": "Rajah yang dikesan:", "id": "Gambar yang terdeteksi:", "fa": "شکل‌های شناسایی‌شده:", "be": "Выяўленыя малюнкі:", "ne": "पत्ता लागेका फिगरहरू:", "th": "ภาพประกอบที่ตรวจพบ:", "uz": "Aniqlangan rasmlar:", "am": "የተገኙ ስዕሎች፦", "sa": "ज्ञातानि चित्राणि:", "ga": "Figiúir bhraite:", "ka": "აღმოჩენილი ფიგურები:", "kh": "រូបភាពដែលបានរកឃើញ៖" },
  "No figure anchors detected in this note yet.": { "zh": "本笔记中尚未检测到图锚点。", "ja": "このノートではまだ図のアンカーが検出されていません。", "ko": "이 노트에서 아직 그림 앵커를 감지하지 못했습니다.", "fr": "Aucun ancrage de figure détecté pour l'instant dans cette note.", "it": "Nessun ancoraggio di figura ancora rilevato in questa nota.", "es": "Aún no se han detectado anclas de figura en esta nota.", "zh-tw": "本筆記中尚未檢測到圖錨點。", "de": "In dieser Notiz wurden noch keine Abbildungsanker erkannt.", "pt": "Ainda não foram detetadas âncoras de figura nesta nota.", "ru": "В этой заметке пока не обнаружено якорей рисунков.", "uk": "У цій нотатці ще не виявлено якорів рисунків.", "pl": "W tej notatce nie wykryto jeszcze kotwic rycin.", "nl": "Nog geen figuurankers gedetecteerd in deze notitie.", "tr": "Bu notta henüz şekil çapası algılanmadı.", "pt-br": "Nenhuma âncora de figura detectada nesta nota ainda.", "cs": "V této poznámce zatím nebyly rozpoznány žádné kotvy obrázků.", "sk": "V tejto poznámke zatiaľ neboli zistené žiadne kotvy obrázkov.", "da": "Ingen figuranker registreret i denne note endnu.", "ar": "لم تُكتشف أي مراسي أشكال في هذه الملاحظة بعد.", "sr": "У овом белешци још нису откривена сидра слика.", "bn": "এই নোটে এখনও কোনো চিত্র-অ্যাংকর শনাক্ত হয়নি।", "ca": "Encara no s’ha detectat cap ancoratge de figura en aquesta nota.", "el": "Δεν έχουν εντοπιστεί ακόμη άγκυρες εικόνων σε αυτή τη σημείωση.", "ro": "Nu au fost detectate încă ancore de figură în această notă.", "sv": "Inga figurankare har upptäckts i den här anteckningen än.", "fi": "Tästä muistiinpanosta ei ole vielä havaittu kuvien ankkureita.", "hu": "Ebben a jegyzetben egyelőre nem található ábrahorgony.", "sq": "Nuk u zbulua ende asnjë spirancë figure në këtë shënim.", "no": "Ingen figurankere oppdaget i dette notatet ennå.", "lv": "Šajā piezīmē vēl nav atrasts neviens attēla enkurs.", "vi": "Chưa phát hiện điểm neo hình nào trong ghi chú này.", "he": "טרם זוהו עוגני איור בפתק זה.", "ms": "Belum ada sauh rajah dikesan dalam nota ini.", "id": "Belum ada jangkar gambar yang terdeteksi pada catatan ini.", "fa": "هنوز هیچ لنگر شکلی در این یادداشت شناسایی نشده است.", "be": "У гэтай нататцы пакуль не выяўлена якароў малюнкаў.", "ne": "यो नोटमा अहिलेसम्म कुनै फिगर एङ्कर पत्ता लागेको छैन।", "th": "ยังไม่พบจุดยึดภาพประกอบในโน้ตนี้", "uz": "Bu qaydda hali rasm langarlari aniqlanmadi.", "am": "በዚህ ማስታወሻ ውስጥ እስካሁን የስዕል መልህቅ አልተገኘም።", "sa": "अस्मिन् टिप्पणे अद्यापि चित्र-आधाराः न ज्ञाताः।", "ga": "Níor braitheadh aon ancaire figiúir sa nóta seo go fóill.", "ka": "ამ ჩანაწერში ჯერ არცერთი ფიგურის წამყვანი არ არის აღმოჩენილი.", "kh": "មិនទាន់មានចំណុចយោងរូបភាពត្រូវបានរកឃើញនៅក្នុងកំណត់ត្រានេះទេ។" },
  "Reference": { "zh": "引用", "ja": "参照", "ko": "참조", "fr": "Référence", "it": "Riferimento", "es": "Referencia", "zh-tw": "引用", "de": "Verweis", "pt": "Referência", "ru": "Ссылка", "uk": "Посилання", "pl": "Odwołanie", "nl": "Verwijzing", "tr": "Referans", "pt-br": "Referência", "cs": "Odkaz", "sk": "Odkaz", "da": "Henvisning", "ar": "مرجع", "sr": "Упућивање", "bn": "উল্লেখ", "ca": "Referència", "el": "Παραπομπή", "ro": "Referință", "sv": "Hänvisning", "fi": "Viite", "hu": "Hivatkozás", "sq": "Referencë", "no": "Henvisning", "lv": "Atsauce", "vi": "Tham chiếu", "he": "הפניה", "ms": "Rujukan", "id": "Rujukan", "fa": "ارجاع", "be": "Спасылка", "ne": "सन्दर्भ", "th": "การอ้างอิง", "uz": "Havola", "am": "ማጣቀሻ", "sa": "निर्देशः", "ga": "Tagairt", "ka": "მითითება", "kh": "ការយោង" },
  "This will be inserted at the cursor.": { "zh": "将插入到光标处。", "ja": "カーソル位置に挿入されます。", "ko": "커서 위치에 삽입됩니다.", "fr": "Ceci sera inséré au curseur.", "it": "Verrà inserito al cursore.", "es": "Esto se insertará en el cursor.", "zh-tw": "將插入到游標處。", "de": "Dies wird an der Cursorposition eingefügt.", "pt": "Isto será inserido no cursor.", "ru": "Это будет вставлено в позицию курсора.", "uk": "Це буде вставлено в позицію курсора.", "pl": "Zostanie to wstawione przy kursorze.", "nl": "Dit wordt bij de cursor ingevoegd.", "tr": "Bu, imleç konumuna eklenecek.", "pt-br": "Isto será inserido no cursor.", "cs": "Toto bude vloženo na pozici kurzoru.", "sk": "Toto sa vloží na miesto kurzora.", "da": "Dette indsættes ved markøren.", "ar": "سيُدرَج هذا عند المؤشر.", "sr": "Ово ће бити уметнуто на положај курсора.", "bn": "এটি কার্সারের অবস্থানে সন্নিবেশ করা হবে।", "ca": "Això s’inserirà al cursor.", "el": "Αυτό θα εισαχθεί στον δρομέα.", "ro": "Aceasta va fi inserată la cursor.", "sv": "Detta infogas vid markören.", "fi": "Tämä lisätään kohdistimen kohdalle.", "hu": "Ez kerül beszúrásra a kurzornál.", "sq": "Kjo do të vendoset te kursori.", "no": "Dette settes inn ved markøren.", "lv": "Tas tiks ievietots pie kursora.", "vi": "Nội dung này sẽ được chèn tại con trỏ.", "he": "זה יוכנס בסמן.", "ms": "Ini akan disisipkan pada kursor.", "id": "Ini akan disisipkan di kursor.", "fa": "این مورد در مکان‌نما درج خواهد شد.", "be": "Гэта будзе ўстаўлена ў пазіцыю курсора.", "ne": "यो कर्सरमा घुसाइनेछ।", "th": "สิ่งนี้จะถูกแทรกที่ตำแหน่งเคอร์เซอร์", "uz": "Bu kursor turgan joyga kiritiladi.", "am": "ይህ በጠቋሚው ቦታ ይገባል።", "sa": "इदं कर्सर-स्थाने सन्निवेशितं भविष्यति।", "ga": "Ionsáfar é seo ag an gcúrsóir.", "ka": "ეს ჩაისმება კურსორთან.", "kh": "នេះនឹងត្រូវបានបញ្ចូលត្រង់ទស្សន៍ទ្រនិច។" },
  "Insert reference": { "zh": "插入引用", "ja": "参照を挿入", "ko": "참조 삽입", "fr": "Insérer la référence", "it": "Inserisci riferimento", "es": "Insertar referencia", "zh-tw": "插入引用", "de": "Verweis einfügen", "pt": "Inserir referência", "ru": "Вставить ссылку", "uk": "Вставити посилання", "pl": "Wstaw odwołanie", "nl": "Verwijzing invoegen", "tr": "Referans ekle", "pt-br": "Inserir referência", "cs": "Vložit odkaz", "sk": "Vložiť odkaz", "da": "Indsæt henvisning", "ar": "إدراج المرجع", "sr": "Уметни упућивање", "bn": "উল্লেখ সন্নিবেশ করুন", "ca": "Insereix la referència", "el": "Εισαγωγή παραπομπής", "ro": "Inserează referință", "sv": "Infoga hänvisning", "fi": "Lisää viite", "hu": "Hivatkozás beszúrása", "sq": "Vendos referencë", "no": "Sett inn henvisning", "lv": "Ievietot atsauci", "vi": "Chèn tham chiếu", "he": "הוספת הפניה", "ms": "Sisip rujukan", "id": "Sisipkan rujukan", "fa": "درج ارجاع", "be": "Уставіць спасылку", "ne": "सन्दर्भ घुसाउनुहोस्", "th": "แทรกการอ้างอิง", "uz": "Havolani kiritish", "am": "ማጣቀሻ አስገባ", "sa": "निर्देशसन्निवेशः", "ga": "Ionsáigh tagairt", "ka": "მითითების ჩასმა", "kh": "បញ្ចូលការយោង" },
  "Edit Tufte figure": { "zh": "编辑 Tufte 图", "ja": "Tufte 図を編集", "ko": "Tufte 그림 편집", "fr": "Modifier la figure Tufte", "it": "Modifica figura Tufte", "es": "Editar figura Tufte", "zh-tw": "編輯 Tufte 圖", "de": "Tufte-Abbildung bearbeiten", "pt": "Editar figura Tufte", "ru": "Редактировать рисунок Tufte", "uk": "Редагувати рисунок Tufte", "pl": "Edytuj rycinę Tufte", "nl": "Tufte-figuur bewerken", "tr": "Tufte şeklini düzenle", "pt-br": "Editar figura Tufte", "cs": "Upravit obrázek Tufte", "sk": "Upraviť obrázok Tufte", "da": "Rediger Tufte-figur", "ar": "تحرير شكل Tufte", "sr": "Уреди Tufte слику", "bn": "Tufte চিত্র সম্পাদনা করুন", "ca": "Edita la figura Tufte", "el": "Επεξεργασία εικόνας Tufte", "ro": "Editează figura Tufte", "sv": "Redigera Tufte-figur", "fi": "Muokkaa Tufte-kuvaa", "hu": "Tufte-ábra szerkesztése", "sq": "Redakto figurën Tufte", "no": "Rediger Tufte-figur", "lv": "Rediģēt Tufte attēlu", "vi": "Sửa hình Tufte", "he": "עריכת איור Tufte", "ms": "Sunting rajah Tufte", "id": "Sunting gambar Tufte", "fa": "ویرایش شکل Tufte", "be": "Рэдагаваць малюнак Tufte", "ne": "Tufte फिगर सम्पादन गर्नुहोस्", "th": "แก้ไขภาพประกอบ Tufte", "uz": "Tufte rasmini tahrirlash", "am": "የTufte ስዕል አርትዕ", "sa": "Tufte-चित्रसम्पादनम्", "ga": "Cuir figiúr Tufte in eagar", "ka": "Tufte ფიგურის რედაქტირება", "kh": "កែសម្រួលរូបភាព Tufte" },
  "Insert Tufte figure": { "zh": "插入 Tufte 图", "ja": "Tufte 図を挿入", "ko": "Tufte 그림 삽입", "fr": "Insérer une figure Tufte", "it": "Inserisci figura Tufte", "es": "Insertar figura Tufte", "zh-tw": "插入 Tufte 圖", "de": "Tufte-Abbildung einfügen", "pt": "Inserir figura Tufte", "ru": "Вставить рисунок Tufte", "uk": "Вставити рисунок Tufte", "pl": "Wstaw rycinę Tufte", "nl": "Tufte-figuur invoegen", "tr": "Tufte şekli ekle", "pt-br": "Inserir figura Tufte", "cs": "Vložit obrázek Tufte", "sk": "Vložiť obrázok Tufte", "da": "Indsæt Tufte-figur", "ar": "إدراج شكل Tufte", "sr": "Уметни Tufte слику", "bn": "Tufte চিত্র সন্নিবেশ করুন", "ca": "Insereix una figura Tufte", "el": "Εισαγωγή εικόνας Tufte", "ro": "Inserează figură Tufte", "sv": "Infoga Tufte-figur", "fi": "Lisää Tufte-kuva", "hu": "Tufte-ábra beszúrása", "sq": "Vendos figurë Tufte", "no": "Sett inn Tufte-figur", "lv": "Ievietot Tufte attēlu", "vi": "Chèn hình Tufte", "he": "הוספת איור Tufte", "ms": "Sisip rajah Tufte", "id": "Sisipkan gambar Tufte", "fa": "درج شکل Tufte", "be": "Уставіць малюнак Tufte", "ne": "Tufte फिगर घुसाउनुहोस्", "th": "แทรกภาพประกอบ Tufte", "uz": "Tufte rasmini kiritish", "am": "የTufte ስዕል አስገባ", "sa": "Tufte-चित्रसन्निवेशः", "ga": "Ionsáigh figiúr Tufte", "ka": "Tufte ფიგურის ჩასმა", "kh": "បញ្ចូលរូបភាព Tufte" },
  "Basic": { "zh": "基础", "ja": "基本", "ko": "기본", "fr": "Basique", "it": "Base", "es": "Básico", "zh-tw": "基礎", "de": "Einfach", "pt": "Básico", "ru": "Основное", "uk": "Базові", "pl": "Podstawowe", "nl": "Basis", "tr": "Temel", "pt-br": "Básico", "cs": "Základní", "sk": "Základné", "da": "Grundlæggende", "ar": "أساسي", "sr": "Основно", "bn": "বেসিক", "ca": "Bàsic", "el": "Βασικό", "ro": "De bază", "sv": "Enkel", "fi": "Perus", "hu": "Alap", "sq": "Bazë", "no": "Grunnleggende", "lv": "Pamata", "vi": "Cơ bản", "he": "בסיסי", "ms": "Asas", "id": "Dasar", "fa": "پایه", "be": "Базавыя", "ne": "आधारभूत", "th": "พื้นฐาน", "uz": "Asosiy", "am": "መሠረታዊ", "sa": "मौलिकम्", "ga": "Bunúsach", "ka": "ძირითადი", "kh": "មូលដ្ឋាន" },
  "Multiple images": { "zh": "多图", "ja": "複数画像", "ko": "여러 이미지", "fr": "Images multiples", "it": "Più immagini", "es": "Varias imágenes", "zh-tw": "多圖", "de": "Mehrere Bilder", "pt": "Várias imagens", "ru": "Несколько изображений", "uk": "Кілька зображень", "pl": "Wiele obrazów", "nl": "Meerdere afbeeldingen", "tr": "Birden çok görsel", "pt-br": "Múltiplas imagens", "cs": "Více obrázků", "sk": "Viacero obrázkov", "da": "Flere billeder", "ar": "صور متعددة", "sr": "Више слика", "bn": "একাধিক ছবি", "ca": "Diverses imatges", "el": "Πολλαπλές εικόνες", "ro": "Imagini multiple", "sv": "Flera bilder", "fi": "Useita kuvia", "hu": "Több kép", "sq": "Shumë imazhe", "no": "Flere bilder", "lv": "Vairāki attēli", "vi": "Nhiều ảnh", "he": "מספר תמונות", "ms": "Pelbagai imej", "id": "Beberapa gambar", "fa": "چند تصویر", "be": "Некалькі відарысаў", "ne": "बहु छविहरू", "th": "หลายภาพ", "uz": "Bir nechta rasm", "am": "ብዙ ምስሎች", "sa": "बहुचित्राणि", "ga": "Il-íomhánna", "ka": "რამდენიმე სურათი", "kh": "រូបភាពច្រើន" },
  "Image quilt": { "zh": "图像拼图", "ja": "画像キルト", "ko": "이미지 퀼트", "fr": "Mosaïque d'images", "it": "Mosaico di immagini", "es": "Mosaico de imágenes", "zh-tw": "影像拼圖", "de": "Bildmosaik", "pt": "Mosaico de imagens", "ru": "Фотоколлаж", "uk": "Мозаїка зображень", "pl": "Mozaika obrazów", "nl": "Beeldquilt", "tr": "Görsel kolajı", "pt-br": "Mosaico de imagens", "cs": "Mozaika obrázků", "sk": "Mozaika obrázkov", "da": "Billedquilt", "ar": "لُحمة صور", "sr": "Мозаик слика", "bn": "ছবির কুইল্ট", "ca": "Mosaic d’imatges", "el": "Κολάζ εικόνων", "ro": "Mozaic de imagini", "sv": "Bildmosaik", "fi": "Kuvatilkkuisto", "hu": "Képmozaik", "sq": "Jorgan imazhesh", "no": "Bildemosaikk", "lv": "Attēlu kolāža", "vi": "Ảnh ghép", "he": "פסיפס תמונות", "ms": "Kuilt imej", "id": "Quilt gambar", "fa": "موزاییک تصویر", "be": "Мазаіка відарысаў", "ne": "छवि क्विल्ट", "th": "ภาพปะติด", "uz": "Rasm kolaji", "am": "የምስል ስፌት", "sa": "चित्रजालम्", "ga": "Cuilt íomhánna", "ka": "სურათების მოზაიკა", "kh": "ក្បឿងរូបភាព" },
  "Image link": { "zh": "图片链接", "ja": "画像リンク", "ko": "이미지 링크", "fr": "Lien de l'image", "it": "Collegamento all'immagine", "es": "Enlace de imagen", "zh-tw": "圖片連結", "de": "Bildlink", "pt": "Ligação da imagem", "ru": "Ссылка на изображение", "uk": "Посилання на зображення", "pl": "Odnośnik do obrazu", "nl": "Afbeeldingslink", "tr": "Görsel bağlantısı", "pt-br": "Link da imagem", "cs": "Odkaz na obrázek", "sk": "Odkaz na obrázok", "da": "Billedlink", "ar": "رابط الصورة", "sr": "Веза ка слици", "bn": "ছবির লিংক", "ca": "Enllaç d’imatge", "el": "Σύνδεσμος εικόνας", "ro": "Legătura imaginii", "sv": "Bildlänk", "fi": "Kuvalinkki", "hu": "Képhivatkozás", "sq": "Lidhje imazhi", "no": "Bildelenke", "lv": "Attēla saite", "vi": "Liên kết ảnh", "he": "קישור תמונה", "ms": "Pautan imej", "id": "Tautan gambar", "fa": "پیوند تصویر", "be": "Спасылка на відарыс", "ne": "छवि लिङ्क", "th": "ลิงก์ภาพ", "uz": "Rasm havolasi", "am": "የምስል አገናኝ", "sa": "चित्रसम्बन्धः", "ga": "Nasc íomhá", "ka": "სურათის ბმული", "kh": "តំណរូបភាព" },
  "The embed inserted into the figure.": { "zh": "插入到图中的嵌入代码。", "ja": "図に挿入される埋め込みコード。", "ko": "그림에 삽입되는 임베드 코드입니다.", "fr": "Le code d'intégration inséré dans la figure.", "it": "L'incorporamento inserito nella figura.", "es": "La incrustación insertada en la figura.", "zh-tw": "插入到圖中的嵌入程式碼。", "de": "Die Einbettung, die in die Abbildung eingesetzt wird.", "pt": "A incorporação inserida na figura.", "ru": "Встраиваемый код, вставляемый в рисунок.", "uk": "Вбудований код, що вставляється в рисунок.", "pl": "Osadzenie wstawiane do ryciny.", "nl": "De inbedding die in de figuur wordt ingevoegd.", "tr": "Şekle eklenen gömme kodu.", "pt-br": "O código de incorporação inserido na figura.", "cs": "Vložení vsazené do obrázku.", "sk": "Vloženie vložené do obrázka.", "da": "Indlejringen indsat i figuren.", "ar": "التضمين المُدرَج داخل الشكل.", "sr": "Уграђени садржај уметнут у слику.", "bn": "চিত্রে সন্নিবেশিত এমবেড।", "ca": "La incrustació inserida a la figura.", "el": "Η ενσωμάτωση που εισάγεται στην εικόνα.", "ro": "Codul de încorporare inserat în figură.", "sv": "Inbäddningen som infogas i figuren.", "fi": "Kuvaan lisätty upotus.", "hu": "Az ábrába beszúrt beágyazás.", "sq": "Trupëzimi i vendosur në figurë.", "no": "Innbyggingen som settes inn i figuren.", "lv": "Iegultne, kas tiek ievietota attēlā.", "vi": "Mã nhúng được chèn vào hình.", "he": "ההטמעה המוכנסת לאיור.", "ms": "Pembenaman yang disisipkan ke dalam rajah.", "id": "Sematan yang disisipkan ke dalam gambar.", "fa": "کد جای‌گذاری‌شده در شکل.", "be": "Убудаваны код, які ўстаўляецца ў малюнак.", "ne": "फिगरमा घुसाइने एम्बेड।", "th": "โค้ดฝังที่จะแทรกลงในภาพประกอบ", "uz": "Rasmga kiritilgan joylashtirma.", "am": "ወደ ስዕሉ የገባው ማካተት።", "sa": "चित्रे सन्निवेशितम् अन्तर्ग्रथनम्।", "ga": "An leabú a ionsáitear sa fhigiúr.", "ka": "ფიგურაში ჩასმული ჩაშენება.", "kh": "ការបង្កប់ដែលបញ្ចូលទៅក្នុងរូបភាព។" },
  "Display": { "zh": "显示方式", "ja": "表示形式", "ko": "표시 방식", "fr": "Affichage", "it": "Visualizzazione", "es": "Presentación", "zh-tw": "顯示方式", "de": "Darstellung", "pt": "Disposição", "ru": "Отображение", "uk": "Відображення", "pl": "Sposób wyświetlania", "nl": "Weergave", "tr": "Görünüm", "pt-br": "Exibição", "cs": "Zobrazení", "sk": "Zobrazenie", "da": "Visning", "ar": "طريقة العرض", "sr": "Приказ", "bn": "প্রদর্শন", "ca": "Visualització", "el": "Εμφάνιση", "ro": "Afișare", "sv": "Visning", "fi": "Näyttötapa", "hu": "Megjelenítés", "sq": "Shfaqja", "no": "Visning", "lv": "Attēlojums", "vi": "Cách hiển thị", "he": "תצוגה", "ms": "Paparan", "id": "Tampilan", "fa": "نمایش", "be": "Адлюстраванне", "ne": "प्रदर्शन", "th": "การแสดงผล", "uz": "Ko'rinish", "am": "አቀራረብ", "sa": "प्रदर्शनम्", "ga": "Taispeáint", "ka": "ჩვენება", "kh": "ការបង្ហាញ" },
  "Default — image in column, caption in margin": { "zh": "默认 — 图片在正文栏，图注在边栏", "ja": "既定 — 本文カラムに画像、余白にキャプション", "ko": "기본 — 본문 열에 이미지, 여백에 캡션", "fr": "Par défaut — image dans la colonne, légende en marge", "it": "Predefinito — immagine nella colonna, didascalia a margine", "es": "Predeterminado — imagen en la columna, leyenda al margen", "zh-tw": "預設 — 圖片在正文欄，圖注在邊欄", "de": "Standard – Bild in der Spalte, Bildunterschrift am Rand", "pt": "Predefinição — imagem na coluna, legenda na margem", "ru": "По умолчанию — изображение в колонке, подпись на полях", "uk": "Типово — зображення в колонці, підпис на полях", "pl": "Domyślnie — obraz w kolumnie, podpis na marginesie", "nl": "Standaard — afbeelding in kolom, bijschrift in marge", "tr": "Varsayılan — görsel sütunda, resim yazısı marjda", "pt-br": "Padrão — imagem na coluna, legenda na margem", "cs": "Výchozí — obrázek ve sloupci, popisek na okraji", "sk": "Predvolené — obrázok v stĺpci, popis na okraji", "da": "Standard — billede i spalten, billedtekst i margenen", "ar": "الافتراضي — الصورة في العمود، والتعليق التوضيحي في الهامش", "sr": "Подразумевано — слика у колони, легенда на маргини", "bn": "ডিফল্ট — ছবি কলামে, ক্যাপশন মার্জিনে", "ca": "Per defecte — imatge a la columna, peu de figura al marge", "el": "Προεπιλογή — η εικόνα στη στήλη, η λεζάντα στο περιθώριο", "ro": "Implicit — imaginea în coloană, legenda în margine", "sv": "Standard — bild i spalten, bildtext i marginalen", "fi": "Oletus — kuva palstassa, kuvateksti marginaalissa", "hu": "Alapértelmezett — a kép a hasábban, a képaláírás a lapszélen", "sq": "Parazgjedhje — imazhi në kolonë, legjenda në margjinë", "no": "Standard — bilde i spalten, bildetekst i margen", "lv": "Noklusējums — attēls slejā, paraksts malā", "vi": "Mặc định — ảnh trong cột chính, chú thích ở lề", "he": "ברירת מחדל — התמונה בעמודה, הכיתוב בשוליים", "ms": "Lalai — imej dalam lajur, kapsyen di pinggir", "id": "Default — gambar di kolom, keterangan di pinggir", "fa": "پیش‌فرض — تصویر در ستون، شرح تصویر در حاشیه", "be": "Прадвызначана — відарыс у калонцы, подпіс на палях", "ne": "पूर्वनिर्धारित — स्तम्भमा छवि, सीमान्तमा क्याप्सन", "th": "ค่าเริ่มต้น — ภาพอยู่ในคอลัมน์เนื้อหา คำบรรยายอยู่ริมขอบ", "uz": "Standart — rasm ustunda, izoh hoshiyada", "am": "ነባሪ — ምስል በአምድ ውስጥ፣ መግለጫ ጽሑፍ በኅዳግ ውስጥ", "sa": "पूर्वनिर्धारितम् — स्तम्भे चित्रं, सीमायां शीर्षकम्", "ga": "Réamhshocraithe — íomhá sa cholún, foscríbhinn san imeall", "ka": "ნაგულისხმევი — სურათი სვეტში, წარწერა მინდორზე", "kh": "លំនាំដើម — រូបភាពនៅក្នុងជួរឈរ ចំណងជើងនៅរឹម" },
  "Full-width — image spans column + margin": { "zh": "通栏 — 图片横跨正文栏与边栏", "ja": "全幅 — 画像が本文カラムと余白にまたがる", "ko": "전체 폭 — 이미지가 본문 열과 여백을 가로지름", "fr": "Pleine largeur — l'image s'étend sur la colonne et la marge", "it": "Larghezza piena — l'immagine copre colonna e margine", "es": "Ancho completo — la imagen ocupa columna y margen", "zh-tw": "通欄 — 圖片橫跨正文欄與邊欄", "de": "Volle Breite – Bild über Spalte und Rand", "pt": "Largura total — a imagem ocupa coluna + margem", "ru": "На всю ширину — изображение занимает колонку и поля", "uk": "На всю ширину — зображення охоплює колонку та поля", "pl": "Pełna szerokość — obraz obejmuje kolumnę i margines", "nl": "Volledige breedte — afbeelding beslaat kolom + marge", "tr": "Tam genişlik — görsel sütun + marjı kaplar", "pt-br": "Largura total — imagem ocupa coluna + margem", "cs": "Přes celou šířku — obrázek se rozpíná přes sloupec i okraj", "sk": "Na celú šírku — obrázok siaha cez stĺpec aj okraj", "da": "Fuld bredde — billedet spænder over spalte og margen", "ar": "بعرض كامل — تمتد الصورة عبر العمود والهامش", "sr": "Пуна ширина — слика заузима колону и маргину", "bn": "পূর্ণ-প্রস্থ — ছবি কলাম ও মার্জিন জুড়ে বিস্তৃত", "ca": "Amplada completa — la imatge ocupa la columna i el marge", "el": "Πλήρες πλάτος — η εικόνα εκτείνεται σε στήλη και περιθώριο", "ro": "Lățime completă — imaginea se întinde pe coloană + margine", "sv": "Full bredd — bilden sträcker sig över spalt + marginal", "fi": "Koko leveys — kuva ulottuu palstan ja marginaalin yli", "hu": "Teljes szélesség — a kép átfogja a hasábot és a lapszélt", "sq": "Gjerësi e plotë — imazhi shtrihet në kolonë + margjinë", "no": "Full bredde — bildet spenner over spalte + marg", "lv": "Pilnā platumā — attēls aizņem sleju un malu", "vi": "Toàn chiều rộng — ảnh trải rộng qua cột chính và lề", "he": "רוחב מלא — התמונה משתרעת על העמודה והשוליים", "ms": "Lebar penuh — imej merentasi lajur + pinggir", "id": "Lebar penuh — gambar membentang kolom + pinggir", "fa": "تمام‌عرض — تصویر بر ستون و حاشیه گسترده می‌شود", "be": "На ўсю шырыню — відарыс ахоплівае калонку і палі", "ne": "पूर्ण-चौडाइ — छविले स्तम्भ + सीमान्त दुवैमा फैलिन्छ", "th": "เต็มความกว้าง — ภาพคร่อมทั้งคอลัมน์เนื้อหาและริมขอบ", "uz": "To'liq kenglik — rasm ustun + hoshiyani egallaydi", "am": "ሙሉ-ስፋት — ምስሉ አምድ + ኅዳግን ይሸፍናል", "sa": "पूर्णविस्तारः — चित्रं स्तम्भं सीमां च व्याप्नोति", "ga": "Lánleithead — síneann an íomhá thar an gcolún + an t-imeall", "ka": "სრული სიგანე — სურათი მოიცავს სვეტსაც და მინდორსაც", "kh": "ពេញទទឹង — រូបភាពលាតសន្ធឹងលើជួរឈរ + រឹម" },
  "Margin figure — [!figure-margin]": { "zh": "边栏图 — [!figure-margin]", "ja": "余白図 — [!figure-margin]", "ko": "여백 그림 — [!figure-margin]", "fr": "Figure en marge — [!figure-margin]", "it": "Figura a margine — [!figure-margin]", "es": "Figura al margen — [!figure-margin]", "zh-tw": "邊欄圖 — [!figure-margin]", "de": "Randabbildung – [!figure-margin]", "pt": "Figura de margem — [!figure-margin]", "ru": "Рисунок на полях — [!figure-margin]", "uk": "Рисунок на полях — [!figure-margin]", "pl": "Rycina na marginesie — [!figure-margin]", "nl": "Margefiguur — [!figure-margin]", "tr": "Marj şekli — [!figure-margin]", "pt-br": "Figura de margem — [!figure-margin]", "cs": "Okrajový obrázek — [!figure-margin]", "sk": "Obrázok na okraji — [!figure-margin]", "da": "Margenfigur — [!figure-margin]", "ar": "شكل هامشي — [!figure-margin]", "sr": "Слика на маргини — [!figure-margin]", "bn": "মার্জিন চিত্র — [!figure-margin]", "ca": "Figura al marge — [!figure-margin]", "el": "Εικόνα περιθωρίου — [!figure-margin]", "ro": "Figură de margine — [!figure-margin]", "sv": "Marginalfigur — [!figure-margin]", "fi": "Marginaalikuva — [!figure-margin]", "hu": "Lapszéli ábra — [!figure-margin]", "sq": "Figurë në margjinë — [!figure-margin]", "no": "Margfigur — [!figure-margin]", "lv": "Malas attēls — [!figure-margin]", "vi": "Hình lề — [!figure-margin]", "he": "איור שוליים — [!figure-margin]", "ms": "Rajah pinggir — [!figure-margin]", "id": "Gambar pinggir — [!figure-margin]", "fa": "شکل حاشیه‌ای — [!figure-margin]", "be": "Малюнак на палях — [!figure-margin]", "ne": "सीमान्त फिगर — [!figure-margin]", "th": "ภาพประกอบริมขอบ — [!figure-margin]", "uz": "Hoshiya rasmi — [!figure-margin]", "am": "የኅዳግ ስዕል — [!figure-margin]", "sa": "सीमाचित्रम् — [!figure-margin]", "ga": "Figiúr imill — [!figure-margin]", "ka": "მინდვრის ფიგურა — [!figure-margin]", "kh": "រូបភាពរឹម — [!figure-margin]" },
  "Auto-suggested; edit to set it manually.": { "zh": "自动建议；可编辑以手动指定。", "ja": "自動提案です。手動で編集して設定できます。", "ko": "자동으로 제안됩니다. 수동으로 설정하려면 편집하세요.", "fr": "Suggéré automatiquement ; modifiez pour le définir manuellement.", "it": "Suggerito automaticamente; modifica per impostarlo manualmente.", "es": "Sugerido automáticamente; edítalo para establecerlo manualmente.", "zh-tw": "自動建議；可編輯以手動指定。", "de": "Automatisch vorgeschlagen; zum manuellen Festlegen bearbeiten.", "pt": "Sugerido automaticamente; edite para definir manualmente.", "ru": "Предлагается автоматически; отредактируйте, чтобы задать вручную.", "uk": "Пропонується автоматично; відредагуйте, щоб задати вручну.", "pl": "Sugerowane automatycznie; edytuj, aby ustawić ręcznie.", "nl": "Automatisch voorgesteld; bewerk om het handmatig in te stellen.", "tr": "Otomatik önerilir; elle ayarlamak için düzenleyin.", "pt-br": "Sugerido automaticamente; edite para definir manualmente.", "cs": "Navrženo automaticky; upravte pro ruční nastavení.", "sk": "Automaticky navrhnuté; upravte pre ručné nastavenie.", "da": "Automatisk foreslået; rediger for at angive den manuelt.", "ar": "مُقترَح تلقائيًا؛ حرّره لتعيينه يدويًا.", "sr": "Аутоматски предложено; измените да бисте подесили ручно.", "bn": "স্বয়ংক্রিয়ভাবে প্রস্তাবিত; নিজে হাতে ঠিক করতে সম্পাদনা করুন।", "ca": "Suggerit automàticament; edita-ho per establir-ho manualment.", "el": "Προτείνεται αυτόματα· επεξεργαστείτε το για να το ορίσετε χειροκίνητα.", "ro": "Sugerat automat; editați pentru a-l stabili manual.", "sv": "Föreslås automatiskt; redigera för att ange manuellt.", "fi": "Ehdotettu automaattisesti; muokkaa asettaaksesi sen manuaalisesti.", "hu": "Automatikusan javasolt; szerkessze a kézi beállításhoz.", "sq": "Sugjerohet automatikisht; redaktojeni për ta caktuar dorazi.", "no": "Foreslått automatisk; rediger for å angi det manuelt.", "lv": "Ieteikts automātiski; rediģējiet, lai iestatītu manuāli.", "vi": "Được đề xuất tự động; sửa để đặt thủ công.", "he": "מוצע אוטומטית; ניתן לערוך כדי לקבוע ידנית.", "ms": "Dicadangkan secara automatik; sunting untuk menetapkannya secara manual.", "id": "Disarankan otomatis; sunting untuk mengaturnya secara manual.", "fa": "به‌طور خودکار پیشنهاد شده؛ برای تنظیم دستی ویرایش کنید.", "be": "Прапануецца аўтаматычна; адрэдагуйце, каб задаць уручную.", "ne": "स्वतः सुझाव गरिएको; म्यानुअल रूपमा सेट गर्न सम्पादन गर्नुहोस्।", "th": "เสนอให้อัตโนมัติ แก้ไขเพื่อกำหนดเอง", "uz": "Avtomatik taklif etiladi; qo'lda o'rnatish uchun tahrirlang.", "am": "በራስ-ሰር የቀረበ፤ በእጅ ለማዘጋጀት አርትዕ ያድርጉ።", "sa": "स्वयमेव सूचितम्; स्वहस्तेन स्थापयितुं सम्पादयतु।", "ga": "Molta go huathoibríoch; cuir in eagar é chun é a shocrú de láimh.", "ka": "ავტომატურად შემოთავაზებულია; შესაცვლელად დაარედაქტირეთ ხელით.", "kh": "បានស្នើដោយស្វ័យប្រវត្តិ; កែសម្រួលដើម្បីកំណត់ដោយដៃ។" },
  "Alt text": { "zh": "替代文本", "ja": "代替テキスト", "ko": "대체 텍스트", "fr": "Texte alternatif", "it": "Testo alternativo", "es": "Texto alternativo", "zh-tw": "替代文字", "de": "Alternativtext", "pt": "Texto alternativo", "ru": "Альтернативный текст", "uk": "Альтернативний текст", "pl": "Tekst alternatywny", "nl": "Alt-tekst", "tr": "Alternatif metin", "pt-br": "Texto alternativo", "cs": "Alternativní text", "sk": "Alternatívny text", "da": "Alt-tekst", "ar": "النص البديل", "sr": "Алтернативни текст", "bn": "বিকল্প টেক্সট", "ca": "Text alternatiu", "el": "Εναλλακτικό κείμενο", "ro": "Text alternativ", "sv": "Alt-text", "fi": "Vaihtoehtoinen teksti", "hu": "Alternatív szöveg", "sq": "Tekst alternativ", "no": "Alt-tekst", "lv": "Alternatīvais teksts", "vi": "Văn bản thay thế", "he": "טקסט חלופי", "ms": "Teks alt", "id": "Teks alternatif", "fa": "متن جایگزین", "be": "Альтэрнатыўны тэкст", "ne": "वैकल्पिक पाठ", "th": "ข้อความแทนภาพ", "uz": "Muqobil matn", "am": "አማራጭ ጽሑፍ", "sa": "वैकल्पिक-पाठः", "ga": "Alt-téacs", "ka": "ალტ-ტექსტი", "kh": "អត្ថបទជំនួស" },
  "Caption": { "zh": "图注", "ja": "キャプション", "ko": "캡션", "fr": "Légende", "it": "Didascalia", "es": "Leyenda", "zh-tw": "圖注", "de": "Bildunterschrift", "pt": "Legenda", "ru": "Подпись", "uk": "Підпис", "pl": "Podpis", "nl": "Bijschrift", "tr": "Resim yazısı", "pt-br": "Legenda", "cs": "Popisek", "sk": "Popis", "da": "Billedtekst", "ar": "تعليق توضيحي", "sr": "Легенда", "bn": "ক্যাপশন", "ca": "Peu de figura", "el": "Λεζάντα", "ro": "Legendă", "sv": "Bildtext", "fi": "Kuvateksti", "hu": "Képaláírás", "sq": "Legjendë", "no": "Bildetekst", "lv": "Paraksts", "vi": "Chú thích", "he": "כיתוב", "ms": "Kapsyen", "id": "Keterangan gambar", "fa": "شرح تصویر", "be": "Подпіс", "ne": "क्याप्सन", "th": "คำบรรยายภาพ", "uz": "Izoh", "am": "መግለጫ ጽሑፍ", "sa": "शीर्षकम्", "ga": "Foscríbhinn", "ka": "წარწერა", "kh": "ចំណងជើងរូបភាព" },
  "Size (px)": { "zh": "尺寸（像素）", "ja": "サイズ（px）", "ko": "크기(px)", "fr": "Taille (px)", "it": "Dimensione (px)", "es": "Tamaño (px)", "zh-tw": "尺寸（畫素）", "de": "Größe (px)", "pt": "Tamanho (px)", "ru": "Размер (пикс.)", "uk": "Розмір (пкс)", "pl": "Rozmiar (px)", "nl": "Grootte (px)", "tr": "Boyut (px)", "pt-br": "Tamanho (px)", "cs": "Velikost (px)", "sk": "Veľkosť (px)", "da": "Størrelse (px)", "ar": "الحجم (بكسل)", "sr": "Величина (px)", "bn": "মাপ (px)", "ca": "Mida (px)", "el": "Μέγεθος (px)", "ro": "Dimensiune (px)", "sv": "Storlek (px)", "fi": "Koko (px)", "hu": "Méret (px)", "sq": "Madhësia (px)", "no": "Størrelse (px)", "lv": "Izmērs (px)", "vi": "Kích thước (px)", "he": "גודל (px)", "ms": "Saiz (px)", "id": "Ukuran (px)", "fa": "اندازه (پیکسل)", "be": "Памер (пкс)", "ne": "साइज (px)", "th": "ขนาด (พิกเซล)", "uz": "O'lcham (px)", "am": "መጠን (px)", "sa": "परिमाणम् (px)", "ga": "Méid (px)", "ka": "ზომა (px)", "kh": "ទំហំ (ភិចសែល)" },
  "Width × height. Ratio is locked — editing one updates the other. Leave blank for the original size.": { "zh": "宽 × 高。比例已锁定 — 修改其一会同步另一项。留空则使用原始尺寸。", "ja": "幅 × 高さ。比率は固定されており、一方を編集すると他方も連動します。空欄にすると元のサイズを使用します。", "ko": "너비 × 높이. 비율이 잠겨 있어 하나를 수정하면 다른 값도 함께 바뀝니다. 원본 크기를 사용하려면 비워 두세요.", "fr": "Largeur × hauteur. Le ratio est verrouillé — modifier l'une met à jour l'autre. Laissez vide pour la taille d'origine.", "it": "Larghezza × altezza. Il rapporto è bloccato — modificarne una aggiorna l'altra. Lascia vuoto per la dimensione originale.", "es": "Ancho × alto. La proporción está bloqueada — editar uno actualiza el otro. Déjalo en blanco para el tamaño original.", "zh-tw": "寬 × 高。比例已鎖定 — 修改其一會同步另一項。留空則使用原始尺寸。", "de": "Breite × Höhe. Das Seitenverhältnis ist gesperrt – wird das eine geändert, folgt das andere. Leer lassen für die Originalgröße.", "pt": "Largura × altura. A proporção está bloqueada — editar uma atualiza a outra. Deixe em branco para o tamanho original.", "ru": "Ширина × высота. Соотношение зафиксировано — изменение одного значения обновляет другое. Оставьте пустым для исходного размера.", "uk": "Ширина × висота. Співвідношення сторін заблоковане — зміна одного значення оновлює інше. Залиште порожнім для початкового розміру.", "pl": "Szerokość × wysokość. Proporcja jest zablokowana — edycja jednej wartości aktualizuje drugą. Pozostaw puste, aby użyć rozmiaru oryginalnego.", "nl": "Breedte × hoogte. Verhouding is vergrendeld — het bewerken van één waarde werkt de andere bij. Laat leeg voor de oorspronkelijke grootte.", "tr": "Genişlik × yükseklik. Oran kilitlidir — birini düzenlemek diğerini günceller. Özgün boyut için boş bırakın.", "pt-br": "Largura × altura. A proporção está travada — editar um valor atualiza o outro. Deixe em branco para o tamanho original.", "cs": "Šířka × výška. Poměr je uzamčen — úprava jednoho hodnotu aktualizuje druhou. Ponechte prázdné pro původní velikost.", "sk": "Šírka × výška. Pomer je uzamknutý — úprava jednej hodnoty aktualizuje druhú. Ponechajte prázdne pre pôvodnú veľkosť.", "da": "Bredde × højde. Forholdet er låst — redigering af den ene opdaterer den anden. Lad stå tomt for den oprindelige størrelse.", "ar": "العرض × الارتفاع. النسبة مقفلة — تعديل أحدهما يُحدّث الآخر. اتركه فارغًا لاستخدام الحجم الأصلي.", "sr": "Ширина × висина. Однос страница је закључан — измена једне вредности ажурира другу. Оставите празно за оригиналну величину.", "bn": "প্রস্থ × উচ্চতা। অনুপাত লক করা আছে — একটি সম্পাদনা করলে অন্যটিও হালনাগাদ হবে। মূল মাপের জন্য ফাঁকা রাখুন।", "ca": "Amplada × alçada. La proporció està bloquejada — en editar-ne un s’actualitza l’altre. Deixa-ho en blanc per a la mida original.", "el": "Πλάτος × ύψος. Η αναλογία είναι κλειδωμένη — η επεξεργασία του ενός ενημερώνει το άλλο. Αφήστε το κενό για το αρχικό μέγεθος.", "ro": "Lățime × înălțime. Raportul este blocat — editarea uneia actualizează cealaltă. Lăsați necompletat pentru dimensiunea originală.", "sv": "Bredd × höjd. Förhållandet är låst — att redigera det ena uppdaterar det andra. Lämna tomt för originalstorlek.", "fi": "Leveys × korkeus. Suhde on lukittu — toisen muokkaaminen päivittää toisen. Jätä tyhjäksi alkuperäisen koon käyttämiseksi.", "hu": "Szélesség × magasság. Az arány zárolva van — az egyik szerkesztése frissíti a másikat. Hagyja üresen az eredeti mérethez.", "sq": "Gjerësia × lartësia. Raporti është i kyçur — ndryshimi i njërit përditëson tjetrin. Lëreni bosh për madhësinë origjinale.", "no": "Bredde × høyde. Forholdet er låst — å endre den ene oppdaterer den andre. La stå tomt for originalstørrelsen.", "lv": "Platums × augstums. Attiecība ir fiksēta — viena lauka rediģēšana atjaunina otru. Atstājiet tukšu, lai izmantotu sākotnējo izmēru.", "vi": "Rộng × cao. Tỷ lệ đã khóa — sửa một giá trị sẽ cập nhật giá trị còn lại. Để trống để dùng kích thước gốc.", "he": "רוחב × גובה. היחס נעול — עריכת אחד מעדכנת את השני. יש להשאיר ריק לגודל המקורי.", "ms": "Lebar × tinggi. Nisbah dikunci — menyunting satu mengemas kini yang lain. Biarkan kosong untuk saiz asal.", "id": "Lebar × tinggi. Rasio terkunci — mengubah salah satu memperbarui yang lain. Kosongkan untuk ukuran asli.", "fa": "عرض × ارتفاع. نسبت قفل شده است — ویرایش یکی، دیگری را به‌روز می‌کند. برای اندازهٔ اصلی خالی بگذارید.", "be": "Шырыня × вышыня. Суадносіны заблакаваныя — змена аднаго значэння абнаўляе другое. Пакіньце пустым для зыходнага памеру.", "ne": "चौडाइ × उचाइ। अनुपात लक गरिएको छ — एउटा सम्पादन गर्दा अर्को स्वतः अद्यावधिक हुन्छ। मौलिक साइजका लागि खाली छोड्नुहोस्।", "th": "ความกว้าง × ความสูง อัตราส่วนถูกล็อกไว้ — การแก้ไขค่าหนึ่งจะปรับอีกค่าตามไปด้วย เว้นว่างไว้เพื่อใช้ขนาดต้นฉบับ", "uz": "Kenglik × balandlik. Nisbat qulflangan — bittasini tahrirlash ikkinchisini yangilaydi. Asl o'lcham uchun bo'sh qoldiring.", "am": "ስፋት × ቁመት። ጥምርታው ተቆልፏል — አንዱን ማርትዕ ሌላውን ያዘምናል። ለዋናው መጠን ባዶ ይተውት።", "sa": "विस्तारः × उच्चता। अनुपातः निबद्धः — एकस्य सम्पादनं अपरं परिवर्तयति। मूलपरिमाणार्थं रिक्तं तिष्ठतु।", "ga": "Leithead × airde. Tá an cóimheas faoi ghlas — nuashonraítear an ceann eile nuair a chuirtear ceann amháin in eagar. Fág folamh le haghaidh an bhunmhéid.", "ka": "სიგანე × სიმაღლე. პროპორცია დაბლოკილია — ერთის შეცვლა ცვლის მეორესაც. დატოვეთ ცარიელი ორიგინალი ზომისთვის.", "kh": "ទទឹង × កម្ពស់។ សមាមាត្រត្រូវបានចាក់សោ — កែសម្រួលមួយនឹងធ្វើបច្ចុប្បន្នភាពមួយទៀត។ ទុកទទេសម្រាប់ទំហំដើម។" },
  "width": { "zh": "宽", "ja": "幅", "ko": "너비", "fr": "largeur", "it": "larghezza", "es": "ancho", "zh-tw": "寬", "de": "Breite", "pt": "largura", "ru": "ширина", "uk": "ширина", "pl": "szerokość", "nl": "breedte", "tr": "genişlik", "pt-br": "largura", "cs": "šířka", "sk": "šírka", "da": "bredde", "ar": "العرض", "sr": "ширина", "bn": "প্রস্থ", "ca": "amplada", "el": "πλάτος", "ro": "lățime", "sv": "bredd", "fi": "leveys", "hu": "szélesség", "sq": "gjerësia", "no": "bredde", "lv": "platums", "vi": "rộng", "he": "רוחב", "ms": "lebar", "id": "lebar", "fa": "عرض", "be": "шырыня", "ne": "चौडाइ", "th": "ความกว้าง", "uz": "kenglik", "am": "ስፋት", "sa": "विस्तारः", "ga": "leithead", "ka": "სიგანე", "kh": "ទទឹង" },
  "height": { "zh": "高", "ja": "高さ", "ko": "높이", "fr": "hauteur", "it": "altezza", "es": "alto", "zh-tw": "高", "de": "Höhe", "pt": "altura", "ru": "высота", "uk": "висота", "pl": "wysokość", "nl": "hoogte", "tr": "yükseklik", "pt-br": "altura", "cs": "výška", "sk": "výška", "da": "højde", "ar": "الارتفاع", "sr": "висина", "bn": "উচ্চতা", "ca": "alçada", "el": "ύψος", "ro": "înălțime", "sv": "höjd", "fi": "korkeus", "hu": "magasság", "sq": "lartësia", "no": "høyde", "lv": "augstums", "vi": "cao", "he": "גובה", "ms": "tinggi", "id": "tinggi", "fa": "ارتفاع", "be": "вышыня", "ne": "उचाइ", "th": "ความสูง", "uz": "balandlik", "am": "ቁመት", "sa": "उच्चता", "ga": "airde", "ka": "სიმაღლე", "kh": "កម្ពស់" },
  "In-text reference": { "zh": "正文中的引用", "ja": "本文中の参照", "ko": "본문 내 참조", "fr": "Référence dans le texte", "it": "Riferimento nel testo", "es": "Referencia en el texto", "zh-tw": "正文中的引用", "de": "Verweis im Fließtext", "pt": "Referência no texto", "ru": "Ссылка в тексте", "uk": "Внутрішньотекстове посилання", "pl": "Odwołanie w tekście", "nl": "Verwijzing in de tekst", "tr": "Metin içi referans", "pt-br": "Referência no texto", "cs": "Odkaz v textu", "sk": "Odkaz v texte", "da": "Henvisning i teksten", "ar": "مرجع داخل النص", "sr": "Упућивање у тексту", "bn": "পাঠ্যের ভেতরের উল্লেখ", "ca": "Referència dins del text", "el": "Παραπομπή εντός κειμένου", "ro": "Referință în text", "sv": "Hänvisning i texten", "fi": "Tekstin sisäinen viite", "hu": "Szövegközi hivatkozás", "sq": "Referencë brenda tekstit", "no": "Henvisning i brødteksten", "lv": "Atsauce tekstā", "vi": "Tham chiếu trong văn bản", "he": "הפניה בתוך הטקסט", "ms": "Rujukan dalam teks", "id": "Rujukan dalam teks", "fa": "ارجاع درون‌متنی", "be": "Унутрытэкставая спасылка", "ne": "पाठभित्रको सन्दर्भ", "th": "การอ้างอิงในเนื้อหา", "uz": "Matn ichidagi havola", "am": "በጽሑፍ-ውስጥ ማጣቀሻ", "sa": "पाठान्तर्गत-निर्देशः", "ga": "Tagairt sa téacs", "ka": "ტექსტშივე მითითება", "kh": "ការយោងក្នុងអត្ថបទ" },
  "Clickable link to this figure — copy it into your prose.": { "zh": "指向此图的可点击链接 — 复制到正文中使用。", "ja": "この図へのクリック可能なリンクです — 本文中にコピーして使用してください。", "ko": "이 그림으로 이동하는 클릭 가능한 링크입니다 — 본문에 복사해 사용하세요.", "fr": "Lien cliquable vers cette figure — copiez-le dans votre texte.", "it": "Collegamento cliccabile a questa figura — copialo nel tuo testo.", "es": "Enlace pulsable a esta figura — cópialo en tu texto.", "zh-tw": "指向此圖的可點選連結 — 複製到正文中使用。", "de": "Anklickbarer Link zu dieser Abbildung – zum Kopieren in den Fließtext.", "pt": "Ligação clicável para esta figura — copie-a para o seu texto.", "ru": "Кликабельная ссылка на этот рисунок — скопируйте её в текст.", "uk": "Клікабельне посилання на цей рисунок — скопіюйте його в текст.", "pl": "Klikalny odnośnik do tej ryciny — skopiuj go do treści.", "nl": "Klikbare link naar deze figuur — kopieer hem in je proza.", "tr": "Bu şekle tıklanabilir bağlantı — metninize kopyalayın.", "pt-br": "Link clicável para esta figura — copie-o para o seu texto.", "cs": "Klikatelný odkaz na tento obrázek — zkopírujte jej do textu.", "sk": "Klikateľný odkaz na tento obrázok — skopírujte ho do textu.", "da": "Klikbart link til denne figur — kopiér det ind i din tekst.", "ar": "رابط قابل للنقر يشير إلى هذا الشكل — انسخه إلى نصّك.", "sr": "Веза на коју се може кликнути за ову слику — копирајте је у текст.", "bn": "এই চিত্রের ক্লিকযোগ্য লিংক — এটি আপনার লেখার মধ্যে কপি করে নিন।", "ca": "Enllaç clicable a aquesta figura — copia’l dins del teu text.", "el": "Σύνδεσμος με δυνατότητα κλικ προς αυτή την εικόνα — αντιγράψτε τον στο κείμενό σας.", "ro": "Legătură pe care se poate face clic spre această figură — copiați-o în text.", "sv": "Klickbar länk till denna figur — kopiera in den i din text.", "fi": "Napsautettava linkki tähän kuvaan — kopioi se leipätekstiin.", "hu": "Kattintható hivatkozás erre az ábrára — másolja be a szövegébe.", "sq": "Lidhje e klikueshme drejt kësaj figure — kopjojeni në tekstin tuaj.", "no": "Klikkbar lenke til denne figuren — kopier den inn i teksten din.", "lv": "Noklikšķināma saite uz šo attēlu — iekopējiet to savā tekstā.", "vi": "Liên kết có thể bấm đến hình này — hãy sao chép vào văn bản của bạn.", "he": "קישור לחיצה לאיור זה — יש להעתיק אותו לתוך הטקסט שלך.", "ms": "Pautan boleh klik ke rajah ini — salinnya ke dalam prosa anda.", "id": "Tautan yang dapat diklik menuju gambar ini — salin ke dalam tulisan Anda.", "fa": "پیوندی قابل‌کلیک به این شکل — آن را در متن خود کپی کنید.", "be": "Клікальная спасылка на гэты малюнак — скапіруйце яе ў тэкст.", "ne": "यो फिगरको क्लिक गर्न मिल्ने लिङ्क — यसलाई आफ्नो गद्यमा प्रतिलिपि गर्नुहोस्।", "th": "ลิงก์ที่คลิกได้ไปยังภาพประกอบนี้ — คัดลอกไปใส่ในเนื้อความของคุณ", "uz": "Bu rasmga bosiladigan havola — uni matningizga nusxalang.", "am": "ወደዚህ ስዕል የሚያመራ ሊጫን የሚችል አገናኝ — ወደ ጽሑፍዎ ቅዱት።", "sa": "अस्य चित्रस्य नोदनीय-सम्बन्धः — स्वलेखने प्रतिलिपयतु।", "ga": "Nasc inchliceáilte chuig an bhfigiúr seo — cóipeáil isteach i do phrós é.", "ka": "დაწკაპუნებადი ბმული ამ ფიგურაზე — დააკოპირეთ ის თქვენს ტექსტში.", "kh": "តំណដែលចុចបានទៅកាន់រូបភាពនេះ — ចម្លងវាទៅក្នុងអត្ថបទរបស់អ្នក។" },
  "Copy": { "zh": "复制", "ja": "コピー", "ko": "복사", "fr": "Copier", "it": "Copia", "es": "Copiar", "zh-tw": "複製", "de": "Kopieren", "pt": "Copiar", "ru": "Скопировать", "uk": "Копіювати", "pl": "Kopiuj", "nl": "Kopiëren", "tr": "Kopyala", "pt-br": "Copiar", "cs": "Kopírovat", "sk": "Kopírovať", "da": "Kopiér", "ar": "نسخ", "sr": "Копирај", "bn": "কপি করুন", "ca": "Copia", "el": "Αντιγραφή", "ro": "Copiază", "sv": "Kopiera", "fi": "Kopioi", "hu": "Másolás", "sq": "Kopjo", "no": "Kopier", "lv": "Kopēt", "vi": "Sao chép", "he": "העתקה", "ms": "Salin", "id": "Salin", "fa": "کپی", "be": "Капіраваць", "ne": "प्रतिलिपि गर्नुहोस्", "th": "คัดลอก", "uz": "Nusxalash", "am": "ቅዳ", "sa": "प्रतिलिपिः", "ga": "Cóipeáil", "ka": "კოპირება", "kh": "ចម្លង" },
  "Save figure": { "zh": "保存图", "ja": "図を保存", "ko": "그림 저장", "fr": "Enregistrer la figure", "it": "Salva figura", "es": "Guardar figura", "zh-tw": "儲存圖", "de": "Abbildung speichern", "pt": "Guardar figura", "ru": "Сохранить рисунок", "uk": "Зберегти рисунок", "pl": "Zapisz rycinę", "nl": "Figuur opslaan", "tr": "Şekli kaydet", "pt-br": "Salvar figura", "cs": "Uložit obrázek", "sk": "Uložiť obrázok", "da": "Gem figur", "ar": "حفظ الشكل", "sr": "Сачувај слику", "bn": "চিত্র সংরক্ষণ করুন", "ca": "Desa la figura", "el": "Αποθήκευση εικόνας", "ro": "Salvează figura", "sv": "Spara figur", "fi": "Tallenna kuva", "hu": "Ábra mentése", "sq": "Ruaj figurën", "no": "Lagre figur", "lv": "Saglabāt attēlu", "vi": "Lưu hình", "he": "שמירת האיור", "ms": "Simpan rajah", "id": "Simpan gambar", "fa": "ذخیرهٔ شکل", "be": "Захаваць малюнак", "ne": "फिगर सुरक्षित गर्नुहोस्", "th": "บันทึกภาพประกอบ", "uz": "Rasmni saqlash", "am": "ስዕል አስቀምጥ", "sa": "चित्रं रक्षतु", "ga": "Sábháil figiúr", "ka": "ფიგურის შენახვა", "kh": "រក្សាទុករូបភាព" },
  "A row of up to 5 images sharing one caption. Heights are equalised; each image keeps its ratio.": { "zh": "一行最多 5 张图片共用一条图注。高度统一，各图保持自身比例。", "ja": "最大 5 枚の画像が 1 つのキャプションを共有する行です。高さはそろえられ、各画像は自身の比率を保ちます。", "ko": "캡션 하나를 공유하는 최대 5개 이미지의 행입니다. 높이는 통일되며 각 이미지는 자신의 비율을 유지합니다.", "fr": "Une rangée d'au plus 5 images partageant une légende. Les hauteurs sont égalisées ; chaque image garde son ratio.", "it": "Una riga di massimo 5 immagini che condividono una didascalia. Le altezze sono uniformate; ogni immagine mantiene il proprio rapporto.", "es": "Una fila de hasta 5 imágenes que comparten una leyenda. Las alturas se igualan; cada imagen conserva su proporción.", "zh-tw": "一行最多 5 張圖片共用一條圖注。高度統一，各圖保持自身比例。", "de": "Eine Reihe von bis zu 5 Bildern mit einer gemeinsamen Bildunterschrift. Die Höhen werden angeglichen; jedes Bild behält sein Seitenverhältnis.", "pt": "Uma linha com até 5 imagens que partilham uma legenda. As alturas são igualadas; cada imagem mantém a sua proporção.", "ru": "Ряд до 5 изображений с одной общей подписью. Высоты выравниваются; каждое изображение сохраняет свои пропорции.", "uk": "Рядок із щонайбільше 5 зображень зі спільним підписом. Висоти вирівнюються; кожне зображення зберігає своє співвідношення сторін.", "pl": "Wiersz do 5 obrazów współdzielących jeden podpis. Wysokości są wyrównywane; każdy obraz zachowuje swoją proporcję.", "nl": "Een rij van maximaal 5 afbeeldingen met één gedeeld bijschrift. Hoogtes worden gelijkgesteld; elke afbeelding behoudt haar verhouding.", "tr": "Tek bir resim yazısını paylaşan, en fazla 5 görsellik bir satır. Yükseklikler eşitlenir; her görsel kendi oranını korur.", "pt-br": "Uma linha de até 5 imagens compartilhando uma legenda. As alturas são igualadas; cada imagem mantém sua proporção.", "cs": "Řádek až 5 obrázků sdílejících jeden popisek. Výšky jsou sjednoceny; každý obrázek si zachovává svůj poměr stran.", "sk": "Riadok až 5 obrázkov so spoločným popisom. Výšky sú vyrovnané; každý obrázok si zachováva svoj pomer.", "da": "En række med op til 5 billeder, der deler én billedtekst. Højderne udlignes; hvert billede bevarer sit forhold.", "ar": "صف يضم حتى 5 صور تشترك في تعليق توضيحي واحد. الارتفاعات مُتساوية، وتحتفظ كل صورة بنسبتها الخاصة.", "sr": "Ред од највише 5 слика са заједничком легендом. Висине се изједначавају; свака слика задржава свој однос страница.", "bn": "একটি ক্যাপশন ভাগ করে নেওয়া সর্বোচ্চ 5টি ছবির একটি সারি। উচ্চতা সমান করা হয়; প্রতিটি ছবি নিজের অনুপাত বজায় রাখে।", "ca": "Una fila de fins a 5 imatges que comparteixen un sol peu de figura. Les alçades s’igualen; cada imatge manté la seva proporció.", "el": "Μια σειρά έως 5 εικόνων που μοιράζονται μία λεζάντα. Τα ύψη εξισώνονται· κάθε εικόνα διατηρεί την αναλογία της.", "ro": "Un rând de până la 5 imagini care partajează o singură legendă. Înălțimile sunt egalizate; fiecare imagine își păstrează raportul.", "sv": "En rad med upp till 5 bilder som delar en bildtext. Höjderna utjämnas; varje bild behåller sitt förhållande.", "fi": "Enintään 5 kuvan rivi, jolla on yhteinen kuvateksti. Korkeudet tasataan; jokainen kuva säilyttää kuvasuhteensa.", "hu": "Legfeljebb 5 kép egy sorban, egy közös képaláírással. A magasságok kiegyenlítettek; minden kép megtartja az arányát.", "sq": "Një rresht me deri në 5 imazhe që ndajnë të njëjtën legjendë. Lartësitë barazohen; secili imazh ruan raportin e vet.", "no": "En rad med opptil 5 bilder som deler én bildetekst. Høydene utjevnes; hvert bilde beholder sitt forhold.", "lv": "Rinda ar līdz 5 attēliem, kuriem ir kopīgs paraksts. Augstumi tiek izlīdzināti; katrs attēls saglabā savu proporciju.", "vi": "Một hàng tối đa 5 ảnh dùng chung một chú thích. Chiều cao được cân bằng; mỗi ảnh vẫn giữ tỷ lệ riêng.", "he": "שורה של עד 5 תמונות החולקות כיתוב אחד. הגבהים מושווים; כל תמונה שומרת על יחסה שלה.", "ms": "Satu baris sehingga 5 imej berkongsi satu kapsyen. Tinggi disamakan; setiap imej mengekalkan nisbahnya.", "id": "Satu baris berisi hingga 5 gambar yang berbagi satu keterangan. Tinggi disamakan; setiap gambar mempertahankan rasionya.", "fa": "ردیفی از حداکثر ۵ تصویر که یک شرح تصویر مشترک دارند. ارتفاع‌ها یکسان می‌شوند؛ هر تصویر نسبت خود را حفظ می‌کند.", "be": "Радок з не больш як 5 відарысаў з агульным подпісам. Вышыні выроўніваюцца; кожны відарыс захоўвае свае суадносіны бакоў.", "ne": "एउटै क्याप्सन साझा गर्ने बढीमा ५ छविको पङ्क्ति। उचाइहरू बराबर बनाइन्छ; प्रत्येक छविले आफ्नो अनुपात कायम राख्छ।", "th": "แถวที่มีภาพได้สูงสุด 5 ภาพ ใช้คำบรรยายร่วมกันหนึ่งชุด ความสูงจะถูกปรับให้เท่ากัน โดยแต่ละภาพยังคงอัตราส่วนของตนเอง", "uz": "Bitta izohni baham ko'radigan, 5 tagacha rasmli qator. Balandliklar tenglashtiriladi; har bir rasm o'z nisbatini saqlaydi.", "am": "አንድ መግለጫ ጽሑፍ የሚጋሩ እስከ 5 ምስሎች ያሉት ረድፍ። ቁመቶች እኩል ይደረጋሉ፤ እያንዳንዱ ምስል የራሱን ጥምርታ ይይዛል።", "sa": "एकां पङ्क्तिं यावत् पञ्च चित्राणि एकं शीर्षकं साधारणीकृत्य धारयन्ति। उच्चताः समीकृताः; प्रत्येकं चित्रं स्वानुपातं रक्षति।", "ga": "Ró suas le 5 íomhá a roinneann foscríbhinn amháin. Tá na hairdí cothromaithe; coinníonn gach íomhá a cóimheas féin.", "ka": "მწკრივი მაქსიმუმ 5 სურათისგან, რომლებსაც აქვთ საერთო წარწერა. სიმაღლეები გათანაბრებულია; თითოეული სურათი ინარჩუნებს თავის პროპორციას.", "kh": "ជួរដេកមួយដែលមានរូបភាពរហូតដល់ ៥ សន្លឹក ដោយចែករំលែកចំណងជើងតែមួយ។ កម្ពស់ត្រូវបានធ្វើឲ្យស្មើគ្នា; រូបភាពនីមួយៗរក្សាសមាមាត្ររបស់ខ្លួន។" },
  "Default — row in column, captions in margin": { "zh": "默认 — 图片行在正文栏，图注在边栏", "ja": "既定 — 本文カラムに画像の行、余白にキャプション", "ko": "기본 — 본문 열에 이미지 행, 여백에 캡션", "fr": "Par défaut — rangée dans la colonne, légendes en marge", "it": "Predefinito — riga nella colonna, didascalie a margine", "es": "Predeterminado — la fila en la columna, leyendas al margen", "zh-tw": "預設 — 圖片行在正文欄，圖注在邊欄", "de": "Standard – Reihe in der Spalte, Bildunterschriften am Rand", "pt": "Predefinição — linha na coluna, legendas na margem", "ru": "По умолчанию — ряд в колонке, подписи на полях", "uk": "Типово — рядок у колонці, підписи на полях", "pl": "Domyślnie — wiersz w kolumnie, podpisy na marginesie", "nl": "Standaard — rij in kolom, bijschriften in marge", "tr": "Varsayılan — satır sütunda, resim yazıları marjda", "pt-br": "Padrão — linha na coluna, legendas na margem", "cs": "Výchozí — řádek ve sloupci, popisky na okraji", "sk": "Predvolené — riadok v stĺpci, popisy na okraji", "da": "Standard — række i spalten, billedtekster i margenen", "ar": "الافتراضي — الصف في العمود، والتعليقات التوضيحية في الهامش", "sr": "Подразумевано — ред у колони, легенде на маргини", "bn": "ডিফল্ট — সারিটি কলামে, ক্যাপশন মার্জিনে", "ca": "Per defecte — fila a la columna, peus de figura al marge", "el": "Προεπιλογή — η σειρά στη στήλη, οι λεζάντες στο περιθώριο", "ro": "Implicit — rândul în coloană, legendele în margine", "sv": "Standard — rad i spalten, bildtexter i marginalen", "fi": "Oletus — rivi palstassa, kuvatekstit marginaalissa", "hu": "Alapértelmezett — a sor a hasábban, a képaláírások a lapszélen", "sq": "Parazgjedhje — rreshti në kolonë, legjendat në margjinë", "no": "Standard — rad i spalten, bildetekster i margen", "lv": "Noklusējums — rinda slejā, paraksti malā", "vi": "Mặc định — hàng ảnh trong cột chính, chú thích ở lề", "he": "ברירת מחדל — השורה בעמודה, הכיתובים בשוליים", "ms": "Lalai — baris dalam lajur, kapsyen di pinggir", "id": "Default — baris di kolom, keterangan di pinggir", "fa": "پیش‌فرض — ردیف در ستون، شرح تصویرها در حاشیه", "be": "Прадвызначана — радок у калонцы, подпісы на палях", "ne": "पूर्वनिर्धारित — स्तम्भमा पङ्क्ति, सीमान्तमा क्याप्सनहरू", "th": "ค่าเริ่มต้น — แถวภาพอยู่ในคอลัมน์เนื้อหา คำบรรยายอยู่ริมขอบ", "uz": "Standart — qator ustunda, izohlar hoshiyada", "am": "ነባሪ — ረድፍ በአምድ ውስጥ፣ መግለጫ ጽሑፎች በኅዳግ ውስጥ", "sa": "पूर्वनिर्धारितम् — स्तम्भे पङ्क्तिः, सीमायां शीर्षकाणि", "ga": "Réamhshocraithe — ró sa cholún, foscríbhinní san imeall", "ka": "ნაგულისხმევი — მწკრივი სვეტში, წარწერები მინდორზე", "kh": "លំនាំដើម — ជួរដេកនៅក្នុងជួរឈរ ចំណងជើងនៅរឹម" },
  "Full-width — row spans column + margin": { "zh": "通栏 — 图片行横跨正文栏与边栏", "ja": "全幅 — 画像の行が本文カラムと余白にまたがる", "ko": "전체 폭 — 이미지 행이 본문 열과 여백을 가로지름", "fr": "Pleine largeur — la rangée s'étend sur la colonne et la marge", "it": "Larghezza piena — la riga copre colonna e margine", "es": "Ancho completo — la fila ocupa columna y margen", "zh-tw": "通欄 — 圖片行橫跨正文欄與邊欄", "de": "Volle Breite – Reihe über Spalte und Rand", "pt": "Largura total — a linha ocupa coluna + margem", "ru": "На всю ширину — ряд занимает колонку и поля", "uk": "На всю ширину — рядок охоплює колонку та поля", "pl": "Pełna szerokość — wiersz obejmuje kolumnę i margines", "nl": "Volledige breedte — rij beslaat kolom + marge", "tr": "Tam genişlik — satır sütun + marjı kaplar", "pt-br": "Largura total — linha ocupa coluna + margem", "cs": "Přes celou šířku — řádek se rozpíná přes sloupec i okraj", "sk": "Na celú šírku — riadok siaha cez stĺpec aj okraj", "da": "Fuld bredde — rækken spænder over spalte og margen", "ar": "بعرض كامل — يمتد الصف عبر العمود والهامش", "sr": "Пуна ширина — ред заузима колону и маргину", "bn": "পূর্ণ-প্রস্থ — সারিটি কলাম ও মার্জিন জুড়ে বিস্তৃত", "ca": "Amplada completa — la fila ocupa la columna i el marge", "el": "Πλήρες πλάτος — η σειρά εκτείνεται σε στήλη και περιθώριο", "ro": "Lățime completă — rândul se întinde pe coloană + margine", "sv": "Full bredd — raden sträcker sig över spalt + marginal", "fi": "Koko leveys — rivi ulottuu palstan ja marginaalin yli", "hu": "Teljes szélesség — a sor átfogja a hasábot és a lapszélt", "sq": "Gjerësi e plotë — rreshti shtrihet në kolonë + margjinë", "no": "Full bredde — raden spenner over spalte + marg", "lv": "Pilnā platumā — rinda aizņem sleju un malu", "vi": "Toàn chiều rộng — hàng ảnh trải rộng qua cột chính và lề", "he": "רוחב מלא — השורה משתרעת על העמודה והשוליים", "ms": "Lebar penuh — baris merentasi lajur + pinggir", "id": "Lebar penuh — baris membentang kolom + pinggir", "fa": "تمام‌عرض — ردیف بر ستون و حاشیه گسترده می‌شود", "be": "На ўсю шырыню — радок ахоплівае калонку і палі", "ne": "पूर्ण-चौडाइ — पङ्क्तिले स्तम्भ + सीमान्त दुवैमा फैलिन्छ", "th": "เต็มความกว้าง — แถวภาพคร่อมทั้งคอลัมน์เนื้อหาและริมขอบ", "uz": "To'liq kenglik — qator ustun + hoshiyani egallaydi", "am": "ሙሉ-ስፋት — ረድፉ አምድ + ኅዳግን ይሸፍናል", "sa": "पूर्णविस्तारः — पङ्क्तिः स्तम्भं सीमां च व्याप्नोति", "ga": "Lánleithead — síneann an ró thar an gcolún + an t-imeall", "ka": "სრული სიგანე — მწკრივი მოიცავს სვეტსაც და მინდორსაც", "kh": "ពេញទទឹង — ជួរដេកលាតសន្ធឹងលើជួរឈរ + រឹម" },
  "Row height (px)": { "zh": "行高（像素）", "ja": "行の高さ（px）", "ko": "행 높이(px)", "fr": "Hauteur de rangée (px)", "it": "Altezza della riga (px)", "es": "Altura de fila (px)", "zh-tw": "行高（畫素）", "de": "Reihenhöhe (px)", "pt": "Altura da linha (px)", "ru": "Высота ряда (пикс.)", "uk": "Висота рядка (пкс)", "pl": "Wysokość wiersza (px)", "nl": "Rijhoogte (px)", "tr": "Satır yüksekliği (px)", "pt-br": "Altura da linha (px)", "cs": "Výška řádku (px)", "sk": "Výška riadka (px)", "da": "Rækkehøjde (px)", "ar": "ارتفاع الصف (بكسل)", "sr": "Висина реда (px)", "bn": "সারির উচ্চতা (px)", "ca": "Alçada de la fila (px)", "el": "Ύψος σειράς (px)", "ro": "Înălțimea rândului (px)", "sv": "Radhöjd (px)", "fi": "Rivin korkeus (px)", "hu": "Sormagasság (px)", "sq": "Lartësia e rreshtit (px)", "no": "Radhøyde (px)", "lv": "Rindas augstums (px)", "vi": "Chiều cao hàng (px)", "he": "גובה שורה (px)", "ms": "Tinggi baris (px)", "id": "Tinggi baris (px)", "fa": "ارتفاع ردیف (پیکسل)", "be": "Вышыня радка (пкс)", "ne": "पङ्क्ति उचाइ (px)", "th": "ความสูงของแถว (พิกเซล)", "uz": "Qator balandligi (px)", "am": "የረድፍ ቁመት (px)", "sa": "पङ्क्ति-उच्चता (px)", "ga": "Airde ró (px)", "ka": "მწკრივის სიმაღლე (px)", "kh": "កម្ពស់ជួរដេក (ភិចសែល)" },
  "Shared height; per-image widths follow each ratio.": { "zh": "统一高度；各图宽度按自身比例计算。", "ja": "共有される高さ。各画像の幅はそれぞれの比率に従います。", "ko": "공유 높이이며 각 이미지의 너비는 자신의 비율을 따릅니다.", "fr": "Hauteur commune ; la largeur de chaque image suit son propre ratio.", "it": "Altezza condivisa; le larghezze di ogni immagine seguono il rispettivo rapporto.", "es": "Altura compartida; el ancho de cada imagen sigue su propia proporción.", "zh-tw": "統一高度；各圖寬度按自身比例計算。", "de": "Gemeinsame Höhe; die Breite jedes Bildes folgt seinem Seitenverhältnis.", "pt": "Altura partilhada; a largura de cada imagem segue a respetiva proporção.", "ru": "Общая высота; ширина каждого изображения определяется его пропорциями.", "uk": "Спільна висота; ширина кожного зображення відповідає його співвідношенню сторін.", "pl": "Wspólna wysokość; szerokość każdego obrazu wynika z jego proporcji.", "nl": "Gedeelde hoogte; breedte per afbeelding volgt de eigen verhouding.", "tr": "Ortak yükseklik; görsel başına genişlikler kendi oranını izler.", "pt-br": "Altura compartilhada; a largura de cada imagem segue sua proporção.", "cs": "Sdílená výška; šířky jednotlivých obrázků se řídí jejich poměrem stran.", "sk": "Spoločná výška; šírka každého obrázka sa riadi jeho pomerom.", "da": "Fælles højde; bredden pr. billede følger dets forhold.", "ar": "ارتفاع مشترك؛ يتبع عرض كل صورة نسبتها الخاصة.", "sr": "Заједничка висина; ширина сваке слике прати њен однос страница.", "bn": "যৌথ উচ্চতা; প্রতিটি ছবির প্রস্থ তার নিজস্ব অনুপাত অনুসরণ করে।", "ca": "Alçada compartida; les amplades de cada imatge segueixen la proporció respectiva.", "el": "Κοινό ύψος· το πλάτος κάθε εικόνας ακολουθεί τη δική της αναλογία.", "ro": "Înălțime comună; lățimile fiecărei imagini urmează propriul raport.", "sv": "Gemensam höjd; bredden för varje bild följer respektive förhållande.", "fi": "Yhteinen korkeus; kunkin kuvan leveys määräytyy sen kuvasuhteesta.", "hu": "Közös magasság; az egyes képek szélessége az arányukat követi.", "sq": "Lartësi e përbashkët; gjerësitë e çdo imazhi ndjekin raportin përkatës.", "no": "Felles høyde; bredden per bilde følger hvert forhold.", "lv": "Kopīgs augstums; katra attēla platums seko tā proporcijai.", "vi": "Chiều cao dùng chung; chiều rộng từng ảnh theo tỷ lệ riêng.", "he": "גובה משותף; רוחב כל תמונה נגזר מיחסה שלה.", "ms": "Tinggi dikongsi; lebar bagi setiap imej mengikut nisbah masing-masing.", "id": "Tinggi bersama; lebar tiap gambar mengikuti rasio masing-masing.", "fa": "ارتفاع مشترک؛ عرض هر تصویر از نسبت خودش پیروی می‌کند.", "be": "Агульная вышыня; шырыня кожнага відарыса адпавядае яго суадносінам бакоў.", "ne": "साझा उचाइ; प्रत्येक छविको चौडाइ आ-आफ्नो अनुपात अनुसार हुन्छ।", "th": "ความสูงใช้ร่วมกัน ส่วนความกว้างของแต่ละภาพเป็นไปตามอัตราส่วนของตน", "uz": "Umumiy balandlik; har bir rasm kengligi o'z nisbatiga amal qiladi.", "am": "የተጋራ ቁመት፤ የእያንዳንዱ ምስል ስፋት የራሱን ጥምርታ ይከተላል።", "sa": "साधारणा उच्चता; प्रति-चित्रं विस्तारः स्वानुपातम् अनुसरति।", "ga": "Airde chomhroinnte; leanann leithead gach íomhá a cóimheas féin.", "ka": "საერთო სიმაღლე; თითოეული სურათის სიგანე მისი პროპორციის შესაბამისია.", "kh": "កម្ពស់រួម; ទទឹងនៃរូបភាពនីមួយៗអនុវត្តតាមសមាមាត្ររៀងៗខ្លួន។" },
  "Drag images here, or click to browse": { "zh": "将图片拖到此处，或点击浏览", "ja": "ここに画像をドラッグ、またはクリックして選択", "ko": "이미지를 여기로 드래그하거나 클릭해 찾아보세요", "fr": "Glissez des images ici, ou cliquez pour parcourir", "it": "Trascina qui le immagini, oppure clicca per sfogliare", "es": "Arrastra imágenes aquí, o haz clic para explorar", "zh-tw": "將圖片拖到此處，或點選瀏覽", "de": "Bilder hierher ziehen oder zum Durchsuchen klicken", "pt": "Arraste imagens para aqui, ou clique para procurar", "ru": "Перетащите изображения сюда или нажмите для выбора", "uk": "Перетягніть зображення сюди або натисніть, щоб вибрати", "pl": "Przeciągnij tu obrazy albo kliknij, aby przeglądać", "nl": "Sleep afbeeldingen hierheen, of klik om te bladeren", "tr": "Görselleri buraya sürükleyin veya göz atmak için tıklayın", "pt-br": "Arraste imagens aqui, ou clique para procurar", "cs": "Sem přetáhněte obrázky, nebo klikněte pro procházení", "sk": "Pretiahnite sem obrázky, alebo kliknite pre výber", "da": "Træk billeder hertil, eller klik for at gennemse", "ar": "اسحب الصور إلى هنا، أو انقر للتصفّح", "sr": "Превуците слике овде или кликните за преглед", "bn": "ছবি এখানে টেনে আনুন, অথবা ব্রাউজ করতে ক্লিক করুন", "ca": "Arrossega les imatges aquí, o fes clic per cercar-ne", "el": "Σύρετε εικόνες εδώ, ή κάντε κλικ για περιήγηση", "ro": "Trageți imaginile aici, sau faceți clic pentru a răsfoi", "sv": "Dra bilder hit, eller klicka för att bläddra", "fi": "Raahaa kuvat tähän tai napsauta selataksesi", "hu": "Húzza ide a képeket, vagy kattintson a tallózáshoz", "sq": "Tërhiqni imazhet këtu, ose klikoni për të shfletuar", "no": "Dra bilder hit, eller klikk for å bla gjennom", "lv": "Ievelciet attēlus šeit vai noklikšķiniet, lai pārlūkotu", "vi": "Kéo ảnh vào đây, hoặc bấm để chọn", "he": "יש לגרור תמונות לכאן, או ללחוץ לעיון", "ms": "Seret imej ke sini, atau klik untuk melayari", "id": "Seret gambar ke sini, atau klik untuk menelusuri", "fa": "تصاویر را اینجا بکشید، یا برای مرور کلیک کنید", "be": "Перацягніце відарысы сюды або націсніце, каб выбраць", "ne": "छविहरू यहाँ तान्नुहोस्, वा ब्राउज गर्न क्लिक गर्नुहोस्", "th": "ลากภาพมาวางที่นี่ หรือคลิกเพื่อเรียกดู", "uz": "Rasmlarni shu yerga tortib tashlang yoki ko'rish uchun bosing", "am": "ምስሎችን ወደዚህ ይጎትቱ፣ ወይም ለማሰስ ይጫኑ", "sa": "चित्राणि अत्र कर्षतु, अथवा अन्वेषणाय नोदयतु", "ga": "Tarraing íomhánna anseo, nó cliceáil chun brabhsáil", "ka": "გადმოათრიეთ სურათები აქ, ან დააწკაპუნეთ დასათვალიერებლად", "kh": "អូសរូបភាពមកទីនេះ ឬចុចដើម្បីរកមើល" },
  "individual caption": { "zh": "单张图注", "ja": "個別キャプション", "ko": "개별 캡션", "fr": "légende individuelle", "it": "didascalia individuale", "es": "leyenda individual", "zh-tw": "單張圖注", "de": "einzelne Bildunterschrift", "pt": "legenda individual", "ru": "отдельная подпись", "uk": "окремий підпис", "pl": "podpis indywidualny", "nl": "afzonderlijk bijschrift", "tr": "ayrı resim yazısı", "pt-br": "legenda individual", "cs": "vlastní popisek", "sk": "jednotlivý popis", "da": "individuel billedtekst", "ar": "تعليق توضيحي فردي", "sr": "појединачна легенда", "bn": "পৃথক ক্যাপশন", "ca": "peu de figura individual", "el": "μεμονωμένη λεζάντα", "ro": "legendă individuală", "sv": "enskild bildtext", "fi": "yksittäinen kuvateksti", "hu": "egyedi képaláírás", "sq": "legjendë individuale", "no": "individuell bildetekst", "lv": "individuālais paraksts", "vi": "chú thích riêng", "he": "כיתוב פרטני", "ms": "kapsyen individu", "id": "keterangan tersendiri", "fa": "شرح تصویر جداگانه", "be": "асобны подпіс", "ne": "व्यक्तिगत क्याप्सन", "th": "คำบรรยายเฉพาะภาพ", "uz": "alohida izoh", "am": "የግል መግለጫ ጽሑፍ", "sa": "पृथक्-शीर्षकम्", "ga": "foscríbhinn aonair", "ka": "ინდივიდუალური წარწერა", "kh": "ចំណងជើងផ្ទាល់ខ្លួន" },
  "Overall caption": { "zh": "总图注", "ja": "全体のキャプション", "ko": "전체 캡션", "fr": "Légende générale", "it": "Didascalia generale", "es": "Leyenda general", "zh-tw": "總圖注", "de": "Gemeinsame Bildunterschrift", "pt": "Legenda geral", "ru": "Общая подпись", "uk": "Загальний підпис", "pl": "Podpis zbiorczy", "nl": "Algemeen bijschrift", "tr": "Genel resim yazısı", "pt-br": "Legenda geral", "cs": "Celkový popisek", "sk": "Celkový popis", "da": "Samlet billedtekst", "ar": "التعليق التوضيحي العام", "sr": "Општа легенда", "bn": "সামগ্রিক ক্যাপশন", "ca": "Peu de figura general", "el": "Συνολική λεζάντα", "ro": "Legendă generală", "sv": "Övergripande bildtext", "fi": "Yleinen kuvateksti", "hu": "Összesített képaláírás", "sq": "Legjenda e përgjithshme", "no": "Samlet bildetekst", "lv": "Kopējais paraksts", "vi": "Chú thích chung", "he": "כיתוב כללי", "ms": "Kapsyen keseluruhan", "id": "Keterangan keseluruhan", "fa": "شرح تصویر کلی", "be": "Агульны подпіс", "ne": "समग्र क्याप्सन", "th": "คำบรรยายรวม", "uz": "Umumiy izoh", "am": "አጠቃላይ መግለጫ ጽሑፍ", "sa": "सामान्य-शीर्षकम्", "ga": "Foscríbhinn fhoriomlán", "ka": "საერთო წარწერა", "kh": "ចំណងជើងរួម" },
  "Combine many images into one quilt — a tight grid of uniform-height tiles. Drag tiles to reorder, ✕ to remove. Generates a single transparent PNG inserted as a figure; re-editable later via 'Edit figure at cursor'.": { "zh": "将多张图片合成为一张拼图 — 由等高瓦片组成的紧密网格。拖动瓦片可重新排序，✕ 可移除。生成一张透明 PNG 并作为图插入；之后可通过“编辑光标处的图”再次编辑。", "ja": "多数の画像を 1 枚のキルトに合成します — 高さのそろったタイルを詰めたグリッドです。タイルはドラッグで並べ替え、✕ で削除できます。透明な PNG を 1 枚生成して図として挿入し、後から「カーソル位置の図を編集」で再編集できます。", "ko": "여러 이미지를 하나의 퀼트로 합칩니다 — 높이가 균일한 타일의 촘촘한 그리드입니다. 타일을 드래그해 순서를 바꾸고, ✕로 제거하세요. 그림으로 삽입되는 투명 PNG 하나를 생성하며, 이후 '커서 위치의 그림 편집'으로 다시 편집할 수 있습니다.", "fr": "Combine plusieurs images en une seule mosaïque — une grille compacte de tuiles de hauteur uniforme. Glissez les tuiles pour les réordonner, ✕ pour en retirer une. Génère un unique PNG transparent inséré comme figure ; modifiable ensuite via « Modifier la figure au curseur ».", "it": "Unisci più immagini in un unico mosaico — una griglia compatta di tessere di altezza uniforme. Trascina le tessere per riordinarle, ✕ per rimuoverle. Genera un unico PNG trasparente inserito come figura; modificabile in seguito con 'Modifica la figura al cursore'.", "es": "Combina varias imágenes en un mosaico — una cuadrícula compacta de teselas de altura uniforme. Arrastra las teselas para reordenarlas, ✕ para eliminarlas. Genera un único PNG transparente insertado como figura; se puede volver a editar más tarde con «Editar figura en el cursor».", "zh-tw": "將多張圖片合成為一張拼圖 — 由等高瓦片組成的緊密網格。拖動瓦片可重新排序，✕ 可移除。生成一張透明 PNG 並作為圖插入；之後可透過「編輯游標處的圖」再次編輯。", "de": "Viele Bilder zu einem Mosaik verbinden – ein dichtes Raster aus Kacheln gleicher Höhe. Kacheln zum Umordnen ziehen, ✕ zum Entfernen. Erzeugt ein einzelnes transparentes PNG, das als Abbildung eingefügt wird; später über „Abbildung an der Cursorposition bearbeiten“ erneut bearbeitbar.", "pt": "Combina várias imagens num só mosaico — uma grelha compacta de blocos de altura uniforme. Arraste os blocos para reordenar, ✕ para remover. Gera um único PNG transparente inserido como figura; reeditável mais tarde através de 'Editar a figura no cursor'.", "ru": "Объединяет несколько изображений в один коллаж — плотную сетку плиток одинаковой высоты. Перетаскивайте плитки для изменения порядка, ✕ — для удаления. Создаёт единый прозрачный PNG, вставляемый как рисунок; позже его можно отредактировать командой «Редактировать рисунок в позиции курсора».", "uk": "Об'єднайте кілька зображень в одну мозаїку — щільну сітку плиток однакової висоти. Перетягуйте плитки, щоб змінити порядок, ✕ — щоб видалити. Створює єдиний прозорий PNG, вставлений як рисунок; його можна пізніше відредагувати командою «Редагувати рисунок під курсором».", "pl": "Połącz wiele obrazów w jedną mozaikę — zwartą siatkę kafelków o jednakowej wysokości. Przeciągaj kafelki, aby zmienić kolejność, ✕ aby usunąć. Generuje pojedynczy przezroczysty plik PNG wstawiany jako rycina; można go później edytować poleceniem „Edytuj rycinę przy kursorze”.", "nl": "Voeg meerdere afbeeldingen samen tot één quilt — een strak raster van tegels met gelijke hoogte. Sleep tegels om te herschikken, ✕ om te verwijderen. Genereert één transparante PNG die als figuur wordt ingevoegd; later opnieuw te bewerken via 'Figuur bij cursor bewerken'.", "tr": "Birçok görseli tek bir kolajda birleştirir — eş yükseklikte karolardan oluşan sıkı bir ızgara. Yeniden sıralamak için karoları sürükleyin, kaldırmak için ✕ kullanın. Şekil olarak eklenen tek bir saydam PNG üretir; daha sonra 'İmleçteki şekli düzenle' ile yeniden düzenlenebilir.", "pt-br": "Combine várias imagens em um único mosaico — uma grade compacta de blocos de altura uniforme. Arraste os blocos para reordenar, ✕ para remover. Gera um único PNG transparente inserido como figura; editável depois pelo comando 'Editar figura no cursor'.", "cs": "Spojte více obrázků do jedné mozaiky — hustou mřížku dlaždic se stejnou výškou. Přetažením dlaždice přeuspořádáte, ✕ ji odstraníte. Vygeneruje se jeden průhledný PNG vložený jako obrázek; později lze znovu upravit příkazem „Upravit obrázek na pozici kurzoru“.", "sk": "Spojí viacero obrázkov do jednej mozaiky — hustej mriežky dlaždíc s rovnakou výškou. Dlaždice preusporiadate ťahaním, ✕ ich odstráni. Vytvorí jeden priehľadný PNG vložený ako obrázok; neskôr upraviteľný pomocou „Upraviť obrázok na mieste kurzora“.", "da": "Kombinér mange billeder til én quilt — et tæt gitter af fliser med ensartet højde. Træk fliser for at omarrangere, ✕ for at fjerne. Genererer én gennemsigtig PNG indsat som en figur; kan redigeres igen senere via 'Rediger figur ved markøren'.", "ar": "اجمع عدة صور في لُحمة واحدة — شبكة مُتراصّة من بلاطات متساوية الارتفاع. اسحب البلاطات لإعادة ترتيبها، وانقر ✕ لإزالتها. يُولَّد ملف PNG شفاف واحد يُدرَج كشكل، ويمكن إعادة تحريره لاحقًا عبر «تحرير الشكل عند المؤشر».", "sr": "Спојите више слика у један мозаик — збијену мрежу плочица једнаке висине. Превуците плочице да промените редослед, ✕ да их уклоните. Генерише се јединствен провидан PNG уметнут као слика; касније се може поново уредити преко наредбе „Уреди слику на положају курсора“.", "bn": "অনেকগুলি ছবিকে একটি কুইল্টে মিলিয়ে দিন — একই উচ্চতার টালির একটি ঘন গ্রিড। ক্রম বদলাতে টালি টেনে সরান, সরাতে ✕ চাপুন। একটিমাত্র স্বচ্ছ PNG তৈরি হয়ে চিত্র হিসেবে সন্নিবেশিত হয়; পরে 'কার্সারের অবস্থানে চিত্র সম্পাদনা করুন'-এর মাধ্যমে আবার সম্পাদনাযোগ্য।", "ca": "Combina diverses imatges en un sol mosaic — una graella compacta de peces amb la mateixa alçada. Arrossega les peces per reordenar-les, ✕ per eliminar-les. Genera un únic PNG transparent inserit com a figura; es pot tornar a editar més endavant amb «Edita la figura al cursor».", "el": "Συνδυάστε πολλές εικόνες σε ένα κολάζ — ένα πυκνό πλέγμα από πλακίδια ομοιόμορφου ύψους. Σύρετε τα πλακίδια για αναδιάταξη, ✕ για αφαίρεση. Δημιουργεί ένα ενιαίο διαφανές PNG που εισάγεται ως εικόνα· επεξεργάσιμο ξανά αργότερα μέσω της εντολής «Επεξεργασία εικόνας στον δρομέα».", "ro": "Combină mai multe imagini într-un singur mozaic — o grilă compactă de plăci de înălțime uniformă. Trageți plăcile pentru a le reordona, ✕ pentru a le elimina. Generează un singur PNG transparent, inserat ca figură; reeditabil ulterior prin „Editează figura de la cursor”.", "sv": "Kombinera flera bilder till en mosaik — ett tätt rutnät av rutor med enhetlig höjd. Dra rutor för att ändra ordning, ✕ för att ta bort. Genererar en enda transparent PNG som infogas som en figur; kan redigeras senare via 'Redigera figur vid markören'.", "fi": "Yhdistä useita kuvia yhdeksi tilkkuistoksi — tiivis ruudukko samankorkuisia laattoja. Raahaa laattoja järjestääksesi uudelleen, ✕ poistaaksesi. Luo yhden läpinäkyvän PNG-kuvan, joka lisätään kuvana; muokattavissa myöhemmin komennolla 'Muokkaa kohdistimen kohdalla olevaa kuvaa'.", "hu": "Sok kép egyesítése egyetlen mozaikká — azonos magasságú csempék szoros rácsa. Húzza a csempéket az átrendezéshez, ✕ az eltávolításhoz. Egyetlen átlátszó PNG-t hoz létre, amely ábraként kerül beszúrásra; később az „Ábra szerkesztése a kurzornál” paranccsal újra szerkeszthető.", "sq": "Kombinoni shumë imazhe në një jorgan të vetëm — një rrjet i ngjeshur pllakash me lartësi njëtrajtshme. Tërhiqni pllakat për t'i rirenditur, ✕ për t'i hequr. Gjeneron një PNG të vetëm transparent të vendosur si figurë; e riredaktueshme më vonë përmes 'Redakto figurën te kursori'.", "no": "Kombiner mange bilder til én mosaikk — et tett rutenett av fliser med lik høyde. Dra flisene for å endre rekkefølgen, ✕ for å fjerne. Genererer én gjennomsiktig PNG som settes inn som figur; kan redigeres på nytt senere via «Rediger figur ved markøren».", "lv": "Apvieno vairākus attēlus vienā kolāžā — blīvā vienāda augstuma flīžu režģī. Velciet flīzes, lai mainītu secību, ✕, lai noņemtu. Izveido vienu caurspīdīgu PNG failu, kas tiek ievietots kā attēls; vēlāk to var atkārtoti rediģēt, izmantojot komandu ‘Rediģēt attēlu pie kursora’.", "vi": "Kết hợp nhiều ảnh thành một ảnh ghép — một lưới ô đều chiều cao xếp khít nhau. Kéo các ô để sắp xếp lại, bấm ✕ để xóa. Tạo ra một tệp PNG trong suốt duy nhất được chèn dưới dạng hình; có thể sửa lại sau này qua lệnh 'Sửa hình tại con trỏ'.", "he": "שילוב תמונות רבות לפסיפס אחד — רשת צפופה של אריחים בגובה אחיד. יש לגרור אריחים כדי לשנות את סדרם, ✕ להסרה. נוצר קובץ PNG שקוף יחיד המוכנס כאיור; ניתן לערוך אותו שוב מאוחר יותר דרך 'עריכת האיור בסמן'.", "ms": "Gabungkan banyak imej menjadi satu kuilt — grid padat jubin bertinggi seragam. Seret jubin untuk menyusun semula, ✕ untuk mengeluarkan. Menjana satu PNG lutsinar yang disisipkan sebagai rajah; boleh disunting semula kemudian melalui 'Sunting rajah pada kursor'.", "id": "Gabungkan banyak gambar menjadi satu quilt — kisi rapat berisi ubin dengan tinggi seragam. Seret ubin untuk mengubah urutan, ✕ untuk menghapus. Menghasilkan satu PNG transparan yang disisipkan sebagai gambar; dapat disunting ulang nanti melalui 'Sunting gambar di kursor'.", "fa": "چندین تصویر را در یک موزاییک ترکیب می‌کند — شبکه‌ای فشرده از کاشی‌های هم‌ارتفاع. کاشی‌ها را برای تغییر ترتیب بکشید، با ✕ حذف کنید. یک PNG شفاف را به‌صورت شکل درج می‌کند؛ بعداً از طریق «ویرایش شکل در مکان‌نما» قابل ویرایش مجدد است.", "be": "Аб'яднайце некалькі відарысаў у адну мазаіку — шчыльную сетку плітак аднолькавай вышыні. Перацягвайце пліткі, каб змяніць парадак, ✕ — каб выдаліць. Стварае адзін празрысты PNG, устаўлены як малюнак; яго можна пазней адрэдагаваць камандай «Рэдагаваць малюнак пад курсорам».", "ne": "धेरै छविलाई एउटै क्विल्टमा संयोजन गर्नुहोस् — समान-उचाइका टाइलहरूको घना ग्रिड। क्रम मिलाउन टाइल तान्नुहोस्, हटाउन ✕ प्रयोग गर्नुहोस्। एउटा पारदर्शी PNG उत्पन्न गरी फिगरको रूपमा घुसाइन्छ; पछि 'कर्सरमा रहेको फिगर सम्पादन गर्नुहोस्' मार्फत पुनः सम्पादन गर्न सकिन्छ।", "th": "รวมภาพหลายภาพเข้าเป็นภาพปะติดชิ้นเดียว — ตารางแน่นของชิ้นภาพที่มีความสูงเท่ากัน ลากชิ้นภาพเพื่อจัดลำดับใหม่ กด ✕ เพื่อลบออก ระบบจะสร้างไฟล์ PNG แบบโปร่งใสไฟล์เดียวและแทรกเป็นภาพประกอบ สามารถแก้ไขซ้ำได้ภายหลังผ่านคำสั่ง 'แก้ไขภาพประกอบที่ตำแหน่งเคอร์เซอร์'", "uz": "Ko'p rasmni bitta kolajga birlashtiring — bir xil balandlikdagi kataklarning zich to'ri. Tartibni o'zgartirish uchun kataklarni tortib tashlang, o'chirish uchun ✕ bosing. Rasm sifatida kiritiladigan yagona shaffof PNG yaratiladi; keyinchalik 'Kursordagi rasmni tahrirlash' orqali qayta tahrirlanadi.", "am": "ብዙ ምስሎችን ወደ አንድ ስፌት አዋህድ — እኩል-ቁመት ያላቸው ንጣፎች ጥብቅ ፍርግርግ። ንጣፎችን ለማዘዋወር ይጎትቱ፣ ✕ ለማስወገድ። እንደ ስዕል የሚገባ አንድ ግልጽ PNG ይፈጥራል፤ በኋላ በ«ጠቋሚው ላይ ያለውን ስዕል አርትዕ» በኩል እንደገና ሊታረት ይችላል።", "sa": "बहूनि चित्राणि एकस्मिन् चित्रजाले संयोजयतु — समोच्च-खण्डानां सुसंहत-जालकम्। पुनःक्रमार्थं खण्डान् कर्षतु, अपाकरणार्थं ✕ नोदयतु। एकं पारदर्शि PNG चित्ररूपेण सन्निवेशितं निर्माति; पश्चात् 'कर्सरस्थाने चित्रसम्पादनम्' इत्यनेन पुनः सम्पाद्यम्।", "ga": "Cuir go leor íomhánna le chéile in aon chuilt amháin — greille dhlúth de thíleanna comhairde. Tarraing tíleanna chun iad a atheagrú, ✕ chun ceann a bhaint. Gineann sé PNG trédhearcach amháin a ionsáitear mar fhigiúr; féidir é a chur in eagar arís níos déanaí trí 'Cuir figiúr in eagar ag an gcúrsóir'.", "ka": "გააერთიანეთ ბევრი სურათი ერთ მოზაიკად — მჭიდრო ბადე ერთნაირი სიმაღლის ფილებით. გადაათრიეთ ფილები თანმიმდევრობის შესაცვლელად, ✕ — წასაშლელად. იქმნება ერთი გამჭვირვალე PNG, რომელიც ჩაისმება როგორც ფიგურა; მოგვიანებით ხელახლა რედაქტირებადია ბრძანებით „კურსორთან ფიგურის რედაქტირება“.", "kh": "បញ្ចូលរូបភាពជាច្រើនចូលគ្នាទៅជាក្បឿងរូបភាពមួយ — ក្រឡាចត្រង្គតឹងនៃក្បឿងកម្ពស់ស្មើគ្នា។ អូសក្បឿងដើម្បីរៀបលំដាប់ឡើងវិញ ចុច ✕ ដើម្បីលុប។ បង្កើតឯកសារ PNG ថ្លាតែមួយ ដែលបញ្ចូលជារូបភាព; អាចកែសម្រួលឡើងវិញនៅពេលក្រោយតាមរយៈ «Edit figure at cursor»។" },
  "Default — quilt in column, caption in margin": { "zh": "默认 — 拼图在正文栏，图注在边栏", "ja": "既定 — 本文カラムにキルト、余白にキャプション", "ko": "기본 — 본문 열에 퀼트, 여백에 캡션", "fr": "Par défaut — mosaïque dans la colonne, légende en marge", "it": "Predefinito — mosaico nella colonna, didascalia a margine", "es": "Predeterminado — mosaico en la columna, leyenda al margen", "zh-tw": "預設 — 拼圖在正文欄，圖注在邊欄", "de": "Standard – Mosaik in der Spalte, Bildunterschrift am Rand", "pt": "Predefinição — mosaico na coluna, legenda na margem", "ru": "По умолчанию — коллаж в колонке, подпись на полях", "uk": "Типово — мозаїка в колонці, підпис на полях", "pl": "Domyślnie — mozaika w kolumnie, podpis na marginesie", "nl": "Standaard — quilt in kolom, bijschrift in marge", "tr": "Varsayılan — kolaj sütunda, resim yazısı marjda", "pt-br": "Padrão — mosaico na coluna, legenda na margem", "cs": "Výchozí — mozaika ve sloupci, popisek na okraji", "sk": "Predvolené — mozaika v stĺpci, popis na okraji", "da": "Standard — quilt i spalten, billedtekst i margenen", "ar": "الافتراضي — اللُحمة في العمود، والتعليق التوضيحي في الهامش", "sr": "Подразумевано — мозаик у колони, легенда на маргини", "bn": "ডিফল্ট — কুইল্ট কলামে, ক্যাপশন মার্জিনে", "ca": "Per defecte — mosaic a la columna, peu de figura al marge", "el": "Προεπιλογή — το κολάζ στη στήλη, η λεζάντα στο περιθώριο", "ro": "Implicit — mozaicul în coloană, legenda în margine", "sv": "Standard — mosaik i spalten, bildtext i marginalen", "fi": "Oletus — tilkkuisto palstassa, kuvateksti marginaalissa", "hu": "Alapértelmezett — a mozaik a hasábban, a képaláírás a lapszélen", "sq": "Parazgjedhje — jorgani në kolonë, legjenda në margjinë", "no": "Standard — mosaikk i spalten, bildetekst i margen", "lv": "Noklusējums — kolāža slejā, paraksts malā", "vi": "Mặc định — ảnh ghép trong cột chính, chú thích ở lề", "he": "ברירת מחדל — הפסיפס בעמודה, הכיתוב בשוליים", "ms": "Lalai — kuilt dalam lajur, kapsyen di pinggir", "id": "Default — quilt di kolom, keterangan di pinggir", "fa": "پیش‌فرض — موزاییک در ستون، شرح تصویر در حاشیه", "be": "Прадвызначана — мазаіка ў калонцы, подпіс на палях", "ne": "पूर्वनिर्धारित — स्तम्भमा क्विल्ट, सीमान्तमा क्याप्सन", "th": "ค่าเริ่มต้น — ภาพปะติดอยู่ในคอลัมน์เนื้อหา คำบรรยายอยู่ริมขอบ", "uz": "Standart — kolaj ustunda, izoh hoshiyada", "am": "ነባሪ — ስፌት በአምድ ውስጥ፣ መግለጫ ጽሑፍ በኅዳግ ውስጥ", "sa": "पूर्वनिर्धारितम् — स्तम्भे चित्रजालं, सीमायां शीर्षकम्", "ga": "Réamhshocraithe — cuilt sa cholún, foscríbhinn san imeall", "ka": "ნაგულისხმევი — მოზაიკა სვეტში, წარწერა მინდორზე", "kh": "លំនាំដើម — ក្បឿងរូបភាពនៅក្នុងជួរឈរ ចំណងជើងនៅរឹម" },
  "Full-width — quilt spans column + margin": { "zh": "通栏 — 拼图横跨正文栏与边栏", "ja": "全幅 — キルトが本文カラムと余白にまたがる", "ko": "전체 폭 — 퀼트가 본문 열과 여백을 가로지름", "fr": "Pleine largeur — la mosaïque s'étend sur la colonne et la marge", "it": "Larghezza piena — il mosaico copre colonna e margine", "es": "Ancho completo — el mosaico ocupa columna y margen", "zh-tw": "通欄 — 拼圖橫跨正文欄與邊欄", "de": "Volle Breite – Mosaik über Spalte und Rand", "pt": "Largura total — o mosaico ocupa coluna + margem", "ru": "На всю ширину — коллаж занимает колонку и поля", "uk": "На всю ширину — мозаїка охоплює колонку та поля", "pl": "Pełna szerokość — mozaika obejmuje kolumnę i margines", "nl": "Volledige breedte — quilt beslaat kolom + marge", "tr": "Tam genişlik — kolaj sütun + marjı kaplar", "pt-br": "Largura total — mosaico ocupa coluna + margem", "cs": "Přes celou šířku — mozaika se rozpíná přes sloupec i okraj", "sk": "Na celú šírku — mozaika siaha cez stĺpec aj okraj", "da": "Fuld bredde — quilten spænder over spalte og margen", "ar": "بعرض كامل — تمتد اللُحمة عبر العمود والهامش", "sr": "Пуна ширина — мозаик заузима колону и маргину", "bn": "পূর্ণ-প্রস্থ — কুইল্ট কলাম ও মার্জিন জুড়ে বিস্তৃত", "ca": "Amplada completa — el mosaic ocupa la columna i el marge", "el": "Πλήρες πλάτος — το κολάζ εκτείνεται σε στήλη και περιθώριο", "ro": "Lățime completă — mozaicul se întinde pe coloană + margine", "sv": "Full bredd — mosaiken sträcker sig över spalt + marginal", "fi": "Koko leveys — tilkkuisto ulottuu palstan ja marginaalin yli", "hu": "Teljes szélesség — a mozaik átfogja a hasábot és a lapszélt", "sq": "Gjerësi e plotë — jorgani shtrihet në kolonë + margjinë", "no": "Full bredde — mosaikken spenner over spalte + marg", "lv": "Pilnā platumā — kolāža aizņem sleju un malu", "vi": "Toàn chiều rộng — ảnh ghép trải rộng qua cột chính và lề", "he": "רוחב מלא — הפסיפס משתרע על העמודה והשוליים", "ms": "Lebar penuh — kuilt merentasi lajur + pinggir", "id": "Lebar penuh — quilt membentang kolom + pinggir", "fa": "تمام‌عرض — موزاییک بر ستون و حاشیه گسترده می‌شود", "be": "На ўсю шырыню — мазаіка ахоплівае калонку і палі", "ne": "पूर्ण-चौडाइ — क्विल्टले स्तम्भ + सीमान्त दुवैमा फैलिन्छ", "th": "เต็มความกว้าง — ภาพปะติดคร่อมทั้งคอลัมน์เนื้อหาและริมขอบ", "uz": "To'liq kenglik — kolaj ustun + hoshiyani egallaydi", "am": "ሙሉ-ስፋት — ስፌቱ አምድ + ኅዳግን ይሸፍናል", "sa": "पूर्णविस्तारः — चित्रजालं स्तम्भं सीमां च व्याप्नोति", "ga": "Lánleithead — síneann an chuilt thar an gcolún + an t-imeall", "ka": "სრული სიგანე — მოზაიკა მოიცავს სვეტსაც და მინდორსაც", "kh": "ពេញទទឹង — ក្បឿងរូបភាពលាតសន្ធឹងលើជួរឈរ + រឹម" },
  "Tile height (px)": { "zh": "瓦片高度（像素）", "ja": "タイルの高さ（px）", "ko": "타일 높이(px)", "fr": "Hauteur de tuile (px)", "it": "Altezza della tessera (px)", "es": "Altura de tesela (px)", "zh-tw": "瓦片高度（畫素）", "de": "Kachelhöhe (px)", "pt": "Altura do bloco (px)", "ru": "Высота плитки (пикс.)", "uk": "Висота плитки (пкс)", "pl": "Wysokość kafelka (px)", "nl": "Tegelhoogte (px)", "tr": "Karo yüksekliği (px)", "pt-br": "Altura do bloco (px)", "cs": "Výška dlaždice (px)", "sk": "Výška dlaždice (px)", "da": "Flisehøjde (px)", "ar": "ارتفاع البلاطة (بكسل)", "sr": "Висина плочице (px)", "bn": "টালির উচ্চতা (px)", "ca": "Alçada de la peça (px)", "el": "Ύψος πλακιδίου (px)", "ro": "Înălțimea plăcii (px)", "sv": "Ruthöjd (px)", "fi": "Laatan korkeus (px)", "hu": "Csempemagasság (px)", "sq": "Lartësia e pllakës (px)", "no": "Flisehøyde (px)", "lv": "Flīzes augstums (px)", "vi": "Chiều cao ô (px)", "he": "גובה אריח (px)", "ms": "Tinggi jubin (px)", "id": "Tinggi ubin (px)", "fa": "ارتفاع کاشی (پیکسل)", "be": "Вышыня пліткі (пкс)", "ne": "टाइल उचाइ (px)", "th": "ความสูงของชิ้นภาพ (พิกเซล)", "uz": "Katak balandligi (px)", "am": "የንጣፍ ቁመት (px)", "sa": "खण्ड-उच्चता (px)", "ga": "Airde tíle (px)", "ka": "ფილის სიმაღლე (px)", "kh": "កម្ពស់ក្បឿង (ភិចសែល)" },
  "Shared height of every tile; widths follow each image's ratio.": { "zh": "所有瓦片的统一高度；宽度按各图比例计算。", "ja": "すべてのタイルに共通する高さ。幅は各画像の比率に従います。", "ko": "모든 타일의 공유 높이이며 너비는 각 이미지의 비율을 따릅니다.", "fr": "Hauteur commune à toutes les tuiles ; les largeurs suivent le ratio de chaque image.", "it": "Altezza condivisa di ogni tessera; le larghezze seguono il rapporto di ogni immagine.", "es": "Altura compartida de cada tesela; los anchos siguen la proporción de cada imagen.", "zh-tw": "所有瓦片的統一高度；寬度按各圖比例計算。", "de": "Gemeinsame Höhe aller Kacheln; die Breiten folgen dem Seitenverhältnis des jeweiligen Bildes.", "pt": "Altura partilhada por todos os blocos; as larguras seguem a proporção de cada imagem.", "ru": "Общая высота всех плиток; ширина каждой определяется пропорциями изображения.", "uk": "Спільна висота кожної плитки; ширина відповідає співвідношенню сторін кожного зображення.", "pl": "Wspólna wysokość każdego kafelka; szerokość wynika z proporcji poszczególnych obrazów.", "nl": "Gedeelde hoogte van elke tegel; breedtes volgen de verhouding van elke afbeelding.", "tr": "Her karonun ortak yüksekliği; genişlikler her görselin oranını izler.", "pt-br": "Altura compartilhada de cada bloco; as larguras seguem a proporção de cada imagem.", "cs": "Sdílená výška každé dlaždice; šířky se řídí poměrem stran daného obrázku.", "sk": "Spoločná výška každej dlaždice; šírky sa riadia pomerom jednotlivých obrázkov.", "da": "Fælles højde for hver flise; bredder følger hvert billedes forhold.", "ar": "ارتفاع مشترك لكل بلاطة؛ تتبع العروض نسبة كل صورة.", "sr": "Заједничка висина сваке плочице; ширине прате однос страница сваке слике.", "bn": "প্রতিটি টালির যৌথ উচ্চতা; প্রস্থ প্রতিটি ছবির নিজস্ব অনুপাত অনুসরণ করে।", "ca": "Alçada compartida de cada peça; les amplades segueixen la proporció de cada imatge.", "el": "Κοινό ύψος για κάθε πλακίδιο· τα πλάτη ακολουθούν την αναλογία κάθε εικόνας.", "ro": "Înălțime comună pentru fiecare placă; lățimile urmează raportul fiecărei imagini.", "sv": "Gemensam höjd för varje ruta; bredden följer respektive bilds förhållande.", "fi": "Kaikkien laattojen yhteinen korkeus; leveydet määräytyvät kunkin kuvan kuvasuhteesta.", "hu": "Minden csempe közös magassága; a szélességek az egyes képek arányát követik.", "sq": "Lartësi e përbashkët për çdo pllakë; gjerësitë ndjekin raportin e secilit imazh.", "no": "Felles høyde for hver flis; bredder følger hvert bildes forhold.", "lv": "Kopīgs katras flīzes augstums; platumi seko katra attēla proporcijai.", "vi": "Chiều cao dùng chung cho mọi ô; chiều rộng theo tỷ lệ từng ảnh.", "he": "גובה משותף לכל אריח; הרוחבים נגזרים מיחס כל תמונה.", "ms": "Tinggi dikongsi setiap jubin; lebar mengikut nisbah setiap imej.", "id": "Tinggi bersama setiap ubin; lebar mengikuti rasio setiap gambar.", "fa": "ارتفاع مشترک هر کاشی؛ عرض‌ها از نسبت هر تصویر پیروی می‌کنند.", "be": "Агульная вышыня кожнай пліткі; шырыня адпавядае суадносінам бакоў кожнага відарыса.", "ne": "प्रत्येक टाइलको साझा उचाइ; चौडाइहरू प्रत्येक छविको अनुपात अनुसार हुन्छन्।", "th": "ความสูงที่ใช้ร่วมกันของทุกชิ้นภาพ ส่วนความกว้างเป็นไปตามอัตราส่วนของแต่ละภาพ", "uz": "Har bir katakning umumiy balandligi; kengliklar har bir rasm nisbatiga amal qiladi.", "am": "የእያንዳንዱ ንጣፍ የተጋራ ቁመት፤ ስፋቶች የእያንዳንዱን ምስል ጥምርታ ይከተላሉ።", "sa": "प्रत्येकस्य खण्डस्य साधारणा उच्चता; विस्ताराः प्रत्येकस्य चित्रस्य अनुपातम् अनुसरन्ति।", "ga": "Airde chomhroinnte gach tíle; leanann na leithid cóimheas gach íomhá.", "ka": "ყველა ფილის საერთო სიმაღლე; სიგანეები მიჰყვება თითოეული სურათის პროპორციას.", "kh": "កម្ពស់រួមរបស់ក្បឿងនីមួយៗ; ទទឹងអនុវត្តតាមសមាមាត្ររបស់រូបភាពនីមួយៗ។" },
  "Zoom (%)": { "zh": "缩放（%）", "ja": "拡大率（%）", "ko": "확대(%)", "fr": "Zoom (%)", "it": "Zoom (%)", "es": "Zoom (%)", "zh-tw": "縮放（%）", "de": "Zoom (%)", "pt": "Zoom (%)", "ru": "Масштаб (%)", "uk": "Масштаб (%)", "pl": "Powiększenie (%)", "nl": "Zoom (%)", "tr": "Yakınlaştırma (%)", "pt-br": "Zoom (%)", "cs": "Přiblížení (%)", "sk": "Priblíženie (%)", "da": "Zoom (%)", "ar": "التكبير (%)", "sr": "Увеличање (%)", "bn": "জুম (%)", "ca": "Zoom (%)", "el": "Ζουμ (%)", "ro": "Zoom (%)", "sv": "Zoom (%)", "fi": "Zoomaus (%)", "hu": "Nagyítás (%)", "sq": "Zmadhimi (%)", "no": "Zoom (%)", "lv": "Tālummaiņa (%)", "vi": "Thu phóng (%)", "he": "זום (%)", "ms": "Zum (%)", "id": "Perbesaran (%)", "fa": "بزرگ‌نمایی (٪)", "be": "Маштаб (%)", "ne": "जुम (%)", "th": "ซูม (%)", "uz": "Kattalashtirish (%)", "am": "ማጉላት (%)", "sa": "आवर्धनम् (%)", "ga": "Súmáil (%)", "ka": "მასშტაბი (%)", "kh": "ពង្រីក (%)" },
  "Magnify and crop the image inside each tile.": { "zh": "放大并裁剪每个瓦片内的图片。", "ja": "各タイル内の画像を拡大してトリミングします。", "ko": "각 타일 안의 이미지를 확대하고 잘라냅니다.", "fr": "Agrandit et recadre l'image à l'intérieur de chaque tuile.", "it": "Ingrandisci e ritaglia l'immagine all'interno di ogni tessera.", "es": "Amplía y recorta la imagen dentro de cada tesela.", "zh-tw": "放大並裁剪每個瓦片內的圖片。", "de": "Das Bild innerhalb jeder Kachel vergrößern und beschneiden.", "pt": "Amplia e recorta a imagem dentro de cada bloco.", "ru": "Увеличивает и обрезает изображение внутри каждой плитки.", "uk": "Збільшити та обрізати зображення всередині кожної плитки.", "pl": "Powiększa i kadruje obraz wewnątrz każdego kafelka.", "nl": "Vergroot en bijsnijden van de afbeelding binnen elke tegel.", "tr": "Her karonun içindeki görseli büyütüp kırpar.", "pt-br": "Amplia e recorta a imagem dentro de cada bloco.", "cs": "Zvětšete a oříznete obrázek uvnitř každé dlaždice.", "sk": "Zväčšuje a oreže obrázok vnútri každej dlaždice.", "da": "Forstør og beskær billedet inde i hver flise.", "ar": "كبّر الصورة داخل كل بلاطة واقصصها.", "sr": "Увеличајте и исеците слику унутар сваке плочице.", "bn": "প্রতিটি টালির ভেতরে ছবি বড় করুন এবং ক্রপ করুন।", "ca": "Amplia i retalla la imatge dins de cada peça.", "el": "Μεγέθυνση και περικοπή της εικόνας μέσα σε κάθε πλακίδιο.", "ro": "Mărește și decupează imaginea din interiorul fiecărei plăci.", "sv": "Förstora och beskär bilden inuti varje ruta.", "fi": "Suurenna ja rajaa kuva kunkin laatan sisällä.", "hu": "A kép nagyítása és vágása az egyes csempéken belül.", "sq": "Zmadhoni dhe prisni imazhin brenda çdo pllake.", "no": "Forstørr og beskjær bildet inni hver flis.", "lv": "Palielina un apcērp attēlu katrā flīzē.", "vi": "Phóng to và cắt ảnh bên trong mỗi ô.", "he": "הגדלה וחיתוך של התמונה בתוך כל אריח.", "ms": "Besarkan dan potong imej di dalam setiap jubin.", "id": "Perbesar dan potong gambar di dalam setiap ubin.", "fa": "تصویر داخل هر کاشی را بزرگ‌نمایی و برش می‌دهد.", "be": "Павялічыць і абрэзаць відарыс унутры кожнай пліткі.", "ne": "प्रत्येक टाइलभित्रको छवि ठूलो पारी काट्नुहोस्।", "th": "ขยายและครอบตัดภาพภายในแต่ละชิ้นภาพ", "uz": "Har bir katak ichidagi rasmni kattalashtiring va kesing.", "am": "በእያንዳንዱ ንጣፍ ውስጥ ያለውን ምስል አጉላ እና ቁረጥ።", "sa": "प्रत्येकस्मिन् खण्डे चित्रं वर्धयतु छिनत्ति च।", "ga": "Formhéadaigh agus bearr an íomhá laistigh de gach tíl.", "ka": "გაადიდეთ და მოჭერით სურათი თითოეულ ფილაში.", "kh": "ពង្រីក និងកាត់រូបភាពនៅខាងក្នុងក្បឿងនីមួយៗ។" },
  "Grayscale": { "zh": "灰度", "ja": "グレースケール", "ko": "회색조", "fr": "Niveaux de gris", "it": "Scala di grigi", "es": "Escala de grises", "zh-tw": "灰階", "de": "Graustufen", "pt": "Escala de cinzentos", "ru": "Оттенки серого", "uk": "Відтінки сірого", "pl": "Skala szarości", "nl": "Grijstinten", "tr": "Gri tonlama", "pt-br": "Escala de cinza", "cs": "Odstíny šedi", "sk": "Odtiene sivej", "da": "Gråtone", "ar": "تدرّج رمادي", "sr": "Сиве тонове", "bn": "গ্রেস্কেল", "ca": "Escala de grisos", "el": "Κλίμακα του γκρι", "ro": "Tonuri de gri", "sv": "Gråskala", "fi": "Harmaasävy", "hu": "Szürkeárnyalat", "sq": "Shkallë gri", "no": "Gråtone", "lv": "Pelēktoņi", "vi": "Thang xám", "he": "גווני אפור", "ms": "Skala kelabu", "id": "Skala abu-abu", "fa": "سیاه‌وسفید", "be": "Адценні шэрага", "ne": "ग्रेस्केल", "th": "ขาวดำ", "uz": "Kulrang shkala", "am": "ግራጫ ልክ", "sa": "धूसरवर्णः", "ga": "Liathscála", "ka": "შავ-თეთრი", "kh": "ស្កាលពណ៌ប្រផេះ" },
  "Render the quilt in black and white.": { "zh": "以黑白方式渲染拼图。", "ja": "キルトを白黒で描画します。", "ko": "퀼트를 흑백으로 렌더링합니다.", "fr": "Affiche la mosaïque en noir et blanc.", "it": "Visualizza il mosaico in bianco e nero.", "es": "Renderiza el mosaico en blanco y negro.", "zh-tw": "以黑白方式渲染拼圖。", "de": "Das Mosaik in Schwarzweiß darstellen.", "pt": "Gera o mosaico a preto e branco.", "ru": "Отрисовывать коллаж в чёрно-белом виде.", "uk": "Відобразити мозаїку в чорно-білому вигляді.", "pl": "Renderuje mozaikę w czerni i bieli.", "nl": "Render de quilt in zwart-wit.", "tr": "Kolajı siyah beyaz olarak oluşturur.", "pt-br": "Renderiza o mosaico em preto e branco.", "cs": "Vykreslit mozaiku černobíle.", "sk": "Vykreslí mozaiku čiernobielo.", "da": "Gengiv quilten i sort-hvid.", "ar": "اعرض اللُحمة بالأبيض والأسود.", "sr": "Прикажи мозаик црно-бело.", "bn": "কুইল্টটি সাদা-কালোয় রেন্ডার করুন।", "ca": "Representa el mosaic en blanc i negre.", "el": "Απόδοση του κολάζ σε ασπρόμαυρο.", "ro": "Redă mozaicul în alb-negru.", "sv": "Rendera mosaiken i svartvitt.", "fi": "Piirrä tilkkuisto mustavalkoisena.", "hu": "A mozaik fekete-fehérben jelenjen meg.", "sq": "Vizatoje jorganin në bardh e zi.", "no": "Gjengi mosaikken i svart-hvitt.", "lv": "Atveido kolāžu melnbaltā krāsā.", "vi": "Hiển thị ảnh ghép ở dạng đen trắng.", "he": "עיבוד הפסיפס בשחור-לבן.", "ms": "Papar kuilt dalam hitam putih.", "id": "Render quilt dalam hitam putih.", "fa": "موزاییک را به‌صورت سیاه‌وسفید نمایش می‌دهد.", "be": "Адлюстраваць мазаіку ў чорна-белым выглядзе.", "ne": "क्विल्टलाई कालो-सेतोमा रेन्डर गर्नुहोस्।", "th": "แสดงผลภาพปะติดเป็นขาวดำ", "uz": "Kolajni oq-qora rangda chizish.", "am": "ስፌቱን በጥቁርና ነጭ አሳይ።", "sa": "चित्रजालं कृष्णशुक्लवर्णेन प्रदर्शयतु।", "ga": "Rindreáil an chuilt i ndubh agus bán.", "ka": "მოზაიკის ჩვენება შავ-თეთრად.", "kh": "បង្ហាញក្បឿងរូបភាពជាពណ៌ខ្មៅ-ស។" },
  "Loading quilt…": { "zh": "正在载入拼图…", "ja": "キルトを読み込み中…", "ko": "퀼트를 불러오는 중…", "fr": "Chargement de la mosaïque…", "it": "Caricamento del mosaico…", "es": "Cargando mosaico…", "zh-tw": "正在載入拼圖…", "de": "Mosaik wird geladen…", "pt": "A carregar o mosaico…", "ru": "Загрузка коллажа…", "uk": "Завантаження мозаїки…", "pl": "Wczytywanie mozaiki…", "nl": "Quilt wordt geladen…", "tr": "Kolaj yükleniyor…", "pt-br": "Carregando mosaico…", "cs": "Načítání mozaiky…", "sk": "Načítava sa mozaika…", "da": "Indlæser quilt…", "ar": "جارٍ تحميل اللُحمة…", "sr": "Учитавање мозаика…", "bn": "কুইল্ট লোড হচ্ছে…", "ca": "S’està carregant el mosaic…", "el": "Φόρτωση κολάζ…", "ro": "Se încarcă mozaicul…", "sv": "Läser in mosaik…", "fi": "Ladataan tilkkuistoa…", "hu": "Mozaik betöltése…", "sq": "Duke ngarkuar jorganin…", "no": "Laster inn mosaikk…", "lv": "Kolāža tiek ielādēta…", "vi": "Đang tải ảnh ghép…", "he": "טוען פסיפס…", "ms": "Memuatkan kuilt…", "id": "Memuat quilt…", "fa": "در حال بارگذاری موزاییک…", "be": "Загрузка мазаікі…", "ne": "क्विल्ट लोड हुँदैछ…", "th": "กำลังโหลดภาพปะติด…", "uz": "Kolaj yuklanmoqda…", "am": "ስፌት እየተጫነ ነው…", "sa": "चित्रजालम् आरोप्यते…", "ga": "Cuilt á lódáil…", "ka": "მოზაიკა იტვირთება…", "kh": "កំពុងផ្ទុកក្បឿងរូបភាព…" },
  "No images yet — drop some below to build the quilt.": { "zh": "尚无图片 — 在下方拖入图片以构建拼图。", "ja": "まだ画像がありません — 下にドロップしてキルトを作成してください。", "ko": "아직 이미지가 없습니다 — 아래에 이미지를 놓아 퀼트를 만드세요.", "fr": "Aucune image pour l'instant — déposez-en ci-dessous pour construire la mosaïque.", "it": "Ancora nessuna immagine — trascinane alcune qui sotto per costruire il mosaico.", "es": "Aún no hay imágenes — suelta algunas abajo para construir el mosaico.", "zh-tw": "尚無圖片 — 在下方拖入圖片以構建拼圖。", "de": "Noch keine Bilder – unten welche ablegen, um das Mosaik aufzubauen.", "pt": "Ainda sem imagens — largue algumas abaixo para construir o mosaico.", "ru": "Изображений пока нет — перетащите их ниже, чтобы создать коллаж.", "uk": "Поки що немає зображень — перетягніть їх нижче, щоб побудувати мозаїку.", "pl": "Brak obrazów — upuść je poniżej, aby zbudować mozaikę.", "nl": "Nog geen afbeeldingen — zet er hieronder een paar neer om de quilt op te bouwen.", "tr": "Henüz görsel yok — kolajı oluşturmak için aşağıya birkaç tane bırakın.", "pt-br": "Ainda sem imagens — solte algumas abaixo para montar o mosaico.", "cs": "Zatím žádné obrázky — přetáhněte je níže pro vytvoření mozaiky.", "sk": "Zatiaľ žiadne obrázky — pretiahnite ich nižšie a vytvorte mozaiku.", "da": "Endnu ingen billeder — slip nogle nedenfor for at opbygge quilten.", "ar": "لا صور بعد — أفلت بعضها أدناه لبناء اللُحمة.", "sr": "Још нема слика — превуците их испод да бисте изградили мозаик.", "bn": "এখনও কোনো ছবি নেই — কুইল্ট তৈরি করতে নিচে কিছু ছবি ছাড়ুন।", "ca": "Encara no hi ha imatges — deixa’n a sota per construir el mosaic.", "el": "Δεν υπάρχουν ακόμη εικόνες — αποθέστε μερικές παρακάτω για να φτιάξετε το κολάζ.", "ro": "Încă nicio imagine — plasați câteva mai jos pentru a construi mozaicul.", "sv": "Inga bilder än — släpp några nedan för att bygga mosaiken.", "fi": "Ei vielä kuvia — pudota niitä alle rakentaaksesi tilkkuiston.", "hu": "Még nincsenek képek — húzzon ide néhányat a mozaik felépítéséhez.", "sq": "Ende pa imazhe — lëshoni disa më poshtë për të ndërtuar jorganin.", "no": "Ingen bilder ennå — slipp noen nedenfor for å bygge mosaikken.", "lv": "Vēl nav attēlu — nometiet dažus zemāk, lai izveidotu kolāžu.", "vi": "Chưa có ảnh nào — thả vài ảnh bên dưới để tạo ảnh ghép.", "he": "אין עדיין תמונות — יש להשליך כמה למטה כדי לבנות את הפסיפס.", "ms": "Belum ada imej — jatuhkan beberapa di bawah untuk membina kuilt.", "id": "Belum ada gambar — jatuhkan beberapa di bawah untuk membangun quilt.", "fa": "هنوز تصویری نیست — چند تصویر در زیر رها کنید تا موزاییک ساخته شود.", "be": "Пакуль няма відарысаў — перацягніце іх ніжэй, каб пабудаваць мазаіку.", "ne": "अहिलेसम्म कुनै छवि छैन — क्विल्ट बनाउन तल केही छवि थप्नुहोस्।", "th": "ยังไม่มีภาพ — วางภาพไว้ด้านล่างนี้เพื่อสร้างภาพปะติด", "uz": "Hali rasm yo'q — kolaj yaratish uchun quyiga bir nechtasini tashlang.", "am": "እስካሁን ምስል የለም — ስፌቱን ለመገንባት ከታች ጣል ያድርጉ።", "sa": "अद्यापि चित्राणि न सन्ति — चित्रजालनिर्माणार्थम् अधः कानिचित् क्षिपतु।", "ga": "Níl aon íomhá ann fós — scaoil cuid díobh thíos chun an chuilt a thógáil.", "ka": "სურათები ჯერ არ არის — ჩამოაგდეთ ქვემოთ მოზაიკის ასაშენებლად.", "kh": "មិនទាន់មានរូបភាពនៅឡើយ — ទម្លាក់រូបភាពខ្លះនៅខាងក្រោមដើម្បីបង្កើតក្បឿងរូបភាព។" },
  "Save quilt": { "zh": "保存拼图", "ja": "キルトを保存", "ko": "퀼트 저장", "fr": "Enregistrer la mosaïque", "it": "Salva mosaico", "es": "Guardar mosaico", "zh-tw": "儲存拼圖", "de": "Mosaik speichern", "pt": "Guardar mosaico", "ru": "Сохранить коллаж", "uk": "Зберегти мозаїку", "pl": "Zapisz mozaikę", "nl": "Quilt opslaan", "tr": "Kolajı kaydet", "pt-br": "Salvar mosaico", "cs": "Uložit mozaiku", "sk": "Uložiť mozaiku", "da": "Gem quilt", "ar": "حفظ اللُحمة", "sr": "Сачувај мозаик", "bn": "কুইল্ট সংরক্ষণ করুন", "ca": "Desa el mosaic", "el": "Αποθήκευση κολάζ", "ro": "Salvează mozaicul", "sv": "Spara mosaik", "fi": "Tallenna tilkkuisto", "hu": "Mozaik mentése", "sq": "Ruaj jorganin", "no": "Lagre mosaikk", "lv": "Saglabāt kolāžu", "vi": "Lưu ảnh ghép", "he": "שמירת הפסיפס", "ms": "Simpan kuilt", "id": "Simpan quilt", "fa": "ذخیرهٔ موزاییک", "be": "Захаваць мазаіку", "ne": "क्विल्ट सुरक्षित गर्नुहोस्", "th": "บันทึกภาพปะติด", "uz": "Kolajni saqlash", "am": "ስፌት አስቀምጥ", "sa": "चित्रजालं रक्षतु", "ga": "Sábháil cuilt", "ka": "მოზაიკის შენახვა", "kh": "រក្សាទុកក្បឿងរូបភាព" },
  "Generate & insert quilt": { "zh": "生成并插入拼图", "ja": "キルトを生成して挿入", "ko": "퀼트 생성 및 삽입", "fr": "Générer et insérer la mosaïque", "it": "Genera e inserisci il mosaico", "es": "Generar e insertar mosaico", "zh-tw": "生成並插入拼圖", "de": "Mosaik erzeugen und einfügen", "pt": "Gerar e inserir mosaico", "ru": "Создать и вставить коллаж", "uk": "Створити та вставити мозаїку", "pl": "Wygeneruj i wstaw mozaikę", "nl": "Quilt genereren en invoegen", "tr": "Kolajı üret ve ekle", "pt-br": "Gerar e inserir mosaico", "cs": "Vygenerovat a vložit mozaiku", "sk": "Vytvoriť a vložiť mozaiku", "da": "Generér og indsæt quilt", "ar": "توليد اللُحمة وإدراجها", "sr": "Генериши и уметни мозаик", "bn": "কুইল্ট তৈরি করে সন্নিবেশ করুন", "ca": "Genera i insereix el mosaic", "el": "Δημιουργία και εισαγωγή κολάζ", "ro": "Generează și inserează mozaicul", "sv": "Generera och infoga mosaik", "fi": "Luo ja lisää tilkkuisto", "hu": "Mozaik létrehozása és beszúrása", "sq": "Gjenero dhe vendos jorganin", "no": "Generer og sett inn mosaikk", "lv": "Izveidot un ievietot kolāžu", "vi": "Tạo và chèn ảnh ghép", "he": "יצירה והוספה של הפסיפס", "ms": "Jana & sisip kuilt", "id": "Buat & sisipkan quilt", "fa": "ساخت و درج موزاییک", "be": "Стварыць і ўставіць мазаіку", "ne": "क्विल्ट उत्पन्न गरी घुसाउनुहोस्", "th": "สร้างและแทรกภาพปะติด", "uz": "Kolaj yaratish va kiritish", "am": "ስፌት ፍጠር እና አስገባ", "sa": "चित्रजालं निर्मातु सन्निवेशयतु च", "ga": "Gin agus ionsáigh cuilt", "ka": "მოზაიკის გენერირება და ჩასმა", "kh": "បង្កើត និងបញ្ចូលក្បឿងរូបភាព" }
};
// TUFTE-L10N:END figures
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

// Tufte Figures — drop-to-insert Tufte-style figures.
//
// Three display modes, written as portable Markdown and rendered by the
// companion stylesheet in Reading view only (the editor stays single-column,
// matching the Tufte Sidenotes plugin):
//
//   1. Default — image in the text column, caption floated into the margin:
//        > [!figure] Fig. 1.
//        > ![[diagram.png|Alt]]
//        > Caption text.
//
//        ^fig-1
//
//   2. Full-width — image spans column + margin, caption below:
//        > [!figure-full] Fig. 2.
//        > ![[wide.png|Alt]]
//        > Caption text.
//
//        ^fig-2
//
//   3. Margin figure — image and caption both in the margin:
//        > [!figure-margin] Fig. 3.
//        > ![[small.png|Alt]]
//        > Caption text.
//
//        ^fig-3
//
// Each figure carries a `^fig-N` block anchor so the clickable in-text
// indicator `[[#^fig-N|(Fig. N)]]` resolves and scrolls to it.

const ENABLED_CLASS = "tufte-figures-enabled";
const DEFAULT_SETTINGS = {
  interceptDrops: true,
  labelPrefix: "Fig.",
  quiltFolder: "img/quilt"
};

const ANCHOR_LINE_RE = /^\s*\^fig-(\d+)\s*$/;
const CALLOUT_HEADER_RE = /^(\s*>\s*\[!([a-z-]+)\][+-]?)(?:\s+(.*))?$/i;
const BLOCKQUOTE_LINE_RE = /^\s*>\s?(.*)$/;
const IMAGE_MARKDOWN_RE = /^\s*(?:!\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\))\s*$/;
// Same image embed, but as a *leading* match so trailing label/caption text
// on the same line can follow (multi-image entry lines).
const IMAGE_LEAD_RE = /^\s*(!\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\))\s*(.*)$/;
// `(label) caption` — the order letter in parentheses, then the caption.
const ENTRY_LABEL_RE = /^\(([^)]*)\)\s*(.*)$/;
const FIGURE_CALLOUT_TYPES = new Set([
  "figure",
  "figure-full",
  "figure-margin",
  "marginnote"
]);
const CAPTION_MARKER_RE = /^\s*\[!caption\]\s*/i;

module.exports = class TufteFiguresPlugin extends Plugin {
  async onload() {
    await this.loadSettings();
    this.syncEnabledClass();
    this.register(() => {
      document.body?.classList.remove(ENABLED_CLASS);
      document.documentElement?.classList.remove(ENABLED_CLASS);
    });

    // Keep the enabled class in sync as the active theme changes.
    this.registerEvent(
      this.app.workspace.on("css-change", () => this.syncEnabledClass())
    );
    this.registerEvent(
      this.app.workspace.on("layout-change", () => this.syncEnabledClass())
    );

    this.addSettingTab(new FigureSettingTab(this.app, this));
    this.registerEditorExtension([figureAnchorField, pressedButtonWatcher]);

    this.addCommand({
      id: "insert-figure",
      name: tt("Insert figure"),
      editorCallback: (editor) => {
        const line = editor.getLine(editor.getCursor().line) || "";
        const m = line.match(/!\[\[[^\]]+\]\]|!\[[^\]]*\]\([^)]+\)/);
        new FigureModal(this.app, this, editor, {
          embed: m ? m[0] : "",
          altDefault: "",
          pos: editor.getCursor()
        }).open();
      }
    });

    // Contextual: only available while the cursor sits inside a figure
    // callout. Opens the modal pre-filled with that figure, replacing it on
    // save. Bind a hotkey in Settings → Hotkeys.
    this.addCommand({
      id: "edit-figure",
      name: tt("Edit figure at cursor"),
      editorCheckCallback: (checking, editor) => {
        const found = findFigureAtCursor(editor);
        if (!found) return false;
        if (checking) return true;
        const parsed = parseFigureBlock(found.lines);
        const sourcePath = this.app.workspace.getActiveFile()?.path || "";
        // A single-image figure embedding `quilt-<id>.png` with a saved config
        // sidecar re-opens on the quilt tab; everything else opens as before.
        (async () => {
          let quilt = null;
          if (parsed.images.length === 1) {
            const id = quiltIdFromEmbed(parsed.images[0].embed);
            if (id) {
              const dir = quiltDir(this.app, id);
              try {
                if (await this.app.vault.adapter.exists(`${dir}/config.json`)) {
                  quilt = { id, dir };
                }
              } catch {}
            }
          }
          new FigureModal(this.app, this, editor, {
            edit: parsed,
            editRange: { from: found.start, to: found.end },
            pos: editor.getCursor(),
            sourcePath,
            quilt
          }).open();
        })();
        return true;
      }
    });

    this.addCommand({
      id: "insert-image-quilt",
      name: tt("Insert image quilt"),
      editorCallback: (editor) => {
        new FigureModal(this.app, this, editor, {
          embed: "",
          altDefault: "",
          pos: editor.getCursor(),
          openTab: "quilt",
          sourcePath: this.app.workspace.getActiveFile()?.path || ""
        }).open();
      }
    });

    this.addCommand({
      id: "insert-figure-reference",
      name: tt("Insert figure reference"),
      editorCallback: (editor) => {
        new FigureReferenceModal(this.app, this, editor).open();
      }
    });

    this.addCommand({
      id: "renumber-figures",
      name: tt("Renumber all figures"),
      editorCallback: (editor) => {
        const count = renumberAllFigures(editor);
        new Notice(
          count
            ? tt("Renumbered") === "Renumbered"
              ? `Renumbered ${count} figure${count === 1 ? "" : "s"}`
              : `${tt("Renumbered")} ${count} 个图`
            : tt("No figures found to renumber")
        );
      }
    });

    this.registerEvent(
      this.app.workspace.on("editor-drop", (evt, editor, info) =>
        this.handleImageInsertEvent(evt, editor, info, "drop")
      )
    );
    this.registerEvent(
      this.app.workspace.on("editor-paste", (evt, editor, info) =>
        this.handleImageInsertEvent(evt, editor, info, "paste")
      )
    );

    // Markdown postprocessor — default figures get a canonical DOM so Reading
    // view can place the caption in the margin. Live Preview keeps the same
    // DOM but CSS hides the injected label there because the editable callout
    // title already shows "Fig. N.".
    this.registerMarkdownPostProcessor(async (el, ctx) => {
      if (!this.syncEnabledClass()) return;
      for (const callout of matchingElements(el, '.callout[data-callout="figure"]')) {
        await decorateDefaultFigure(callout, ctx, this.app, this, el);
      }
      for (const callout of matchingElements(el, '.callout[data-callout="figure-full"]')) {
        await decorateFullFigure(callout, ctx, this.app, this, el);
      }
      for (const callout of matchingElements(el, '.callout[data-callout="figure-margin"]')) {
        await decorateMarginFigure(callout, ctx, this.app, this, el);
      }
      matchingElements(el, '.callout[data-callout="marginnote"]').forEach(decorateLegacyMarginFigure);
      hideOrphanFigureAnchors(el);
    });

    // Click a figure image in Reading view to enlarge it (lightbox).
    this.registerDomEvent(
      document,
      "click",
      (evt) => this.handleFigureImageClick(evt),
      { capture: true }
    );

    // Snapshot any image being dragged from inside Obsidian (file explorer,
    // search, etc.) the moment the drag starts. The drag manager is sometimes
    // cleared before `editor-drop` fires, so this snapshot is the reliable
    // source for opening the modal on an internally-dragged image.
    this._lastDraggedImages = [];
    this._lastDragStartedAt = 0;
    this.registerDomEvent(document, "dragstart", (e) => {
      this._lastDraggedImages = this.imagesFromDragSource(e);
      this._lastDragStartedAt = Date.now();
    });
    this.registerDomEvent(document, "dragend", () => {
      this._lastDraggedImages = [];
    });

    // Obsidian ≥1.6 (verified against 1.13.4's app.js): when a drag begins
    // INSIDE the app, the editor's drop handler sees app.dragManager.draggable
    // and inserts a plain link directly — `editor-drop` is only triggered on
    // its external-drag branch, so handleImageInsertEvent never runs for a
    // drag from the file explorer. Catch the DOM drop first, in the capture
    // phase, and open the figure modal from there.
    this.registerDomEvent(
      document,
      "drop",
      (e) => this.handleInternalDropCapture(e),
      { capture: true }
    );
  }

  // Capture-phase companion to handleImageInsertEvent, for image drags that
  // start inside the vault (file explorer, search, bookmarks) and would
  // otherwise be consumed by Obsidian's own drop handling before
  // `editor-drop` ever fires.
  handleInternalDropCapture(evt) {
    if (!evt || evt.defaultPrevented) return;
    if (!this.settings.interceptDrops) return;
    // A held modifier asks Obsidian for one of its alternate drop behaviors
    // (copy path, drop-into-pane…) — stay out of the way.
    if (evt.shiftKey || evt.altKey || evt.ctrlKey || evt.metaKey) return;
    const target = evt.target;
    if (!(target instanceof Element)) return;
    // Only editable Markdown panes. Reading view and the modal's own drop
    // zones keep their existing handling.
    const paneEl = target.closest(".markdown-source-view.mod-cm6");
    if (!paneEl) return;
    // Only drags that started inside the vault and carry an image file;
    // external OS drags leave both sources empty and fall through to the
    // `editor-drop` path.
    const tfile =
      draggedImageFiles(this.app)[0] || this.snapshotImage() || null;
    if (!tfile) return;
    if (!this.syncEnabledClass()) return;
    const view = this.markdownViewAround(paneEl);
    const editor = view && view.editor;
    if (!editor) return;
    evt.preventDefault();
    evt.stopPropagation();
    // Consume the snapshot so a missed `dragend` can't leave it around to
    // hijack a later, unrelated drop.
    this._lastDraggedImages = [];
    const pos = posFromMouse(editor, evt) || editor.getCursor();
    const sourcePath =
      (view.file && view.file.path) ||
      this.app.workspace.getActiveFile()?.path ||
      "";
    const embed = this.buildEmbed(tfile, sourcePath);
    // Insertions never seed alt text: a `|alt` display segment on the embed
    // renders as a grey caption box under the figure, so alt stays opt-in
    // via the modal's Alt field. Same rule on every insertion path below.
    new FigureModal(this.app, this, editor, {
      embed,
      altDefault: "",
      pos,
      sourcePath
    }).open();
  }

  // The dragstart snapshot, guarded by age: if a `dragend` was ever missed
  // (window teardown mid-drag), a stale snapshot must not claim a later,
  // unrelated drop. Any real drag's drop lands well within the window.
  snapshotImage() {
    if (!this._lastDraggedImages || !this._lastDraggedImages.length) return null;
    if (Date.now() - (this._lastDragStartedAt || 0) > 30000) return null;
    return this._lastDraggedImages[0];
  }

  // The markdown view whose DOM contains `el` — the drop may land on a pane
  // that isn't the active one.
  markdownViewAround(el) {
    let found = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf && leaf.view;
      if (
        !found &&
        view &&
        typeof view.getViewType === "function" &&
        view.getViewType() === "markdown" &&
        view.containerEl &&
        view.containerEl.contains(el)
      ) {
        found = view;
      }
    });
    return found;
  }

  // Resolve the image TFile(s) at the source of a drag: first the Obsidian
  // drag manager, then a `data-path` attribute on the dragged element (file
  // explorer / search rows carry one), so we don't depend solely on internals.
  imagesFromDragSource(e) {
    const fromManager = draggedImageFiles(this.app);
    if (fromManager.length) return fromManager;
    const el = e.target && e.target.closest ? e.target.closest("[data-path]") : null;
    if (el) {
      const p = el.getAttribute("data-path");
      const f = p ? this.app.vault.getAbstractFileByPath(p) : null;
      if (isImageTFile(f)) return [f];
    }
    return [];
  }

  handleFigureImageClick(evt) {
    if (!this.syncEnabledClass()) return;
    const target = evt.target;
    if (!(target instanceof HTMLImageElement)) return;
    if (!target.closest(".markdown-preview-view")) return;
    if (
      !target.closest(
        '.callout[data-callout="figure"], .callout[data-callout="figure-full"], .callout[data-callout="figure-margin"], .callout[data-callout="marginnote"]'
      )
    ) {
      return;
    }
    evt.preventDefault();
    evt.stopPropagation();
    this.openLightbox(target.currentSrc || target.src, target.alt || "");
  }

  openLightbox(src, alt) {
    if (!src) return;
    const overlay = document.createElement("div");
    overlay.className = "tufte-fig-lightbox";
    const img = document.createElement("img");
    img.src = src;
    if (alt) img.alt = alt;
    overlay.appendChild(img);

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey, true);
    };
    overlay.addEventListener("click", close);
    document.addEventListener("keydown", onKey, true);
    document.body.appendChild(overlay);
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  syncEnabledClass() {
    const enabled = this.isTufteThemeActive();
    document.body?.classList.toggle(ENABLED_CLASS, enabled);
    document.documentElement?.classList.toggle(ENABLED_CLASS, enabled);
    return enabled;
  }

  isTufteThemeActive() {
    // Desktop: vault config exposes the active CSS theme name.
    try {
      if (this.app.vault.getConfig?.("cssTheme") === "Tufte") return true;
    } catch {}
    // Mobile / fallback: probe for a CSS variable the theme defines.
    try {
      const targets = [
        document.body,
        document.documentElement,
        document.querySelector(".workspace-leaf.mod-active") ||
          document.querySelector(".markdown-source-view, .markdown-preview-view")
      ].filter(Boolean);
      for (const target of targets) {
        const probe = getComputedStyle(target)
          .getPropertyValue("--tufte-accent")
          .trim();
        if (probe.length > 0) return true;
      }
    } catch {}
    return false;
  }

  handleImageInsertEvent(evt, editor, info, kind) {
    if (!evt || evt.defaultPrevented) return;
    if (!this.settings.interceptDrops) return;
    if (!this.syncEnabledClass()) return;

    const dt = kind === "drop" ? evt.dataTransfer : evt.clipboardData;
    const file = firstImageFile(dt);

    let pos = editor.getCursor();
    if (kind === "drop") {
      const dropPos = posFromMouse(editor, evt);
      if (dropPos) pos = dropPos;
    }

    if (file) {
      evt.preventDefault();
      this.saveAndOpenModal(file, editor, info, pos);
      return;
    }

    // Internal vault image (dragged from the file explorer or as a link):
    // there's no external File, but Obsidian's drag manager — or the dropped
    // text — points at an existing image TFile. Open the modal on it directly.
    if (kind === "drop") {
      const tfile = this.internalImageFromDrop(evt, info);
      if (tfile) {
        evt.preventDefault();
        const sourcePath =
          info?.file?.path || this.app.workspace.getActiveFile()?.path || "";
        const embed = this.buildEmbed(tfile, sourcePath);
        new FigureModal(this.app, this, editor, {
          embed,
          altDefault: "",
          pos,
          sourcePath
        }).open();
      }
    }
  }

  internalImageFromDrop(evt, info) {
    const fromManager = draggedImageFiles(this.app);
    if (fromManager.length) return fromManager[0];

    // Snapshot captured at dragstart — survives the drag manager being cleared
    // before this drop event fires (the common file-explorer case).
    const snap = this.snapshotImage();
    if (snap) return snap;

    let text = "";
    try {
      text = evt.dataTransfer?.getData("text/plain") || "";
    } catch {}
    const linkpath = linkpathFromDropText(text);
    if (!linkpath) return null;
    const sourcePath =
      info?.file?.path || this.app.workspace.getActiveFile()?.path || "";
    const f = this.app.metadataCache.getFirstLinkpathDest(linkpath, sourcePath);
    return isImageTFile(f) ? f : null;
  }

  async saveAndOpenModal(file, editor, info, pos) {
    const sourcePath =
      info?.file?.path || this.app.workspace.getActiveFile()?.path || "";

    let embed = "";
    try {
      const ext = extFromType(file.type) || fileExt(file.name) || "png";
      const baseName =
        file.name && file.name.toLowerCase() !== "image.png"
          ? file.name
          : `pasted-image-${Date.now()}.${ext}`;
      const path = await this.app.fileManager.getAvailablePathForAttachment(
        baseName,
        sourcePath
      );
      const buffer = await file.arrayBuffer();
      const tfile = await this.app.vault.createBinary(path, buffer);
      embed = this.buildEmbed(tfile, sourcePath);
    } catch (e) {
      console.error("tufte-figures: failed to save dropped image", e);
      new Notice(tt("Tufte Figures: couldn't save the image."));
      return;
    }

    new FigureModal(this.app, this, editor, { embed, altDefault: "", pos, sourcePath }).open();
  }

  buildEmbed(tfile, sourcePath) {
    let link = "";
    try {
      link = this.app.fileManager.generateMarkdownLink(tfile, sourcePath) || "";
    } catch {}
    if (!link) link = `![[${tfile.path}]]`;
    if (!link.startsWith("!")) link = "!" + link;
    return link;
  }

};

// --- image-event helpers -------------------------------------------------

const IMAGE_EXTS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "svg",
  "bmp",
  "avif",
  "heic",
  "heif"
]);

function isImageTFile(file) {
  return !!(file && file.extension && IMAGE_EXTS.has(file.extension.toLowerCase()));
}

// Image TFiles currently being dragged from inside Obsidian (file explorer,
// search results, etc.), via the app drag manager.
function draggedImageFiles(app) {
  try {
    const d = app.dragManager && app.dragManager.draggable;
    if (!d) return [];
    if (Array.isArray(d.files)) return d.files.filter(isImageTFile);
    if (d.file && isImageTFile(d.file)) return [d.file];
  } catch {}
  return [];
}

// Best-effort linkpath from the text a drop carries — a wiki embed/link,
// a markdown link target, or a bare image path.
function linkpathFromDropText(text) {
  if (!text) return "";
  const wiki = text.match(/\[\[([^\]|#]+)/);
  if (wiki) return wiki[1].trim();
  const md = text.match(/\]\(([^)\s]+)/);
  if (md) {
    try {
      return decodeURIComponent(md[1].trim());
    } catch {
      return md[1].trim();
    }
  }
  const trimmed = text.trim();
  if (/\.(png|jpe?g|gif|webp|svg|bmp|avif|heic|heif)$/i.test(trimmed)) return trimmed;
  return "";
}

function firstImageFile(dt) {
  if (!dt) return null;
  const files = dt.files;
  if (files && files.length) {
    for (const f of files) {
      if (f && typeof f.type === "string" && f.type.startsWith("image/")) {
        return f;
      }
    }
  }
  const items = dt.items;
  if (items && items.length) {
    for (const it of items) {
      if (it.kind === "file" && it.type && it.type.startsWith("image/")) {
        const f = it.getAsFile();
        if (f) return f;
      }
    }
  }
  return null;
}

function posFromMouse(editor, evt) {
  try {
    const cm = editor.cm;
    if (cm && typeof cm.posAtCoords === "function") {
      const offset = cm.posAtCoords({ x: evt.clientX, y: evt.clientY });
      if (offset != null && typeof editor.offsetToPos === "function") {
        return editor.offsetToPos(offset);
      }
    }
  } catch {}
  return null;
}

function extFromType(type) {
  if (!type) return "";
  const map = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/gif": "gif",
    "image/webp": "webp",
    "image/svg+xml": "svg",
    "image/bmp": "bmp",
    "image/avif": "avif",
    "image/heic": "heic"
  };
  return map[type.toLowerCase()] || "";
}

function fileExt(name) {
  if (!name || name.indexOf(".") === -1) return "";
  return name.split(".").pop();
}

// --- embed parsing / sizing ----------------------------------------------

// A trailing pipe segment of `WIDTH` or `WIDTHxHEIGHT` is Obsidian's native
// image size; an earlier segment is alt/display text.
const EMBED_SIZE_RE = /^(\d+)(?:x(\d+))?$/;

// Split an image embed into its parts. Recognises wiki embeds
// (`![[path|alt|WxH]]`, any of alt/size optional) and markdown embeds
// (`![alt|WxH](url)`). `kind: "other"` means an embed we can't resize.
function parseEmbed(embed) {
  const raw = (embed || "").trim();

  const wiki = raw.match(/^!\[\[([^\]]+)\]\]$/);
  if (wiki) {
    const segs = wiki[1].split("|");
    const path = segs.shift();
    let width, height, alt;
    if (segs.length) {
      const size = segs[segs.length - 1].trim().match(EMBED_SIZE_RE);
      if (size) {
        width = size[1];
        height = size[2];
        segs.pop();
      }
    }
    if (segs.length) alt = segs.join("|");
    return { kind: "wiki", path, alt, width, height, raw };
  }

  const md = raw.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
  if (md) {
    const segs = (md[1] || "").split("|");
    let width, height;
    if (segs.length > 1) {
      const size = segs[segs.length - 1].trim().match(EMBED_SIZE_RE);
      if (size) {
        width = size[1];
        height = size[2];
        segs.pop();
      }
    }
    return { kind: "md", path: md[2], alt: segs.join("|"), width, height, raw };
  }

  return { kind: "other", path: "", alt: "", width: undefined, height: undefined, raw };
}

// Rebuild an embed string from parts, emitting Obsidian's native size token.
// `W` when only a width is set (height stays auto, preserving the ratio);
// `WxH` when an explicit independent height is set.
function composeEmbed(parts) {
  const { kind, path, raw } = parts;
  const alt = (parts.alt || "").trim();
  const width = parts.width != null ? String(parts.width).trim() : "";
  const height = parts.height != null ? String(parts.height).trim() : "";
  const size = width ? (height ? `${width}x${height}` : width) : "";

  if (kind === "wiki") {
    const segs = [path];
    if (alt) segs.push(alt);
    if (size) segs.push(size);
    return `![[${segs.join("|")}]]`;
  }

  if (kind === "md") {
    const altField = size ? `${alt}|${size}` : alt;
    return `![${altField}](${path})`;
  }

  return raw;
}

function embedHasSize(markdown) {
  return parseEmbed(markdown).width != null;
}

// --- image-quilt helpers -------------------------------------------------

function mimeFromExt(ext) {
  const e = (ext || "").toLowerCase();
  const map = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    svg: "image/svg+xml",
    bmp: "image/bmp",
    avif: "image/avif",
    heic: "image/heic",
    heif: "image/heif"
  };
  return map[e] || "image/png";
}

// Vault-adapter writeBinary wants an ArrayBuffer; normalise a Uint8Array view.
function toArrayBuffer(u8) {
  if (u8 instanceof ArrayBuffer) return u8;
  if (u8.byteOffset === 0 && u8.byteLength === u8.buffer.byteLength) return u8.buffer;
  return u8.slice().buffer;
}

// The hidden per-quilt folder under the vault config dir (e.g. `.obsidian`),
// so it never shows in the file explorer.
function quiltDir(app, id) {
  return `${app.vault.configDir}/plugins/tufte-figures/quilts/${id}`;
}

// Normalise the user's quilt-output folder setting to a clean vault-relative
// path (no leading/trailing slashes); empty means the vault root.
function normalizeQuiltFolder(s) {
  return String(s || "").trim().replace(/^\/+|\/+$/g, "");
}

// Create a folder and every missing parent, ignoring "already exists".
async function ensureFolder(adapter, path) {
  const parts = path.split("/").filter(Boolean);
  let cur = "";
  for (const part of parts) {
    cur = cur ? `${cur}/${part}` : part;
    try {
      if (!(await adapter.exists(cur))) await adapter.mkdir(cur);
    } catch {}
  }
}

// A figure that embeds `quilt-<id>.png` is a generated quilt; pull the id back
// out so its config sidecar can be located for re-editing.
function quiltIdFromEmbed(embed) {
  const parsed = parseEmbed(embed);
  const path = (parsed.path || "").split("#")[0];
  const m = path.match(/quilt-(\d+)(?:[ _-]\d+)?\.png$/i);
  return m ? m[1] : null;
}

// Pure layout: uniform-height tiles packed edge-to-edge left-to-right, wrapping
// when the next tile would exceed maxWidth. Ragged right edge (transparent in
// the export). Returns total {width,height} and per-tile {x,y,w,h} placements.
function layoutQuilt(tiles, rowHeight, maxWidth) {
  const limit = Math.max(rowHeight, maxWidth || 480);
  const placements = [];
  let x = 0;
  let y = 0;
  let widest = 0;
  for (const tile of tiles) {
    const w = Math.max(1, Math.round(rowHeight * (tile.ratio || 1)));
    if (x > 0 && x + w > limit) {
      y += rowHeight;
      x = 0;
    }
    placements.push({ tile, x, y, w, h: rowHeight });
    x += w;
    if (x > widest) widest = x;
  }
  return {
    width: widest,
    height: placements.length ? y + rowHeight : 0,
    placements
  };
}

// --- markdown builders ---------------------------------------------------

function buildFigureBlock(mode, fields) {
  const { embed, caption, number, labelPrefix } = fields;
  const num = number || "1";
  const parsed = parseEmbed(embed);
  const alt = fields.alt != null ? fields.alt.trim() : parsed.alt;
  const width = fields.width != null ? fields.width : parsed.width;
  const height = fields.height != null ? fields.height : parsed.height;
  const finalEmbed = composeEmbed({ ...parsed, alt, width, height });
  const anchor = `\n\n^fig-${num}`;
  const label = `${labelPrefix || "Fig."} ${num}.`;

  const calloutType =
    mode === "full" ? "figure-full" : mode === "margin" ? "figure-margin" : "figure";
  const cap = caption ? `\n> ${caption}` : "";
  // Callout title is the rendered figure label ("Fig. N.") — same text
  // both in the editor and in reading view.
  return `> [!${calloutType}] ${label}\n> ${finalEmbed}${cap}${anchor}`;
}

// A row of images in one callout (≥2 images). Each entry line is
// `> <embed> (label) caption`; a trailing non-image line is the overall
// caption. Per-image width is precomputed from the shared row height so the
// images render at equal heights with their ratios preserved.
function buildMultiFigureBlock(mode, fields) {
  const { entries, overallCaption, number, labelPrefix } = fields;
  const num = number || "1";
  const label = `${labelPrefix || "Fig."} ${num}.`;
  const calloutType =
    mode === "full" ? "figure-full" : mode === "margin" ? "figure-margin" : "figure";

  const lines = [`> [!${calloutType}] ${label}`];
  for (const entry of entries) {
    const parsed = parseEmbed(entry.embed);
    const width = entry.width != null && entry.width !== "" ? entry.width : parsed.width;
    const embed = composeEmbed({ ...parsed, width, height: "" });
    const lbl = entry.label ? ` (${entry.label})` : "";
    const cap = entry.caption ? ` ${entry.caption}` : "";
    lines.push(`> ${embed}${lbl}${cap}`);
  }
  if (overallCaption && overallCaption.trim()) {
    lines.push(`> ${overallCaption.trim()}`);
  }
  return `${lines.join("\n")}\n\n^fig-${num}`;
}

function insertBlockAtPos(editor, block, pos) {
  const target = pos || editor.getCursor();
  const lineText = editor.getLine(target.line) || "";
  const beforeCursor = lineText.slice(0, target.ch);
  const atCleanLineStart = /^\s*$/.test(beforeCursor);
  const prefix = atCleanLineStart ? "" : "\n";
  editor.replaceRange(`${prefix}${block}\n`, target);
  editor.focus?.();
}

const EDITABLE_FIGURE_TYPES = new Set(["figure", "figure-full", "figure-margin"]);

// Locate the figure block enclosing the cursor (the cursor may sit on a
// blockquote line, the trailing `^fig-N` anchor, or a blank line between
// them). Returns the inclusive line range and its lines, or null.
function findFigureAtCursor(editor) {
  const total = editor.lineCount();
  const cur = editor.getCursor().line;
  const isQuote = (i) => i >= 0 && i < total && /^\s*>/.test(editor.getLine(i) || "");
  const isBlank = (i) => /^\s*$/.test(editor.getLine(i) || "");

  let calloutLine = -1;
  if (isQuote(cur)) {
    calloutLine = cur;
  } else {
    let i = cur;
    while (i >= 0 && (isBlank(i) || ANCHOR_LINE_RE.test(editor.getLine(i) || ""))) i--;
    if (isQuote(i)) calloutLine = i;
  }
  if (calloutLine < 0) return null;

  let start = calloutLine;
  while (start > 0 && isQuote(start - 1)) start--;
  let end = calloutLine;
  while (end < total - 1 && isQuote(end + 1)) end++;

  const header = (editor.getLine(start) || "").match(CALLOUT_HEADER_RE);
  if (!header) return null;
  const type = (header[2] || "").toLowerCase();
  if (!EDITABLE_FIGURE_TYPES.has(type)) return null;

  let blockEnd = end;
  let j = end + 1;
  while (j < total && isBlank(j)) j++;
  if (j < total && ANCHOR_LINE_RE.test(editor.getLine(j) || "")) blockEnd = j;

  const lines = [];
  for (let k = start; k <= blockEnd; k++) lines.push(editor.getLine(k) || "");
  return { start, end: blockEnd, type, lines };
}

// Parse a figure block's lines into modal-ready state: mode, number, the
// image entries (embed + optional label/caption) and the overall caption.
function parseFigureBlock(lines) {
  let type = "figure";
  let number = "";
  let started = false;
  const images = [];
  const textLines = [];

  for (const line of lines) {
    const header = line.match(CALLOUT_HEADER_RE);
    if (header && !started) {
      type = (header[2] || "").toLowerCase();
      const title = (header[3] || "").trim();
      const nm = title.match(/(\d+)/);
      if (nm) number = nm[1];
      started = true;
      continue;
    }
    if (!started) continue;
    const anchor = line.match(ANCHOR_LINE_RE);
    if (anchor) {
      number = anchor[1];
      break;
    }
    const quote = line.match(BLOCKQUOTE_LINE_RE);
    if (!quote) continue;
    const body = (quote[1] || "").trim();
    if (!body) continue;
    const lead = body.match(IMAGE_LEAD_RE);
    if (lead) {
      let label = "";
      let caption = (lead[2] || "").trim();
      const labelled = caption.match(ENTRY_LABEL_RE);
      if (labelled) {
        label = labelled[1].trim();
        caption = (labelled[2] || "").trim();
      }
      caption = caption.replace(CAPTION_MARKER_RE, "").trim();
      images.push({ embed: lead[1], label, caption });
    } else {
      textLines.push(body.replace(CAPTION_MARKER_RE, ""));
    }
  }

  const mode =
    type === "figure-full" ? "full" : type === "figure-margin" ? "margin" : "default";
  return { mode, number, images, overall: textLines.join("\n").trim() };
}

// --- numbering -----------------------------------------------------------

function nextFigureNumber(source) {
  const re = /\^fig-(\d+)\b/g;
  let max = 0;
  let m;
  while ((m = re.exec(source))) {
    const n = parseInt(m[1], 10);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return max + 1;
}

function figureAnchorNumbers(source) {
  const nums = [];
  const seen = new Set();
  const re = /^\s*\^fig-(\d+)\s*$/gm;
  let m;
  while ((m = re.exec(source))) {
    if (seen.has(m[1])) continue;
    seen.add(m[1]);
    nums.push(m[1]);
  }
  return nums;
}

function selectedOrNearbyFigureNumber(editor) {
  try {
    const selection = editor.getSelection?.() || "";
    const selected = selection.match(/\b(?:fig\.?|figure|\^fig-)?\s*(\d+)\b/i);
    if (selected) return selected[1];
  } catch {}

  try {
    const cursor = editor.getCursor();
    const line = editor.getLine(cursor.line) || "";
    const before = line.slice(0, cursor.ch);
    const after = line.slice(cursor.ch);
    const nearby = `${before.slice(-40)}${after.slice(0, 40)}`;
    const match =
      nearby.match(/\^fig-(\d+)\b/i) ||
      nearby.match(/\b(?:fig\.?|figure)\s+(\d+)\b/i);
    if (match) return match[1];
  } catch {}

  return "";
}

function defaultFigureReferenceNumber(editor) {
  const nearby = selectedOrNearbyFigureNumber(editor);
  if (nearby) return nearby;
  const nums = figureAnchorNumbers(editor.getValue());
  return nums.length ? nums[nums.length - 1] : "1";
}

function figureReferenceText(number) {
  const n = String(number || "N").trim() || "N";
  return `[[#^fig-${n}|(Fig. ${n})]]`;
}

function insertInlineText(editor, text) {
  if (typeof editor.replaceSelection === "function") {
    editor.replaceSelection(text);
    return;
  }
  editor.replaceRange(text, editor.getCursor());
}

function renumberAllFigures(editor) {
  const lines = editor.getValue().split("\n");

  // 1. Locate figure units: a figure/figure-full/figure-margin/marginnote
  //    callout whose block is immediately followed (after optional blank
  //    lines) by a `^fig-OLD` anchor line.
  const units = [];
  for (let i = 0; i < lines.length; i++) {
    const anchorMatch = lines[i].match(ANCHOR_LINE_RE);
    if (!anchorMatch) continue;

    // Walk back over blank lines to the preceding block's last line.
    let j = i - 1;
    while (j >= 0 && /^\s*$/.test(lines[j])) j--;
    if (j < 0) continue;

    // The preceding block must be a blockquote (callout). Walk up to its top.
    if (!/^\s*>/.test(lines[j])) continue;
    let k = j;
    while (k >= 0 && /^\s*>/.test(lines[k])) k--;
    const calloutStart = k + 1;

    const header = lines[calloutStart].match(CALLOUT_HEADER_RE);
    if (!header) continue;
    const type = header[2].toLowerCase();
    if (!FIGURE_CALLOUT_TYPES.has(type)) continue;

    units.push({
      old: anchorMatch[1],
      anchorLine: i,
      type,
      calloutStart,
      calloutEnd: j
    });
  }

  if (!units.length) return 0;

  // 2. Sequential numbering in document order.
  const map = new Map();
  units.forEach((u, idx) => map.set(u.old, String(idx + 1)));

  // 3. Per-unit rewrites: anchor line, callout title (modes 1, 2, and new
  //    margin figures — supports legacy bare-number "1" and "Fig. 1.")
  //    or the literal "Fig. N." in legacy marginnote captions.
  for (const u of units) {
    const neu = map.get(u.old);

    lines[u.anchorLine] = lines[u.anchorLine].replace(
      /\^fig-\d+/,
      `^fig-${neu}`
    );

    if (
      u.type === "figure" ||
      u.type === "figure-full" ||
      u.type === "figure-margin"
    ) {
      lines[u.calloutStart] = lines[u.calloutStart].replace(
        /^(\s*>\s*\[![a-z-]+\][+-]?\s+)(.*)$/i,
        (full, head, tail) => {
          const t = tail.trim();
          if (/^(Fig\.?|Figure)\s+\d+\.?$/i.test(t)) {
            // "Fig. 5" / "Fig. 5." / "Figure 5" — rewrite to "Fig. NEW."
            return `${head}Fig. ${neu}.`;
          }
          if (/^\d+$/.test(t)) {
            // Legacy bare-number title — upgrade to "Fig. NEW."
            return `${head}Fig. ${neu}.`;
          }
          // Unrecognized title form — replace any digit run after Fig./Figure
          // if present, else leave untouched.
          const tNew = t.replace(/(Fig\.?|Figure)\s+\d+(\.?)/i, (m, p, dot) => `${p} ${neu}${dot || "."}`);
          return `${head}${tNew}`;
        }
      );
    } else {
      const oldNumRe = new RegExp(`(Figure|Fig\\.?)\\s+${u.old}\\b`, "g");
      for (let li = u.calloutStart; li <= u.calloutEnd; li++) {
        lines[li] = lines[li].replace(oldNumRe, (mm, label) => `${label} ${neu}`);
      }
    }
  }

  // 4. Rewrite every reference `[[#^fig-OLD|…]]` / `[[#^fig-OLD]]` using the
  //    map to the canonical `[[#^fig-NEW|(Fig. NEW)]]` form. A single
  //    left-to-right pass reads OLD from the match, so there is no chained
  //    re-mapping even though OLD and NEW number spaces overlap. Legacy
  //    aliases (bare number) are upgraded in the process.
  let body = lines.join("\n");
  body = body.replace(/\[\[#\^fig-(\d+)(?:\|[^\]]*)?\]\]/g, (full, old) => {
    const neu = map.get(old);
    return neu ? `[[#^fig-${neu}|(Fig. ${neu})]]` : full;
  });

  const cursor = editor.getCursor();
  editor.setValue(body);
  try {
    const lineCount = editor.lineCount();
    editor.setCursor({ line: Math.min(cursor.line, lineCount - 1), ch: 0 });
  } catch {}

  return units.length;
}

// --- DOM decoration ------------------------------------------------------
//
// The postprocessor runs in both reading view and the editor's live-preview
// embedded callouts. Each helper is idempotent: it marks the callout with
// `data-tufte-figure-decorated="1"` so subsequent passes are no-ops.
//
// `findFigureParas` returns the rendered image-bearing paragraph and caption
// paragraph inside a callout content element. It tolerates the `<p>` ->
// `<.el-p>` -> `<p>` wrappers Obsidian sometimes emits inside callouts; an
// explicit `[!caption]` marker wins, with legacy non-image paragraphs as a
// fallback.

function matchingElements(root, selector) {
  const matches = [];
  if (root.matches?.(selector)) matches.push(root);
  root.querySelectorAll?.(selector).forEach((el) => matches.push(el));
  return matches;
}

function innerParaForHolder(holder) {
  if (!holder) return null;
  if (holder.tagName === "P") return holder;
  return (
    holder.querySelector(":scope > p") ||
    holder.querySelector(":scope > .el-p > p") ||
    holder
  );
}

function holderHasImage(holder) {
  return (
    holder.matches?.(".internal-embed, .image-embed, img") ||
    holder.querySelector(".internal-embed, .image-embed, img") != null
  );
}

function holderHasCaptionMarker(holder) {
  return CAPTION_MARKER_RE.test(holder.textContent || "");
}

function stripCaptionMarker(holder) {
  const match = (holder.textContent || "").match(CAPTION_MARKER_RE);
  if (!match) return false;

  let remaining = match[0].length;
  const walker = (holder.ownerDocument || document).createTreeWalker(
    holder,
    NodeFilter.SHOW_TEXT,
    null
  );
  let node;
  while (remaining > 0 && (node = walker.nextNode())) {
    if (!node.nodeValue) continue;
    const cut = Math.min(remaining, node.nodeValue.length);
    node.nodeValue = node.nodeValue.slice(cut);
    remaining -= cut;
  }
  return true;
}

function findFigureParas(content) {
  const direct = Array.from(content.children);
  const imageHolders = [];
  const explicitCaptionHolders = [];
  const captionHolders = [];
  for (const child of direct) {
    if (child.tagName !== "P" && !child.classList?.contains("el-p")) continue;
    const hasCaptionMarker = holderHasCaptionMarker(child);
    const hasImage = holderHasImage(child);
    if (hasCaptionMarker) explicitCaptionHolders.push(child);
    if (hasImage) imageHolders.push(child);
    else if (!hasCaptionMarker) captionHolders.push(child);
  }
  const captions = explicitCaptionHolders.length
    ? explicitCaptionHolders
    : captionHolders;
  const captionHolder = captions[0] || null;
  const captionPara = innerParaForHolder(captionHolder);
  const imageHolder = imageHolders[0] || null;
  const imagePara = innerParaForHolder(imageHolder);
  if (explicitCaptionHolders.length && captionPara) {
    stripCaptionMarker(captionPara);
  }
  return { imageHolder, captionHolder, captionPara, imagePara };
}

function directFigureBlocks(content) {
  return Array.from(content.children).filter((child) => {
    if (
      child.classList?.contains("tufte-fig-image-holder") ||
      child.classList?.contains("tufte-fig-caption-holder")
    ) {
      return false;
    }
    return (
      child.tagName === "P" ||
      child.classList?.contains("el-p") ||
      holderHasImage(child) ||
      (child.textContent || "").trim().length > 0
    );
  });
}

function findDefaultFigureParts(content) {
  const blocks = directFigureBlocks(content);
  const explicitCaptionBlock =
    blocks.find((block) => holderHasCaptionMarker(block)) || null;
  const imageBlock =
    blocks.find((block) => holderHasImage(block)) ||
    blocks.find((block) => block !== explicitCaptionBlock) ||
    null;

  let captionBlock = explicitCaptionBlock;
  if (!captionBlock) {
    const imageIndex = imageBlock ? blocks.indexOf(imageBlock) : -1;
    captionBlock =
      blocks.find((block, idx) => {
        if (block === imageBlock) return false;
        if (holderHasImage(block)) return false;
        if (imageIndex >= 0 && idx < imageIndex) return false;
        return (block.textContent || "").trim().length > 0;
      }) || null;
  }

  if (!captionBlock) {
    captionBlock =
      blocks.find((block) => block !== imageBlock && !holderHasImage(block)) ||
      null;
  }

  if (captionBlock) stripCaptionMarker(captionBlock);

  return { imageBlock, captionBlock };
}

// Last-resort caption recovery for the single-figure decorators. In PDF
// export `getSectionInfo` returns nothing AND the common authoring pattern
//   > ![[image.png]]
//   > A caption line.
// renders as ONE <p> (image + <br> + text), so `findDefaultFigureParts`
// sees only an image block: the caption text is trapped inside it and
// would be destroyed with `emptyElement(content)`. Rebuild the callout's
// source-style lines from the rendered DOM (the multi-image path's proven
// export-safe device), drop image leads and anchors, and hand back the
// remaining text as caption markdown to re-render.
function recoverCaptionMarkdownFromDom(content) {
  const lines = [];
  for (const line of reconstructFigureLines(content)) {
    if (ANCHOR_LINE_RE.test(line)) continue;
    const lead = line.match(IMAGE_LEAD_RE);
    const text = (lead ? lead[2] || "" : line).replace(CAPTION_MARKER_RE, "").trim();
    if (text) lines.push(text);
  }
  return lines.join("\n");
}

function getSectionInfo(ctx, el, fallbackEl) {
  try {
    return (
      ctx?.getSectionInfo?.(el) ||
      (fallbackEl && fallbackEl !== el ? ctx?.getSectionInfo?.(fallbackEl) : null) ||
      null
    );
  } catch {
    return null;
  }
}

// --- stale-section guard --------------------------------------------------
//
// Reading view re-renders incrementally and runs postprocessors
// asynchronously, so right after an edit `getSectionInfo` can briefly
// describe an older revision of the document than the element being
// decorated. Slicing that stale text lands on a NEIGHBOURING figure's lines,
// and the decorators would then replace a correctly rendered callout with the
// neighbour's image and caption. Before an extraction is trusted it must
// agree with the DOM Obsidian actually rendered — the callout title and the
// embed targets. On disagreement the extraction is discarded and the
// DOM-reconstruction fallbacks (the proven Live Preview / PDF-export paths)
// take over. Only a confident mismatch discards: when either side lacks a
// comparable signal, the source is trusted as before.

function embedTargetBasename(path) {
  let p = String(path || "");
  p = p.split("#")[0].split("?")[0].split("|")[0];
  try {
    p = decodeURIComponent(p);
  } catch {}
  const segs = p.split("/");
  return (segs[segs.length - 1] || "").trim().toLowerCase();
}

function domEmbedBasenames(callout) {
  const names = new Set();
  const content = callout.querySelector(".callout-content");
  if (!content) return names;
  content.querySelectorAll(".internal-embed, .image-embed, img").forEach((el) => {
    const name = embedTargetBasename(el.getAttribute("src") || "");
    if (name) names.add(name);
  });
  return names;
}

// Approximate the rendered plain text of a callout title so a markdown-
// formatted source title ("**Fig. 1.** …", "[[Note|link]]") compares equal
// to the DOM's rendered text. Both sides pass through the same reduction,
// so literal marker characters cancel out; the comparison only needs to
// tell a DIFFERENT figure's title apart, not render markdown faithfully.
function titleComparisonKey(s) {
  let t = String(s || "");
  t = t.replace(/!\[\[[^\]]*\]\]/g, " ");
  t = t.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2");
  t = t.replace(/\[\[([^\]]*)\]\]/g, "$1");
  t = t.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  t = t.replace(/[\\*_=~`]/g, "");
  return t.replace(/\s+/g, " ").trim();
}

// A rendered embed carrying Obsidian's native size attribute — the DOM-side
// sizing signal when a guarded pass has no source markdown to consult.
function domHasSizedEmbed(content) {
  return !!content?.querySelector?.(
    ".internal-embed[width], .image-embed[width], img[width]"
  );
}

function sectionSliceMatchesDom(callout, sliceTitle, sliceEmbeds) {
  const domTitle = titleComparisonKey(
    callout.querySelector(".callout-title-inner")?.textContent || ""
  );
  const srcTitle = titleComparisonKey(sliceTitle);
  if (srcTitle && domTitle && srcTitle !== domTitle) return false;

  const domNames = domEmbedBasenames(callout);
  if (!domNames.size) return true;
  const sliceNames = (sliceEmbeds || [])
    .map((embed) => embedTargetBasename(parseEmbed(embed).path))
    .filter(Boolean);
  if (!sliceNames.length) return true;
  return sliceNames.every((name) => domNames.has(name));
}

function extractFigureMarkdown(ctx, callout, fallbackEl, calloutType) {
  const sectionInfo = getSectionInfo(ctx, callout, fallbackEl);
  const source = sectionInfo?.text || "";
  if (!source) return { imageMarkdown: "", captionMarkdown: "" };

  // Scope parsing to THIS callout's lines. `getSectionInfo` returns the whole
  // file text plus the rendered element's line range; without slicing we'd
  // always match the first callout of this type in the file, so every
  // same-mode figure would render the first figure's image and caption.
  const allLines = source.split(/\r?\n/);
  const start = Number.isInteger(sectionInfo.lineStart) ? sectionInfo.lineStart : 0;
  const end = Number.isInteger(sectionInfo.lineEnd)
    ? sectionInfo.lineEnd
    : allLines.length - 1;
  const lines = allLines.slice(start, end + 1);
  let inFigure = false;
  let sawImage = false;
  let collectingCaption = false;
  let imageMarkdown = "";
  let sliceTitle = "";
  const captionLines = [];

  for (const line of lines) {
    const header = line.match(CALLOUT_HEADER_RE);
    if (header) {
      const type = (header[2] || "").toLowerCase();
      if (!inFigure && type === calloutType) {
        inFigure = true;
        sliceTitle = (header[3] || "").trim();
        continue;
      }
      if (inFigure && collectingCaption) break;
    }

    if (!inFigure) continue;
    if (ANCHOR_LINE_RE.test(line)) break;

    const quote = line.match(BLOCKQUOTE_LINE_RE);
    if (!quote) {
      if (collectingCaption) break;
      continue;
    }

    let body = quote[1] || "";
    if (!sawImage) {
      if (IMAGE_MARKDOWN_RE.test(body.trim())) {
        imageMarkdown = body.trim();
        sawImage = true;
      }
      continue;
    }

    if (ANCHOR_LINE_RE.test(body)) break;
    if (!collectingCaption && !body.trim()) continue;
    if (!collectingCaption && IMAGE_MARKDOWN_RE.test(body.trim())) continue;

    body = body.replace(CAPTION_MARKER_RE, "");
    if (!collectingCaption && !body.trim()) continue;
    collectingCaption = true;
    captionLines.push(body);
  }

  if (
    !sectionSliceMatchesDom(callout, sliceTitle, imageMarkdown ? [imageMarkdown] : [])
  ) {
    return { imageMarkdown: "", captionMarkdown: "", stale: true };
  }

  return {
    imageMarkdown,
    captionMarkdown: captionLines.join("\n").trim()
  };
}

function extractDefaultFigureMarkdown(ctx, callout, fallbackEl) {
  return extractFigureMarkdown(ctx, callout, fallbackEl, "figure");
}

function extractFullFigureMarkdown(ctx, callout, fallbackEl) {
  return extractFigureMarkdown(ctx, callout, fallbackEl, "figure-full");
}

function extractMarginFigureMarkdown(ctx, callout, fallbackEl) {
  return extractFigureMarkdown(ctx, callout, fallbackEl, "figure-margin");
}

// Parse a figure callout as a multi-image row. Returns every image entry
// (with its `(label)` and individual caption) plus the trailing overall
// caption. `isMulti` is true only when 2+ images are present, so single
// figures fall through to the existing single-image decoration path.
function extractMultiFigure(ctx, callout, fallbackEl, calloutType) {
  const sectionInfo = getSectionInfo(ctx, callout, fallbackEl);
  const source = sectionInfo?.text || "";
  if (!source) return { entries: [], overallCaption: "", isMulti: false };

  const allLines = source.split(/\r?\n/);
  const start = Number.isInteger(sectionInfo.lineStart) ? sectionInfo.lineStart : 0;
  const end = Number.isInteger(sectionInfo.lineEnd)
    ? sectionInfo.lineEnd
    : allLines.length - 1;
  const lines = allLines.slice(start, end + 1);

  let inFigure = false;
  let sliceTitle = "";
  const entries = [];
  const overallLines = [];
  for (const line of lines) {
    const header = line.match(CALLOUT_HEADER_RE);
    if (header) {
      const type = (header[2] || "").toLowerCase();
      if (!inFigure && type === calloutType) {
        inFigure = true;
        sliceTitle = (header[3] || "").trim();
        continue;
      }
      if (inFigure) break; // a different callout begins — stop
    }
    if (!inFigure) continue;
    if (ANCHOR_LINE_RE.test(line)) break;

    const quote = line.match(BLOCKQUOTE_LINE_RE);
    if (!quote) continue;
    const body = (quote[1] || "").trim();
    if (!body || ANCHOR_LINE_RE.test(body)) continue;

    const lead = body.match(IMAGE_LEAD_RE);
    if (lead) {
      const imageMarkdown = lead[1];
      let label = "";
      let caption = (lead[2] || "").trim();
      const labelled = caption.match(ENTRY_LABEL_RE);
      if (labelled) {
        label = labelled[1].trim();
        caption = (labelled[2] || "").trim();
      }
      caption = caption.replace(CAPTION_MARKER_RE, "").trim();
      entries.push({ imageMarkdown, label, caption });
    } else {
      overallLines.push(body.replace(CAPTION_MARKER_RE, ""));
    }
  }

  if (
    !sectionSliceMatchesDom(callout, sliceTitle, entries.map((e) => e.imageMarkdown))
  ) {
    return { entries: [], overallCaption: "", isMulti: false, stale: true };
  }

  return {
    entries,
    overallCaption: overallLines.join("\n").trim(),
    isMulti: entries.length >= 2
  };
}

// Rebuild the figure's source-style lines from already-rendered DOM. Obsidian
// merges the consecutive blockquote lines of a callout into a single <p> with
// <br> separators, so we split on <br> and block boundaries to recover one
// string per original line. Image embeds become `![[src|width]]` so they can
// be re-rendered cleanly (moving the live nodes fails — in Live Preview they
// are often unhydrated placeholders that never load once relocated).
function reconstructFigureLines(content) {
  const lines = [];
  let current = "";
  const flush = () => {
    lines.push(current);
    current = "";
  };
  const walk = (node) => {
    for (const child of node.childNodes || []) {
      if (child.nodeType === 3) {
        current += child.nodeValue || "";
        continue;
      }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName;
      if (tag === "BR") {
        flush();
      } else if (tag === "IMG" || child.matches?.(".internal-embed, .image-embed")) {
        const src = child.getAttribute?.("src") || child.getAttribute?.("alt") || "";
        const width = child.getAttribute?.("width") || "";
        if (src) current += width ? `![[${src}|${width}]]` : `![[${src}]]`;
      } else if (tag === "P" || tag === "DIV") {
        if (current.trim()) flush();
        walk(child);
        if (current.trim()) flush();
      } else {
        walk(child);
      }
    }
  };
  walk(content);
  if (current.trim()) flush();
  return lines.map((l) => l.trim()).filter((l) => l.length);
}

// Fallback for when the section source is unavailable (notably Live Preview,
// where getSectionInfo returns nothing). Reconstructs the figure's lines from
// the rendered DOM and parses them exactly like the source path, so entries
// carry `imageMarkdown` (re-rendered, not moved) and each image keeps its own
// caption.
function extractMultiFromDom(content) {
  if (!content) return { entries: [], overallCaption: "", isMulti: false };

  const lines = reconstructFigureLines(content);
  const entries = [];
  const overallLines = [];
  for (const line of lines) {
    if (ANCHOR_LINE_RE.test(line)) continue;
    const lead = line.match(IMAGE_LEAD_RE);
    if (lead) {
      let label = "";
      let caption = (lead[2] || "").trim();
      const labelled = caption.match(ENTRY_LABEL_RE);
      if (labelled) {
        label = labelled[1].trim();
        caption = (labelled[2] || "").trim();
      }
      caption = caption.replace(CAPTION_MARKER_RE, "").trim();
      entries.push({ imageMarkdown: lead[1], label, caption });
    } else {
      overallLines.push(line.replace(CAPTION_MARKER_RE, "").trim());
    }
  }

  return {
    entries,
    overallCaption: overallLines.join("\n").trim(),
    isMulti: entries.length >= 2
  };
}

function closestWithin(el, selector, boundary) {
  let current = el;
  let found = null;
  while (current && current !== boundary) {
    if (current.matches?.(selector)) found = current;
    current = current.parentElement;
  }
  if (boundary?.matches?.(selector)) found = boundary;
  return found;
}

function imageVisualForBlock(imageBlock) {
  if (!imageBlock) return null;
  const imageNode = imageBlock.matches?.(".internal-embed, .image-embed, img")
    ? imageBlock
    : imageBlock.querySelector(".internal-embed, .image-embed, img");
  if (!imageNode) return null;
  if (imageNode.matches?.("img")) {
    return closestWithin(imageNode, ".internal-embed, .image-embed", imageBlock) || imageNode;
  }
  return imageNode;
}

function moveImageVisualIntoHolder(imageHolder, imageBlock, doc) {
  const visual = imageVisualForBlock(imageBlock);
  if (!visual) {
    if (imageBlock) imageHolder.appendChild(imageBlock);
    return;
  }

  const shell = doc.createElement("div");
  shell.className = "tufte-fig-image-block";
  shell.appendChild(visual);
  imageHolder.appendChild(shell);
}

function emptyElement(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

async function renderMarkdown(app, markdown, el, sourcePath, component) {
  if (MarkdownRenderer.render) {
    await MarkdownRenderer.render(app, markdown || " ", el, sourcePath, component);
    return;
  }
  await MarkdownRenderer.renderMarkdown(markdown || " ", el, sourcePath, component);
}

function prependFigureLabel(holder, titleText) {
  if (!holder || !titleText) return false;
  const captionPara = innerParaForHolder(holder);
  if (!captionPara) return false;
  const existing = captionPara.querySelector(
    ":scope > .tufte-fig-label:first-child"
  );
  if (existing) return true;

  const label = (captionPara.ownerDocument || document).createElement("span");
  label.className = "tufte-fig-label";
  const labelText = /\.$/.test(titleText) ? titleText : `${titleText}.`;
  label.textContent = `${labelText} `;
  captionPara.insertBefore(label, captionPara.firstChild);
  return true;
}

// Insert a verbatim red-italic label (e.g. "(a)") at the start of a holder's
// caption paragraph. Unlike prependFigureLabel it adds no trailing period.
function insertLabelSpan(holder, labelText) {
  if (!holder || !labelText) return false;
  const para = innerParaForHolder(holder);
  const target = para || holder;
  const existing = target.querySelector?.(":scope > .tufte-fig-label:first-child");
  if (existing) return true;
  const span = (target.ownerDocument || document).createElement("span");
  span.className = "tufte-fig-label";
  span.textContent = `${labelText} `;
  target.insertBefore(span, target.firstChild);
  return true;
}

// Render a caption holder: the caption markdown, optionally prefixed with a
// label. `figureLabel` (e.g. "Fig. 4.") gets a trailing period; an entry
// label (e.g. "(a)") is inserted verbatim.
async function buildMultiCaption(app, doc, sourcePath, component, className, labelText, captionMarkdown, isFigureLabel) {
  const holder = doc.createElement("div");
  holder.className = className;
  await renderMarkdown(app, captionMarkdown || " ", holder, sourcePath, component);
  if (labelText) {
    if (isFigureLabel) prependFigureLabel(holder, labelText);
    else insertLabelSpan(holder, labelText);
  }
  return holder;
}

// Build the canonical multi-image DOM. Modes differ only in where captions
// sit: mode 1 (figure) lists all captions in the margin column; modes 2/3
// (figure-full / figure-margin) place each caption under its image and the
// overall caption after the row.
async function renderMultiFigure(callout, content, ctx, app, component, calloutType, data) {
  const doc = callout.ownerDocument || document;
  const sourcePath =
    ctx?.sourcePath || app?.workspace?.getActiveFile?.()?.path || "";
  const titleEl = callout.querySelector(".callout-title");
  const titleInner = callout.querySelector(".callout-title-inner");
  const titleText = (titleInner?.textContent || titleEl?.textContent || "").trim();
  const perCellCaption = calloutType !== "figure";

  const imageHolder = doc.createElement("div");
  imageHolder.className = "tufte-fig-image-holder";
  const row = doc.createElement("div");
  row.className = "tufte-fig-row";
  imageHolder.appendChild(row);

  for (const entry of data.entries) {
    const cell = doc.createElement("div");
    cell.className = "tufte-fig-cell";
    const imgWrap = doc.createElement("div");
    imgWrap.className = "tufte-fig-cell-image";
    if (entry.imageNode) {
      const shell = doc.createElement("div");
      shell.className = "tufte-fig-image-block";
      shell.appendChild(entry.imageNode);
      imgWrap.appendChild(shell);
    } else {
      await renderMarkdown(app, entry.imageMarkdown, imgWrap, sourcePath, component);
    }
    cell.appendChild(imgWrap);
    if (perCellCaption && (entry.label || entry.caption)) {
      cell.appendChild(
        await buildMultiCaption(
          app, doc, sourcePath, component,
          "tufte-fig-cell-caption",
          entry.label ? `(${entry.label})` : "",
          entry.caption, false
        )
      );
    }
    row.appendChild(cell);
  }

  const captionHolder = doc.createElement("div");
  captionHolder.className = "tufte-fig-caption-holder";

  if (!perCellCaption) {
    // Mode 1: every individual caption lives in the margin column.
    const list = doc.createElement("div");
    list.className = "tufte-fig-caption-list";
    for (const entry of data.entries) {
      if (!entry.label && !entry.caption) continue;
      list.appendChild(
        await buildMultiCaption(
          app, doc, sourcePath, component,
          "tufte-fig-caption-item",
          entry.label ? `(${entry.label})` : "",
          entry.caption, false
        )
      );
    }
    if (list.childElementCount) captionHolder.appendChild(list);
  }

  if (data.overallCaption || titleText) {
    captionHolder.appendChild(
      await buildMultiCaption(
        app, doc, sourcePath, component,
        "tufte-fig-overall-caption",
        titleText, data.overallCaption, true
      )
    );
    if (titleText) titleEl?.classList.add("tufte-figure-title-hidden");
  }

  emptyElement(content);
  if (perCellCaption) {
    // Modes 2/3: captions sit under their images; keep image-first order.
    content.appendChild(imageHolder);
    content.appendChild(captionHolder);
  } else {
    // Mode 1: the caption holder floats into the margin, and float
    // placement follows source order — it must PRECEDE the image row to
    // start level with it (styles.css restores image→caption visual order
    // where the float collapses: Live Preview and panes ≤760px).
    content.appendChild(captionHolder);
    content.appendChild(imageHolder);
  }

  callout.classList.add("tufte-fig-multi");
  callout.classList.add("tufte-fig-sized"); // entries carry native widths
  callout.dataset.tufteFigureDecorated = "1";
}

async function decorateDefaultFigure(callout, ctx, app, component, sectionEl) {
  if (
    callout.dataset.tufteFigureDecorated === "1" ||
    callout.dataset.tufteFigureDecorated === "pending"
  ) {
    return;
  }
  callout.dataset.tufteFigureDecorated = "pending";

  try {
    const titleEl = callout.querySelector(".callout-title");
    const titleInner = callout.querySelector(".callout-title-inner");
    const titleText = (titleInner?.textContent || titleEl?.textContent || "").trim();

    const content = callout.querySelector(".callout-content");
    if (!content) {
      callout.dataset.tufteFigureDecorated = "1";
      return;
    }

    let multi = extractMultiFigure(ctx, callout, sectionEl, "figure");
    if (!multi.isMulti) {
      const dom = extractMultiFromDom(content);
      if (dom.isMulti) multi = dom;
    }
    if (multi.isMulti) {
      await renderMultiFigure(callout, content, ctx, app, component, "figure", multi);
      return;
    }

    const extracted = extractDefaultFigureMarkdown(ctx, callout, sectionEl);
    const { imageMarkdown, captionMarkdown } = extracted;
    // A guarded (stale) pass has no source to consult — the moved embed's
    // native width attribute carries the sizing signal instead.
    callout.classList.toggle(
      "tufte-fig-sized",
      extracted.stale ? domHasSizedEmbed(content) : embedHasSize(imageMarkdown)
    );
    const { imageBlock, captionBlock } = findDefaultFigureParts(content);
    const doc = callout.ownerDocument || document;
    const imageHolder = doc.createElement("div");
    imageHolder.className = "tufte-fig-image-holder";
    const captionHolder = doc.createElement("div");
    captionHolder.className = "tufte-fig-caption-holder";

    if (imageMarkdown) {
      await renderMarkdown(app, imageMarkdown, imageHolder, ctx?.sourcePath || "", component);
    } else {
      moveImageVisualIntoHolder(imageHolder, imageBlock, doc);
    }

    if (captionMarkdown) {
      await renderMarkdown(app, captionMarkdown, captionHolder, ctx?.sourcePath || "", component);
    } else if (captionBlock && captionBlock !== imageBlock) {
      captionHolder.appendChild(captionBlock);
    } else {
      // PDF export path: no section source and no separate caption block —
      // the `> ![[img]]` + `> caption` authoring renders as ONE <p>, so the
      // caption is trapped in the image block. The embed visual has already
      // been moved to the image holder above, so when the holder really
      // holds a visual and the block still carries text, that text IS the
      // caption, inline markup intact — adopt it. Odder shapes fall back
      // to re-rendering lines reconstructed from the DOM
      // (recoverCaptionMarkdownFromDom). Both stages are gated on a real
      // image being present: an imageless figure callout keeps its legacy
      // shape (prose in the main column, empty caption) instead of having
      // its prose migrate into the caption column.
      const holderVisual = imageHolder.querySelector(".internal-embed, .image-embed, img");
      if (!imageMarkdown && imageBlock && holderVisual && (imageBlock.textContent || "").trim()) {
        stripCaptionMarker(imageBlock);
        while (
          imageBlock.firstChild &&
          ((imageBlock.firstChild.nodeType === 3 &&
            !(imageBlock.firstChild.nodeValue || "").trim()) ||
            imageBlock.firstChild.tagName === "BR")
        ) {
          imageBlock.removeChild(imageBlock.firstChild);
        }
        captionHolder.appendChild(imageBlock);
      } else {
        const recovered =
          imageMarkdown || holderVisual ? recoverCaptionMarkdownFromDom(content) : "";
        if (recovered) {
          await renderMarkdown(app, recovered, captionHolder, ctx?.sourcePath || "", component);
        } else {
          const synthetic = doc.createElement("p");
          captionHolder.appendChild(synthetic);
        }
      }
    }

    const labelInserted = prependFigureLabel(captionHolder, titleText);
    if (labelInserted) titleEl?.classList.add("tufte-figure-title-hidden");

    emptyElement(content);
    // The caption holder floats into the margin, and float placement
    // follows source order — it must PRECEDE the image block to start
    // level with it (styles.css restores image→caption visual order
    // where the float collapses: Live Preview and panes ≤760px).
    content.appendChild(captionHolder);
    content.appendChild(imageHolder);

    callout.dataset.tufteFigureDecorated = "1";
  } catch (err) {
    console.error("Tufte Figures: failed to decorate default figure", err);
    delete callout.dataset.tufteFigureDecorated;
  }
}

async function decorateFullFigure(callout, ctx, app, component, sectionEl) {
  if (
    callout.dataset.tufteFigureDecorated === "1" ||
    callout.dataset.tufteFigureDecorated === "pending"
  ) {
    return;
  }
  callout.dataset.tufteFigureDecorated = "pending";

  try {
    const titleEl = callout.querySelector(".callout-title");
    const titleInner = callout.querySelector(".callout-title-inner");
    const titleText = (titleInner?.textContent || titleEl?.textContent || "").trim();
    const content = callout.querySelector(".callout-content");
    if (!content) {
      callout.dataset.tufteFigureDecorated = "1";
      return;
    }

    let multi = extractMultiFigure(ctx, callout, sectionEl, "figure-full");
    if (!multi.isMulti) {
      const dom = extractMultiFromDom(content);
      if (dom.isMulti) multi = dom;
    }
    if (multi.isMulti) {
      await renderMultiFigure(callout, content, ctx, app, component, "figure-full", multi);
      return;
    }

    const extracted = extractFullFigureMarkdown(ctx, callout, sectionEl);
    const { imageMarkdown, captionMarkdown } = extracted;
    // A guarded (stale) pass has no source to consult — the moved embed's
    // native width attribute carries the sizing signal instead.
    callout.classList.toggle(
      "tufte-fig-sized",
      extracted.stale ? domHasSizedEmbed(content) : embedHasSize(imageMarkdown)
    );
    const { imageBlock, captionBlock } = findDefaultFigureParts(content);
    const doc = callout.ownerDocument || document;
    const imageHolder = doc.createElement("div");
    imageHolder.className = "tufte-fig-image-holder";
    const captionHolder = doc.createElement("div");
    captionHolder.className = "tufte-fig-caption-holder";

    if (imageMarkdown) {
      await renderMarkdown(app, imageMarkdown, imageHolder, ctx?.sourcePath || "", component);
    } else {
      moveImageVisualIntoHolder(imageHolder, imageBlock, doc);
    }

    if (captionMarkdown) {
      await renderMarkdown(app, captionMarkdown, captionHolder, ctx?.sourcePath || "", component);
    } else if (captionBlock && captionBlock !== imageBlock) {
      captionHolder.appendChild(captionBlock);
    } else {
      // PDF export path: no section source and no separate caption block —
      // the `> ![[img]]` + `> caption` authoring renders as ONE <p>, so the
      // caption is trapped in the image block. The embed visual has already
      // been moved to the image holder above, so when the holder really
      // holds a visual and the block still carries text, that text IS the
      // caption, inline markup intact — adopt it. Odder shapes fall back
      // to re-rendering lines reconstructed from the DOM
      // (recoverCaptionMarkdownFromDom). Both stages are gated on a real
      // image being present: an imageless figure callout keeps its legacy
      // shape (prose in the main column, empty caption) instead of having
      // its prose migrate into the caption column.
      const holderVisual = imageHolder.querySelector(".internal-embed, .image-embed, img");
      if (!imageMarkdown && imageBlock && holderVisual && (imageBlock.textContent || "").trim()) {
        stripCaptionMarker(imageBlock);
        while (
          imageBlock.firstChild &&
          ((imageBlock.firstChild.nodeType === 3 &&
            !(imageBlock.firstChild.nodeValue || "").trim()) ||
            imageBlock.firstChild.tagName === "BR")
        ) {
          imageBlock.removeChild(imageBlock.firstChild);
        }
        captionHolder.appendChild(imageBlock);
      } else {
        const recovered =
          imageMarkdown || holderVisual ? recoverCaptionMarkdownFromDom(content) : "";
        if (recovered) {
          await renderMarkdown(app, recovered, captionHolder, ctx?.sourcePath || "", component);
        } else {
          const synthetic = doc.createElement("p");
          captionHolder.appendChild(synthetic);
        }
      }
    }

    const labelInserted = prependFigureLabel(captionHolder, titleText);
    if (labelInserted) titleEl?.classList.add("tufte-figure-title-hidden");

    emptyElement(content);
    content.appendChild(imageHolder);
    content.appendChild(captionHolder);

    callout.dataset.tufteFigureDecorated = "1";
  } catch (err) {
    console.error("Tufte Figures: failed to decorate full-width figure", err);
    delete callout.dataset.tufteFigureDecorated;
  }
}

async function decorateMarginFigure(callout, ctx, app, component, sectionEl) {
  if (
    callout.dataset.tufteFigureDecorated === "1" ||
    callout.dataset.tufteFigureDecorated === "pending"
  ) {
    return;
  }
  callout.dataset.tufteFigureDecorated = "pending";

  try {
    const titleEl = callout.querySelector(".callout-title");
    const titleInner = callout.querySelector(".callout-title-inner");
    const titleText = (titleInner?.textContent || titleEl?.textContent || "").trim();
    const content = callout.querySelector(".callout-content");
    if (!content) {
      callout.dataset.tufteFigureDecorated = "1";
      return;
    }

    let multi = extractMultiFigure(ctx, callout, sectionEl, "figure-margin");
    if (!multi.isMulti) {
      const dom = extractMultiFromDom(content);
      if (dom.isMulti) multi = dom;
    }
    if (multi.isMulti) {
      await renderMultiFigure(callout, content, ctx, app, component, "figure-margin", multi);
      return;
    }

    const extracted = extractMarginFigureMarkdown(ctx, callout, sectionEl);
    const { imageMarkdown, captionMarkdown } = extracted;
    // A guarded (stale) pass has no source to consult — the moved embed's
    // native width attribute carries the sizing signal instead.
    callout.classList.toggle(
      "tufte-fig-sized",
      extracted.stale ? domHasSizedEmbed(content) : embedHasSize(imageMarkdown)
    );
    const { imageBlock, captionBlock } = findDefaultFigureParts(content);
    const doc = callout.ownerDocument || document;
    const imageHolder = doc.createElement("div");
    imageHolder.className = "tufte-fig-image-holder";
    const captionHolder = doc.createElement("div");
    captionHolder.className = "tufte-fig-caption-holder";

    if (imageMarkdown) {
      await renderMarkdown(app, imageMarkdown, imageHolder, ctx?.sourcePath || "", component);
    } else {
      moveImageVisualIntoHolder(imageHolder, imageBlock, doc);
    }

    if (captionMarkdown) {
      await renderMarkdown(app, captionMarkdown, captionHolder, ctx?.sourcePath || "", component);
    } else if (captionBlock && captionBlock !== imageBlock) {
      captionHolder.appendChild(captionBlock);
    } else {
      // PDF export path: no section source and no separate caption block —
      // the `> ![[img]]` + `> caption` authoring renders as ONE <p>, so the
      // caption is trapped in the image block. The embed visual has already
      // been moved to the image holder above, so when the holder really
      // holds a visual and the block still carries text, that text IS the
      // caption, inline markup intact — adopt it. Odder shapes fall back
      // to re-rendering lines reconstructed from the DOM
      // (recoverCaptionMarkdownFromDom). Both stages are gated on a real
      // image being present: an imageless figure callout keeps its legacy
      // shape (prose in the main column, empty caption) instead of having
      // its prose migrate into the caption column.
      const holderVisual = imageHolder.querySelector(".internal-embed, .image-embed, img");
      if (!imageMarkdown && imageBlock && holderVisual && (imageBlock.textContent || "").trim()) {
        stripCaptionMarker(imageBlock);
        while (
          imageBlock.firstChild &&
          ((imageBlock.firstChild.nodeType === 3 &&
            !(imageBlock.firstChild.nodeValue || "").trim()) ||
            imageBlock.firstChild.tagName === "BR")
        ) {
          imageBlock.removeChild(imageBlock.firstChild);
        }
        captionHolder.appendChild(imageBlock);
      } else {
        const recovered =
          imageMarkdown || holderVisual ? recoverCaptionMarkdownFromDom(content) : "";
        if (recovered) {
          await renderMarkdown(app, recovered, captionHolder, ctx?.sourcePath || "", component);
        } else {
          const synthetic = doc.createElement("p");
          captionHolder.appendChild(synthetic);
        }
      }
    }

    const labelInserted = prependFigureLabel(captionHolder, titleText);
    if (labelInserted) titleEl?.classList.add("tufte-figure-title-hidden");

    emptyElement(content);
    content.appendChild(imageHolder);
    content.appendChild(captionHolder);

    callout.dataset.tufteFigureDecorated = "1";
  } catch (err) {
    console.error("Tufte Figures: failed to decorate margin figure", err);
    delete callout.dataset.tufteFigureDecorated;
  }
}

function decorateLegacyMarginFigure(callout) {
  if (callout.dataset.tufteFigureDecorated === "1") return;
  // Only treat the marginnote as a *figure* when it contains an image.
  // Plain marginnotes (the sidenotes plugin owns those) stay untouched.
  if (!callout.querySelector(".internal-embed.image-embed, img")) return;
  const content = callout.querySelector(".callout-content");
  if (!content) {
    callout.dataset.tufteFigureDecorated = "1";
    return;
  }
  // Find the first text node anywhere inside the content whose value starts
  // with "Fig. N." (or "Figure N.") and wrap that prefix in a coloured span.
  const walker = (callout.ownerDocument || document).createTreeWalker(
    content,
    NodeFilter.SHOW_TEXT,
    null
  );
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue) continue;
    const m = node.nodeValue.match(/^\s*(Fig\.?|Figure)\s+\d+\.\s*/);
    if (!m) continue;
    const labelText = m[0].trim();
    const rest = node.nodeValue.slice(m[0].length);
    const span = (node.ownerDocument || document).createElement("span");
    span.className = "tufte-fig-label";
    span.textContent = `${labelText} `;
    const after = (node.ownerDocument || document).createTextNode(rest);
    const parent = node.parentNode;
    if (!parent) break;
    parent.insertBefore(span, node);
    parent.insertBefore(after, node);
    parent.removeChild(node);
    break;
  }
  callout.dataset.tufteFigureDecorated = "1";
}

function hideOrphanFigureAnchors(root) {
  // Block IDs (`^fig-N`) attach to the preceding block via Obsidian's
  // parser, but on some builds the line still leaks into the rendered DOM
  // as a bare paragraph. Hide any paragraph whose entire visible text is
  // an anchor token so the figure ends cleanly.
  matchingElements(root, "p").forEach((p) => {
    const t = (p.textContent || "").trim();
    if (/^\^fig-\d+$/.test(t)) p.style.display = "none";
  });
}

// --- Live Preview: the anchor line folded away ---------------------------

// `^fig-N` stands on a line of its own under the figure, and Obsidian shows
// it there as plain text. Fold it away together with the blank lines above it,
// the way Obsidian folds the frontmatter, so the text follows the figure. The
// lines are back while the cursor is in the figure or its anchor, just as the
// figure's own source is, and always in Source mode. An anchor with no figure
// above it stays in sight, and so does one in code.
//
// The fold is part of the editor's state: CodeMirror lays the text out with it
// from the start. Folding lines after they were drawn made the text flicker.
const anchorFold = Decoration.replace({ block: true });

// Every figure callout followed by its anchor: where the figure starts, and
// the lines to fold (first blank line to anchor).
function findFigureAnchors(doc) {
  const found = [];
  let pos = 0;
  let figure = -1;
  let gap = -1;
  let inQuote = false;
  for (const text of doc.iterLines()) {
    if (/^ {0,3}>/.test(text)) {
      if (!inQuote) {
        const header = text.match(CALLOUT_HEADER_RE);
        figure = header && FIGURE_CALLOUT_TYPES.has(header[2].toLowerCase()) ? pos : -1;
        gap = -1;
      }
      inQuote = true;
    } else {
      inQuote = false;
      if (figure >= 0) {
        if (!text.trim()) {
          if (gap < 0) gap = pos;
        } else {
          if (gap >= 0 && ANCHOR_LINE_RE.test(text)) {
            found.push({ figure, from: gap, to: pos + text.length });
          }
          figure = -1;
        }
      }
    }
    pos += text.length + 1;
  }
  return found;
}

function isInCode(state, pos) {
  let node = syntaxTree(state).resolveInner(pos, 1);
  while (node) {
    if (/code/i.test(node.type.name || "")) return true;
    node = node.parent;
  }
  return false;
}

function foldFigureAnchors(state, anchors) {
  if (!anchors.length || !state.field(editorLivePreviewField, false)) return Decoration.none;
  // Obsidian shows a callout's source only while the editor has the focus.
  const focused = state.field(editorEditorField, false)?.hasFocus;
  const ranges = focused ? state.selection.ranges : [];
  return Decoration.set(
    anchors
      .filter((a) => !ranges.some((r) => r.from <= a.to && r.to >= a.figure))
      .filter((a) => !isInCode(state, a.figure) && !isInCode(state, a.to - 1))
      .map((a) => anchorFold.range(a.from, a.to))
  );
}

// The mouse button pressed last. Obsidian leaves its callouts as they are while
// the left one is down, and redraws them when it is released.
let pressedButton = 0;
const pressedButtonWatcher = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.dom = view.scrollDOM;
      this.onDown = (event) => {
        pressedButton = event.button;
      };
      this.dom.addEventListener("mousedown", this.onDown, true);
    }
    destroy() {
      this.dom.removeEventListener("mousedown", this.onDown, true);
    }
  }
);

const figureAnchorField = StateField.define({
  create(state) {
    const anchors = findFigureAnchors(state.doc);
    return { anchors, folds: foldFigureAnchors(state, anchors) };
  },
  update(value, tr) {
    const { startState, state } = tr;
    // Obsidian sends an effect when the focus changes, and sets the selection
    // once more, no longer as a pointer's, when the left button is released.
    if (
      !tr.docChanged &&
      !tr.effects.length &&
      (!tr.selection || (pressedButton === 0 && tr.isUserEvent("select.pointer"))) &&
      startState.field(editorLivePreviewField, false) === state.field(editorLivePreviewField, false) &&
      // The parser can reach a code block after the text is on screen.
      syntaxTree(startState) === syntaxTree(state)
    ) {
      return value;
    }
    const anchors = tr.docChanged ? findFigureAnchors(state.doc) : value.anchors;
    return { anchors, folds: foldFigureAnchors(state, anchors) };
  },
  provide: (field) => EditorView.decorations.from(field, (value) => value.folds)
});

// --- modal ---------------------------------------------------------------

class FigureReferenceModal extends Modal {
  constructor(app, plugin, editor) {
    super(app);
    this.plugin = plugin;
    this.editor = editor;
    this.number = defaultFigureReferenceNumber(editor);
    this.referenceInput = null;
  }

  onOpen() {
    const { contentEl } = this;
    const known = figureAnchorNumbers(this.editor.getValue());
    contentEl.empty();
    contentEl.addClass("tufte-figure-modal");
    contentEl.createEl("h3", { text: tt("Insert figure reference") });

    new Setting(contentEl)
      .setName(tt("Figure number"))
      .setDesc(
        known.length
          ? `${tt("Detected figures:")} ${known.join(", ")}.`
          : tt("No figure anchors detected in this note yet.")
      )
      .addText((t) => {
        t.setValue(this.number).onChange((v) => {
          this.number = v.trim();
          this.updateReference();
        });
        t.inputEl.addEventListener("keydown", (evt) => {
          if (evt.key === "Enter") {
            evt.preventDefault();
            this.doInsert();
          }
        });
        window.setTimeout(() => {
          t.inputEl.focus();
          t.inputEl.select();
        }, 0);
      });

    new Setting(contentEl)
      .setName(tt("Reference"))
      .setDesc(tt("This will be inserted at the cursor."))
      .addText((t) => {
        this.referenceInput = t;
        t.setValue(this.referenceText());
        t.inputEl.readOnly = true;
      });

    new Setting(contentEl).addButton((b) =>
      b
        .setButtonText(tt("Insert reference"))
        .setCta()
        .onClick(() => this.doInsert())
    );
  }

  referenceText() {
    return figureReferenceText(this.number);
  }

  updateReference() {
    if (this.referenceInput) this.referenceInput.setValue(this.referenceText());
  }

  doInsert() {
    const number = (this.number || "").trim();
    if (!/^\d+$/.test(number)) {
      new Notice(tt("Tufte Figures: enter a figure number."));
      return;
    }
    insertInlineText(this.editor, figureReferenceText(number));
    this.editor.focus?.();
    this.close();
  }

  onClose() {
    this.contentEl.empty();
  }
}

class FigureModal extends Modal {
  constructor(app, plugin, editor, opts) {
    super(app);
    this.plugin = plugin;
    this.editor = editor;
    this.opts = opts || {};
    this.sourcePath =
      this.opts.sourcePath || app.workspace.getActiveFile()?.path || "";
    this.isEdit = !!this.opts.editRange;

    this.mode = "default";
    this.embed = this.opts.embed || "";
    this.alt = "";
    this.width = "";
    this.height = "";
    this.caption = "";
    this.number = String(nextFigureNumber(editor.getValue()));
    this.ratio = null;
    this.indicatorInput = null;
    this.widthInput = null;
    this.heightInput = null;

    // Multiple-images tab state.
    this.tab = "basic";
    this.rowHeight = 200;
    this.overallCaption = "";
    this.entries = [];
    this.entriesEl = null;

    // Image-quilt tab state. Source tiles are held in memory (bytes) and are
    // only persisted under .obsidian/ on generate, so the vault shows the
    // single generated PNG and nothing else.
    this.quilt = {
      id: null,
      dir: null,
      pngPath: null,
      tiles: [], // { bytes:Uint8Array, ext, name, ratio, url, imgEl }
      rowHeight: 150,
      zoom: 100,
      grayscale: false,
      loading: false
    };
    this.quiltStageEl = null;
    this._objectUrls = [];
    this._quiltRowSlider = null;
    this._quiltZoomSlider = null;
    this._quiltGrayToggle = null;

    const edit = this.opts.edit;
    if (edit) {
      // Editing an existing figure: pre-fill from its parsed block.
      this.mode = edit.mode || "default";
      if (edit.number) this.number = edit.number;
      if (edit.images.length >= 2) {
        this.tab = "multi";
        this.entries = edit.images.map((im, i) => {
          const p = parseEmbed(im.embed);
          return {
            embed: im.embed,
            name: p.path || im.embed,
            label: im.label || String.fromCharCode(97 + i),
            caption: im.caption || "",
            ratio: null,
            width: p.width || "",
            src: ""
          };
        });
        this.overallCaption = edit.overall || "";
      } else {
        const im = edit.images[0];
        if (im) {
          this.embed = im.embed;
          const p = parseEmbed(im.embed);
          this.alt = p.alt || "";
          this.width = p.width || "";
          this.height = p.height || "";
        }
        this.caption = (im && im.caption) || edit.overall || "";
      }
    } else {
      // Insert flow: seed alt/size and the first multi-tab entry from the embed.
      const parsed = parseEmbed(this.embed);
      this.alt = this.opts.altDefault || parsed.alt || "";
      this.width = parsed.width || "";
      this.height = parsed.height || "";
      if (this.embed) {
        this.entries.push({
          embed: this.embed,
          name: parsed.path || this.embed,
          label: "a",
          caption: "",
          ratio: null,
          width: "",
          src: ""
        });
      }
    }

    // Open straight onto a chosen tab (e.g. the "Insert image quilt" command).
    if (this.opts.openTab) this.tab = this.opts.openTab;
    // Re-editing an existing quilt: the figure embeds quilt-<id>.png and a
    // saved config sidecar was found, so jump to the quilt tab and lazy-load it.
    if (this.opts.quilt) {
      this.tab = "quilt";
      this.quilt.id = this.opts.quilt.id;
      this.quilt.dir = this.opts.quilt.dir;
    }
  }

  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("tufte-figure-modal");
    contentEl.createEl("h3", {
      text: this.isEdit ? tt("Edit Tufte figure") : tt("Insert Tufte figure")
    });

    const tabs = contentEl.createDiv({ cls: "tufte-fig-tabs" });
    const basicBtn = tabs.createEl("button", { text: tt("Basic") });
    const multiBtn = tabs.createEl("button", { text: tt("Multiple images") });
    const quiltBtn = tabs.createEl("button", { text: tt("Image quilt") });
    const basicEl = contentEl.createDiv({ cls: "tufte-fig-tab-panel" });
    const multiEl = contentEl.createDiv({ cls: "tufte-fig-tab-panel" });
    const quiltEl = contentEl.createDiv({ cls: "tufte-fig-tab-panel" });

    const setTab = (tab) => {
      this.tab = tab;
      basicBtn.toggleClass("is-active", tab === "basic");
      multiBtn.toggleClass("is-active", tab === "multi");
      quiltBtn.toggleClass("is-active", tab === "quilt");
      basicEl.style.display = tab === "basic" ? "" : "none";
      multiEl.style.display = tab === "multi" ? "" : "none";
      quiltEl.style.display = tab === "quilt" ? "" : "none";
      // The stage needs a real width to pack tiles; it's 0 while hidden, so
      // (re)render on switch-in.
      if (tab === "quilt") this.renderQuiltStage();
    };
    basicBtn.onclick = () => setTab("basic");
    multiBtn.onclick = () => setTab("multi");
    quiltBtn.onclick = () => setTab("quilt");

    this.buildBasicTab(basicEl);
    this.buildMultiTab(multiEl);
    this.buildQuiltTab(quiltEl);
    setTab(this.tab);

    this.resolveNaturalSize();
  }

  buildBasicTab(contentEl) {
    new Setting(contentEl)
      .setName(tt("Image link"))
      .setDesc(tt("The embed inserted into the figure."))
      .addText((t) =>
        t.setValue(this.embed).onChange((v) => {
          this.embed = v;
          this.resolveNaturalSize();
        })
      );

    new Setting(contentEl).setName(tt("Display")).addDropdown((d) => {
      d.addOption("default", tt("Default — image in column, caption in margin"));
      d.addOption("full", tt("Full-width — image spans column + margin"));
      d.addOption("margin", tt("Margin figure — [!figure-margin]"));
      d.setValue(this.mode).onChange((v) => {
        this.mode = v;
      });
    });

    new Setting(contentEl)
      .setName(tt("Figure number"))
      .setDesc(tt("Auto-suggested; edit to set it manually."))
      .addText((t) =>
        t.setValue(this.number).onChange((v) => {
          this.number = v.trim();
          this.updateIndicator();
        })
      );

    new Setting(contentEl)
      .setName(tt("Alt text"))
      .addText((t) =>
        t.setValue(this.alt).onChange((v) => {
          this.alt = v;
        })
      );

    new Setting(contentEl).setName(tt("Caption")).addTextArea((t) => {
      t.setValue(this.caption).onChange((v) => {
        this.caption = v;
      });
      t.inputEl.rows = 3;
      t.inputEl.style.width = "100%";
    });

    new Setting(contentEl)
      .setName(tt("Size (px)"))
      .setDesc(tt("Width × height. Ratio is locked — editing one updates the other. Leave blank for the original size."))
      .addText((t) => {
        this.widthInput = t;
        t.setPlaceholder(tt("width"));
        t.setValue(this.width);
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.inputEl.style.width = "5.5em";
        t.onChange((v) => this.onWidthChanged(v));
      })
      .addText((t) => {
        this.heightInput = t;
        t.setPlaceholder(tt("height"));
        t.setValue(this.height);
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.inputEl.style.width = "5.5em";
        t.onChange((v) => this.onHeightChanged(v));
      });

    const indicator = new Setting(contentEl)
      .setName(tt("In-text reference"))
      .setDesc(tt("Clickable link to this figure — copy it into your prose."));
    indicator.addText((t) => {
      this.indicatorInput = t;
      t.setValue(this.indicatorText());
      t.inputEl.readOnly = true;
    });
    indicator.addButton((b) =>
      b.setButtonText(tt("Copy")).onClick(async () => {
        try {
          await navigator.clipboard.writeText(this.indicatorText());
          new Notice(tt("Figure reference copied"));
        } catch {
          new Notice(tt("Couldn't access the clipboard"));
        }
      })
    );

    new Setting(contentEl).addButton((b) =>
      b
        .setButtonText(this.isEdit ? tt("Save figure") : tt("Insert figure"))
        .setCta()
        .onClick(() => this.doInsert())
    );
  }

  buildMultiTab(contentEl) {
    contentEl.createEl("p", {
      cls: "tufte-fig-multi-hint",
      text: tt("A row of up to 5 images sharing one caption. Heights are equalised; each image keeps its ratio.")
    });

    new Setting(contentEl).setName(tt("Display")).addDropdown((d) => {
      d.addOption("default", tt("Default — row in column, captions in margin"));
      d.addOption("full", tt("Full-width — row spans column + margin"));
      // No margin mode: a row of images doesn't lay out well in the margin.
      d.setValue(this.mode === "margin" ? "default" : this.mode).onChange((v) => {
        this.mode = v;
      });
    });

    new Setting(contentEl)
      .setName(tt("Figure number"))
      .addText((t) =>
        t.setValue(this.number).onChange((v) => {
          this.number = v.trim();
        })
      );

    new Setting(contentEl)
      .setName(tt("Row height (px)"))
      .setDesc(tt("Shared height; per-image widths follow each ratio."))
      .addText((t) => {
        t.setValue(String(this.rowHeight));
        t.inputEl.type = "number";
        t.inputEl.min = "1";
        t.inputEl.style.width = "6em";
        t.onChange((v) => {
          const n = parseInt(v, 10);
          if (Number.isFinite(n) && n > 0) {
            this.rowHeight = n;
            this.refreshEntryWidths();
          }
        });
      });

    this.entriesEl = contentEl.createDiv({ cls: "tufte-fig-entries" });
    this.entries.forEach((entry) => this.loadEntryRatio(entry));
    this.renderEntries();

    const zone = contentEl.createDiv({ cls: "tufte-fig-dropzone" });
    zone.createSpan({ cls: "tufte-fig-dropzone-plus", text: "+" });
    zone.createSpan({
      cls: "tufte-fig-dropzone-text",
      text: tt("Drag images here, or click to browse")
    });
    zone.addEventListener("click", () => this.pickImage());
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.addClass("is-dragover");
    });
    zone.addEventListener("dragleave", () => zone.removeClass("is-dragover"));
    zone.addEventListener("drop", (e) => this.onZoneDrop(e, zone));

    new Setting(contentEl).setName(tt("Overall caption")).addTextArea((t) => {
      t.setValue(this.overallCaption).onChange((v) => {
        this.overallCaption = v;
      });
      t.inputEl.rows = 2;
      t.inputEl.style.width = "100%";
    });

    new Setting(contentEl).addButton((b) =>
      b
        .setButtonText(this.isEdit ? tt("Save figure") : tt("Insert figure"))
        .setCta()
        .onClick(() => this.doInsertMulti())
    );
  }

  renderEntries() {
    const el = this.entriesEl;
    if (!el) return;
    el.empty();
    this.entries.forEach((entry, i) => {
      const row = el.createDiv({ cls: "tufte-fig-entry" });
      if (entry.src) {
        const thumb = row.createEl("img", { cls: "tufte-fig-entry-thumb" });
        thumb.src = entry.src;
      } else {
        row.createDiv({ cls: "tufte-fig-entry-thumb tufte-fig-entry-thumb-empty" });
      }
      row.createSpan({ cls: "tufte-fig-entry-name", text: entry.name || entry.embed });

      const lab = row.createEl("input", { type: "text" });
      lab.value = entry.label;
      lab.placeholder = "a";
      lab.addClass("tufte-fig-entry-label");
      lab.oninput = () => {
        entry.label = lab.value;
      };

      const cap = row.createEl("input", { type: "text" });
      cap.value = entry.caption;
      cap.placeholder = tt("individual caption");
      cap.addClass("tufte-fig-entry-caption");
      cap.oninput = () => {
        entry.caption = cap.value;
      };

      const rm = row.createEl("button", { text: "✕", cls: "tufte-fig-entry-remove" });
      rm.onclick = () => {
        this.entries.splice(i, 1);
        this.renderEntries();
      };
    });
  }

  pickImage() {
    if (this.entries.length >= 5) {
      new Notice(tt("Tufte Figures: a row holds at most 5 images."));
      return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async () => {
      const file = input.files && input.files[0];
      if (file) await this.addImageFile(file);
    };
    input.click();
  }

  async addImageFile(file) {
    try {
      const ext = extFromType(file.type) || fileExt(file.name) || "png";
      const baseName =
        file.name && file.name.toLowerCase() !== "image.png"
          ? file.name
          : `pasted-image-${Date.now()}.${ext}`;
      const path = await this.app.fileManager.getAvailablePathForAttachment(
        baseName,
        this.sourcePath
      );
      const buffer = await file.arrayBuffer();
      const tfile = await this.app.vault.createBinary(path, buffer);
      this.addEntryFromTFile(tfile);
    } catch (e) {
      console.error("tufte-figures: failed to save image", e);
      new Notice(tt("Tufte Figures: couldn't save the image."));
    }
  }

  addEntryFromTFile(tfile) {
    if (this.entries.length >= 5) return;
    const entry = {
      embed: this.plugin.buildEmbed(tfile, this.sourcePath),
      name: tfile.basename || tfile.name,
      label: String.fromCharCode(97 + this.entries.length),
      caption: "",
      ratio: null,
      width: ""
    };
    this.entries.push(entry);
    this.loadEntryRatio(entry);
    this.renderEntries();
  }

  async onZoneDrop(evt, zone) {
    evt.preventDefault();
    evt.stopPropagation();
    zone.removeClass("is-dragover");

    // External image files.
    const files = Array.from((evt.dataTransfer && evt.dataTransfer.files) || []).filter(
      (f) => f.type && f.type.startsWith("image/")
    );
    if (files.length) {
      for (const f of files) {
        if (this.entries.length >= 5) break;
        await this.addImageFile(f);
      }
      return;
    }

    // Internal vault images (dragged from the file explorer); fall back to the
    // plugin's dragstart snapshot when the drag manager is already cleared.
    const tfiles = draggedImageFiles(this.app);
    const internal = tfiles.length ? tfiles : this.plugin._lastDraggedImages || [];
    if (internal.length) {
      for (const tf of internal) this.addEntryFromTFile(tf);
      return;
    }

    let text = "";
    try {
      text = evt.dataTransfer?.getData("text/plain") || "";
    } catch {}
    const linkpath = linkpathFromDropText(text);
    if (linkpath) {
      const tf = this.app.metadataCache.getFirstLinkpathDest(linkpath, this.sourcePath);
      if (isImageTFile(tf)) this.addEntryFromTFile(tf);
    }
  }

  loadEntryRatio(entry) {
    const parsed = parseEmbed(entry.embed);
    let src = "";
    if (parsed.kind === "wiki") {
      const tf = this.app.metadataCache.getFirstLinkpathDest(
        (parsed.path || "").split("#")[0],
        this.sourcePath
      );
      if (tf) {
        try {
          src = this.app.vault.getResourcePath(tf);
        } catch {}
      }
    } else if (parsed.kind === "md") {
      src = parsed.path;
    }
    entry.src = src;
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        entry.ratio = img.naturalWidth / img.naturalHeight;
        // Keep an existing width (an edited figure's own size); only derive
        // it for fresh entries that don't carry one yet.
        if (!entry.width) {
          entry.width = String(Math.round(this.rowHeight * entry.ratio));
        }
      }
    };
    img.src = src;
  }

  refreshEntryWidths() {
    for (const entry of this.entries) {
      if (entry.ratio) entry.width = String(Math.round(this.rowHeight * entry.ratio));
    }
  }

  doInsertMulti() {
    if (this.entries.length < 2) {
      new Notice(tt("Tufte Figures: add at least 2 images, or use the Basic tab."));
      return;
    }
    // Fill in any missing widths without clobbering ones already set (changing
    // the row height runs refreshEntryWidths, which intentionally rescales all).
    for (const e of this.entries) {
      if (e.ratio && !e.width) e.width = String(Math.round(this.rowHeight * e.ratio));
    }
    // Margin mode isn't offered for rows; fall back to default if inherited.
    const mode = this.mode === "margin" ? "default" : this.mode;
    const block = buildMultiFigureBlock(mode, {
      entries: this.entries.map((e) => ({
        embed: e.embed,
        label: (e.label || "").trim(),
        caption: (e.caption || "").trim(),
        width: e.width || ""
      })),
      overallCaption: this.overallCaption.trim(),
      number: this.number || "1",
      labelPrefix: this.plugin.settings.labelPrefix
    });
    this.commitBlock(block);
    this.close();
  }

  // --- image-quilt tab ---------------------------------------------------

  buildQuiltTab(contentEl) {
    contentEl.createEl("p", {
      cls: "tufte-fig-multi-hint",
      text: tt(
        "Combine many images into one quilt — a tight grid of uniform-height tiles. " +
          "Drag tiles to reorder, ✕ to remove. Generates a single transparent PNG inserted " +
          "as a figure; re-editable later via 'Edit figure at cursor'."
      )
    });

    new Setting(contentEl).setName(tt("Display")).addDropdown((d) => {
      d.addOption("default", tt("Default — quilt in column, caption in margin"));
      d.addOption("full", tt("Full-width — quilt spans column + margin"));
      // No margin mode: a wide quilt doesn't lay out well in the margin.
      d.setValue(this.mode === "margin" ? "default" : this.mode).onChange((v) => {
        this.mode = v;
      });
    });

    new Setting(contentEl)
      .setName(tt("Figure number"))
      .addText((t) =>
        t.setValue(this.number).onChange((v) => {
          this.number = v.trim();
        })
      );

    new Setting(contentEl)
      .setName(tt("Tile height (px)"))
      .setDesc(tt("Shared height of every tile; widths follow each image's ratio."))
      .addSlider((s) => {
        this._quiltRowSlider = s;
        s.setLimits(40, 320, 5);
        s.setValue(this.quilt.rowHeight);
        s.setDynamicTooltip();
        s.onChange((v) => {
          this.quilt.rowHeight = v;
          this.renderQuiltStage();
        });
      });

    new Setting(contentEl)
      .setName(tt("Zoom (%)"))
      .setDesc(tt("Magnify and crop the image inside each tile."))
      .addSlider((s) => {
        this._quiltZoomSlider = s;
        s.setLimits(100, 300, 5);
        s.setValue(this.quilt.zoom);
        s.setDynamicTooltip();
        s.onChange((v) => {
          this.quilt.zoom = v;
          this.renderQuiltStage();
        });
      });

    new Setting(contentEl)
      .setName(tt("Grayscale"))
      .setDesc(tt("Render the quilt in black and white."))
      .addToggle((t) => {
        this._quiltGrayToggle = t;
        t.setValue(this.quilt.grayscale).onChange((v) => {
          this.quilt.grayscale = v;
          this.renderQuiltStage();
        });
      });

    this.quiltStageEl = contentEl.createDiv({ cls: "tufte-quilt-stage" });

    const zone = contentEl.createDiv({ cls: "tufte-fig-dropzone" });
    zone.createSpan({ cls: "tufte-fig-dropzone-plus", text: "+" });
    zone.createSpan({
      cls: "tufte-fig-dropzone-text",
      text: tt("Drag images here, or click to browse")
    });
    zone.addEventListener("click", () => this.pickQuiltImages());
    zone.addEventListener("dragover", (e) => {
      e.preventDefault();
      zone.addClass("is-dragover");
    });
    zone.addEventListener("dragleave", () => zone.removeClass("is-dragover"));
    zone.addEventListener("drop", (e) => this.onQuiltZoneDrop(e, zone));

    new Setting(contentEl).setName(tt("Caption")).addTextArea((t) => {
      t.setValue(this.caption).onChange((v) => {
        this.caption = v;
      });
      t.inputEl.rows = 2;
      t.inputEl.style.width = "100%";
    });

    new Setting(contentEl).addButton((b) =>
      b
        .setButtonText(this.isEdit ? tt("Save quilt") : tt("Generate & insert quilt"))
        .setCta()
        .onClick(() => this.doInsertQuilt())
    );

    // Re-edit: pull the saved tiles + settings in from the sidecar.
    if (this.opts.quilt) this.loadQuiltFromConfig();
  }

  pickQuiltImages() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = async () => {
      const files = Array.from(input.files || []);
      for (const f of files) await this.addQuiltImageFile(f);
    };
    input.click();
  }

  async onQuiltZoneDrop(evt, zone) {
    evt.preventDefault();
    evt.stopPropagation();
    zone.removeClass("is-dragover");

    const files = Array.from((evt.dataTransfer && evt.dataTransfer.files) || []).filter(
      (f) => f.type && f.type.startsWith("image/")
    );
    if (files.length) {
      for (const f of files) await this.addQuiltImageFile(f);
      return;
    }

    const tfiles = draggedImageFiles(this.app);
    const internal = tfiles.length ? tfiles : this.plugin._lastDraggedImages || [];
    if (internal.length) {
      for (const tf of internal) await this.addQuiltTileFromTFile(tf);
      return;
    }

    let text = "";
    try {
      text = evt.dataTransfer?.getData("text/plain") || "";
    } catch {}
    const linkpath = linkpathFromDropText(text);
    if (linkpath) {
      const tf = this.app.metadataCache.getFirstLinkpathDest(linkpath, this.sourcePath);
      if (isImageTFile(tf)) await this.addQuiltTileFromTFile(tf);
    }
  }

  async addQuiltImageFile(file) {
    try {
      const ext = extFromType(file.type) || fileExt(file.name) || "png";
      const buffer = await file.arrayBuffer();
      await this.addQuiltTile(new Uint8Array(buffer), ext, file.name || `image.${ext}`);
    } catch (e) {
      console.error("tufte-figures: failed to read quilt image", e);
      new Notice(tt("Tufte Figures: couldn't read the image."));
    }
  }

  async addQuiltTileFromTFile(tfile) {
    try {
      const buffer = await this.app.vault.readBinary(tfile);
      const ext = tfile.extension || "png";
      await this.addQuiltTile(new Uint8Array(buffer), ext, tfile.name);
    } catch (e) {
      console.error("tufte-figures: failed to read vault image", e);
    }
  }

  // Load an image's bytes into a tile (object URL + natural ratio), then
  // re-render the stage. Resolves once the tile is added.
  addQuiltTile(bytes, ext, name) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(new Blob([bytes], { type: mimeFromExt(ext) }));
      this._objectUrls.push(url);
      const tile = { bytes, ext, name, ratio: 1, url, imgEl: null };
      const img = new Image();
      const done = () => {
        tile.imgEl = img;
        if (img.naturalWidth && img.naturalHeight) {
          tile.ratio = img.naturalWidth / img.naturalHeight;
        }
        this.quilt.tiles.push(tile);
        this.renderQuiltStage();
        resolve();
      };
      img.onload = done;
      img.onerror = done;
      img.src = url;
    });
  }

  quiltStageWidth() {
    const w = this.quiltStageEl && this.quiltStageEl.clientWidth;
    return w && w > 20 ? w : 480;
  }

  renderQuiltStage() {
    const stage = this.quiltStageEl;
    if (!stage) return;
    stage.empty();

    if (this.quilt.loading) {
      stage.createDiv({ cls: "tufte-quilt-empty", text: tt("Loading quilt…") });
      return;
    }
    if (!this.quilt.tiles.length) {
      stage.createDiv({
        cls: "tufte-quilt-empty",
        text: tt("No images yet — drop some below to build the quilt.")
      });
      return;
    }

    const h = this.quilt.rowHeight;
    const scale = this.quilt.zoom / 100;
    this.quilt.tiles.forEach((tile, i) => {
      const cell = stage.createDiv({ cls: "tufte-quilt-tile" });
      cell.style.height = `${h}px`;
      cell.style.width = `${Math.max(1, Math.round(h * (tile.ratio || 1)))}px`;
      cell.dataset.index = String(i);

      const img = cell.createEl("img");
      img.src = tile.url;
      img.draggable = false;
      img.style.transform = `scale(${scale})`;
      img.style.filter = this.quilt.grayscale ? "grayscale(1)" : "";

      const rm = cell.createEl("button", { text: "✕", cls: "tufte-quilt-tile-remove" });
      rm.onclick = (e) => {
        e.stopPropagation();
        const at = Number(cell.dataset.index);
        this.quilt.tiles.splice(at, 1);
        this.renderQuiltStage();
      };

      this.attachQuiltDrag(cell);
    });
  }

  // Pointer-based drag-to-reorder (works on desktop and touch). On crossing
  // into another tile, the dragged tile is spliced to that index and the stage
  // re-renders live.
  attachQuiltDrag(cell) {
    cell.addEventListener("pointerdown", (e) => {
      if (e.target instanceof HTMLElement && e.target.closest(".tufte-quilt-tile-remove")) {
        return;
      }
      e.preventDefault();
      const tiles = this.quilt.tiles;
      let from = Number(cell.dataset.index);
      cell.classList.add("is-dragging");

      const onMove = (ev) => {
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        const overCell = el && el.closest && el.closest(".tufte-quilt-tile");
        if (!overCell) return;
        const to = Number(overCell.dataset.index);
        if (!Number.isInteger(to) || to === from) return;
        const [moved] = tiles.splice(from, 1);
        tiles.splice(to, 0, moved);
        from = to;
        this.renderQuiltStage();
        const fresh = this.quiltStageEl.querySelector(
          `.tufte-quilt-tile[data-index="${to}"]`
        );
        if (fresh) fresh.classList.add("is-dragging");
      };
      const onUp = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        this.renderQuiltStage();
      };
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });
  }

  // Render the arranged tiles to a transparent-background PNG. The layout uses
  // the same maxWidth as the live stage so the export matches what the user
  // arranged; the canvas is up-scaled for crispness while drawing from the
  // full-resolution source images.
  renderQuiltCanvas() {
    const tiles = this.quilt.tiles.filter((t) => t.imgEl);
    if (!tiles.length) return Promise.resolve(null);
    const h = this.quilt.rowHeight;
    const { width, height, placements } = layoutQuilt(tiles, h, this.quiltStageWidth());
    if (!width || !height) return Promise.resolve(null);
    const exportScale = Math.max(2, Math.min(6, 2000 / width));

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * exportScale));
    canvas.height = Math.max(1, Math.round(height * exportScale));
    const ctx = canvas.getContext("2d");
    ctx.scale(exportScale, exportScale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (this.quilt.grayscale && "filter" in ctx) ctx.filter = "grayscale(100%)";

    const z = this.quilt.zoom / 100;
    for (const p of placements) {
      const img = p.tile.imgEl;
      const nw = img.naturalWidth || 1;
      const nh = img.naturalHeight || 1;
      const sw = nw / z;
      const sh = nh / z;
      const sx = (nw - sw) / 2;
      const sy = (nh - sh) / 2;
      try {
        ctx.drawImage(img, sx, sy, sw, sh, p.x, p.y, p.w, p.h);
      } catch (e) {
        console.error("tufte-figures: failed to draw quilt tile", e);
      }
    }

    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
  }

  async doInsertQuilt() {
    if (!this.quilt.tiles.length) {
      new Notice(tt("Tufte Figures: add at least one image to the quilt."));
      return;
    }
    if (this.quilt.tiles.some((t) => !t.imgEl)) {
      new Notice(tt("Tufte Figures: images still loading — try again in a moment."));
      return;
    }
    try {
      const adapter = this.app.vault.adapter;
      const id = this.quilt.id || String(Date.now());
      const dir = quiltDir(this.app, id);
      await ensureFolder(adapter, `${dir}/src`);

      // Persist the source tiles (hidden under .obsidian/) and the config list.
      const cfgTiles = [];
      for (let i = 0; i < this.quilt.tiles.length; i++) {
        const tile = this.quilt.tiles[i];
        const rel = `src/${i}.${tile.ext || "png"}`;
        await adapter.writeBinary(`${dir}/${rel}`, toArrayBuffer(tile.bytes));
        cfgTiles.push({ file: rel, ratio: tile.ratio || 1, name: tile.name || rel });
      }

      // Render the quilt PNG.
      const blob = await this.renderQuiltCanvas();
      if (!blob) {
        new Notice(tt("Tufte Figures: couldn't render the quilt."));
        return;
      }
      const pngBuf = await blob.arrayBuffer();

      // Margin mode isn't offered for quilts; fall back to default if inherited.
      const mode = this.mode === "margin" ? "default" : this.mode;

      // Save (first time) or overwrite (re-edit) the visible PNG in the vault.
      let pngPath = this.quilt.pngPath;
      let tfile = pngPath ? this.app.vault.getAbstractFileByPath(pngPath) : null;
      if (tfile) {
        await this.app.vault.modifyBinary(tfile, pngBuf);
      } else {
        // Generated quilts go to a user-configurable folder (default img/quilt).
        const folder = normalizeQuiltFolder(this.plugin.settings.quiltFolder);
        if (folder) await ensureFolder(this.app.vault.adapter, folder);
        pngPath = folder ? `${folder}/quilt-${id}.png` : `quilt-${id}.png`;
        tfile = await this.app.vault.createBinary(pngPath, pngBuf);
      }
      this.quilt.id = id;
      this.quilt.dir = dir;
      this.quilt.pngPath = pngPath;

      // Write the re-editable config sidecar.
      const config = {
        version: 1,
        id,
        pngPath,
        rowHeight: this.quilt.rowHeight,
        zoom: this.quilt.zoom,
        grayscale: this.quilt.grayscale,
        mode,
        number: this.number || "1",
        caption: this.caption || "",
        tiles: cfgTiles
      };
      await adapter.write(`${dir}/config.json`, JSON.stringify(config, null, 2));

      // Hand off to the ordinary figure pipeline (caption, number, anchor,
      // reference, click-to-enlarge, the three modes — all reused).
      const embed = this.plugin.buildEmbed(tfile, this.sourcePath);
      const block = buildFigureBlock(mode, {
        embed,
        // Alt stays empty like every other insertion path — a `|alt`
        // segment renders as a grey caption box under the figure.
        alt: "",
        caption: (this.caption || "").trim(),
        number: this.number || "1",
        labelPrefix: this.plugin.settings.labelPrefix
      });
      this.commitBlock(block);
      new Notice(this.isEdit ? tt("Quilt updated") : tt("Quilt inserted"));
      this.close();
    } catch (e) {
      console.error("tufte-figures: failed to generate quilt", e);
      new Notice(tt("Tufte Figures: couldn't generate the quilt."));
    }
  }

  async loadQuiltFromConfig() {
    const opt = this.opts.quilt;
    if (!opt) return;
    const adapter = this.app.vault.adapter;
    const dir = opt.dir;
    this.quilt.loading = true;
    this.renderQuiltStage();
    try {
      const cfg = JSON.parse(await adapter.read(`${dir}/config.json`));
      this.quilt.id = cfg.id || opt.id;
      this.quilt.dir = dir;
      this.quilt.pngPath = cfg.pngPath || this.quilt.pngPath;
      this.quilt.rowHeight = cfg.rowHeight || 150;
      this.quilt.zoom = cfg.zoom || 100;
      this.quilt.grayscale = !!cfg.grayscale;
      if (cfg.mode) this.mode = cfg.mode;
      if (cfg.number) this.number = String(cfg.number);
      if (typeof cfg.caption === "string") this.caption = cfg.caption;

      const tiles = [];
      for (const ct of cfg.tiles || []) {
        try {
          const bytes = new Uint8Array(await adapter.readBinary(`${dir}/${ct.file}`));
          const ext = (ct.file.split(".").pop() || "png").toLowerCase();
          const url = URL.createObjectURL(new Blob([bytes], { type: mimeFromExt(ext) }));
          this._objectUrls.push(url);
          const tile = {
            bytes,
            ext,
            name: ct.name || ct.file,
            ratio: ct.ratio || 1,
            url,
            imgEl: null
          };
          await new Promise((res) => {
            const img = new Image();
            const done = () => {
              tile.imgEl = img;
              if (img.naturalWidth && img.naturalHeight) {
                tile.ratio = img.naturalWidth / img.naturalHeight;
              }
              res();
            };
            img.onload = done;
            img.onerror = done;
            img.src = url;
          });
          tiles.push(tile);
        } catch (e) {
          console.error("tufte-figures: failed to load quilt tile", ct, e);
        }
      }
      this.quilt.tiles = tiles;
    } catch (e) {
      console.error("tufte-figures: failed to load quilt config", e);
      new Notice(tt("Tufte Figures: couldn't load the saved quilt."));
    } finally {
      this.quilt.loading = false;
      // Sync widgets that were built before the async config arrived.
      this._quiltRowSlider?.setValue(this.quilt.rowHeight);
      this._quiltZoomSlider?.setValue(this.quilt.zoom);
      this._quiltGrayToggle?.setValue(this.quilt.grayscale);
      this.renderQuiltStage();
    }
  }

  indicatorText() {
    return figureReferenceText(this.number || "N");
  }

  updateIndicator() {
    if (this.indicatorInput) this.indicatorInput.setValue(this.indicatorText());
  }

  onWidthChanged(v) {
    this.width = (v || "").trim();
    if (!this.width) {
      this.height = "";
      this.heightInput?.setValue("");
    } else if (this.ratio) {
      this.height = String(Math.round(parseInt(this.width, 10) / this.ratio));
      this.heightInput?.setValue(this.height);
    }
  }

  onHeightChanged(v) {
    this.height = (v || "").trim();
    if (!this.height) {
      this.width = "";
      this.widthInput?.setValue("");
    } else if (this.ratio) {
      this.width = String(Math.round(parseInt(this.height, 10) * this.ratio));
      this.widthInput?.setValue(this.width);
    }
  }

  // Load the image so we can lock the width/height ratio and show its
  // natural dimensions as placeholders. Degrades gracefully (independent
  // fields) when the source can't be resolved.
  resolveNaturalSize() {
    const parsed = parseEmbed(this.embed);
    let src = "";
    if (parsed.kind === "wiki") {
      const linkpath = (parsed.path || "").split("#")[0];
      const tfile = this.app.metadataCache.getFirstLinkpathDest(
        linkpath,
        this.sourcePath
      );
      if (tfile) {
        try {
          src = this.app.vault.getResourcePath(tfile);
        } catch {}
      }
    } else if (parsed.kind === "md") {
      src = parsed.path;
    }
    if (!src) {
      this.ratio = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        this.ratio = img.naturalWidth / img.naturalHeight;
        this.applyNaturalPlaceholders(img.naturalWidth, img.naturalHeight);
      }
    };
    img.onerror = () => {
      this.ratio = null;
    };
    img.src = src;
  }

  applyNaturalPlaceholders(w, h) {
    this.widthInput?.setPlaceholder(String(w));
    this.heightInput?.setPlaceholder(String(h));
    // Keep the pre-filled pair consistent when an embed carried only one axis.
    if (this.ratio && this.width && !this.height) {
      this.height = String(Math.round(parseInt(this.width, 10) / this.ratio));
      this.heightInput?.setValue(this.height);
    } else if (this.ratio && this.height && !this.width) {
      this.width = String(Math.round(parseInt(this.height, 10) * this.ratio));
      this.widthInput?.setValue(this.width);
    }
  }

  doInsert() {
    if (!this.embed || !this.embed.trim()) {
      new Notice(tt("Tufte Figures: the image link is empty."));
      return;
    }
    // Ratio locked → encode width only (height stays auto, preserving the
    // ratio). No ratio (e.g. external image) → encode both axes as typed.
    const width = this.width || "";
    const height = this.ratio ? "" : this.height || "";
    const block = buildFigureBlock(this.mode, {
      embed: this.embed.trim(),
      alt: this.alt,
      caption: this.caption.trim(),
      number: this.number || "1",
      labelPrefix: this.plugin.settings.labelPrefix,
      width,
      height
    });
    this.commitBlock(block);
    this.close();
  }

  // Replace the original figure block when editing; otherwise insert anew.
  commitBlock(block) {
    const range = this.opts.editRange;
    if (range) {
      const to = Math.min(range.to, this.editor.lineCount() - 1);
      const endCh = (this.editor.getLine(to) || "").length;
      this.editor.replaceRange(block, { line: range.from, ch: 0 }, { line: to, ch: endCh });
      this.editor.focus?.();
      return;
    }
    insertBlockAtPos(this.editor, block, this.opts.pos);
  }

  onClose() {
    for (const url of this._objectUrls || []) {
      try {
        URL.revokeObjectURL(url);
      } catch {}
    }
    this._objectUrls = [];
    this.contentEl.empty();
  }
}

// --- settings ------------------------------------------------------------

class FigureSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName(tt("Intercept image drops and pastes"))
      .setDesc(
        tt(
          "When on, dragging or pasting an image into the editor opens the figure modal. Turn off to use plain Obsidian embedding and the 'Insert figure' command only."
        )
      )
      .addToggle((t) =>
        t.setValue(this.plugin.settings.interceptDrops).onChange(async (v) => {
          this.plugin.settings.interceptDrops = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(tt("Figure label prefix"))
      .setDesc(
        tt(
          "Prefix shown before the number in margin-figure captions, e.g. 'Fig.' → 'Fig. 1.'"
        )
      )
      .addText((t) =>
        t.setValue(this.plugin.settings.labelPrefix).onChange(async (v) => {
          this.plugin.settings.labelPrefix = v || "Fig.";
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName(tt("Image quilt output folder"))
      .setDesc(
        tt(
          "Vault-relative folder where generated image-quilt PNGs are saved (created if missing). Leave blank for the vault root. Default: img/quilt."
        )
      )
      .addText((t) =>
        t
          .setPlaceholder("img/quilt")
          .setValue(this.plugin.settings.quiltFolder)
          .onChange(async (v) => {
            this.plugin.settings.quiltFolder = normalizeQuiltFolder(v);
            await this.plugin.saveSettings();
          })
      );
  }
}
