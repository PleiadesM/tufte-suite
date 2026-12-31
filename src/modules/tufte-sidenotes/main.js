const { MarkdownRenderer, Plugin, TFile } = require("obsidian");

// --- Localized UI strings ---------------------------------------------------
// Keyed by the exact English literal; tt() falls back to its input, so the
// English behaviour is byte-identical by construction. The lookup is lazy
// (localStorage is read per call) so a language change takes effect without a
// reload of the module. The block between the TUFTE-L10N markers is GENERATED
// by the Suite's build-l10n.js from l10n/strings-sidenotes.json — edit the
// JSON, never this block.
// TUFTE-L10N:BEGIN sidenotes
var TUFTE_L10N = {
  "Insert sidenote at cursor": { "zh": "在光标处插入旁注", "ja": "カーソル位置に傍注を挿入", "ko": "커서 위치에 사이드노트 삽입", "fr": "Insérer une note latérale au curseur", "it": "Inserisci nota a margine al cursore", "es": "Insertar nota lateral en el cursor", "zh-tw": "在游標處插入旁註", "de": "Randnote an der Cursorposition einfügen", "pt": "Inserir nota lateral no cursor", "ru": "Вставить боковую заметку в позиции курсора", "uk": "Вставити бічну примітку в позицію курсора", "pl": "Wstaw notatkę boczną przy kursorze", "nl": "Kanttekening bij cursor invoegen", "tr": "İmleç konumuna kenar notu ekle", "pt-br": "Inserir nota lateral no cursor", "cs": "Vložit boční poznámku na pozici kurzoru", "sk": "Vložiť bočnú poznámku na mieste kurzora", "da": "Indsæt sidenote ved markøren", "ar": "إدراج ملاحظة جانبية عند المؤشر", "sr": "Уметни бочну белешку на положају курсора", "bn": "কার্সারের অবস্থানে পার্শ্বটীকা সন্নিবেশ করুন", "ca": "Insereix una nota lateral al cursor", "el": "Εισαγωγή πλευρικής σημείωσης στον δρομέα", "ro": "Inserează notă laterală la cursor", "sv": "Infoga sidnot vid markören", "fi": "Lisää sivuhuomautus kohdistimen kohdalle", "hu": "Széljegyzet beszúrása a kurzornál", "sq": "Vendos shënim anësor te kursori", "no": "Sett inn sidenotat ved markøren", "lv": "Ievietot sānu piezīmi pie kursora", "vi": "Chèn ghi chú bên tại con trỏ", "he": "הוספת הערת צד בסמן", "ms": "Sisip nota sisi pada kursor", "id": "Sisipkan catatan samping di kursor", "fa": "درج یادداشت کناری در مکان‌نما", "be": "Уставіць бакавую заўвагу ў пазіцыю курсора", "ne": "कर्सरमा छेउ टिप्पणी घुसाउनुहोस्", "th": "แทรกหมายเหตุข้างที่ตำแหน่งเคอร์เซอร์", "uz": "Kursorga yon izoh kiritish", "am": "ጠቋሚው ላይ የጎን ማስታወሻ አስገባ", "sa": "कर्सरस्थाने पार्श्वटिप्पणीसन्निवेशः", "ga": "Ionsáigh nóta taoibh ag an gcúrsóir", "ka": "კურსორთან გვერდითი შენიშვნის ჩასმა", "kh": "បញ្ចូលចំណាំចំហៀងត្រង់ទស្សន៍ទ្រនិច" },
  "Insert marginnote after paragraph": { "zh": "在段落后插入边注", "ja": "段落の後に余白注を挿入", "ko": "문단 뒤에 여백노트 삽입", "fr": "Insérer une note marginale après le paragraphe", "it": "Inserisci nota a margine dopo il paragrafo", "es": "Insertar nota marginal después del párrafo", "zh-tw": "在段落後插入邊註", "de": "Marginalie nach dem Absatz einfügen", "pt": "Inserir nota de margem após o parágrafo", "ru": "Вставить заметку на полях после абзаца", "uk": "Вставити примітку на полях після абзацу", "pl": "Wstaw notatkę na marginesie po akapicie", "nl": "Margenotitie na alinea invoegen", "tr": "Paragraftan sonra marj notu ekle", "pt-br": "Inserir nota de margem após o parágrafo", "cs": "Vložit poznámku na okraji za odstavec", "sk": "Vložiť poznámku na okraji za odsek", "da": "Indsæt marginnote efter afsnit", "ar": "إدراج ملاحظة هامشية بعد الفقرة", "sr": "Уметни белешку на маргини после пасуса", "bn": "অনুচ্ছেদের পরে মার্জিন টীকা সন্নিবেশ করুন", "ca": "Insereix una nota al marge després del paràgraf", "el": "Εισαγωγή σημείωσης περιθωρίου μετά την παράγραφο", "ro": "Inserează notă marginală după paragraf", "sv": "Infoga marginalnot efter stycket", "fi": "Lisää marginaalihuomautus kappaleen jälkeen", "hu": "Lapszéli jegyzet beszúrása a bekezdés után", "sq": "Vendos shënim në margjinë pas paragrafit", "no": "Sett inn margnotat etter avsnitt", "lv": "Ievietot piezīmi malā aiz rindkopas", "vi": "Chèn ghi chú lề sau đoạn văn", "he": "הוספת הערת שוליים אחרי הפסקה", "ms": "Sisip nota pinggir selepas perenggan", "id": "Sisipkan catatan pinggir setelah paragraf", "fa": "درج یادداشت حاشیه پس از پاراگراف", "be": "Уставіць заўвагу на палях пасля абзаца", "ne": "अनुच्छेदपछि सीमान्त टिप्पणी घुसाउनुहोस्", "th": "แทรกหมายเหตุริมขอบหลังย่อหน้า", "uz": "Paragrafdan keyin hoshiya izohini kiritish", "am": "ከአንቀጹ በኋላ የኅዳግ ማስታወሻ አስገባ", "sa": "अनुच्छेदानन्तरं सीमाटिप्पणीसन्निवेशः", "ga": "Ionsáigh nóta imill i ndiaidh ailt", "ka": "აბზაცის შემდეგ მინდვრის შენიშვნის ჩასმა", "kh": "បញ្ចូលចំណាំរឹមបន្ទាប់ពីកថាខណ្ឌ" },
  "Insert epigraph after paragraph": { "zh": "在段落后插入题记", "ja": "段落の後に題辞を挿入", "ko": "문단 뒤에 제사(epigraph) 삽입", "fr": "Insérer une épigraphe après le paragraphe", "it": "Inserisci epigrafe dopo il paragrafo", "es": "Insertar epígrafe después del párrafo", "zh-tw": "在段落後插入題記", "de": "Epigraph nach dem Absatz einfügen", "pt": "Inserir epígrafe após o parágrafo", "ru": "Вставить эпиграф после абзаца", "uk": "Вставити епіграф після абзацу", "pl": "Wstaw motto po akapicie", "nl": "Epigraaf na alinea invoegen", "tr": "Paragraftan sonra epigraf ekle", "pt-br": "Inserir epígrafe após o parágrafo", "cs": "Vložit motto za odstavec", "sk": "Vložiť motto za odsek", "da": "Indsæt epigraf efter afsnit", "ar": "إدراج استهلال بعد الفقرة", "sr": "Уметни епиграф после пасуса", "bn": "অনুচ্ছেদের পরে এপিগ্রাফ সন্নিবেশ করুন", "ca": "Insereix un epígraf després del paràgraf", "el": "Εισαγωγή προμετωπίδας μετά την παράγραφο", "ro": "Inserează epigraf după paragraf", "sv": "Infoga epigraf efter stycket", "fi": "Lisää epigrafi kappaleen jälkeen", "hu": "Mottó beszúrása a bekezdés után", "sq": "Vendos epigraf pas paragrafit", "no": "Sett inn epigraf etter avsnitt", "lv": "Ievietot epigrāfu aiz rindkopas", "vi": "Chèn đề từ sau đoạn văn", "he": "הוספת מוטו אחרי הפסקה", "ms": "Sisip epigraf selepas perenggan", "id": "Sisipkan epigraf setelah paragraf", "fa": "درج پیشانی‌نوشت پس از پاراگراف", "be": "Уставіць эпіграф пасля абзаца", "ne": "अनुच्छेदपछि एपिग्राफ घुसाउनुहोस्", "th": "แทรกคำโปรยนำเรื่องหลังย่อหน้า", "uz": "Paragrafdan keyin epigraf kiritish", "am": "ከአንቀጹ በኋላ ጥቅስ-መግቢያ አስገባ", "sa": "अनुच्छेदानन्तरं मुखवाक्यसन्निवेशः", "ga": "Ionsáigh eipeagraf i ndiaidh ailt", "ka": "აბზაცის შემდეგ ეპიგრაფის ჩასმა", "kh": "បញ្ចូលអភិលេខបន្ទាប់ពីកថាខណ្ឌ" },
  "Toggle margin note": { "zh": "切换边注", "ja": "余白注を切り替え", "ko": "여백노트 전환", "fr": "Basculer la note marginale", "it": "Attiva/disattiva la nota a margine", "es": "Alternar nota marginal", "zh-tw": "切換邊註", "de": "Marginalie umschalten", "pt": "Alternar nota de margem", "ru": "Переключить заметку на полях", "uk": "Перемкнути примітку на полях", "pl": "Przełącz notatkę na marginesie", "nl": "Margenotitie omschakelen", "tr": "Marj notunu aç/kapat", "pt-br": "Alternar nota de margem", "cs": "Přepnout poznámku na okraji", "sk": "Prepnúť poznámku na okraji", "da": "Slå margennote til/fra", "ar": "تبديل الملاحظة الهامشية", "sr": "Укључи/искључи белешку на маргини", "bn": "মার্জিন টীকা টগল করুন", "ca": "Alterna la nota al marge", "el": "Εναλλαγή σημείωσης περιθωρίου", "ro": "Comută nota marginală", "sv": "Växla marginalnot", "fi": "Vaihda marginaalihuomautus", "hu": "Lapszéli jegyzet be- és kikapcsolása", "sq": "Aktivizo/çaktivizo shënimin në margjinë", "no": "Slå margnotat av/på", "lv": "Pārslēgt piezīmi malā", "vi": "Bật/tắt ghi chú lề", "he": "הפעלה/כיבוי של הערת שוליים", "ms": "Togol nota pinggir", "id": "Alihkan catatan pinggir", "fa": "تغییر وضعیت یادداشت حاشیه", "be": "Пераключыць заўвагу на палях", "ne": "सीमान्त टिप्पणी टगल गर्नुहोस्", "th": "สลับการแสดงหมายเหตุริมขอบ", "uz": "Hoshiya izohini almashtirish", "am": "የኅዳግ ማስታወሻ ቀያይር", "sa": "सीमाटिप्पणी-परिवर्तनम्", "ga": "Scoránaigh nóta imill", "ka": "მინდვრის შენიშვნის გადართვა", "kh": "បិទ/បើកចំណាំរឹម" },
  "Sidenote": { "zh": "旁注", "ja": "傍注", "ko": "사이드노트", "fr": "Note latérale", "it": "Nota a margine", "es": "Nota lateral", "zh-tw": "旁註", "de": "Randnote", "pt": "Nota lateral", "ru": "Боковая заметка", "uk": "Бічна примітка", "pl": "Notatka boczna", "nl": "Kanttekening", "tr": "Kenar notu", "pt-br": "Nota lateral", "cs": "Boční poznámka", "sk": "Bočná poznámka", "da": "Sidenote", "ar": "ملاحظة جانبية", "sr": "Бочна белешка", "bn": "পার্শ্বটীকা", "ca": "Nota lateral", "el": "Πλευρική σημείωση", "ro": "Notă laterală", "sv": "Sidnot", "fi": "Sivuhuomautus", "hu": "Széljegyzet", "sq": "Shënim anësor", "no": "Sidenotat", "lv": "Sānu piezīme", "vi": "Ghi chú bên", "he": "הערת צד", "ms": "Nota sisi", "id": "Catatan samping", "fa": "یادداشت کناری", "be": "Бакавая заўвага", "ne": "छेउ टिप्पणी", "th": "หมายเหตุข้าง", "uz": "Yon izoh", "am": "የጎን ማስታወሻ", "sa": "पार्श्वटिप्पणी", "ga": "Nóta taoibh", "ka": "გვერდითი შენიშვნა", "kh": "ចំណាំចំហៀង" }
};
// TUFTE-L10N:END sidenotes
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

