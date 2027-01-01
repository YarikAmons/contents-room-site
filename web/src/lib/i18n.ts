export type Lang = 'uk' | 'en';
export const LANGS: Lang[] = ['uk', 'en'];
export const homePath = (lang: Lang) => (lang === 'en' ? '/en/' : '/');
export const privacyPath = (lang: Lang) => (lang === 'en' ? '/en/privacy/' : '/privacy/');

// Категорії зберігаються українською, назви для англійської версії — тут
const categories: Record<string, string> = { 'Упаковка': 'Packaging', 'Предметка': 'Product shots', 'Відео': 'Video' };
export const categoryLabel = (c: string, lang: Lang) => (lang === 'en' ? categories[c] || c : c);

export const ui = {
  uk: {
    theme: 'Світла / темна тема', menu: 'Основне меню', works: 'Проєкти', services: 'Послуги', about: 'Про мене', contact: 'Контакти',
    seeWorks: 'Дивитись проєкти →', order: 'Замовити', showreel: 'Шоурил', filter: 'Фільтр за типом', all: 'Усі',
    orderPkg: (n: string) => `Замовити «${n}»`, top: 'Нагору ↑', privacy: 'Політика конфіденційності', consent: 'Надсилаючи заявку, ви погоджуєтеся з', consentLink: 'політикою конфіденційності', photo: 'Фото',
    carousel: 'карусель', slide: 'слайд', of: 'з', prev: 'Попередній слайд', next: 'Наступний слайд', watch: 'Дивитись відео ↗',
    calc: {
      title: 'Порахуйте вартість', photo: 'Фото', video: 'Відео до 15 с', perPhoto: 'за фото', perVideo: 'за ролик',
      less: 'Менше', more: 'Більше', total: 'Орієнтовна вартість', order: 'Замовити цей набір',
      note: 'Ціна відео залежить від складності й тривалості. Точну суму назву після короткого брифу.',
      save: 'Зі знижкою ви економите {sum}.', addVideo: 'Додайте відео, і кожне фото коштуватиме {sum}.',
      addPhoto: 'Додайте фото або ще одне відео, і ролик коштуватиме {sum}.', empty: 'Оберіть кількість фото або відео.',
      one: { photo: 'фото', video: 'відео до 15 с' }, many: { photo: 'фото', video: 'відео до 15 с' },
    },
    f: {
      title: 'Замовити', close: 'Закрити', pkg: 'Пакет', other: 'Інше / ще не знаю', name: 'Ваше ім’я',
      contact: 'Як з вами зв’язатися', contactPh: 'Телефон, Telegram або Instagram', msg: 'Про продукт і задачу',
      msgPh: 'Що за продукт, для чого потрібен контент, терміни', send: 'Надіслати заявку', alt: 'Або напишіть напряму:',
      need: 'Вкажіть ім’я та контакт, щоб Юля могла відповісти.', sending: 'Надсилаю…',
      ok: 'Дякую! Заявку отримано, Юля напише вам найближчим часом.', err: 'Не вдалося надіслати. Напишіть, будь ласка, в Instagram за посиланням нижче.',
    },
    nf: { title: 'Сторінку не знайдено', text: 'Такої сторінки немає.', home: 'На головну' },
  },
  en: {
    theme: 'Light / dark theme', menu: 'Main menu', works: 'Projects', services: 'Services', about: 'About', contact: 'Contact',
    seeWorks: 'See projects →', order: 'Order', showreel: 'Showreel', filter: 'Filter by type', all: 'All',
    orderPkg: (n: string) => `Order “${n}”`, top: 'Back to top ↑', privacy: 'Privacy policy', consent: 'By sending a request you agree to the', consentLink: 'privacy policy', photo: 'Photo',
    carousel: 'carousel', slide: 'slide', of: 'of', prev: 'Previous slide', next: 'Next slide', watch: 'Watch video ↗',
    calc: {
      title: 'Estimate your order', photo: 'Photos', video: 'Videos up to 15 s', perPhoto: 'per photo', perVideo: 'per video',
      less: 'Fewer', more: 'More', total: 'Estimated cost', order: 'Order this set',
      note: 'Video cost depends on complexity and length. I’ll give you an exact quote after a short brief.',
      save: 'You save {sum} with the discount.', addVideo: 'Add a video and each photo will cost {sum}.',
      addPhoto: 'Add a photo or another video and each video will cost {sum}.', empty: 'Choose how many photos or videos you need.',
      one: { photo: 'photo', video: 'video up to 15 s' }, many: { photo: 'photos', video: 'videos up to 15 s' },
    },
    f: {
      title: 'Order', close: 'Close', pkg: 'Package', other: 'Other / not sure yet', name: 'Your name',
      contact: 'How to reach you', contactPh: 'Phone, Telegram or Instagram', msg: 'About your product and task',
      msgPh: 'What the product is, what the content is for, deadlines', send: 'Send request', alt: 'Or message me directly:',
      need: 'Please add your name and contact so Yulia can reply.', sending: 'Sending…',
      ok: 'Thank you! Your request is in, Yulia will get back to you soon.', err: 'Couldn’t send it. Please message me on Instagram using the link below.',
    },
    nf: { title: 'Page not found', text: 'This page doesn’t exist.', home: 'Back home' },
  },
} as const;
export type UI = (typeof ui)['uk'];
