import type { Lang } from '../types';

/** The editor that covers the Aadhaar number and QR code before anything is sent. */
const en = {
  title: 'Cover your Aadhaar number',
  intro:
    'Cover the 12-digit number and the QR code. FormSure needs only your name and date of birth. The covers are burned into the image on this device, and only the covered image is kept.',
  everywhere:
    'The number can be printed more than once, and an enrolment or virtual ID can be on the page too. Cover each one.',
  help: 'Drag on the image to draw a cover. Drag a cover to move it, or its corner to resize it. With a keyboard: Tab to a cover, arrow keys move it, Shift with arrow keys resizes it, Delete removes it.',
  add: 'Add a cover',
  remove: 'Remove cover',
  cover: (n: number, left: number, top: number, width: number, height: number) =>
    `Cover ${n}: ${left}% from left, ${top}% from top, ${width}% wide, ${height}% high`,
  image: 'Your image with its covers',
  suggestion: 'This may be the QR code. FormSure can be wrong, so look before you accept.',
  accept: 'Cover this area',
  ignore: 'Not the QR code',
  none: 'No QR code was suggested. Check for one yourself.',
  use: 'Use the covered image',
  already: 'The number and QR are already hidden',
  failed: 'This image could not be opened for covering. Try a PNG or JPG photo.',
  opening: 'Opening your image…',
  slotHint: 'Add a photo and cover the number here. A PDF cannot be covered, so use a masked Aadhaar for that.',
  pdf: 'This PDF is sent as it is. If it shows your full number, replace it with a photo or a masked Aadhaar.',
};

/** The strings of this section; every language must have all of them. */
type RedactText = typeof en;

const mr: RedactText = {
  title: 'तुमचा आधार क्रमांक झाका',
  intro:
    '१२ अंकी क्रमांक आणि QR कोड झाका. FormSure ला फक्त तुमचे नाव आणि जन्मतारीख लागते. झाकलेला भाग याच उपकरणावर प्रतिमेत कायमचा काळा केला जातो, आणि फक्त झाकलेली प्रतिमा ठेवली जाते.',
  everywhere: 'क्रमांक एकापेक्षा जास्त ठिकाणी असू शकतो, आणि नोंदणी क्रमांक किंवा व्हर्च्युअल आयडीही असू शकतो. प्रत्येक झाका.',
  help: 'झाकण्यासाठी प्रतिमेवर ओढा. झाकण हलवण्यासाठी ते ओढा, आकार बदलण्यासाठी त्याचा कोपरा ओढा. कीबोर्डने: Tab ने झाकणावर जा, बाण कळांनी हलवा, Shift व बाण कळांनी आकार बदला, Delete ने काढा.',
  add: 'झाकण जोडा',
  remove: 'झाकण काढा',
  cover: (n, left, top, width, height) => `झाकण ${n}: डावीकडून ${left}%, वरून ${top}%, रुंदी ${width}%, उंची ${height}%`,
  image: 'झाकणांसह तुमची प्रतिमा',
  suggestion: 'हा QR कोड असू शकतो. FormSure चुकू शकते, म्हणून मान्य करण्यापूर्वी पाहा.',
  accept: 'हा भाग झाका',
  ignore: 'हा QR कोड नाही',
  none: 'QR कोड सुचवता आला नाही. आहे का ते स्वतः पाहा.',
  use: 'झाकलेली प्रतिमा वापरा',
  already: 'क्रमांक आणि QR आधीच झाकलेले आहेत',
  failed: 'ही प्रतिमा झाकण्यासाठी उघडता आली नाही. PNG किंवा JPG फोटो वापरून पाहा.',
  opening: 'प्रतिमा उघडत आहे…',
  slotHint: 'फोटो निवडा आणि क्रमांक इथेच झाका. PDF झाकता येत नाही, त्यासाठी मास्क केलेले आधार वापरा.',
  pdf: 'ही PDF जशी आहे तशी पाठवली जाते. त्यात पूर्ण क्रमांक दिसत असेल तर त्याऐवजी फोटो किंवा मास्क केलेले आधार वापरा.',
};

const hi: RedactText = {
  title: 'अपना आधार नंबर ढकें',
  intro:
    '12 अंकों का नंबर और QR कोड ढकें। FormSure को केवल आपका नाम और जन्मतिथि चाहिए। ढका हुआ हिस्सा इसी डिवाइस पर छवि में हमेशा के लिए काला कर दिया जाता है, और केवल ढकी हुई छवि रखी जाती है।',
  everywhere: 'नंबर एक से ज़्यादा जगह छपा हो सकता है, और नामांकन संख्या या वर्चुअल आईडी भी हो सकती है। हर एक को ढकें।',
  help: 'ढकने के लिए छवि पर खींचें। ढक्कन को खिसकाने के लिए उसे खींचें, आकार बदलने के लिए उसका कोना खींचें। कीबोर्ड से: Tab से ढक्कन पर जाएं, तीर कुंजियों से खिसकाएं, Shift और तीर कुंजियों से आकार बदलें, Delete से हटाएं।',
  add: 'ढक्कन जोड़ें',
  remove: 'ढक्कन हटाएं',
  cover: (n, left, top, width, height) => `ढक्कन ${n}: बाएं से ${left}%, ऊपर से ${top}%, चौड़ाई ${width}%, ऊंचाई ${height}%`,
  image: 'ढक्कनों के साथ आपकी छवि',
  suggestion: 'यह QR कोड हो सकता है। FormSure गलत हो सकता है, इसलिए मानने से पहले देख लें।',
  accept: 'यह हिस्सा ढकें',
  ignore: 'यह QR कोड नहीं है',
  none: 'कोई QR कोड नहीं सुझाया गया। खुद देख लें कि है या नहीं।',
  use: 'ढकी हुई छवि इस्तेमाल करें',
  already: 'नंबर और QR पहले से ढके हैं',
  failed: 'यह छवि ढकने के लिए खुल नहीं सकी। PNG या JPG फोटो आज़माएं।',
  opening: 'छवि खुल रही है…',
  slotHint: 'फोटो चुनें और नंबर यहीं ढकें। PDF को ढका नहीं जा सकता, उसके लिए मास्क किया हुआ आधार इस्तेमाल करें।',
  pdf: 'यह PDF जैसी है वैसी ही भेजी जाती है। अगर इसमें पूरा नंबर दिखता है तो इसकी जगह फोटो या मास्क किया हुआ आधार लगाएं।',
};

/** The redaction editor, in every language. */
export const redact: Record<Lang, RedactText> = { en, mr, hi };