// New recommended syntax:
//   > [!sidenote] 1
//   > body text
// Obsidian renders the "1" into `.callout-title-inner` itself, so the
// label is in the DOM from the moment the widget mounts — no plugin
// write, no flicker, no chance of a wrong number flashing through.
//
// Legacy syntax stays supported:
//   > [!sidenote]
//   > [^N]: body text
// For legacy, the plugin rewrites the auto-fallback title to N and (in
// Reading view) hydrates the body from the footnote definition.
//
// The editor/CodeMirror surface intentionally stays single-column:
// sidenotes and marginnotes are ordinary callouts there. Marginalia
// rendering is reserved for Reading view so the source stays easy to edit.

const SIDENOTE_START_RE = /^\s*>\s*\[!sidenote\][+-]?(?:\s+(.*))?$/i;
const BLOCKQUOTE_LINE_RE = /^\s*>\s?(.*)$/;
const FOOTNOTE_DEF_RE = /^\s*\[\^([^\]]+)\]:\s?(.*)$/;
const FOOTNOTE_REF_RE = /\[\^([^\]\s]+)\]/g;
const FENCE_RE = /^\s*(```|~~~)/;
const AUTO_TITLE_RE = /^sidenote$/i;
const ENABLED_CLASS = "tufte-sidenotes-enabled";
const MARGINNOTE_REVEALED_CLASS = "tufte-marginnote-revealed";
// Mirror the stylesheet's `@container tufte-pane (max-width: 760px)` collapse
// breakpoint. The CSS hides the marginalia and turns the markers into toggles
// at this pane width; the tap handler must agree about when that's in effect.
const COLLAPSE_BREAKPOINT_PX = 760;
const NOTE_SELECTOR =
  '.callout[data-callout="sidenote"], .callout[data-callout="marginnote"]';
// Everything that can float in the margin and so shares the notes'
// `clear: right` queue: notes, margin figures, captions of default figures.
const MARGIN_SELECTOR =
  NOTE_SELECTOR +
  ', .callout[data-callout="figure-margin"], .tufte-fig-caption-holder';

module.exports = class TufteSidenotesPlugin extends Plugin {
  async onload() {
    this.pendingHydrates = new WeakMap();
    this.refreshScheduled = false;
    this.leveler = new NoteLeveler();
    this.register(() => {
      this.leveler.closed = true;
      this.leveler.release();
    });
    this.syncEnabledClass();
    this.register(() => {
      document.body?.classList.remove(ENABLED_CLASS);
      document.documentElement?.classList.remove(ENABLED_CLASS);
    });

    this.registerMarkdownPostProcessor((el, ctx) => {
      this.leveler.remember(el, ctx);
      // Synchronous work first: inline `[^N]` markers in prose. Doing
      // this in the postprocessor body — not a deferred RAF — means the
      // wrapped <sup> is in place before Obsidian hands the section
      // back to its renderer, so it always paints with the styling.
      if (this.syncEnabledClass() && isReadingViewContent(el)) {
        labelReadingViewInlineRefsFromBrackets(el);
        wrapLiteralFootnoteRefsAsSup(el);
        // Obsidian's renderer silently strips `[^N]` (no matching
        // `[^N]:` definition) to bare lowercased text — no <sup>, no
        // class — leaving CSS nothing to target. Use the section's
        // source markdown to find each ref's position and wrap the
        // corresponding stripped text into a <sup class="tufte-sidenote-ref">.
        const sectionInfo = getSectionInfo(ctx, el);
        let printWrap = null;
        if (sectionInfo?.text) {
          wrapStrippedFootnoteRefsFromSource(el, sectionInfo.text);
        } else {
          const wrapped = this.queueStrippedWrap(el, ctx);
          // Export to PDF awaits any promise a postprocessor returns
          // before it prints; everywhere else the wrap stays fire-and-forget.
          if (isPrintExport(el)) printWrap = wrapped;
        }
        // Defer legacy [^N]:-body callout hydration: it needs an async
        // source read and a render-markdown round-trip.
        this.queueHydrate(el, ctx);
        return printWrap;
      }
    });

    this.registerLivePreviewObserver();
    this.registerCollapsedNoteReveal();
    this.registerMarginaliaCommands();
  }

  registerMarginaliaCommands() {
    this.addCommand({
      id: "insert-sidenote",
      name: tt("Insert sidenote at cursor"),
      editorCallback: (editor) => insertSidenoteAtCursor(editor)
    });
    this.addCommand({
      id: "insert-marginnote",
      name: tt("Insert marginnote after paragraph"),
      editorCallback: (editor) => insertMarginnoteAtCursor(editor)
    });
    this.addCommand({
      id: "insert-epigraph",
      name: tt("Insert epigraph after paragraph"),
      editorCallback: (editor) => insertEpigraphAtCursor(editor)
    });
  }

  syncEnabledClass() {
    const enabled = this.isTufteThemeActive();
    document.body?.classList.toggle(ENABLED_CLASS, enabled);
    document.documentElement?.classList.toggle(ENABLED_CLASS, enabled);
    return enabled;
  }

  registerCollapsedNoteReveal() {
    // When the PANE is narrow (≤760px — sidebars open, a split, or a real
    // phone), sidenote callouts are hidden by the stylesheet's
    // `@container tufte-pane (max-width: 760px)` rule, exactly like tufte-css
    // on a small screen. Clicking the matching `[^N]` marker — the numeric
    // superscript, which we deliberately keep visible — toggles
    // `tufte-sidenote-revealed` on the callout so it drops into the flow next
    // to its caller. Clicking the revealed callout (or its number again)
    // dismisses it.
    //
    // Marginnotes have no number, so they collapse to a ⊕ glyph (the callout
    // title) that toggles the body, following tufte-css's marginnote toggle.
    //
    // The handler runs in the CAPTURE phase so it can intercept the
    // click before CodeMirror moves the cursor into the callout source.
    const handler = (event) => {
      if (!this.syncEnabledClass()) return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".markdown-source-view.mod-cm6")) return;
      if (!isCollapsedPane(target)) return;

      const marginnoteTitle = target.closest(
        '.markdown-preview-view .callout[data-callout="marginnote"] .callout-title'
      );
      if (marginnoteTitle) {
        const marginnote = marginnoteTitle.closest(
          '.callout[data-callout="marginnote"]'
        );
        if (marginnote) {
          toggleMarginnote(marginnote);
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }

      // Tapped a revealed sidenote itself → dismiss it.
      const revealedCallout = target.closest(
        '.callout[data-callout="sidenote"].tufte-sidenote-revealed'
      );
      if (revealedCallout) {
        revealedCallout.classList.remove("tufte-sidenote-revealed");
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      // Tapped an inline marker → toggle the matching sidenote.
      const marker = target.closest(
        ".markdown-preview-view sup.tufte-sidenote-ref, .markdown-preview-view sup.footnote-ref"
      );
      if (!marker) return;

      const label = readMarkerLabel(marker);
      if (!label) return;

      const view = marker.closest(".markdown-preview-view");
      if (!view) return;

      const callouts = Array.from(
        view.querySelectorAll('.callout[data-callout="sidenote"]')
      );
      const match = callouts.find((callout) => {
        const title = callout
          .querySelector(".callout-title-inner")
          ?.textContent?.trim();
        return title && title === label;
      });
      if (!match) return;

      // Hide any other open sidenotes in the same view so only one is
      // revealed at a time — keeps the flow scannable on a small screen.
      for (const other of callouts) {
        if (other !== match) other.classList.remove("tufte-sidenote-revealed");
      }
      match.classList.toggle("tufte-sidenote-revealed");

      // Scroll the freshly-revealed note into view. Skip on dismiss.
      if (match.classList.contains("tufte-sidenote-revealed")) {
        match.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      event.preventDefault();
      event.stopPropagation();
    };

    // Capture phase so we beat CodeMirror's own click handler.
    this.registerDomEvent(document, "click", handler, { capture: true });

    const keyHandler = (event) => {
      if (!this.syncEnabledClass()) return;
      if (event.key !== "Enter" && event.key !== " ") return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".markdown-source-view.mod-cm6")) return;
      if (!isCollapsedPane(target)) return;
      const marginnoteTitle = target.closest(
        '.markdown-preview-view .callout[data-callout="marginnote"] .callout-title'
      );
      if (!marginnoteTitle) return;

      const marginnote = marginnoteTitle.closest(
        '.callout[data-callout="marginnote"]'
      );
      if (!marginnote) return;

      toggleMarginnote(marginnote);
      event.preventDefault();
      event.stopPropagation();
    };
    this.registerDomEvent(document, "keydown", keyHandler, { capture: true });
  }

  registerLivePreviewObserver() {
    const refresh = () => this.scheduleRefresh();
    // childList only — attribute changes (the plugin's own dataset writes,
    // cursor blink class toggles) and characterData (live word counts) would
    // otherwise re-enter and amplify any flicker.
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true });

    const themeObserver = new MutationObserver(() => {
      refresh();
      // Text size, theme mode or a module toggle may have moved the lines.
      this.leveler.scheduleAll();
    });
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "style"]
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"]
    });

    this.register(() => {
      observer.disconnect();
      themeObserver.disconnect();
    });
    this.registerEvent(this.app.workspace.on("file-open", refresh));
    this.registerEvent(this.app.workspace.on("active-leaf-change", refresh));
    this.registerEvent(this.app.workspace.on("layout-change", refresh));
    refresh();
  }

  scheduleRefresh() {
    if (this.refreshScheduled) return;
    this.refreshScheduled = true;
    window.requestAnimationFrame(() => {
      this.refreshScheduled = false;
      this.refreshLivePreview();
    });
  }

  refreshLivePreview() {
    if (!this.syncEnabledClass()) {
      this.leveler.release();
      return;
    }

    document.querySelectorAll(".markdown-preview-view").forEach((root) => {
      // Title-based labelling for every visible sidenote callout. New
      // syntax callouts already have the right title — we just clear the
      // "untitled" class if it was set on a previous pass. Legacy callouts
      // need their auto-fallback title rewritten to the [^N]:-derived label.
      root
        .querySelectorAll('.callout[data-callout="sidenote"]')
        .forEach((callout) => ensureSidenoteTitleLabel(callout));

      root
        .querySelectorAll('.callout[data-callout="marginnote"]')
        .forEach((callout) => ensureMarginnoteToggle(callout));

      // Reading view: wrap any literal [^N] markers and relabel existing
      // `sup.footnote-ref` nodes. The markdown postprocessor handles this
      // too on desktop, but Obsidian Mobile occasionally renders sections
      // without firing the postprocessor for our plugin in time — running
      // it from the observer as well is harmless (idempotent) and rescues
      // those cases. The walker skips already-wrapped elements.
      labelReadingViewInlineRefsFromBrackets(root);
      wrapLiteralFootnoteRefsAsSup(root);
    });

    // Stripped-ref wrap needs the source markdown (Obsidian's renderer
    // drops `[^N]` chars from the DOM). Per markdown leaf, read the
    // current source via the view, then wrap. This is what catches
    // file switches and re-renders that the per-section postprocessor
    // missed — the postprocessor only fires for *new* sections, so
    // anything Obsidian served from cache stays unwrapped without this
    // observer-side pass.
    const leaves = this.app.workspace.getLeavesOfType?.("markdown") || [];
    for (const leaf of leaves) {
      const view = leaf.view;
      if (!view) continue;
      const root = view.containerEl?.querySelector(".markdown-preview-view");
      if (!root) continue;
      let source = "";
      try {
        if (typeof view.getViewData === "function") {
          source = view.getViewData() || "";
        }
      } catch {}
      if (source) {
        wrapStrippedFootnoteRefsFromSource(root, source);
      }
    }
    this.leveler.sync(leaves);
  }

  queueHydrate(el, ctx) {
    const win = el.ownerDocument?.defaultView || window;
    const sectionInfo = getSectionInfo(ctx, el);
    const sourcePath = ctx.sourcePath;
    const ticket = Symbol(sourcePath);

    this.pendingHydrates.set(el, ticket);
    win.requestAnimationFrame(() => {
      if (this.pendingHydrates.get(el) === ticket) {
        this.hydrate(el, sourcePath, ticket, sectionInfo);
      }
    });
  }

  async queueStrippedWrap(el, ctx) {
    // Async fallback when ctx.getSectionInfo(el).text isn't available.
    // Read the source file, slice the section's line range, and wrap.
    // Export to PDF renders the WHOLE note into one element with
    // getSectionInfo() returning null; there the note's full source is
    // the "section". Without this, every sidenote call printed as a
    // bare full-size digit in the line (a [^N] without its [^N]:
    // definition is stripped to plain text by the renderer).
    // Whole-note mode searches far more text than one section does, so it
    // also skips refs that have a `[^N]:` definition (those render as
    // real sups, never as stripped text) and matches refs in document
    // order. It never rejects, because the export awaits this promise and a
    // rejection would fail the whole PDF.
    const sectionInfo = getSectionInfo(ctx, el);
    const wholeNote = !sectionInfo && isPrintExport(el);
    if ((!sectionInfo && !wholeNote) || !ctx.sourcePath) return;
    try {
      const file = this.app.vault.getAbstractFileByPath(ctx.sourcePath);
      if (!(file instanceof TFile)) return;
      const source = await this.app.vault.cachedRead(file);
      const sectionSource = wholeNote ? source : getSectionSource(source, sectionInfo);
      if (sectionSource) {
        wrapStrippedFootnoteRefsFromSource(
          el,
          sectionSource,
          wholeNote ? { skipDefined: true, inOrder: true } : null
        );
      }
    } catch (e) {
      console.error("tufte-sidenotes: queueStrippedWrap", e);
    }
  }

  async hydrate(root, sourcePath, ticket, sectionInfo) {
    if (!this.syncEnabledClass()) return;

    // Inline-ref wrapping/relabelling already happened synchronously in
    // the postprocessor body. This deferred phase only handles legacy
    // `[^N]:`-body callouts that need an async source read.

    const callouts = Array.from(
      root.querySelectorAll('.callout[data-callout="sidenote"]')
    );
    if (!callouts.length) {
      removeFootnoteTail(root);
      removeFootnoteTail(getDocumentRoot(root));
      return;
    }

    // For each callout, first try to read the new-syntax title. If the
    // title is the auto-fallback "Sidenote", we're looking at the legacy
    // syntax and need to hydrate the body from source.
    let source = null;
    let legacySidenotes = null;

    for (const callout of callouts) {
      const titleLabel = readExplicitTitleLabel(callout);
      if (titleLabel != null) {
        // New syntax: the title is the label and the body is whatever
        // Obsidian already rendered. Nothing to do.
        callout.classList.remove("tufte-sidenote-untitled");
        callout.dataset.tufteFootnoteId = titleLabel;
        continue;
      }

      // Legacy syntax — need source to find the [^N]: body for this
      // callout. Read it once per hydrate call.
      if (source === null) {
        const file = this.app.vault.getAbstractFileByPath(sourcePath);
        if (!(file instanceof TFile)) break;
        source = await this.app.vault.cachedRead(file);
        if (this.pendingHydrates.get(root) !== ticket) return;
      }
      if (legacySidenotes === null) {
        const refs = parseFootnoteReferences(source);
        legacySidenotes = parseSidenoteDefinitions(source, refs).filter(Boolean);
      }

      const sectionSource = getSectionSource(source, sectionInfo);
      const localSidenotes = sectionSource
        ? parseSidenoteDefinitions(
            sectionSource,
            parseFootnoteReferences(source)
          ).filter(Boolean)
        : filterSidenotesBySection(legacySidenotes, sectionInfo);

      // Match this callout to a legacy sidenote: prefer the section-local
      // list (DOM order = source order inside one rendered section), fall
      // back to text-content match against the full list.
      const sidenote =
        localSidenotes[callouts.indexOf(callout) % localSidenotes.length] ||
        findLegacySidenoteByText(callout, legacySidenotes);
      if (!sidenote) {
        callout.classList.add("tufte-sidenote-untitled");
        continue;
      }
      callout.classList.remove("tufte-sidenote-untitled");
      await this.hydrateLegacyCallout(callout, sidenote, sourcePath);
    }

    removeFootnoteTail(root);
    removeFootnoteTail(getDocumentRoot(root));
  }

  isTufteThemeActive() {
    // Desktop: vault config exposes the active CSS theme name.
    try {
      if (this.app.vault.getConfig?.("cssTheme") === "Tufte") return true;
    } catch {}
    // Mobile / fallback: vault.getConfig may be unavailable. Detect the
    // theme by probing for a CSS variable it defines (--tufte-accent).
    // Try every plausible anchor — body, documentElement, and the
    // active markdown view — because Obsidian's mobile build sometimes
    // sets the theme classes on `<html>` rather than `<body>`.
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

  async hydrateLegacyCallout(callout, sidenote, sourcePath) {
    const content = callout.querySelector(".callout-content");
    if (!content) return;

    const signature = hashText(
      `${sidenote.id}\n${sidenote.label}\n${sidenote.markdown}`
    );
    if (
      callout.dataset.tufteSidenoteHash === signature &&
      callout.dataset.tufteFootnoteId === sidenote.id
    ) {
      // Already rendered with the same source — but the title may have
      // been re-mounted, so re-stamp that.
      writeTitleLabel(callout, sidenote.label);
      return;
    }

    callout.dataset.tufteFootnoteId = sidenote.id;
    callout.dataset.tufteSidenoteHash = signature;

    while (content.firstChild) content.removeChild(content.firstChild);
    await renderMarkdown(this.app, sidenote.markdown, content, sourcePath, this);
    writeTitleLabel(callout, sidenote.label);
  }
};

// For the tests: the arithmetic runs without a layout.
module.exports.stackMarginItems = stackMarginItems;

function isReadingViewContent(el) {
  if (!el?.closest) return false;
  if (el.closest(".markdown-source-view.mod-cm6")) return false;
  return Boolean(el.closest(".markdown-preview-view"));
}

// Export to PDF renders into `body > div.print > .markdown-preview-view`
// (desktop: in a hidden popup window; mobile: in the app's own document).
function isPrintExport(el) {
  return Boolean(el?.closest?.(".print"));
}

function isCollapsedPane(el) {
  // Marginalia collapse is driven by the stylesheet's
  // `@container tufte-pane (max-width: 760px)` rule, which measures the
  // reading-view PANE — not the window. Mirror that here so clicks toggle
  // exactly when the CSS has collapsed the notes (e.g. a narrow pane inside a
  // wide window with the sidebars open). `.markdown-reading-view` is the
  // theme's `tufte-pane` container; its clientWidth is the content-box inline
  // size the container query compares against.
  const pane = el?.closest?.(".markdown-reading-view");
  if (!pane) return false;
  return pane.clientWidth <= COLLAPSE_BREAKPOINT_PX;
}

// --- level notes with their text (Reading view) ---------------------------

// Obsidian renders a note's callout as a block of its own after (or before)
// its paragraph, so the float starts there. The leveler moves each note to
// the line it annotates by writing `margin-top` on its callout, and nothing
// else: a float's margin moves neither the text nor the section heights that
// Obsidian caches for its virtual display.
//
// Passes only read until they have a changed margin to write. They run after
// layout and before paint (ResizeObserver) when something changed size or
// sections were attached, else in the next animation frame.
class NoteLeveler {
  constructor() {
    this.views = new Map(); // .markdown-preview-view -> its state
    this.contexts = new WeakMap(); // margin note callout -> postprocessor ctx
    this.closed = false; // unloaded: a refresh still under way must not track
  }

  remember(el, ctx) {
    el.querySelectorAll?.('.callout[data-callout="marginnote"]').forEach(
      (callout) => this.contexts.set(callout, ctx)
    );
  }

  // Track the Reading view of every Markdown leaf, popout windows included.
  sync(leaves) {
    if (this.closed) return;
    const roots = new Set();
    for (const leaf of leaves) {
      leaf.view?.containerEl
        ?.querySelectorAll?.(".markdown-reading-view > .markdown-preview-view")
        .forEach((root) => roots.add(root));
    }
    for (const [root, view] of this.views) {
      // A leaf moved to another window needs that window's observers.
      if (!roots.has(root) || root.ownerDocument.defaultView !== view.win) {
        this.untrack(root);
      }
    }
    for (const root of roots) {
      if (!this.views.has(root)) this.track(root);
    }
  }

  track(root) {
    const win = root.ownerDocument.defaultView;
    if (!win?.ResizeObserver) return;
    const view = {
      root,
      win,
      frame: 0,
      observed: new WeakSet(),
      lifted: new Set(), // WeakRefs: sections come and go while scrolling
      base: new WeakMap(), // callout -> the stylesheet's margin-top
      placed: new WeakMap(), // callout -> its last wanted top and the queue above it
      fonts: new Map()
    };
    view.sizes = new win.ResizeObserver(() => this.run(view));
    view.nodes = new win.MutationObserver((records) => {
      this.observeParts(view);
      // Attached or detached sections change size, which brings a pass
      // before this frame is painted. Other changes may not.
      const sizer = getSizer(root);
      if (records.some((record) => record.target !== sizer)) this.schedule(view);
    });
    view.onFonts = () => {
      view.fonts.clear();
      this.schedule(view);
    };
    this.views.set(root, view);
    view.sizes.observe(root);
    view.nodes.observe(root, { childList: true, subtree: true });
    root.ownerDocument.fonts?.addEventListener?.("loadingdone", view.onFonts);
    this.observeParts(view);
    this.schedule(view);
  }

  untrack(root) {
    const view = this.views.get(root);
    if (!view) return;
    this.views.delete(root);
    view.sizes.disconnect();
    view.nodes.disconnect();
    // The fonts of the window the view was tracked in: the root may have moved.
    view.win.document?.fonts?.removeEventListener?.("loadingdone", view.onFonts);
    if (view.frame) view.win.cancelAnimationFrame(view.frame);
    view.frame = 0;
    clearLifts(view);
  }

  release() {
    for (const root of Array.from(this.views.keys())) this.untrack(root);
  }

  // Sections carry image loads and reflowed text; the floats do not add to
  // their section's height, so they are observed themselves.
  observeParts(view) {
    const parts = [
      ...(getSizer(view.root)?.children || []),
      ...view.root.querySelectorAll(MARGIN_SELECTOR)
    ];
    for (const part of parts) {
      if (view.observed.has(part)) continue;
      view.observed.add(part);
      view.sizes.observe(part);
    }
  }

  schedule(view) {
    if (view.frame) return;
    view.frame = view.win.requestAnimationFrame(() => this.run(view));
  }

  scheduleAll() {
    for (const view of this.views.values()) this.schedule(view);
  }

  run(view) {
    if (view.frame) view.win.cancelAnimationFrame(view.frame);
    view.frame = 0;
    if (this.views.get(view.root) !== view) return;
    try {
      levelNotes(view, this.contexts);
    } catch (e) {
      console.error("tufte-sidenotes: levelNotes", e);
    }
  }
}

function getSizer(root) {
  return root.querySelector(":scope > .markdown-preview-sizer");
}

function levelNotes(view, contexts) {
  const { root } = view;
  if (!root.isConnected || !root.clientWidth) return;
  if (isPrintExport(root) || !isReadingViewContent(root) || isCollapsedPane(root)) {
    clearLifts(view);
    return;
  }
  const sizer = getSizer(root);
  if (!sizer) return;

  const queue = collectMarginItems(view, sizer, contexts);
  if (!queue.items.some(isMovable)) return;

  // Where a float would start without the queue is known only while nothing
  // pushes it down; otherwise it is estimated, and the layout that follows
  // the write settles it. One round is the rule, a second one the exception.
  for (let round = 0; round < 3; round++) {
    readQueue(view, queue);
    const stack = stackMarginItems(queue.items, queue.floor);
    let wrote = false;
    queue.items.forEach((item, i) => {
      if (!isMovable(item)) return;
      view.placed.set(item.el, {
        at: item.sectionTop,
        width: queue.width,
        want: item.want,
        floor: stack[i].floor
      });
      if (writeLift(view, item, stack[i].margin)) wrote = true;
    });
    if (!wrote) break;
  }
}

// The margin's occupants in source order: "note" (moved to its line), "figure"
// (margin figure, moved only out of a block's way), "caption" (never moved)
// and "block" (in the text flow, but wide enough to reach into the margin).
function collectMarginItems(view, sizer, contexts) {
  const { root } = view;
  const origin = sizer.getBoundingClientRect().top;
  const items = [];
  const sections = [];
  let left = Infinity;

  for (const section of sizer.children) {
    if (isRendererHelper(section)) continue;
    const entry = { section, rect: section.getBoundingClientRect(), floats: [] };
    sections.push(entry);
    for (const el of section.querySelectorAll(MARGIN_SELECTOR)) {
      if (el.closest(".markdown-preview-view") !== root) continue;
      if (isInsideCallout(el)) continue;
      const style = view.win.getComputedStyle(el);
      if (style.float !== "right") continue;
      const rect = el.getBoundingClientRect();
      if (!rect.width) continue;
      left = Math.min(left, rect.left);
      entry.floats.push({ el, style });
    }
  }

  let refs = null;
  for (const { section, rect, floats } of sections) {
    const sectionTop = rect.top - origin;
    if (!floats.length) {
      if (rect.height && rect.left + section.scrollWidth > left + 1) {
        items.push({ kind: "block", top: sectionTop, bottom: rect.bottom - origin });
      }
      continue;
    }
    for (const { el, style } of floats) {
      const item = { kind: "caption", el, style, sectionTop };
      items.push(item);
      if (!el.matches(".callout")) continue;
      item.kind = el.matches(NOTE_SELECTOR) ? "note" : "figure";
      if (item.kind === "figure") continue;
      refs = refs || collectRefs(root);
      item.want = findWantedTop(view, el, sizer, refs, contexts, origin);
    }
  }

  // Scrolling detaches the sections above. The first attached notes may have
  // lost their line, or a stack they stood in, that way: keep them in place.
  const width = root.clientWidth;
  let floor = -Infinity;
  const pusher = sizer.querySelector(":scope > .markdown-preview-pusher");
  if (parseFloat(pusher?.style.marginBottom) > 0) {
    const recall = (item) => {
      const last = item && view.placed.get(item.el);
      return last?.width === width && Math.abs(last.at - item.sectionTop) < 2 ? last : null;
    };
    for (const item of items) {
      if (item.kind === "note") item.want ??= recall(item)?.want ?? null;
    }
    floor = recall(items.find((item) => item.kind !== "block"))?.floor ?? floor;
  }
  return { items, sizer, width, floor };
}

function isMovable(item) {
  return item.kind === "note" || item.kind === "figure";
}

// A callout clips its content and grows with the floats in it: what floats
// there is not in the page's margin, and moving it would move the text.
function isInsideCallout(el) {
  return Boolean(el.closest(".callout").parentElement.closest(".callout"));
}

function isRendererHelper(el) {
  return (
    el.classList.contains("markdown-preview-pusher") ||
    el.classList.contains("search-highlight")
  );
}

// `flow` is the lowest a float's margin box may start by its place in the
// text; the `clear: right` queue can only push it further down.
function readQueue(view, { items, sizer }) {
  const origin = sizer.getBoundingClientRect().top;
  let clear = -Infinity;
  for (const item of items) {
    if (item.kind === "block") continue;
    const rect = item.el.getBoundingClientRect();
    const margin = parseFloat(item.style.marginTop) || 0;
    const start = rect.top - origin - margin;
    item.height = rect.height;
    item.after = parseFloat(item.style.marginBottom) || 0;
    item.margin = margin;
    if (!item.el.style.marginTop) view.base.set(item.el, margin);
    item.before = view.base.get(item.el) ?? margin;
    item.flow =
      Math.abs(start - clear) > 0.5
        ? start
        : Math.min(start, estimateFlowTop(view, item.el) - origin);
    clear = Math.max(clear, start + margin + item.height + item.after);
  }
}

function estimateFlowTop(view, el) {
  const previous = el.previousElementSibling;
  if (previous) return previous.getBoundingClientRect().bottom;
  const parent = el.parentElement;
  const padding = parseFloat(view.win.getComputedStyle(parent).paddingTop) || 0;
  return parent.getBoundingClientRect().top + parent.clientTop + padding;
}

// Pure arithmetic: items in source order, all positions on one vertical axis.
//   note:    { kind, want (wanted top, null = none), height, flow, before, after }
//   figure:  { kind, height, flow, before, after }
//   caption: { kind, height, flow, before, after }
//   block:   { kind, top, bottom }
// `before`/`after` are the stylesheet's vertical margins; `floor` is where a
// queue that is no longer rendered ended. Returns, per item, the margin-top
// that puts it in place (null = the stylesheet's) and where the queue above
// the item ended.
function stackMarginItems(items, floor = -Infinity) {
  const caps = new Map(); // index -> the lowest top that leaves a caption room
  let spots = placeMarginItems(items, floor, caps);
  items.forEach((item, index) => {
    if (item.kind === "caption" && makeCaptionRoom(items, spots, index, floor, caps)) {
      spots = placeMarginItems(items, floor, caps);
    }
  });
  return spots.map(({ margin, above }) => ({ margin, floor: above }));
}

function placeMarginItems(items, floor, caps) {
  let clear = -Infinity; // lower edge of the floats so far, their gap included
  let wall = -Infinity; // lower edge of the blocks so far
  return items.map((item, index) => {
    if (item.kind === "block") {
      wall = Math.max(wall, item.bottom);
      return { margin: null, above: floor };
    }
    const start = Math.max(item.flow, clear);
    const above = Math.max(clear, floor);
    const styled = start + item.before;
    let top = styled;
    if (isMovable(item)) {
      if (item.want != null) top = Math.max(item.want, above);
      top = Math.min(top, caps.get(index) ?? Infinity);
      top = avoidBlocks(items, index, top, above, wall);
    }
    clear = Math.max(clear, top + item.height + item.after);
    return { margin: item.want == null && top === styled ? null : top - start, above, top, wall };
  });
}

// Blocks stay where the text puts them. An item clears those above it; it ends
// above the next one if there is room, else it starts below that one.
function avoidBlocks(items, index, top, above, wall) {
  const { height, after } = items[index];
  let low = wall; // lower edge of the last block it has to stand under
  if (top < wall) top = wall + after;
  for (let i = index + 1; i < items.length; i++) {
    const block = items[i];
    if (block.kind !== "block") continue;
    if (top < block.bottom) {
      if (top + height <= block.top) break;
      const raised = block.top - after - height;
      if (raised >= Math.max(above, low)) {
        top = raised;
        break;
      }
      top = block.bottom + after;
    }
    low = Math.max(low, block.bottom);
  }
  return top;
}

// A caption stays beside its image unless the queue pushes it down. When that
// puts it over or past a block it would clear on its own, the notes above it
// move up as far as needed, or not at all when they cannot make enough room.
function makeCaptionRoom(items, spots, index, floor, caps) {
  const { height, flow, before } = items[index];
  const { top } = spots[index];
  const block = items.find(
    (other, i) =>
      i > index &&
      other.kind === "block" &&
      top + height > other.top &&
      flow + before + height <= other.top
  );
  if (!block) return false;

  const found = new Map();
  let limit = block.top - height - before; // where the queue above has to end
  for (let i = index - 1; i >= 0; i--) {
    const item = items[i];
    if (item.kind === "block") continue;
    let cap = limit - item.after - item.height;
    if (spots[i].top <= cap) break;
    const own = item.flow + item.before;
    if (item.kind === "note" || (item.kind === "figure" && clearBlocks(items, i, own) < own)) {
      cap = clearBlocks(items, i, cap);
      if (cap < spots[i].wall) return false;
      found.set(i, cap);
      limit = cap;
    } else {
      if (own > cap) return false;
      limit = cap - item.before;
    }
  }
  if (found.size && limit < floor) return false;
  for (const [i, cap] of found) caps.set(i, cap);
  return found.size > 0;
}

// The lowest top, `top` at most, where the item is off every block after it.
function clearBlocks(items, index, top) {
  const { height, after } = items[index];
  for (let i = items.length - 1; i > index; i--) {
    const block = items[i];
    if (block.kind === "block" && top < block.bottom && top + height > block.top) {
      top = block.top - after - height;
    }
  }
  return top;
}

function writeLift(view, item, margin) {
  const { el } = item;
  const lifted = Boolean(el.style.marginTop);
  if (margin === null) {
    if (!lifted) return false;
    clearLift(el);
    return true;
  }
  if (Math.abs(margin - item.margin) < 0.5) return false;
  // The stylesheet's margin is `!important`.
  el.style.setProperty("margin-top", `${Math.round(margin * 100) / 100}px`, "important");
  if (!lifted) view.lifted.add(new WeakRef(el));
  return true;
}

function clearLift(el) {
  el.style.removeProperty("margin-top");
  if (!el.getAttribute("style")) el.removeAttribute("style");
}

function clearLifts(view) {
  for (const ref of view.lifted) {
    const el = ref.deref();
    if (el) clearLift(el);
  }
  view.lifted.clear();
}

function collectRefs(root) {
  const refs = new Map();
  root.querySelectorAll("sup.tufte-sidenote-ref, sup.footnote-ref").forEach((sup) => {
    if (sup.closest(".markdown-preview-view") !== root || sup.closest(MARGIN_SELECTOR)) return;
    const label = readMarkerLabel(sup);
    if (!label) return;
    const key = normalizeFootnoteId(label);
    if (!refs.has(key)) refs.set(key, []);
    refs.get(key).push(sup);
  });
  return refs;
}

// The top that puts the note's first line on its target line's baseline, or
// null when there is no target on the page.
function findWantedTop(view, callout, sizer, refs, contexts, origin) {
  const own = callout.getBoundingClientRect();
  const label =
    callout.dataset.callout === "sidenote" &&
    (callout.dataset.tufteFootnoteId || readExplicitTitleLabel(callout));
  let target = null;
  if (label) {
    // A number used twice belongs to the nearest mark.
    let nearest = Infinity;
    const at = callout.parentElement.getBoundingClientRect().top;
    for (const sup of refs.get(normalizeFootnoteId(label)) || []) {
      const line = readFirstLine(view, sup);
      if (!line || Math.abs(line.top - at) >= nearest) continue;
      nearest = Math.abs(line.top - at);
      target = line;
    }
  } else {
    const block = findAnnotatedBlock(callout, sizer, contexts);
    target = block && (readFirstLine(view, block) || block.getBoundingClientRect());
  }
  if (!target) return null;

  const line = readFirstLine(view, callout.querySelector(".callout-content") || callout);
  // An image has no baseline: align the tops instead.
  if (line?.baseline == null || target.baseline == null) return target.top - origin;
  return target.baseline - (line.baseline - own.top) - origin;
}

// A margin note belongs to the block above it. It belongs to the block below
// when the source has it touching only that one, or when a heading is above.
function findAnnotatedBlock(callout, sizer, contexts) {
  const above = findAdjacentBlock(callout, "previousElementSibling", sizer);
  if (
    above &&
    !above.matches("h1, h2, h3, h4, h5, h6") &&
    !above.querySelector(":scope > :is(h1, h2, h3, h4, h5, h6)") &&
    !touchesOnlyBelow(getSectionInfo(contexts.get(callout) || {}, callout))
  ) {
    return above;
  }
  return findAdjacentBlock(callout, "nextElementSibling", sizer) || above;
}

function touchesOnlyBelow(sectionInfo) {
  if (typeof sectionInfo?.text !== "string" || !hasLineRange(sectionInfo)) return false;
  const lines = sectionInfo.text.split("\n");
  const isBlank = (line) => !(lines[line] || "").trim();
  return isBlank(sectionInfo.lineStart - 1) && !isBlank(sectionInfo.lineEnd + 1);
}

function findAdjacentBlock(el, sibling, sizer) {
  let node = el;
  while (node && node !== sizer) {
    for (let next = node[sibling]; next; next = next[sibling]) {
      if (next.matches(".mod-header, .mod-footer")) return null;
      if (isRendererHelper(next) || next.matches(MARGIN_SELECTOR)) continue;
      // Sections that hold only floats, comments or properties have no height.
      if (next.getBoundingClientRect().height) return next;
    }
    node = node.parentElement;
  }
  return null;
}

// The first rendered line in `root`: its top and baseline in viewport
// coordinates, or only a top when an image comes first.
function readFirstLine(view, root) {
  const doc = root.ownerDocument;
  const { NodeFilter: Filter } = view.win;
  const walker = doc.createTreeWalker(root, Filter.SHOW_ELEMENT | Filter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.nodeType === 1 && node.matches(MARGIN_SELECTOR)
        ? Filter.FILTER_REJECT
        : Filter.FILTER_ACCEPT
  });
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === 1) {
      if (!node.matches("img, video, iframe")) continue;
      const rect = node.getBoundingClientRect();
      if (rect.height) return { top: rect.top, baseline: null };
      continue;
    }
    const index = node.data.search(/\S/);
    if (index < 0) continue;
    const range = doc.createRange();
    range.setStart(node, index);
    range.setEnd(node, index + 1);
    const rect = range.getClientRects()[0];
    if (!rect?.height) continue;
    return { top: rect.top, baseline: readBaseline(view, node.parentElement, rect) };
  }
  return null;
}

// A character's box spans the ascent and descent of its font, whatever the
// line height; a superscript's own baseline sits a third of its parent's font
// size plus a pixel above the line's (the browser's rule for `super`).
function readBaseline(view, el, rect) {
  let style = view.win.getComputedStyle(el);
  let baseline = rect.top + rect.height * readAscentShare(view, el.ownerDocument, style);
  for (let node = el; style.display === "inline" && node.parentElement; ) {
    const parent = view.win.getComputedStyle(node.parentElement);
    if (style.verticalAlign === "super") baseline += parseFloat(parent.fontSize) / 3 + 1;
    node = node.parentElement;
    style = parent;
  }
  return baseline;
}

function readAscentShare(view, doc, style) {
  const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if (!view.fonts.has(font)) {
    view.canvas = view.canvas || doc.createElement("canvas").getContext("2d");
    view.canvas.font = font;
    const metrics = view.canvas.measureText("x");
    const ascent = Math.round(metrics.fontBoundingBoxAscent);
    const descent = Math.round(metrics.fontBoundingBoxDescent);
    view.fonts.set(font, ascent / (ascent + descent));
  }
  return view.fonts.get(font);
}

function readMarkerLabel(marker) {
  // Trust an explicit label first; older plugin versions and some DOM
  // shapes may still expose one.
  if (marker.dataset?.tufteLabel) return marker.dataset.tufteLabel.trim();

  const text = (marker.textContent || "").trim();

  // Literal [^N] text — strip the caret-bracket.
  const bracketedWithCaret = extractBracketedFootnoteRefLabel(text);
  if (bracketedWithCaret) return bracketedWithCaret;

  // Plain [N] (some Obsidian skins render sup.footnote-ref this way).
  const bracketedPlain = text.match(/^\[(.+)\]$/);
  if (bracketedPlain) return bracketedPlain[1].trim();

  // Legacy DOM (sup.footnote-ref > a.footnote-link): the anchor inside
  // carries the visible label.
  const link = marker.querySelector?.("a.footnote-link");
  if (link) return (link.textContent || "").trim();

  return text || null;
}

function ensureSidenoteTitleLabel(callout) {
  const titleInner = callout.querySelector(".callout-title-inner");
  if (!titleInner) return;

  const currentText = (titleInner.textContent || "").trim();

  if (currentText && !AUTO_TITLE_RE.test(currentText)) {
    // New-syntax callout: Obsidian rendered the user's title verbatim.
    // Nothing to write, just clear the untitled flag if it lingers.
    if (callout.classList.contains("tufte-sidenote-untitled")) {
      callout.classList.remove("tufte-sidenote-untitled");
    }
    if (callout.dataset.tufteFootnoteId !== currentText) {
      callout.dataset.tufteFootnoteId = currentText;
    }
    return;
  }

  // Legacy / unlabelled: look for `[^N]:` in the body and use N.
  const content = callout.querySelector(".callout-content");
  const legacyId = extractFootnoteIdFromText(content?.textContent || "");
  if (legacyId) {
    writeTitleLabel(callout, legacyId);
    return;
  }

  // No recoverable label — collapse the title block.
  if (!callout.classList.contains("tufte-sidenote-untitled")) {
    callout.classList.add("tufte-sidenote-untitled");
  }
}

function readExplicitTitleLabel(callout) {
  const titleInner = callout.querySelector(".callout-title-inner");
  if (!titleInner) return null;
  const text = (titleInner.textContent || "").trim();
  if (!text || AUTO_TITLE_RE.test(text)) return null;
  return text;
}

function writeTitleLabel(callout, label) {
  if (!callout) return;
  const titleInner = callout.querySelector(".callout-title-inner");
  if (titleInner && titleInner.textContent !== label) {
    titleInner.textContent = label;
  }
  if (callout.classList.contains("tufte-sidenote-untitled")) {
    callout.classList.remove("tufte-sidenote-untitled");
  }
  if (callout.dataset.tufteFootnoteId !== label) {
    callout.dataset.tufteFootnoteId = label;
  }
}

function ensureMarginnoteToggle(callout) {
  const title = callout.querySelector(".callout-title");
  if (!title) return;

  title.setAttribute("role", "button");
  title.setAttribute("tabindex", "0");
  title.setAttribute("aria-label", tt("Toggle margin note"));
  title.setAttribute(
    "aria-expanded",
    callout.classList.contains(MARGINNOTE_REVEALED_CLASS) ? "true" : "false"
  );
}

function toggleMarginnote(callout) {
  const expanded = !callout.classList.contains(MARGINNOTE_REVEALED_CLASS);
  callout.classList.toggle(MARGINNOTE_REVEALED_CLASS, expanded);
  ensureMarginnoteToggle(callout);
}

// --- inline marker handling ---------------------------------------------

function labelReadingViewInlineRefsFromBrackets(root) {
  root.querySelectorAll("sup.footnote-ref > a.footnote-link").forEach((link) => {
    // The href Obsidian writes encodes the source label after `fn-`,
    // e.g. <a href="#fn-1-..."> or <a href="#fn-demo-...">.
    const label =
      labelFromHref(link.getAttribute("href")) ||
      labelFromHref(link.id) ||
      extractVisibleFootnoteLabel(link);
    if (!label) return;
    if (link.textContent !== label) {
      link.textContent = label;
    }
    const aria = tt("Sidenote") + " " + label;
    if (link.getAttribute("aria-label") !== aria) {
      link.setAttribute("aria-label", aria);
    }
  });
}

function wrapStrippedFootnoteRefsFromSource(root, sectionSource, opts) {
  // Obsidian's renderer drops `[^N]` when no `[^N]:` definition exists,
  // emitting the label as bare lowercased text concatenated into the
  // surrounding paragraph. To restore a styleable marker we have to use
  // the *source* markdown (where `[^N]` is still intact) to find each
  // ref's location, then locate the corresponding stripped label in the
  // rendered DOM and wrap it in <sup class="tufte-sidenote-ref">N</sup>.
  if (!sectionSource) return;

  try {
    // Skip refs inside fenced code blocks — those are documentation of
    // the syntax, not actual references. The same code-fence tracking
    // the legacy `parseSidenoteDefinitions` uses.
    const lines = sectionSource.split(/\r?\n/);
    let inFence = false;
    const lineStartIdx = [];
    let cursor = 0;
    for (let i = 0; i < lines.length; i++) {
      lineStartIdx[i] = cursor;
      cursor += lines[i].length + 1; // +1 for the \n that was removed
    }
    const fencedRanges = [];
    let fenceStart = -1;
    for (let i = 0; i < lines.length; i++) {
      if (FENCE_RE.test(lines[i])) {
        if (inFence) {
          fencedRanges.push([fenceStart, lineStartIdx[i] + lines[i].length]);
          inFence = false;
        } else {
          fenceStart = lineStartIdx[i];
          inFence = true;
        }
      }
    }
    const isInFence = (idx) =>
      fencedRanges.some(([s, e]) => idx >= s && idx < e);

    const refRe = /\[\^([^\]\s]+)\]/g;
    const refs = [];
    let m;
    while ((m = refRe.exec(sectionSource))) {
      // Skip definitions (`[^N]:`).
      if (sectionSource[m.index + m[0].length] === ":") continue;
      // Skip refs inside fenced code blocks.
      if (isInFence(m.index)) continue;
      // Skip refs inside inline code spans on the same line. Walk
      // backtick runs: each *run* of one or more backticks toggles the
      // in-code state. (The old per-character toggle missed the case
      // where `[^N]` followed a closing backtick at the end of the
      // scan window, leaving state stuck as "in code".)
      const lineStart = sectionSource.lastIndexOf("\n", m.index) + 1;
      const lineEnd = sectionSource.indexOf("\n", m.index);
      const line = sectionSource.slice(
        lineStart,
        lineEnd === -1 ? sectionSource.length : lineEnd
      );
      const offsetInLine = m.index - lineStart;
      let inInlineCode = false;
      let i = 0;
      while (i < offsetInLine) {
        if (line[i] === "`") {
          while (i < offsetInLine && line[i] === "`") i++;
          inInlineCode = !inInlineCode;
        } else {
          i++;
        }
      }
      if (inInlineCode) continue;

      refs.push({ label: m[1], sourceIndex: m.index });
    }
    if (!refs.length) return;

    // Whole-note mode (PDF export): a ref that has a `[^N]:` definition
    // renders as a real sup, so searching for it as stripped text could
    // only ever hit a coincidental match elsewhere; and each ref is looked
    // for after the previous one, never in an earlier paragraph.
    let todo = refs;
    if (opts?.skipDefined) {
      const defined = new Set();
      const defRe = /^\[\^([^\]\s]+)\]:/gm;
      let d;
      while ((d = defRe.exec(sectionSource))) defined.add(d[1]);
      todo = refs.filter((r) => !defined.has(r.label));
    }
    let after = null;
    for (const ref of todo) {
      const sup = wrapOneStrippedRef(root, ref, sectionSource, opts?.inOrder ? after : null);
      if (sup) after = sup;
    }
  } catch (e) {
    // Never let a wrap error break the rendered page.
    console.error("tufte-sidenotes: wrapStrippedFootnoteRefsFromSource", e);
  }
}

