// Non-price offer facts shared by the site copy. Prices are never shown; customers get a written quote.
import { PHONE_URL } from './constants.js'

// Approved one-phone wording (brochure campaign).
export const PHONES_NOTE = {
  en: 'One IP phone included. Add more compatible phones and connect your team with internal extensions. Additional phones are not included.',
  ar: 'يشمل العرض هاتف IP واحدًا، مع إمكانية إضافة هواتف متوافقة أخرى وربط موظفي الشركة بتحويلات داخلية. الهواتف الإضافية غير مشمولة بالعرض.',
}

export const phoneHref = () => PHONE_URL
