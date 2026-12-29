import type { Lang } from '../types';

/** Shown when the application is for a later year than the one the pack's evidence comes from. */
const en = {
  title: (year: string) => `You are applying for ${year}, and these rules are from an earlier year.`,
  body: (evidenceYear: string) =>
    `FormSure’s evidence comes from ${evidenceYear}. Rules may have changed since then, so confirm with your college before you act on a warning.`,
  evidenceYear: (year: string) => `The evidence for these rules is from academic year ${year}.`,
};

/** The strings of this section; every language must have all of them. */
type YearText = typeof en;

const mr: YearText = {
  title: (year) => `तुम्ही ${year} साठी अर्ज करत आहात, आणि हे नियम आधीच्या वर्षाचे आहेत.`,
  body: (evidenceYear) =>
    `FormSure कडील पुरावा ${evidenceYear} मधील आहे. त्यानंतर नियम बदललेले असू शकतात, म्हणून कोणत्याही इशाऱ्यावर कृती करण्यापूर्वी महाविद्यालयाकडून खात्री करा.`,
  evidenceYear: (year) => `या नियमांचा पुरावा ${year} या शैक्षणिक वर्षातील आहे.`,
};

const hi: YearText = {
  title: (year) => `आप ${year} के लिए आवेदन कर रहे हैं, और ये नियम पिछले वर्ष के हैं।`,
  body: (evidenceYear) =>
    `FormSure के पास ${evidenceYear} का प्रमाण है। उसके बाद नियम बदले हो सकते हैं, इसलिए किसी चेतावनी पर कदम उठाने से पहले अपने कॉलेज से पुष्टि करें।`,
  evidenceYear: (year) => `इन नियमों का प्रमाण शैक्षणिक वर्ष ${year} का है।`,
};

/** Academic-year notices. */
export const year: Record<Lang, YearText> = { en, mr, hi };