function wrapOneStrippedRef(root, ref, sectionSource, after) {
  // Build a prefix from the ~30 source chars before `[^N]`. Strip the
  // markdown that becomes its own DOM element in the rendered output:
  //   - whole inline-code spans `…`     (Obsidian wraps in <code>, which
  //                                       the walker skips entirely)
  //   - link syntax [text](url)         (we keep the text, drop the URL)
  //   - emphasis chars * and _          (Obsidian wraps in <em>/<strong>
  //                                       but those wrappers don't break
  //                                       the surrounding text node)
  // Keep whitespace as-is — Obsidian preserves the space between
  // surrounding text and the stripped label, so the prefix must too.
  let prefixSource = sectionSource.slice(
    Math.max(0, ref.sourceIndex - 30),
    ref.sourceIndex
  );
  prefixSource = prefixSource.replace(/`+[^`]*`+/g, "");
  prefixSource = prefixSource.replace(/\[([^\]]*)\]\([^\)]*\)/g, "$1");
  prefixSource = prefixSource.replace(/[\*_]/g, "");
  prefixSource = prefixSource.replace(/\s+/g, " ");
  const prefix = prefixSource.slice(-12);
  if (prefix.replace(/\s/g, "").length < 2) return false;

  const renderedLabel = ref.label.toLowerCase();
  const target = prefix + renderedLabel;

  // Walk the rendered DOM, collect every accepted text node, and search
  // their concatenation. A per-node search would miss matches whose
  // prefix straddles a skipped element like <code>…</code> — e.g.
  // source `and \`demo\`[^2]` renders as text(", and "), <code>demo</code>,
  // text("2."), and the prefix "and " ends in one node while the label
  // is in another.
  const skipParentSelector =
    "code, pre, .callout-title, .tufte-sidenote-ref, sup, .footnote-link, .footnote-ref, a";
  const textNodes = [];
  const walker = (root.ownerDocument || document).createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
        if (node.parentElement?.closest(skipParentSelector)) {
          return NodeFilter.FILTER_REJECT;
        }
        // In-order mode: only text that follows the previous wrap
        // (4 = Node.DOCUMENT_POSITION_FOLLOWING).
        if (after && !(after.compareDocumentPosition(node) & 4)) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  let n;
  while ((n = walker.nextNode())) textNodes.push(n);
  if (!textNodes.length) return false;

  const offsets = new Array(textNodes.length);
  let total = 0;
  for (let i = 0; i < textNodes.length; i++) {
    offsets[i] = total;
    total += textNodes[i].nodeValue.length;
  }
  const concat = textNodes.map((t) => t.nodeValue).join("");

  const idx = concat.indexOf(target);
  if (idx === -1) return false;

  const labelStartGlobal = idx + prefix.length;
  let nodeIdx = 0;
  while (
    nodeIdx < textNodes.length - 1 &&
    offsets[nodeIdx + 1] <= labelStartGlobal
  ) {
    nodeIdx++;
  }
  const node = textNodes[nodeIdx];
  const localOffset = labelStartGlobal - offsets[nodeIdx];
  if (
    localOffset < 0 ||
    localOffset + ref.label.length > node.nodeValue.length
  ) {
    return false;
  }

  const labelNode = node.splitText(localOffset);
  labelNode.splitText(ref.label.length);

  const sup = (root.ownerDocument || document).createElement("sup");
  sup.className = "tufte-sidenote-ref";
  sup.textContent = ref.label;
  sup.setAttribute("aria-label", tt("Sidenote") + " " + ref.label);
  labelNode.parentNode.replaceChild(sup, labelNode);
  return sup;   // truthy, and the anchor for the next in-order search
}

