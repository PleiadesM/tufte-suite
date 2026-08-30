const { Plugin, editorLivePreviewField } = require("obsidian");
const { ViewPlugin, Decoration, WidgetType } = require("@codemirror/view");
const { RangeSetBuilder } = require("@codemirror/state");
const { syntaxTree } = require("@codemirror/language");

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-inline.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN inline
var TUFTE_L10N = {
  "Wrap selection in New Thought (^^…^^)": { "zh": "将选区包裹为新思路（^^…^^）", "ja": "選択範囲をニューソート（^^…^^）で囲む", "ko": "선택 영역을 새 생각(New Thought)으로 감싸기（^^…^^）", "fr": "Envelopper la sélection en Nouvelle idée (^^…^^)", "it": "Racchiudi la selezione in Nuovo pensiero (^^…^^)", "es": "Envolver la selección en Nuevo pensamiento (^^…^^)", "zh-tw": "將選區包裹為新思路（^^…^^）", "de": "Auswahl als Neuen Gedanken umschließen (^^…^^)", "pt": "Envolver a seleção em Novo Pensamento (^^…^^)", "ru": "Обернуть выделение в «новую мысль» (^^…^^)", "uk": "Обгорнути виділення в «Нову думку» (^^…^^)", "pl": "Otocz zaznaczenie znacznikiem Nowa myśl (^^…^^)", "nl": "Selectie omhullen als Nieuwe Gedachte (^^…^^)", "tr": "Seçimi Yeni Düşünce ile sar (^^…^^)", "pt-br": "Envolver seleção em Novo Pensamento (^^…^^)", "cs": "Obalit výběr jako Novou myšlenku (^^…^^)", "sk": "Obaliť výber ako Novú myšlienku (^^…^^)", "da": "Ombryd markering som ny tanke (^^…^^)", "ar": "إحاطة التحديد بفكرة جديدة (^^…^^)", "sr": "Обмотај избор у „Нову мисао“ (^^…^^)", "bn": "নির্বাচিত অংশকে নতুন চিন্তা (^^…^^) দিয়ে মুড়ে দিন", "ca": "Envolta la selecció en Idea nova (^^…^^)", "el": "Περιτύλιξη επιλογής σε Νέα Σκέψη (^^…^^)", "ro": "Încadrează selecția în Gând nou (^^…^^)", "sv": "Omslut markering med New Thought (^^…^^)", "fi": "Kääri valinta uuteen ajatukseen (^^…^^)", "hu": "Kijelölés körbevétele Új gondolattal (^^…^^)", "sq": "Mbështille përzgjedhjen si Mendim i ri (^^…^^)", "no": "Pakk utvalget inn i Ny tanke (^^…^^)", "lv": "Ietvert atlasi jaunā domā (^^…^^)", "vi": "Bọc lựa chọn trong Ý mới (^^…^^)", "he": "עטיפת הבחירה במחשבה חדשה (^^…^^)", "ms": "Balut pilihan dalam Fikiran Baharu (^^…^^)", "id": "Bungkus seleksi dalam Pikiran Baru (^^…^^)", "fa": "قرار دادن گزیده در «فکر نو» (^^…^^)", "be": "Абгарнуць вылучэнне ў «Новую думку» (^^…^^)", "ne": "चयनलाई नयाँ विचार (^^…^^) मा बेर्नुहोस्", "th": "ครอบข้อความที่เลือกด้วยความคิดใหม่ (^^…^^)", "uz": "Tanlovni Yangi Fikr bilan o'rash (^^…^^)", "am": "የተመረጠውን በአዲስ ሐሳብ (^^…^^) ጠቅልል", "sa": "चयनं नूतनविचारेण (^^…^^) आवेष्टयतु", "ga": "Timfhill an roghnúchán i Smaoineamh Nua (^^…^^)", "ka": "მონიშნულის შემოხვევა „ახალ აზრში“ (^^…^^)", "kh": "រុំជម្រើសក្នុងគំនិតថ្មី (^^…^^)" },
  "Wrap selection in lead-in (&&…&&)": { "zh": "将选区包裹为引导词（&&…&&）", "ja": "選択範囲をリードイン（&&…&&）で囲む", "ko": "선택 영역을 리드인(lead-in)으로 감싸기（&&…&&）", "fr": "Envelopper la sélection en amorce (&&…&&)", "it": "Racchiudi la selezione in testo introduttivo (&&…&&)", "es": "Envolver la selección en entrada (&&…&&)", "zh-tw": "將選區包裹為引導詞（&&…&&）", "de": "Auswahl als Anfangsworte umschließen (&&…&&)", "pt": "Envolver a seleção em entrada (&&…&&)", "ru": "Обернуть выделение во вводную фразу (&&…&&)", "uk": "Обгорнути виділення у вступне слово (&&…&&)", "pl": "Otocz zaznaczenie znacznikiem zapowiedzi (&&…&&)", "nl": "Selectie omhullen als inleiding (&&…&&)", "tr": "Seçimi giriş ifadesiyle sar (&&…&&)", "pt-br": "Envolver seleção em introdução (&&…&&)", "cs": "Obalit výběr jako úvodní slovo (&&…&&)", "sk": "Obaliť výber ako úvodné slovo (&&…&&)", "da": "Ombryd markering som optakt (&&…&&)", "ar": "إحاطة التحديد بعبارة استهلالية (&&…&&)", "sr": "Обмотај избор у уводну реч (&&…&&)", "bn": "নির্বাচিত অংশকে সূচনা-শব্দ (&&…&&) দিয়ে মুড়ে দিন", "ca": "Envolta la selecció en text d’entrada (&&…&&)", "el": "Περιτύλιξη επιλογής σε εισαγωγική φράση (&&…&&)", "ro": "Încadrează selecția în text introductiv (&&…&&)", "sv": "Omslut markering med ingress (&&…&&)", "fi": "Kääri valinta johdantoon (&&…&&)", "hu": "Kijelölés körbevétele bevezetéssel (&&…&&)", "sq": "Mbështille përzgjedhjen si hyrje (&&…&&)", "no": "Pakk utvalget inn i inngang (&&…&&)", "lv": "Ietvert atlasi ievadā (&&…&&)", "vi": "Bọc lựa chọn trong dẫn nhập (&&…&&)", "he": "עטיפת הבחירה במבוא (&&…&&)", "ms": "Balut pilihan dalam pengantar (&&…&&)", "id": "Bungkus seleksi dalam pembuka (&&…&&)", "fa": "قرار دادن گزیده در «درآمد» (&&…&&)", "be": "Абгарнуць вылучэнне ва ўступнае слова (&&…&&)", "ne": "चयनलाई लिड-इन (&&…&&) मा बेर्नुहोस्", "th": "ครอบข้อความที่เลือกด้วยคำนำโยง (&&…&&)", "uz": "Tanlovni kirish jumlasi bilan o'rash (&&…&&)", "am": "የተመረጠውን በመግቢያ ቃል (&&…&&) ጠቅልል", "sa": "चयनं प्रस्तावनया (&&…&&) आवेष्टयतु", "ga": "Timfhill an roghnúchán i réamhrá (&&…&&)", "ka": "მონიშნულის შემოხვევა შემყვან ფრაზაში (&&…&&)", "kh": "រុំជម្រើសក្នុងឃ្លាដើម (&&…&&)" },
  "Wrap first character in CJK drop cap (@@…@@)": { "zh": "将首字包裹为中文首字下沉（@@…@@）", "ja": "先頭の文字を CJK ドロップキャップ（@@…@@）で囲む", "ko": "첫 글자를 CJK 첫 글자 강조(drop cap)로 감싸기（@@…@@）", "fr": "Envelopper le premier caractère en lettrine CJC (@@…@@)", "it": "Racchiudi il primo carattere in capolettera CJK (@@…@@)", "es": "Envolver el primer carácter en capitular CJK (@@…@@)", "zh-tw": "將首字包裹為中文首字下沉（@@…@@）", "de": "Erstes Zeichen als CJK-Initiale umschließen (@@…@@)", "pt": "Envolver o primeiro carácter em capitular CJK (@@…@@)", "ru": "Обернуть первый символ в буквицу CJK (@@…@@)", "uk": "Обгорнути перший символ у велику ієрогліфічну літеру (@@…@@)", "pl": "Otocz pierwszy znak inicjałem CJK (@@…@@)", "nl": "Eerste teken omhullen als CJK-initiaal (@@…@@)", "tr": "İlk karakteri ÇJK büyük baş harfiyle sar (@@…@@)", "pt-br": "Envolver primeiro caractere em capitular CJK (@@…@@)", "cs": "Obalit první znak jako CJK iniciálu (@@…@@)", "sk": "Obaliť prvé písmeno ako iniciálu CJK (@@…@@)", "da": "Ombryd første bogstav som CJK-versal (@@…@@)", "ar": "إحاطة الحرف الأول بحرف استهلالي بارز بأسلوب شرق آسيا (@@…@@)", "sr": "Обмотај први знак у иницијал за кинеско-јапанско-корејско писмо (@@…@@)", "bn": "প্রথম অক্ষরটিকে CJK ড্রপ ক্যাপ (@@…@@) দিয়ে মুড়ে দিন", "ca": "Envolta el primer caràcter en una lletra capital CJC (@@…@@)", "el": "Περιτύλιξη πρώτου χαρακτήρα σε ανοιχτό αρχικό γράμμα CJK (@@…@@)", "ro": "Încadrează primul caracter în literă capitală CJK (@@…@@)", "sv": "Omslut första tecknet med CJK-initial (@@…@@)", "fi": "Kääri ensimmäinen merkki CJK-koristekirjaimeen (@@…@@)", "hu": "Első karakter körbevétele KJK iniciáléval (@@…@@)", "sq": "Mbështille shkronjën e parë si germë të madhe fillestare CJK (@@…@@)", "no": "Pakk første tegn inn i CJK-versal (@@…@@)", "lv": "Ietvert pirmo rakstzīmi CJK lielajā sākumburtā (@@…@@)", "vi": "Bọc ký tự đầu trong chữ cái lớn CJK (@@…@@)", "he": "עטיפת התו הראשון באות פותחת סינית-יפנית-קוריאנית (@@…@@)", "ms": "Balut aksara pertama dalam huruf besar gantung CJK (@@…@@)", "id": "Bungkus huruf pertama dalam kapital turun CJK (@@…@@)", "fa": "قرار دادن نخستین نویسه در حرف بزرگ آغازین CJK (@@…@@)", "be": "Абгарнуць першы сімвал у вялікую іерагліфічную літару (@@…@@)", "ne": "पहिलो अक्षरलाई CJK ड्रप क्याप (@@…@@) मा बेर्नुहोस्", "th": "ครอบอักษรตัวแรกด้วยอักษรขนาดใหญ่นำบรรทัดแบบ CJK (@@…@@)", "uz": "Birinchi belgini CJK katta harf bilan o'rash (@@…@@)", "am": "የመጀመሪያውን ፊደል በCJK ጠብታ-አቢይ (@@…@@) ጠቅልል", "sa": "प्रथमाक्षरं CJK-बृहदक्षरेण (@@…@@) आवेष्टयतु", "ga": "Timfhill an chéad charachtar i gceannlitir thitime CJK (@@…@@)", "ka": "პირველი სიმბოლოს შემოხვევა CJK ინიციალში (@@…@@)", "kh": "រុំតួអក្សរដំបូងក្នុងអក្សរធំដំបូងបន្ទាត់ CJK (@@…@@)" }
};
// TUFTE-L10N:END inline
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
   Tufte Inline — inline typography shorthands for the Tufte vault.

   Rendered in BOTH Reading view (a Markdown post-processor) and Live Preview
   (a CodeMirror 6 editor extension). The Markdown source is never modified;
   in strict Source mode the raw delimiters are shown.

     ^^text^^   ->  <span class="newthought">text</span>
                    (small-caps opener for the start of a section)
     &&text&&   ->  <span class="tufte-leadin">text</span>
                    (italic run-in label with a trailing indent; use at the
                    beginning of a paragraph for organization)
     @@字@@     ->  <span class="dropcap-cjk">字</span>
                    (CJK drop cap, 首字下沉 — wrap the FIRST character of a
                    paragraph only; the theme drops it two lines deep in
                    Reading view)

   The span *styling* lives in the Tufte theme's theme.css, alongside
   .newthought, so it stays consistent with the rest of the theme.
   ============================================================================ */

