import type { Lang } from '../types';

/** The name map and the repair plan. */
const en = {
  title: 'Your name, everywhere it appears',
  intro: 'Each row is one place your name is written. The thread runs through every spelling that agrees.',
  caption: 'Your name, date of birth and category on the form and each document',
  document: 'Document',
  part: (n: number) => `Name part ${n}`,
  dob: 'Date of birth',
  category: 'Category',
  form: 'Your form',
  verdict: { match: 'Agrees', mismatch: 'Differs', review: 'A person decides' },
  missingPart: 'missing',
  extra: (part: string) => `Extra: ${part}`,
  reads: (found: string, expected: string) => `${found}, should be ${expected}`,
  differs: 'differs from the form',
  unreadable: 'Name could not be read. Check it yourself.',
  absent: 'No file',
  notPrinted: 'Not read',
  planTitle: 'Repair plan',
  planNone: 'Nothing to correct: every name that could be read agrees.',
  planSingle: (n: number) =>
    n === 1 ? 'One correction makes every name agree.' : `${n} corrections make every name agree.`,
  anchorAadhaar:
    'FormSure compares with your Aadhaar, because a guide says the MahaDBT name comes from it. That guide is a secondary source, so confirm with your college.',
  anchorForm: 'Your Aadhaar name could not be read, so FormSure compares with what you typed on the form.',
  odd: 'Your Aadhaar is the odd one out: most of the others agree on another spelling. There are two ways to fix this.',
  option: {
    aadhaar: 'Match your Aadhaar',
    form: 'Match your form',
    majority: 'Correct your Aadhaar and match the rest',
  },
  count: (n: number) => (n === 1 ? '1 correction' : `${n} corrections`),
  correct: (from: string, to: string) => `Change “${from}” to “${to}”.`,
  issuedBy: (office: string) => `Issued by: ${office}`,
  correctForm: 'Correct this yourself on the MahaDBT form.',
  review: (documents: string) =>
    `Initials or a different order on: ${documents}. Ask your college whether it accepts them.`,
};

/** The strings of this section; every language must have all of them. */
type NamesText = typeof en;

const mr: NamesText = {
  title: 'तुमचे नाव, जिथे जिथे आहे तिथे',
  intro: 'प्रत्येक ओळ म्हणजे तुमचे नाव लिहिलेली एक जागा. जी स्पेलिंग जुळतात त्या सर्वांतून हा धागा जातो.',
  caption: 'अर्जावर आणि प्रत्येक कागदपत्रावर तुमचे नाव, जन्मतारीख आणि प्रवर्ग',
  document: 'कागदपत्र',
  part: (n) => `नावाचा भाग ${n}`,
  dob: 'जन्मतारीख',
  category: 'प्रवर्ग',
  form: 'तुमचा अर्ज',
  verdict: { match: 'जुळते', mismatch: 'वेगळे', review: 'माणसाने ठरवावे' },
  missingPart: 'नाही',
  extra: (part) => `जास्तीचे: ${part}`,
  reads: (found, expected) => `${found}, हवे ${expected}`,
  differs: 'अर्जापेक्षा वेगळे',
  unreadable: 'नाव वाचता आले नाही. स्वतः तपासा.',
  absent: 'फाइल नाही',
  notPrinted: 'वाचले नाही',
  planTitle: 'दुरुस्तीची योजना',
  planNone: 'दुरुस्त करण्यासारखे काही नाही: वाचता आलेली सर्व नावे जुळतात.',
  planSingle: (n) => (n === 1 ? 'एका दुरुस्तीने सर्व नावे जुळतील.' : `${n} दुरुस्त्यांनी सर्व नावे जुळतील.`),
  anchorAadhaar:
    'FormSure तुमच्या आधारशी तुलना करते, कारण एका मार्गदर्शकानुसार MahaDBT वरील नाव आधारवरून येते. तो दुय्यम स्रोत आहे, म्हणून महाविद्यालयाकडून खात्री करा.',
  anchorForm: 'आधारवरील नाव वाचता आले नाही, म्हणून FormSure तुम्ही अर्जात लिहिलेल्या नावाशी तुलना करते.',
  odd: 'फक्त तुमचे आधार वेगळे आहे: बाकीच्या बहुतेकांवर दुसरे स्पेलिंग आहे. हे दुरुस्त करण्याचे दोन मार्ग आहेत.',
  option: {
    aadhaar: 'आधारप्रमाणे करा',
    form: 'अर्जाप्रमाणे करा',
    majority: 'आधार दुरुस्त करा आणि बाकीच्यांशी जुळवा',
  },
  count: (n) => (n === 1 ? '१ दुरुस्ती' : `${n} दुरुस्त्या`),
  correct: (from, to) => `“${from}” बदलून “${to}” करा.`,
  issuedBy: (office) => `देणारे कार्यालय: ${office}`,
  correctForm: 'हे MahaDBT अर्जावर स्वतः दुरुस्त करा.',
  review: (documents) => `आद्याक्षरे किंवा वेगळा क्रम: ${documents}. हे चालते का ते महाविद्यालयाला विचारा.`,
};