function wrapLiteralFootnoteRefsAsSup(root) {
  // Without a `[^N]:` definition, Obsidian's Reading-view renderer leaves
  // `[^N]` as literal text inside a paragraph. Walk those text nodes and
  // replace each match with a <sup class="tufte-sidenote-ref">N</sup>.
  // Skip code, pre, links, the callout title (which we use as the margin
  // label) and any text we've already wrapped on a previous pass.
  const skipParentSelector =
    'code, pre, a, .callout-title, .tufte-sidenote-ref, sup.footnote-ref';
  const candidates = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.includes("[^")) {
        return NodeFilter.FILTER_REJECT;
      }
      if (node.parentElement?.closest(skipParentSelector)) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let node;
  while ((node = walker.nextNode())) candidates.push(node);

  for (const textNode of candidates) {
    const text = textNode.nodeValue;
    const matches = Array.from(text.matchAll(/\[\^([^\]\s]+)\]/g));
    // Skip definitions: `[^N]:` is a footnote DEFINITION, not a call site.
    const refMatches = matches.filter(
      (m) => text[m.index + m[0].length] !== ":"
    );
    if (!refMatches.length) continue;

    const doc = textNode.ownerDocument;
    const fragment = doc.createDocumentFragment();
    let lastEnd = 0;
    for (const m of refMatches) {
      const before = text.slice(lastEnd, m.index);
      if (before) fragment.appendChild(doc.createTextNode(before));
      const sup = doc.createElement("sup");
      sup.className = "tufte-sidenote-ref";
      sup.textContent = m[1];
      sup.setAttribute("aria-label", tt("Sidenote") + " " + m[1]);
      fragment.appendChild(sup);
      lastEnd = m.index + m[0].length;
    }
    const tail = text.slice(lastEnd);
    if (tail) fragment.appendChild(doc.createTextNode(tail));
    textNode.parentNode.replaceChild(fragment, textNode);
  }
}