// Each rule requires the inner text to begin and end with a non-space
// character (like Markdown emphasis), so stray operators such as "a && b && c"
// in prose aren't captured. Inner text may not contain the delimiter's char.
const RULES = [
  { re: /\^\^(\S(?:[^^]*?\S)?)\^\^/g, className: "newthought" },
  { re: /&&(\S(?:[^&]*?\S)?)&&/g,     className: "tufte-leadin" },
  { re: /@@(\S(?:[^@]*?\S)?)@@/g,     className: "dropcap-cjk" },
];
const DELIM_LEN = 2;

// Reading view: never transform inside code, math, links, or already-wrapped.
const SKIP_PARENT_SELECTOR =
  "code, pre, .math, mjx-container, a, .newthought, .tufte-leadin, .dropcap-cjk";

// Find non-overlapping matches across all rules, left to right (earlier wins).
function collectMatches(text) {
  const hits = [];
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(text))) {
      hits.push({
        start: m.index,
        end: m.index + m[0].length,
        inner: m[1],
        className: rule.className,
      });
    }
  }
  hits.sort((a, b) => a.start - b.start);
  const chosen = [];
  let cursor = 0;
  for (const h of hits) {
    if (h.start < cursor) continue;
    chosen.push(h);
    cursor = h.end;
  }
  return chosen;
}

