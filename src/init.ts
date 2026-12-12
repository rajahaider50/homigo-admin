// Creates any missing database nodes after the admin signs in. Never overwrites existing values.
import {get, ref, update} from 'firebase/database';
import {db} from './firebase';

const city = (en: string, ur: string) => ({en, ur});
const spec = (en: string, ur: string, profession: string, icon: string) => ({en, ur, profession, icon});

export const DEFAULTS: Record<string, Record<string, unknown>> = {
  'settings/app': {
    demoMode: true,
    demoPhones: ['+923001234567', '+923017654321', '+923021112223'],
    allowEarlyComplete: true,
    defaultLanguage: 'en',
    emergencyNumber: '1122',
    disclaimerEn: 'HOMIGO CARE is a school prototype for a pitching competition. It is NOT a real medical service and does NOT provide real medical advice. For real health issues, please consult a licensed doctor.',
    disclaimerUr: 'ہوم گو کیئر ایک اسکول پروٹوٹائپ ہے جو پچنگ مقابلے کے لیے بنایا گیا ہے۔ یہ کوئی حقیقی طبی سروس نہیں ہے اور حقیقی طبی مشورہ فراہم نہیں کرتا۔ صحت کے حقیقی مسائل کے لیے براہِ کرم مستند ڈاکٹر سے رجوع کریں۔',
  },
  'config/cities': {
    lahore: city('Lahore', 'لاہور'),
    karachi: city('Karachi', 'کراچی'),
    islamabad: city('Islamabad', 'اسلام آباد'),
    rawalpindi: city('Rawalpindi', 'راولپنڈی'),
  },
  'config/specialties': {
    general_physician: spec('General Physician', 'جنرل فزیشن', 'Doctor', 'stethoscope'),
    pediatrician: spec('Pediatrician', 'ماہرِ اطفال', 'Doctor', 'baby'),
    cardiologist: spec('Cardiologist', 'ماہرِ امراضِ قلب', 'Doctor', 'heart-pulse'),
    dermatologist: spec('Dermatologist', 'ماہرِ جلد', 'Doctor', 'scan-face'),
    gynecologist: spec('Gynecologist', 'ماہرِ امراضِ نسواں', 'Doctor', 'flower-2'),
    orthopedic: spec('Orthopedic', 'ماہرِ ہڈی و جوڑ', 'Doctor', 'bone'),
    general_nurse: spec('General Nurse', 'جنرل نرس', 'Nurse', 'hand-heart'),
    home_care_nurse: spec('Home Care Nurse', 'ہوم کیئر نرس', 'Nurse', 'hand-heart'),
    icu_nurse: spec('ICU Nurse', 'آئی سی یو نرس', 'Nurse', 'hand-heart'),
    elderly_care_nurse: spec('Elderly Care Nurse', 'بزرگوں کی نرس', 'Nurse', 'hand-heart'),
    sports_physio: spec('Sports Physio', 'اسپورٹس فزیو', 'Physiotherapist', 'activity'),
    neuro_physio: spec('Neuro Physio', 'نیورو فزیو', 'Physiotherapist', 'activity'),
    ortho_physio: spec('Ortho Physio', 'آرتھو فزیو', 'Physiotherapist', 'activity'),
    geriatric_physio: spec('Geriatric Physio', 'بزرگوں کے فزیو', 'Physiotherapist', 'activity'),
    midwife: spec('Midwife', 'دائی', 'Midwife', 'baby'),
    home_care_assistant: spec('Home Care Assistant', 'ہوم کیئر اسسٹنٹ', 'Home Care Assistant', 'house'),
    lab_assistant: spec('Lab Assistant', 'لیب اسسٹنٹ', 'Other', 'user-round'),
  },
};

export async function ensureDatabase(): Promise<void> {
  for (const [path, defaults] of Object.entries(DEFAULTS)) {
    const current = ((await get(ref(db, path))).val() || {}) as Record<string, unknown>;
    const missing = Object.fromEntries(Object.entries(defaults).filter(([key]) => current[key] === undefined));
    if (Object.keys(missing).length) await update(ref(db, path), missing);
  }
}