const hi: NamesText = {
  title: 'आपका नाम, जहां-जहां लिखा है',
  intro: 'हर पंक्ति एक जगह है जहां आपका नाम लिखा है। जो स्पेलिंग मेल खाती हैं, यह धागा उन सबसे होकर जाता है।',
  caption: 'फ़ॉर्म और हर दस्तावेज़ पर आपका नाम, जन्मतिथि और श्रेणी',
  document: 'दस्तावेज़',
  part: (n) => `नाम का भाग ${n}`,
  dob: 'जन्मतिथि',
  category: 'श्रेणी',
  form: 'आपका फ़ॉर्म',
  verdict: { match: 'मेल खाता है', mismatch: 'अलग है', review: 'व्यक्ति तय करे' },
  missingPart: 'नहीं है',
  extra: (part) => `अतिरिक्त: ${part}`,
  reads: (found, expected) => `${found}, होना चाहिए ${expected}`,
  differs: 'फ़ॉर्म से अलग',
  unreadable: 'नाम पढ़ा नहीं जा सका। खुद जांचें।',
  absent: 'फ़ाइल नहीं है',
  notPrinted: 'पढ़ा नहीं गया',
  planTitle: 'सुधार की योजना',
  planNone: 'कुछ ठीक नहीं करना है: जो नाम पढ़े जा सके, वे सब मेल खाते हैं।',
  planSingle: (n) => (n === 1 ? 'एक सुधार से सभी नाम मेल खा जाएंगे।' : `${n} सुधारों से सभी नाम मेल खा जाएंगे।`),
  anchorAadhaar:
    'FormSure आपके आधार से तुलना करता है, क्योंकि एक मार्गदर्शिका के अनुसार MahaDBT पर नाम आधार से आता है। वह द्वितीयक स्रोत है, इसलिए अपने कॉलेज से पुष्टि करें।',
  anchorForm: 'आधार पर नाम पढ़ा नहीं जा सका, इसलिए FormSure फ़ॉर्म में लिखे नाम से तुलना करता है।',
  odd: 'केवल आपका आधार अलग है: बाकी ज़्यादातर पर दूसरी स्पेलिंग है। इसे ठीक करने के दो तरीके हैं।',
  option: {
    aadhaar: 'आधार के अनुसार करें',
    form: 'फ़ॉर्म के अनुसार करें',
    majority: 'आधार ठीक करवाएं और बाकी से मिलाएं',
  },
  count: (n) => (n === 1 ? '1 सुधार' : `${n} सुधार`),
  correct: (from, to) => `“${from}” को बदलकर “${to}” करवाएं।`,
  issuedBy: (office) => `जारी करने वाला कार्यालय: ${office}`,
  correctForm: 'इसे MahaDBT फ़ॉर्म पर खुद ठीक करें।',
  review: (documents) => `नाम के पहले अक्षर या अलग क्रम: ${documents}। कॉलेज से पूछें कि यह चलेगा या नहीं।`,
};

/** The name map and the repair plan, in every language. */
export const names: Record<Lang, NamesText> = { en, mr, hi };
