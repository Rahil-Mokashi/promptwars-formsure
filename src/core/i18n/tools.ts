import type { Lang } from '../types';

/** The merge and fit-to-size tools. */
const en = {
  onDevice: 'This happens on your device. Nothing is uploaded.',
  download: 'Download',
  working: 'Working…',
  failed: 'That did not work in this browser. Your files are unchanged.',
  useInSlot: 'Use in this slot',
  size: (size: string) => `Size: ${size}`,
  source: (kb: number) =>
    `Your college or portal may ask for about ${kb} KB. FormSure has not confirmed this limit, so follow your college’s own.`,
  sourceLink: 'College notice for 2026-27, not confirmed',
  merge: {
    open: 'Merge two files here',
    title: 'Merge into one PDF',
    intro:
      'Add your income certificate and your non-creamy layer certificate, put them in order, and download one PDF.',
    add: 'Add files',
    addHint: 'PDF, PNG, JPG or WebP',
    list: 'Files to merge, in order',
    empty: 'No files added yet.',
    up: (name: string) => `Move ${name} up`,
    down: (name: string) => `Move ${name} down`,
    remove: (name: string) => `Remove ${name}`,
    run: 'Merge',
    done: (pages: number) => (pages === 1 ? 'Merged: 1 page.' : `Merged: ${pages} pages.`),
    keep: 'Keep your originals. Merging can break a certificate’s digital signature, and some desks check it.',
    asIs: 'PDF pages are copied as they are, not made smaller.',
    problem: {
      type: (name: string) => `${name}: use a PDF, PNG, JPG or WebP file of up to 5 MB.`,
      damaged: (name: string) => `${name}: the PDF looks cut off or damaged.`,
      locked: (name: string) => `${name}: the PDF is password-protected. Add an unlocked copy.`,
      unreadable: (name: string) => `${name}: the file could not be read.`,
    },
  },
  fit: {
    open: 'Fit to size',
    title: 'Fit this image to a size',
    intro: 'FormSure lowers the image quality first, then the size, and stops before the text gets too small to read.',
    target: 'Largest size allowed',
    run: 'Fit to size',
    done: (before: string, after: string) => `From ${before} to ${after}.`,
    check: 'Open the file and check that every word is readable before you upload it.',
    impossible: (smallest: string) =>
      `This image cannot be made that small and stay readable. The smallest readable version is ${smallest}. Try a larger limit, or scan it again in black and white.`,
    pdf: (kb: number) => `Over ${kb} KB. FormSure cannot make PDFs smaller; a scan saved as an image can be.`,
  },
};

/** The strings of this section; every language must have all of them. */
type ToolsText = typeof en;

const mr: ToolsText = {
  onDevice: 'हे तुमच्याच उपकरणावर होते. काहीही अपलोड होत नाही.',
  download: 'डाउनलोड करा',
  working: 'काम सुरू आहे…',
  failed: 'या ब्राउझरमध्ये हे जमले नाही. तुमच्या फाइल्स तशाच आहेत.',
  useInSlot: 'या जागी वापरा',
  size: (size) => `आकार: ${size}`,
  source: (kb) =>
    `तुमचे महाविद्यालय किंवा पोर्टल साधारण ${kb} KB ची फाइल मागू शकते. FormSure ने या मर्यादेची खात्री केलेली नाही, म्हणून महाविद्यालयाची मर्यादा पाळा.`,
  sourceLink: '2026-27 ची महाविद्यालयीन सूचना, खात्री केलेली नाही',
  merge: {
    open: 'दोन फाइल्स इथेच जोडा',
    title: 'एकाच PDF मध्ये जोडा',
    intro: 'उत्पन्न प्रमाणपत्र आणि नॉन-क्रिमीलेयर प्रमाणपत्र निवडा, क्रम लावा आणि एकच PDF डाउनलोड करा.',
    add: 'फाइल्स निवडा',
    addHint: 'PDF, PNG, JPG किंवा WebP फाइल',
    list: 'जोडायच्या फाइल्स, क्रमाने',
    empty: 'अजून एकही फाइल निवडलेली नाही.',
    up: (name) => `${name} वर न्या`,
    down: (name) => `${name} खाली न्या`,
    remove: (name) => `${name} काढा`,
    run: 'जोडा',
    done: (pages) => (pages === 1 ? 'जोडले: १ पान.' : `जोडले: ${pages} पाने.`),
    keep: 'मूळ फाइल्स जपून ठेवा. जोडल्यामुळे प्रमाणपत्राची डिजिटल स्वाक्षरी अवैध होऊ शकते, आणि काही विभाग ती तपासतात.',
    asIs: 'PDF ची पाने जशीच्या तशी घेतली जातात, लहान केली जात नाहीत.',
    problem: {
      type: (name) => `${name}: 5 MB पर्यंतची PDF, PNG, JPG किंवा WebP फाइल वापरा.`,
      damaged: (name) => `${name}: PDF अर्धवट किंवा खराब दिसते.`,
      locked: (name) => `${name}: PDF ला पासवर्ड आहे. पासवर्ड नसलेली प्रत निवडा.`,
      unreadable: (name) => `${name}: फाइल वाचता आली नाही.`,
    },
  },
  fit: {
    open: 'आकार कमी करा',
    title: 'ही प्रतिमा ठरावीक आकारात बसवा',
    intro: 'FormSure आधी प्रतिमेची गुणवत्ता आणि मग आकार कमी करते, आणि मजकूर वाचता येणार नाही इतका लहान होण्यापूर्वी थांबते.',
    target: 'जास्तीत जास्त आकार',
    run: 'आकार कमी करा',
    done: (before, after) => `${before} वरून ${after} झाले.`,
    check: 'अपलोड करण्यापूर्वी फाइल उघडा आणि प्रत्येक शब्द वाचता येतो का ते पाहा.',
    impossible: (smallest) =>
      `ही प्रतिमा वाचण्याजोगी ठेवून इतकी लहान करता येत नाही. वाचता येईल अशी सर्वात लहान प्रत ${smallest} आहे. मोठी मर्यादा निवडा किंवा काळ्या-पांढऱ्या रंगात पुन्हा स्कॅन करा.`,
    pdf: (kb) => `${kb} KB पेक्षा मोठी. FormSure PDF लहान करू शकत नाही; प्रतिमा म्हणून जतन केलेले स्कॅन लहान करता येते.`,
  },
};

