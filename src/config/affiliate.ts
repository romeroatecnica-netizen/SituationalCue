import type { LangCode } from '../types/course';

export const AMAZON_AFFILIATE_TAG = 'bastelar-21';
export const AMAZON_ES_ORIGIN = 'https://www.amazon.es';

/**
 * Forces every Amazon link onto https://www.amazon.es with tag=bastelar-21.
 * Accepts either a search query string or a relative/absolute Amazon URL.
 */
export function buildAmazonEsUrl(queryOrUrl: string): string {
  const trimmed = queryOrUrl.trim();
  let url: URL;

  if (/^https?:\/\//i.test(trimmed)) {
    const parsed = new URL(trimmed);
    url = new URL(parsed.pathname + parsed.search, AMAZON_ES_ORIGIN);
  } else if (trimmed.startsWith('/')) {
    url = new URL(trimmed, AMAZON_ES_ORIGIN);
  } else {
    url = new URL('/s', AMAZON_ES_ORIGIN);
    url.searchParams.set('k', trimmed);
  }

  url.searchParams.set('tag', AMAZON_AFFILIATE_TAG);
  return url.toString();
}

export interface AffiliateProductItem {
  id: string;
  visualType: 'headphones' | 'book' | 'pocket-guide' | 'flashcards';
  badge: string;
  priceRange: string;
  searchQuery: string;
  titles: Record<LangCode, string>;
  descriptions: Record<LangCode, string>;
}