module.exports = class TufteInlinePlugin extends Plugin {
  async onload() {
    // --- Reading view -----------------------------------------------------
    this.registerMarkdownPostProcessor((el) => {
      if (el.closest(".markdown-source-view.mod-cm6")) return;
      transformInlineSpans(el);
    });

    // --- Live Preview (CodeMirror 6) --------------------------------------
    this.registerEditorExtension(inlineShorthandViewPlugin);

    // --- Optional convenience commands (no default hotkeys) ----------------
    this.addCommand({
      id: "wrap-newthought",
      name: tt("Wrap selection in New Thought (^^…^^)"),
      editorCallback: (editor) => wrapSelection(editor, "^^"),
    });
    this.addCommand({
      id: "wrap-leadin",
      name: tt("Wrap selection in lead-in (&&…&&)"),
      editorCallback: (editor) => wrapSelection(editor, "&&"),
    });
    this.addCommand({
      id: "wrap-dropcap",
      name: tt("Wrap first character in CJK drop cap (@@…@@)"),
      editorCallback: (editor) => wrapDropcap(editor),
    });
  }
};

/* ---- Reading view: replace delimiters with styled spans ------------------ */

// Obsidian renders nested markup (links, bold, italics, …) into elements
// before this post-processor runs, so a shorthand such as "&&a [[b]] c&&"
// arrives split across several sibling nodes. Matching therefore runs per
// parent element over a virtual string of its direct children: text nodes
// contribute their text, element children collapse to one placeholder
// character — so delimiters inside a child element can never open or close a
// match here (they are handled when that element is processed as a parent).
const CHILD_PLACEHOLDER = "￼"; // OBJECT REPLACEMENT CHARACTER