const hi: ToolsText = {
  onDevice: 'यह आपके ही डिवाइस पर होता है। कुछ भी अपलोड नहीं होता।',
  download: 'डाउनलोड करें',
  working: 'काम चल रहा है…',
  failed: 'इस ब्राउज़र में यह नहीं हो पाया। आपकी फ़ाइलें वैसी ही हैं।',
  useInSlot: 'इस जगह इस्तेमाल करें',
  size: (size) => `आकार: ${size}`,
  source: (kb) =>
    `आपका कॉलेज या पोर्टल लगभग ${kb} KB की फ़ाइल मांग सकता है। FormSure ने इस सीमा की पुष्टि नहीं की है, इसलिए अपने कॉलेज की सीमा मानें।`,
  sourceLink: '2026-27 की कॉलेज सूचना, पुष्टि नहीं हुई',
  merge: {
    open: 'दो फ़ाइलें यहीं जोड़ें',
    title: 'एक PDF में जोड़ें',
    intro: 'आय प्रमाणपत्र और नॉन-क्रीमी लेयर प्रमाणपत्र चुनें, क्रम लगाएं और एक ही PDF डाउनलोड करें।',
    add: 'फ़ाइलें चुनें',
    addHint: 'PDF, PNG, JPG या WebP फ़ाइल',
    list: 'जोड़ने वाली फ़ाइलें, क्रम से',
    empty: 'अभी कोई फ़ाइल नहीं चुनी गई।',
    up: (name) => `${name} को ऊपर ले जाएं`,
    down: (name) => `${name} को नीचे ले जाएं`,
    remove: (name) => `${name} को हटाएं`,
    run: 'जोड़ें',
    done: (pages) => (pages === 1 ? 'जुड़ गया: 1 पन्ना।' : `जुड़ गया: ${pages} पन्ने।`),
    keep: 'मूल फ़ाइलें संभालकर रखें। जोड़ने से प्रमाणपत्र का डिजिटल हस्ताक्षर अमान्य हो सकता है, और कुछ विभाग उसे जांचते हैं।',
    asIs: 'PDF के पन्ने जैसे हैं वैसे ही लिए जाते हैं, छोटे नहीं किए जाते।',
    problem: {
      type: (name) => `${name}: 5 MB तक की PDF, PNG, JPG या WebP फ़ाइल इस्तेमाल करें।`,
      damaged: (name) => `${name}: PDF अधूरी या खराब लगती है।`,
      locked: (name) => `${name}: PDF पर पासवर्ड है। बिना पासवर्ड वाली प्रति चुनें।`,
      unreadable: (name) => `${name}: फ़ाइल पढ़ी नहीं जा सकी।`,
    },
  },
  fit: {
    open: 'आकार घटाएं',
    title: 'इस छवि को तय आकार में लाएं',
    intro: 'FormSure पहले छवि की गुणवत्ता और फिर आकार घटाता है, और पाठ पढ़ने लायक न रहे उससे पहले रुक जाता है।',
    target: 'अधिकतम आकार',
    run: 'आकार घटाएं',
    done: (before, after) => `${before} से ${after} हो गया।`,
    check: 'अपलोड करने से पहले फ़ाइल खोलें और देखें कि हर शब्द पढ़ा जा सकता है।',
    impossible: (smallest) =>
      `यह छवि पढ़ने लायक रहते हुए इतनी छोटी नहीं हो सकती। पढ़ने लायक सबसे छोटी प्रति ${smallest} है। बड़ी सीमा चुनें या ब्लैक एंड व्हाइट में फिर से स्कैन करें।`,
    pdf: (kb) => `${kb} KB से बड़ी। FormSure PDF छोटी नहीं कर सकता; छवि के रूप में सहेजा स्कैन छोटा हो सकता है।`,
  },
};

/** The merge and fit-to-size tools, in every language. */
export const tools: Record<Lang, ToolsText> = { en, mr, hi };