function labelFromHref(value) {
  if (!value) return null;
  const hashIndex = value.indexOf("#");
  const raw = hashIndex === -1 ? value : value.slice(hashIndex + 1);
  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    decoded = raw;
  }
  const m = decoded.match(/^fn(?:ref)?-(.+?)(?:-[A-Za-z0-9]+)?$/i);
  if (m) return m[1];
  return null;
}

// --- legacy parsers (unchanged shape) -----------------------------------

function parseSidenoteDefinitions(source, references = parseFootnoteReferences(source)) {
  const lines = source.split(/\r?\n/);
  const sidenotes = [];
  let inFence = false;

  for (let i = 0; i < lines.length; i++) {
    if (FENCE_RE.test(lines[i])) {
      inFence = !inFence;
      continue;
    }

    if (inFence || !SIDENOTE_START_RE.test(lines[i])) continue;

    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      const match = lines[j].match(BLOCKQUOTE_LINE_RE);
      if (!match) break;
      body.push(match[1]);
    }

    const definition = extractFirstFootnoteDefinition(body);
    if (!definition) {
      sidenotes.push(null);
      continue;
    }

    const key = normalizeFootnoteId(definition.id);
    sidenotes.push({
      id: definition.id,
      lineStart: i,
      lineEnd: definition.lineEnd + i + 1,
      markdown: definition.markdown,
      label: references.byKey.get(key) || definition.id.trim()
    });
  }

  return sidenotes;
}