function transformInlineSpans(root) {
  const doc = root.ownerDocument || document;
  const parents = [];
  const seen = new Set();
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const v = node.nodeValue;
      if (!v || (!v.includes("^^") && !v.includes("&&") && !v.includes("@@"))) {
        return NodeFilter.FILTER_REJECT;
      }
      if (node.parentElement?.closest(SKIP_PARENT_SELECTOR)) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentNode;
    if (parent && !seen.has(parent)) {
      seen.add(parent);
      parents.push(parent);
    }
  }
  for (const parent of parents) transformWithinParent(parent, doc);
}

function transformWithinParent(parent, doc) {
  const segments = [];
  let virtual = "";
  for (const child of parent.childNodes) {
    const isText = child.nodeType === 3; // Node.TEXT_NODE
    const piece = isText ? child.nodeValue : CHILD_PLACEHOLDER;
    segments.push({
      node: child,
      isText,
      start: virtual.length,
      end: virtual.length + piece.length,
    });
    virtual += piece;
  }

  const locate = (pos) => segments.find((s) => pos >= s.start && pos < s.end);

  // Wrap right-to-left: a wrap splits or moves nodes only at or after its own
  // match, so earlier matches' segment references and offsets stay valid.
  const chosen = collectMatches(virtual);
  for (let i = chosen.length - 1; i >= 0; i--) {
    const h = chosen[i];
    const startSeg = locate(h.start);
    const endSeg = locate(h.end - 1);
    // Each delimiter must sit whole inside a text-node child of this parent;
    // a match whose boundary falls inside an element child is left raw.
    if (!startSeg || !startSeg.isText || h.start + DELIM_LEN > startSeg.end) continue;
    if (!endSeg || !endSeg.isText || h.end - DELIM_LEN < endSeg.start) continue;

    const range = doc.createRange();
    range.setStart(startSeg.node, h.start - startSeg.start);
    range.setEnd(endSeg.node, h.end - endSeg.start);
    const frag = range.extractContents();
    frag.firstChild.nodeValue = frag.firstChild.nodeValue.slice(DELIM_LEN);
    frag.lastChild.nodeValue = frag.lastChild.nodeValue.slice(0, -DELIM_LEN);
    const span = doc.createElement("span");
    span.className = h.className;
    span.appendChild(frag);
    range.insertNode(span);
  }
}