export const AFFILIATE_PRODUCTS: AffiliateProductItem[] = [
  {
    id: 'anc-headphones',
    visualType: 'headphones',
    badge: 'Top Seller · Audio',
    priceRange: '€39 – €69',
    searchQuery: 'auriculares inalambricos bluetooth microfono cancelacion ruido',
    titles: {
      en: 'Wireless Headphones with Mic (ANC)',
      es: 'Auriculares inalámbricos con micrófono ANC',
      fr: 'Écouteurs / Casque sans fil avec micro ANC',
      de: 'Kabellose Kopfhörer mit Mikrofon (ANC)',
      pt: 'Auscultadores sem fios com microfone ANC',
      ar: 'سماعات لاسلكية مع ميكروفون وعزل ضوضاء',
      hi: 'माइक और ANC वाले वायरलेस हेडफ़ोन',
      ru: 'Беспроводные наушники с микрофоном ANC',
      zh: '带麦克风的无线降噪耳机',
      ja: 'マイク付きワイヤレスノイズキャンセリングイヤホン',
    },
    descriptions: {
      en: 'Clear call audio for mock job interviews, YouTube shadowing, and remote work meetings.',
      es: 'Audio nítido para entrevistas online, shadowing con YouTube y reuniones en inglés.',
      fr: 'Audio clair pour entretiens, shadowing YouTube et réunions professionnelles.',
      de: 'Klarer Klang für Online-Vorstellungsgespräche, YouTube-Listening und Arbeitscalls.',
      pt: 'Áudio nítido para entrevistas, prática de listening no YouTube e reuniões.',
      ar: 'صوت واضح لمقابلات العمل والتدريب عبر يوتيوب والاجتماعات.',
      hi: 'इंटरव्यू अभ्यास, YouTube सुनने और वर्क मीटिंग के लिए स्पष्ट ऑडियो।',
      ru: 'Чёткий звук для собеседований, практики аудирования и рабочих созвонов.',
      zh: '适合模拟面试、YouTube 听力跟读与远程办公会议的高清通话耳机。',
      ja: '英語面接、YouTubeシャドーイング、オンライン会議に最適なクリア音質。',
    },
  },
  {
    id: 'english-conversation-book',
    visualType: 'book',
    badge: 'Bestseller · Books',
    priceRange: '€16 – €24',
    searchQuery: 'libro ingles conversacional entrevistas expresiones reales',
    titles: {
      en: 'Conversational & Business English Guide',
      es: 'Libros de inglés conversacional y entrevistas',
      fr: 'Livres d’anglais conversationnel et entretiens',
      de: 'Bücher für Alltags- & Business-Englisch',
      pt: 'Livros de inglês conversacional e entrevistas',
      ar: 'كتب المحادثة الإنجليزية ومقابلات العمل',
      hi: 'वार्तालाप और इंटरव्यू अंग्रेज़ी पुस्तकें',
      ru: 'Книги по разговорному и деловому английскому',
      zh: '英语口语与求职面试实用图书',
      ja: '実践英会話・英語面接ガイドブック',
    },
    descriptions: {
      en: 'Structured dialogues, phrasal verbs, and interview frameworks for rapid offline review.',
      es: 'Diálogos reales, phrasal verbs y respuestas de entrevista para repasar sin pantallas.',
      fr: 'Dialogues authentiques, verbes à particule et trames d’entretien hors ligne.',
      de: 'Authentische Dialoge, Redewendungen und Interview-Leitfäden zum Nachschlagen.',
      pt: 'Diálogos reais, expressões idiomáticas e guias de entrevista offline.',
      ar: 'حوارات واقعية وتعبيرات يومية وهياكل مقابلات للمراجعة الورقية.',
      hi: 'ऑफ़लाइन अभ्यास के लिए वास्तविक संवाद, फ्रेज़ल वर्ब और इंटरव्यू गाइड।',
      ru: 'Живые диалоги, фразовые глаголы и шаблоны ответов для собеседований.',
      zh: '地道情景对话、短语动词与面试表达，适合随时翻阅巩固。',
      ja: '実践的な会話表現、句動詞、面接対策フレーズをオフラインで復習。',
    },
  },
  {
    id: 'pocket-travel-phrasebook',
    visualType: 'pocket-guide',
    badge: 'Travel Essential',
    priceRange: '€9 – €15',
    searchQuery: 'guia conversacion ingles viaje diccionario bolsillo',
    titles: {
      en: 'Pocket Travel Phrasebook & Dictionary',
      es: 'Guía de viaje y diccionario de bolsillo inglés',
      fr: 'Guide de conversation voyage & dictionnaire poche',
      de: 'Taschen-Sprachführer Englisch für Reisen',
      pt: 'Guia de conversação de viagem e dicionário de bolso',
      ar: 'دليل محادثة السفر وقاموس جيب إنجليزي',
      hi: 'पॉकेट ट्रैवल इंग्लिश फ्रेज़बुक और डिक्शनरी',
      ru: 'Карманный разговорник и словарь для путешествий',
      zh: '便携旅游英语会话手册与袖珍词典',
      ja: 'ポケット旅行英会話フレーズ集＆ミニ辞典',
    },
    descriptions: {
      en: 'Zero-battery backup for airports, hotels, pharmacies, and city errands abroad.',
      es: 'Respaldo sin batería para aeropuertos, hoteles, farmacias y gestiones en el extranjero.',
      fr: 'Secours sans batterie pour aéroports, hôtels, pharmacies et démarches.',
      de: 'Immer griffbereit am Flughafen, im Hotel, in der Apotheke und im Alltag.',
      pt: 'Apoio sem bateria para aeroportos, hotéis, farmácias e recados no estrangeiro.',
      ar: 'مرجع سريع بدون بطارية للمطارات والفنادق والصيدليات.',
      hi: 'एयरपोर्ट, होटल, फ़ार्मेसी और विदेश में रोज़मर्रा के कामों के लिए पॉकेट गाइड।',
      ru: 'Надёжный бумажный помощник в аэропорту, отеле, аптеке и за границей.',
      zh: '机场、酒店、药房与海外日常出行无需电量的随身会话手册。',
      ja: '空港、ホテル、薬局、海外の手続きで電池切れを気にせず使える携帯版。',
    },
  },
  {
    id: 'vocab-flashcards-notebook',
    visualType: 'flashcards',
    badge: 'Study Kit',
    priceRange: '€10 – €17',
    searchQuery: 'cuaderno vocabulario fichas estudio flash cards idiomas',
    titles: {
      en: 'Vocabulary Notebook & Study Flashcards',
      es: 'Cuaderno de vocabulario y fichas de estudio',
      fr: 'Carnet de vocabulaire et fiches de révision',
      de: 'Vokabelheft & Lernkarten-Set',
      pt: 'Caderno de vocabulário e cartões de estudo',
      ar: 'دفتر مفردات وبطاقات مراجعة للدراسة',
      hi: 'शब्दावली नोटबुक और अध्ययन फ्लैशकार्ड',
      ru: 'Тетрадь для слов и карточки для запоминания',
      zh: '英语词汇笔记本与记忆闪卡套装',
      ja: '語彙ノート＆暗記用フラッシュカードセット',
    },
    descriptions: {
      en: 'Write down key situational cues and review high-frequency phrases with active recall.',
      es: 'Anota tus frases clave y repasa expresiones por situación con recuerdo activo.',
      fr: 'Notez vos expressions clés par situation et révisez par rappel actif.',
      de: 'Notiere situative Schlüsselphrasen und übe sie gezielt mit Lernkarten.',
      pt: 'Registe expressões-chave por situação e reveja com repetição ativa.',
      ar: 'دوّن العبارات الأساسية حسب الموقف وراجعها بالاسترجاع النشط.',
      hi: 'स्थिति के अनुसार मुख्य वाक्यांश लिखें और सक्रिय स्मरण से अभ्यास करें।',
      ru: 'Записывайте ключевые фразы по ситуациям и закрепляйте их карточками.',
      zh: '按场景记录高频地道表达，配合主动回忆高效巩固口语。',
      ja: '場面別の重要フレーズを書き留め、アクティブリコールで定着。',
    },
  },
];
