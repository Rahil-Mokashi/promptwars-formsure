import type { Lang } from '../types';

/** The ready screen and the printable sheet for the college desk. */
const en = {
  ready: 'Pre-check complete',
  green: (n: number, total: number) => `${n} of ${total} checks are green.`,
  skipped: (n: number) =>
    n === 1
      ? '1 rule was not evaluated: its sources conflict or it does not apply.'
      : `${n} rules were not evaluated: their sources conflict or they do not apply.`,
  every: 'Every check',
  open: 'Download checklist for college desk',
  calendar: 'Add deadline to Google Calendar',
  final: 'Final approval is always decided by MahaDBT and your college.',
  again: 'Check another application',
  title: 'Checklist for college desk',
  sheet: (name: string) => `FormSure checklist · ${name}`,
  applicant: 'Applicant',
  category: 'Category',
  dob: 'Date of birth',
  year: 'Academic year',
  readiness: 'Readiness',
  checks: 'Checks',
  advisory: 'advisory, not scored',
  names: 'Name on each document',
  corrections: 'Corrections to make',
  noCorrections: 'None. Every name that could be read agrees.',
  desk: 'Checked at the college desk by',
  date: 'Date',
  print: 'Print or save as PDF',
  text: 'Download as text',
  close: 'Close',
};

/** The strings of this section; every language must have all of them. */
type DeskText = typeof en;

const mr: DeskText = {
  ready: 'पूर्वतपासणी पूर्ण',
  green: (n, total) => `${total} पैकी ${n} तपासण्या बरोबर आहेत.`,
  skipped: (n) =>
    n === 1
      ? '१ नियम तपासला नाही: त्याचे स्रोत जुळत नाहीत किंवा तो लागू नाही.'
      : `${n} नियम तपासले नाहीत: त्यांचे स्रोत जुळत नाहीत किंवा ते लागू नाहीत.`,
  every: 'सर्व तपासण्या',
  open: 'महाविद्यालयासाठी तपासणी यादी डाउनलोड करा',
  calendar: 'अंतिम तारीख Google Calendar मध्ये जोडा',
  final: 'अंतिम मंजुरी नेहमी MahaDBT आणि तुमचे महाविद्यालयच देते.',
  again: 'दुसरा अर्ज तपासा',
  title: 'महाविद्यालयासाठी तपासणी यादी',
  sheet: (name) => `FormSure तपासणी यादी · ${name}`,
  applicant: 'अर्जदार',
  category: 'प्रवर्ग',
  dob: 'जन्मतारीख',
  year: 'शैक्षणिक वर्ष',
  readiness: 'तयारी',
  checks: 'तपासण्या',
  advisory: 'सूचना, गुणात धरलेली नाही',
  names: 'प्रत्येक कागदपत्रावरील नाव',
  corrections: 'करायच्या दुरुस्त्या',
  noCorrections: 'काही नाही. वाचता आलेली सर्व नावे जुळतात.',
  desk: 'महाविद्यालयात तपासणारे',
  date: 'दिनांक',
  print: 'प्रिंट करा किंवा PDF म्हणून जतन करा',
  text: 'मजकूर म्हणून डाउनलोड करा',
  close: 'बंद करा',
};

const hi: DeskText = {
  ready: 'पूर्व-जांच पूरी',
  green: (n, total) => `${total} में से ${n} जांच ठीक हैं।`,
  skipped: (n) =>
    n === 1
      ? '1 नियम जांचा नहीं गया: उसके स्रोत मेल नहीं खाते या वह लागू नहीं है।'
      : `${n} नियम जांचे नहीं गए: उनके स्रोत मेल नहीं खाते या वे लागू नहीं हैं।`,
  every: 'सभी जांच',
  open: 'कॉलेज डेस्क के लिए सूची डाउनलोड करें',
  calendar: 'अंतिम तारीख Google Calendar में जोड़ें',
  final: 'अंतिम मंज़ूरी हमेशा MahaDBT और आपका कॉलेज ही देता है।',
  again: 'दूसरा आवेदन जांचें',
  title: 'कॉलेज डेस्क के लिए जांच सूची',
  sheet: (name) => `FormSure जांच सूची · ${name}`,
  applicant: 'आवेदक',
  category: 'श्रेणी',
  dob: 'जन्मतिथि',
  year: 'शैक्षणिक वर्ष',
  readiness: 'तैयारी',
  checks: 'जांच',
  advisory: 'सलाह, स्कोर में नहीं गिनी गई',
  names: 'हर दस्तावेज़ पर नाम',
  corrections: 'क्या सुधार करने हैं',
  noCorrections: 'कुछ नहीं। जो नाम पढ़े जा सके, वे सब मेल खाते हैं।',
  desk: 'कॉलेज डेस्क पर जांचने वाले',
  date: 'दिनांक',
  print: 'प्रिंट करें या PDF के रूप में सहेजें',
  text: 'टेक्स्ट के रूप में डाउनलोड करें',
  close: 'बंद करें',
};

/** The ready screen and the desk sheet, in every language. */
export const desk: Record<Lang, DeskText> = { en, mr, hi };