function extractFirstFootnoteDefinition(lines) {
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(FOOTNOTE_DEF_RE);
    if (!match) continue;

    const body = [match[2]];
    for (let j = i + 1; j < lines.length; j++) {
      if (FOOTNOTE_DEF_RE.test(lines[j])) break;
      body.push(lines[j].replace(/^\s{2,4}/, ""));
    }

    return {
      id: match[1],
      lineEnd: i + body.length - 1,
      markdown: body.join("\n").trim()
    };
  }

  return null;
}

function parseFootnoteReferences(source) {
  const lines = source.split(/\r?\n/);
  const ordered = [];
  const byKey = new Map();
  let inFence = false;

  for (let lineNumber = 0; lineNumber < lines.length; lineNumber++) {
    const rawLine = lines[lineNumber];

    if (FENCE_RE.test(rawLine)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const line = stripInlineCode(rawLine);

    FOOTNOTE_REF_RE.lastIndex = 0;
    let match;
    while ((match = FOOTNOTE_REF_RE.exec(line))) {
      const nextChar = line[match.index + match[0].length];
      if (nextChar === ":") continue;

      const label = match[1].trim();
      const key = normalizeFootnoteId(label);
      ordered.push({
        key,
        label,
        line: lineNumber
      });
      if (!byKey.has(key)) {
        byKey.set(key, label);
      }
    }
  }

  return { ordered, byKey };
}

function findLegacySidenoteByText(callout, sidenotes) {
  const text = normalizeRenderedText(callout.textContent);
  if (!text) return null;
  for (const sidenote of sidenotes) {
    if (!sidenote?.markdown) continue;
    const md = normalizeRenderedText(sidenote.markdown);
    if (md && (text.includes(md) || md.includes(text))) {
      return sidenote;
    }
  }
  return null;
}

function getSectionInfo(ctx, el) {
  try {
    return ctx.getSectionInfo?.(el) || null;
  } catch {
    return null;
  }
}

function getSectionSource(source, sectionInfo) {
  if (typeof sectionInfo?.text === "string") {
    return sectionInfo.text;
  }

  if (!hasLineRange(sectionInfo)) return null;

  return source
    .split(/\r?\n/)
    .slice(sectionInfo.lineStart, sectionInfo.lineEnd + 1)
    .join("\n");
}

function filterSidenotesBySection(sidenotes, sectionInfo) {
  if (!hasLineRange(sectionInfo)) return sidenotes;

  return sidenotes.filter(
    (sidenote) =>
      sidenote &&
      isLineInSection(sidenote.lineStart, sectionInfo) &&
      isLineInSection(sidenote.lineEnd, sectionInfo)
  );
}

function hasLineRange(sectionInfo) {
  return (
    sectionInfo &&
    Number.isFinite(sectionInfo.lineStart) &&
    Number.isFinite(sectionInfo.lineEnd)
  );
}

function isLineInSection(line, sectionInfo) {
  return line >= sectionInfo.lineStart && line <= sectionInfo.lineEnd;
}

function extractFootnoteIdFromText(text) {
  const match = String(text || "").match(/\[\^([^\]]+)\]:/);
  return match?.[1]?.trim() || "";
}

