import type { Lang } from '../types';

/** The upload screen: slots, form details, consent and privacy. */
const en = {
  title: 'Upload your documents',
  intro: 'One file per slot, exactly as you will upload it on MahaDBT.',
  sample: 'Sample applicant: Aarav Patil.',
  back: 'Back',
  run: 'Run FormSure check',
  noFile: 'No file chosen',
  uploaded: 'Uploaded',
  choose: 'Choose file',
  replace: 'Replace file',
  forSlot: (slot: string) => `for ${slot}`,
  retry: 'Retry this file',
  entered: 'As entered on MahaDBT',
  enteredIntro: 'FormSure compares these with every document.',
  fullName: 'Full name',
  dateOfBirth: 'Date of birth',
  category: 'Category',
  consent: 'Your documents are sent to Google Gemini via Firebase only to read them. Nothing is stored.',
  privacyTitle: 'Before you agree:',
  privacy:
    'Everything visible in a file is sent, except what you cover. An Aadhaar image opens an editor so you can cover the number and QR code first. PDFs cannot be covered here and are sent whole. Any 12-digit number FormSure shows back is masked as XXXX XXXX 1234.',
  unavailable: 'Live reading unavailable, try the sample applicant',
  missing: 'To run the check, add:',
  needs: { name: 'your full name', dob: 'your date of birth', file: 'at least one file', consent: 'your consent' },
};

/** The strings of this section; every language must have all of them. */
type UploadText = typeof en;

const mr: UploadText = {
  title: 'तुमची कागदपत्रे अपलोड करा',
  intro: 'प्रत्येक जागी एकच फाइल, MahaDBT वर अपलोड कराल अगदी तशीच.',
  sample: 'नमुना अर्जदार: आरव पाटील.',
  back: 'मागे',
  run: 'FormSure तपासणी सुरू करा',
  noFile: 'फाइल निवडलेली नाही',
  uploaded: 'अपलोड झाले',
  choose: 'फाइल निवडा',
  replace: 'फाइल बदला',
  forSlot: (slot) => `${slot} साठी`,
  retry: 'ही फाइल पुन्हा वाचा',
  entered: 'MahaDBT वर भरल्याप्रमाणे',
  enteredIntro: 'FormSure ही माहिती प्रत्येक कागदपत्राशी तपासते.',
  fullName: 'पूर्ण नाव',
  dateOfBirth: 'जन्मतारीख',
  category: 'प्रवर्ग',
  consent: 'तुमची कागदपत्रे फक्त वाचण्यासाठी Firebase मार्फत Google Gemini कडे पाठवली जातात. FormSure काहीही साठवत नाही.',
  privacyTitle: 'संमती देण्यापूर्वी:',
  privacy:
    'तुम्ही झाकलेला भाग सोडून फाइलमध्ये दिसणारे सर्व काही पाठवले जाते. आधारची प्रतिमा निवडल्यावर क्रमांक आणि QR कोड आधी झाकण्यासाठी एडिटर उघडतो. PDF इथे झाकता येत नाही आणि ती पूर्ण पाठवली जाते. FormSure दाखवत असलेला कोणताही १२ अंकी क्रमांक XXXX XXXX 1234 असा झाकलेला असतो.',
  unavailable: 'थेट वाचन सध्या उपलब्ध नाही, नमुना अर्जदार वापरून पाहा',
  missing: 'तपासणी सुरू करण्यासाठी हे भरा:',
  needs: { name: 'तुमचे पूर्ण नाव', dob: 'तुमची जन्मतारीख', file: 'किमान एक फाइल', consent: 'तुमची संमती' },
};

const hi: UploadText = {
  title: 'अपने दस्तावेज़ अपलोड करें',
  intro: 'हर जगह एक ही फ़ाइल, ठीक वैसी जैसी आप MahaDBT पर अपलोड करेंगे।',
  sample: 'नमूना आवेदक: आरव पाटील।',
  back: 'पीछे',
  run: 'FormSure जांच शुरू करें',
  noFile: 'कोई फ़ाइल नहीं चुनी गई',
  uploaded: 'अपलोड हो गया',
  choose: 'फ़ाइल चुनें',
  replace: 'फ़ाइल बदलें',
  forSlot: (slot) => `${slot} के लिए`,
  retry: 'यह फ़ाइल फिर से पढ़ें',
  entered: 'जैसा MahaDBT पर भरा है',
  enteredIntro: 'FormSure इसे हर दस्तावेज़ से मिलाता है।',
  fullName: 'पूरा नाम',
  dateOfBirth: 'जन्मतिथि',
  category: 'श्रेणी',
  consent: 'आपके दस्तावेज़ केवल पढ़ने के लिए Firebase के ज़रिए Google Gemini को भेजे जाते हैं। FormSure कुछ भी नहीं सहेजता।',
  privacyTitle: 'सहमति देने से पहले:',
  privacy:
    'आपके ढके हुए हिस्से को छोड़कर फ़ाइल में दिखने वाली हर चीज़ भेजी जाती है। आधार की छवि चुनने पर नंबर और QR कोड पहले ढकने के लिए एडिटर खुलता है। PDF को यहां ढका नहीं जा सकता और वह पूरी भेजी जाती है। FormSure जो भी 12 अंकों का नंबर दिखाता है, वह XXXX XXXX 1234 के रूप में ढका होता है।',
  unavailable: 'लाइव पढ़ना अभी उपलब्ध नहीं है, नमूना आवेदक आज़माएं',
  missing: 'जांच शुरू करने के लिए यह भरें:',
  needs: { name: 'अपना पूरा नाम', dob: 'अपनी जन्मतिथि', file: 'कम से कम एक फ़ाइल', consent: 'अपनी सहमति' },
};

/** The upload screen, in every language. */
export const upload: Record<Lang, UploadText> = { en, mr, hi };