/* ---- Live Preview: conceal delimiters + style inner text ----------------- */

// The lead-in's tab-like indent (margin-right in the theme) cannot live on the
// marked text here: CodeMirror splits a mark decoration at every nested-
// decoration boundary (links, bold, italics), and a per-fragment margin would
// open gaps inside the label. The theme zeroes the margin on
// .cm-line .tufte-leadin, and this widget — rendered in place of the concealed
// closing && — carries the indent instead.
class LeadinIndentWidget extends WidgetType {
  toDOM(view) {
    const span = view.dom.ownerDocument.createElement("span");
    span.className = "tufte-leadin-indent";
    return span;
  }
  eq() {
    return true;
  }
}
const leadinIndentConceal = Decoration.replace({
  widget: new LeadinIndentWidget(),
});

// True if `pos` sits inside a code or math syntax node — leave those raw.
function inSkippedContext(state, pos) {
  let node = syntaxTree(state).resolveInner(pos, 1);
  while (node) {
    if (/code|math/i.test(node.type.name || "")) return true;
    node = node.parent;
  }
  return false;
}

function buildDecorations(view) {
  // Only decorate in Live Preview; Source mode shows the raw delimiters.
  if (!view.state.field(editorLivePreviewField, false)) {
    return Decoration.none;
  }

  const builder = new RangeSetBuilder();
  const sel = view.state.selection;
  const conceal = Decoration.replace({});

  for (const { from, to } of view.visibleRanges) {
    const text = view.state.doc.sliceString(from, to);
    for (const h of collectMatches(text)) {
      const start = from + h.start;
      const end = from + h.end;
      const innerStart = start + DELIM_LEN;
      const innerEnd = end - DELIM_LEN;

      if (inSkippedContext(view.state, start)) continue;

      const mark = Decoration.mark({ class: h.className });
      // Reveal (don't conceal) when the selection touches the match, so the
      // delimiters reappear for editing. The inner text stays styled either way.
      const touched = sel.ranges.some((r) => r.from <= end && r.to >= start);
      if (touched) {
        builder.add(innerStart, innerEnd, mark);
      } else {
        builder.add(start, innerStart, conceal);
        builder.add(innerStart, innerEnd, mark);
        builder.add(
          innerEnd,
          end,
          h.className === "tufte-leadin" ? leadinIndentConceal : conceal
        );
      }
    }
  }
  return builder.finish();
}

const inlineShorthandViewPlugin = ViewPlugin.fromClass(
  class {
    constructor(view) {
      this.decorations = buildDecorations(view);
    }
    update(u) {
      if (u.docChanged || u.viewportChanged || u.selectionSet) {
        this.decorations = buildDecorations(u.view);
      }
    }
  },
  { decorations: (v) => v.decorations }
);

/* ---- Command helper ------------------------------------------------------ */

function wrapSelection(editor, delim) {
  const sel = editor.getSelection();
  if (sel) {
    editor.replaceSelection(delim + sel + delim);
    return;
  }
  const cur = editor.getCursor();
  editor.replaceRange(delim + delim, cur);
  editor.setCursor({ line: cur.line, ch: cur.ch + delim.length });
}

// A drop cap sinks everything inside the delimiters, so wrap only the first
// character of the selection (code-point aware) and leave the rest in place.
function wrapDropcap(editor) {
  const sel = editor.getSelection();
  if (sel) {
    const chars = Array.from(sel);
    editor.replaceSelection("@@" + chars[0] + "@@" + chars.slice(1).join(""));
    return;
  }
  const cur = editor.getCursor();
  editor.replaceRange("@@@@", cur);
  editor.setCursor({ line: cur.line, ch: cur.ch + DELIM_LEN });
}