function extractBracketedFootnoteRefLabel(text) {
  const match = String(text || "").match(/\[\^([^\]\s]+)\]/);
  return match?.[1]?.trim() || "";
}

function extractVisibleFootnoteLabel(link) {
  const text = (link.textContent || "").trim();
  const match = text.match(/^\[(.+)\]$/);
  return match ? match[1] : text;
}

function normalizeRenderedText(text) {
  return String(text || "")
    .replace(/\[\^[^\]]+\]:/g, "")
    .replace(/[`*_~\[\]()#]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function removeFootnoteTail(root) {
  if (!root) return;
  root
    .querySelectorAll(
      '.footnotes, ol:has(> li[data-footnote-id^="fn-"]), ol:has(> li[id^="fn-"])'
    )
    .forEach((node) => node.remove());
}

function getDocumentRoot(root) {
  return (
    root.closest?.(".markdown-preview-view") ||
    root.closest?.(".markdown-rendered") ||
    root
  );
}

async function renderMarkdown(app, markdown, el, sourcePath, component) {
  if (MarkdownRenderer.render) {
    await MarkdownRenderer.render(app, markdown || " ", el, sourcePath, component);
    return;
  }

  await MarkdownRenderer.renderMarkdown(markdown || " ", el, sourcePath, component);
}

function normalizeFootnoteId(id) {
  return String(id).trim().toLowerCase();
}

function stripInlineCode(line) {
  return line.replace(/`+[^`]*`+/g, "");
}

function uniqueElements(nodes) {
  return Array.from(new Set(Array.from(nodes)));
}

function hashText(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return String(hash);
}

// --- editor commands: insert marginalia at cursor ----------------------

function insertSidenoteAtCursor(editor) {
  const cursor = editor.getCursor();
  const source = editor.getValue();
  const label = String(nextNumericFootnoteLabel(source));

  // Insert [^N] at the cursor (or replace selection).
  editor.replaceRange(`[^${label}]`, cursor);

  // Insert the callout block after the current paragraph, separated by a
  // blank line. Place the cursor inside the callout body so the user can
  // type immediately.
  const paragraphEndLine = findParagraphEndLine(editor, cursor.line);
  insertCalloutBlock(editor, paragraphEndLine, `[!sidenote] ${label}`);
}

function insertMarginnoteAtCursor(editor) {
  const cursor = editor.getCursor();
  const paragraphEndLine = findParagraphEndLine(editor, cursor.line);
  insertCalloutBlock(editor, paragraphEndLine, "[!marginnote]");
}

function insertEpigraphAtCursor(editor) {
  const cursor = editor.getCursor();
  const paragraphEndLine = findParagraphEndLine(editor, cursor.line);
  insertCalloutBlock(editor, paragraphEndLine, "[!epigraph]");
}

function insertCalloutBlock(editor, paragraphEndLine, headerSpec) {
  const lineText = editor.getLine(paragraphEndLine) || "";
  const endCh = lineText.length;
  const isEmpty = /^\s*$/.test(lineText);

  // No blank line between the prose and the callout — the callout sits
  // immediately on the line below the paragraph for tighter typography.
  // If the paragraph-end line itself is already blank (rare — only the
  // cursor-on-trailing-blank case), write the header onto it directly.
  const insertion = isEmpty
    ? `> ${headerSpec}\n> `
    : `\n> ${headerSpec}\n> `;

  editor.replaceRange(insertion, { line: paragraphEndLine, ch: endCh });

  // Body line offset: 2 newlines before the body when prepending "\n",
  // 1 newline when written onto an existing blank line.
  const bodyLine = paragraphEndLine + (isEmpty ? 1 : 2);
  editor.setCursor({ line: bodyLine, ch: 2 });
  editor.focus?.();
}

function findParagraphEndLine(editor, fromLine) {
  const last = editor.lineCount() - 1;
  let i = Math.min(Math.max(fromLine, 0), last);
  while (i < last) {
    const next = editor.getLine(i + 1) || "";
    // Stop on blank line, heading boundary, or block boundary so the
    // callout lands at the end of the prose paragraph (or current
    // block), not several paragraphs down.
    if (/^\s*$/.test(next)) break;
    if (/^\s*#{1,6}\s/.test(next)) break;
    if (/^\s*(```|~~~)/.test(next)) break;
    i++;
  }
  return i;
}

function nextNumericFootnoteLabel(source) {
  const lines = source.split(/\r?\n/);
  let max = 0;
  let inFence = false;
  for (const rawLine of lines) {
    if (FENCE_RE.test(rawLine)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const line = stripInlineCode(rawLine);
    let m;
    const re = /\[\^(\d+)\]/g;
    while ((m = re.exec(line))) {
      const next = line[m.index + m[0].length];
      if (next === ":") continue; // definition, not a ref
      const n = parseInt(m[1], 10);
      if (Number.isFinite(n) && n > max) max = n;
    }
  }
  return max + 1;
}
