// src/data/seriesProfiles.ts — what the site says about a series besides its models.
//
// The Russian texts and characteristics are those of the shop's printed catalogue (draft of March 2026),
// with mistakes of typing corrected. Uzbek and English are draft translations, see LOCALES_TODO.md.
// A description written in the admin panel (Collections) is shown instead of `lead`.
import type { LocalizedString } from "@/lib/api";
import { getAssortmentConfig, getAssortmentGroupForSeries } from "./catalogueConfig";

/** Characteristics of the catalogue. Names and values are in the locales: seriesPage.facts. */
export interface SeriesFacts {
  /** The decor the series is shown in. */
  color?: LocalizedString;
  grade?: "comfort" | "premium";
  /** Thickness of the desktop, mm. */
  top?: number;
  finish?: "melamine" | "melamineVeneer" | "matt" | "mattGloss";
  frame?: "board" | "metal" | "metalLegs" | "steel";
  back?: "hdf" | "hdfMdf";
  hardware?: "softClose";
  assembly?: "demountable";
}

export interface SeriesProfile {
  slug: string;
  categoryLabel: LocalizedString;
  /** One sentence under the name. */
  lead: LocalizedString;
  /** The rest of the text, by paragraphs. Empty when the catalogue says nothing about the series. */
  about: LocalizedString[];
  facts: SeriesFacts;
  materials: LocalizedString;
  relatedSlugs: string[];
}

const text = (ru: string, uz: string, en: string): LocalizedString => ({ ru, uz, en });

/** The same for every series that has a table in the catalogue. */
const COMMON: SeriesFacts = {
  top: 32,
  hardware: "softClose",
  assembly: "demountable",
};

interface SeriesText {
  lead: LocalizedString;
  about: LocalizedString[];
  facts?: SeriesFacts;
  materials?: LocalizedString;
  related: string[];
}

const TEXTS: Record<string, SeriesText> = {
  ueclid: {
    lead: text(
      "EUCLID — практичное решение для оснащения офисов и корпоративных пространств.",
      "EUCLID — ofis va korporativ makonlarni jihozlash uchun amaliy yechim.",
      "EUCLID is a practical solution for offices and corporate spaces."
    ),
    about: [
      text(
        "Коллекция рассчитана на интенсивную ежедневную эксплуатацию: жёсткие рабочие поверхности обеспечивают стабильность конструкции, а сочетание древесных и однотонных оттенков формирует современный деловой образ.",
        "Kolleksiya kundalik jadal foydalanishga mo'ljallangan: mustahkam ish yuzalari konstruksiya barqarorligini ta'minlaydi, yog'och va bir tusli ranglar uyg'unligi esa zamonaviy ishbilarmon qiyofa yaratadi.",
        "The collection is made for heavy daily use: rigid work surfaces keep the structure stable, and wood tones combined with plain colours give a modern business look."
      ),
      text(
        "Отличительная особенность — трапециевидные опоры и единая архитектура всех элементов.",
        "Ajralib turadigan jihati — trapetsiya shaklidagi tayanchlar va barcha elementlarning yagona arxitekturasi.",
        "Its distinctive features are trapezoid supports and one architecture for every piece."
      ),
      text(
        "Базовое исполнение — ЛДСП и ЛМДФ с износостойким покрытием. По проекту возможны варианты в шпоне или с окрашенными элементами. Размеры и конфигурация могут адаптироваться под проект.",
        "Asosiy ijrosi — yeyilishga chidamli qoplamali LDSP va LMDF. Loyiha bo'yicha shpon yoki bo'yalgan elementli variantlar ham mumkin. O'lcham va konfiguratsiya loyihaga moslashtiriladi.",
        "The basic version is laminated board (LDSP) and MDF with a wear-resistant coating. Veneer or painted elements are possible by project, and sizes and configuration can be adapted to it."
      ),
      text(
        "Рациональный выбор для компаний, которым важны надёжность, единый стиль и управляемая стоимость проекта.",
        "Ishonchlilik, yagona uslub va loyiha narxini boshqarish muhim bo'lgan kompaniyalar uchun oqilona tanlov.",
        "A sensible choice for companies that value reliability, a single style and a controlled project cost."
      ),
    ],
    materials: text(
      "ЛДСП и ЛМДФ с износостойким покрытием, по проекту шпон",
      "Yeyilishga chidamli qoplamali LDSP va LMDF, loyiha bo'yicha shpon",
      "LDSP and MDF with a wear-resistant coating, veneer by project"
    ),
    related: ["alto", "rectangle", "corner"],
  },
  rectangle: {
    lead: text(
      "RECTANGLE — архитектурно выверенная серия мебели для оснащения рабочих пространств.",
      "RECTANGLE — ish makonlarini jihozlash uchun arxitektura jihatidan puxta o'ylangan mebel seriyasi.",
      "RECTANGLE is an architecturally precise furniture series for workspaces."
    ),
    about: [
      text(
        "Конструкция ориентирована на долгосрочную интенсивную эксплуатацию и сохранение стабильной геометрии при ежедневной нагрузке.",
        "Konstruksiya uzoq muddatli jadal foydalanishga va kundalik yuklamada geometriyaning barqaror saqlanishiga mo'ljallangan.",
        "The structure is built for long, intensive use and keeps its geometry under daily load."
      ),
      text(
        "Базовое исполнение — ЛДСП или ЛМДФ, обеспечивающие устойчивость к механическому воздействию и сохранение внешнего вида в процессе эксплуатации.",
        "Asosiy ijrosi — mexanik ta'sirga chidamlilikni va foydalanish davomida tashqi ko'rinishning saqlanishini ta'minlaydigan LDSP yoki LMDF.",
        "The basic version is laminated board (LDSP) or MDF, which resist mechanical impact and keep their appearance in use."
      ),
      text(
        "Сдержанная геометрия и чёткие линии формируют статусный деловой интерьер без визуальной перегруженности.",
        "Vazmin geometriya va aniq chiziqlar ortiqcha yuklanmagan, nufuzli ish interyerini yaratadi.",
        "Restrained geometry and clear lines make a representative business interior without visual clutter."
      ),
      text(
        "Решение для проектов, где приоритетом являются конструктивная надёжность, единый корпоративный стиль и прогнозируемый срок службы.",
        "Konstruksiya ishonchliligi, yagona korporativ uslub va oldindan bilinadigan xizmat muddati ustuvor bo'lgan loyihalar uchun yechim.",
        "For projects where structural reliability, a single corporate style and a predictable service life come first."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Дуб Феррара / Серый", "Ferrara eman / Kulrang", "Ferrara Oak / Grey"),
      grade: "comfort",
      finish: "mattGloss",
      frame: "board",
      back: "hdf",
    },
    related: ["alto", "ueclid", "corner"],
  },
  alto: {
    lead: text(
      "ALTO — кабинетная серия для корпоративных и управленческих пространств. Двухцветное исполнение формирует строгий, современный деловой образ.",
      "ALTO — korporativ va boshqaruv makonlari uchun kabinet seriyasi. Ikki rangli ijro qat'iy, zamonaviy ishbilarmon qiyofa yaratadi.",
      "ALTO is an executive office series for corporate and management spaces. Its two-colour design gives a strict, modern business look."
    ),
    about: [
      text(
        "Конструкция выполнена из ЛДСП/ЛМДФ с износостойким покрытием, утолщённые столешницы обеспечивают жёсткость и стабильность при ежедневной нагрузке. Металлическая фурнитура и регулируемые опоры рассчитаны на длительную эксплуатацию.",
        "Konstruksiya yeyilishga chidamli qoplamali LDSP/LMDFdan tayyorlangan, qalinlashtirilgan stol ustlari kundalik yuklamada mustahkamlik va barqarorlikni ta'minlaydi. Metall furnitura va sozlanadigan tayanchlar uzoq foydalanishga mo'ljallangan.",
        "The structure is laminated board (LDSP) or MDF with a wear-resistant coating; thickened tops stay rigid and stable under daily load. Metal hardware and adjustable feet are made for long use."
      ),
      text(
        "Линейка включает столы, переговорные решения, тумбы и шкафные группы — кабинет комплектуется полностью в едином стиле. Рациональный выбор для компаний, ориентированных на надёжность и контролируемый бюджет.",
        "Liniyaga stollar, muzokara yechimlari, tumbalar va shkaflar kiradi — kabinet to'liq yagona uslubda jihozlanadi. Ishonchlilik va nazorat qilinadigan byudjetni ko'zlagan kompaniyalar uchun oqilona tanlov.",
        "The range includes desks, meeting tables, pedestals and cabinets, so an office can be furnished entirely in one style. A sensible choice for companies that want reliability and a controlled budget."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Дуб Ватан / Венге", "Vatan eman / Venge", "Vatan Oak / Wenge"),
      grade: "comfort",
      finish: "melamine",
      frame: "board",
      back: "hdf",
    },
    related: ["ueclid", "new-line", "metar"],
  },
  corner: {
    lead: text(
      "CORNER — модульная система для оснащения рабочего пространства бизнес-класса.",
      "CORNER — biznes-klass ish makonini jihozlash uchun modulli tizim.",
      "CORNER is a modular system for business-class workspaces."
    ),
    about: [
      text(
        "Конструкция рассчитана на интенсивную ежедневную эксплуатацию и сохранение стабильной геометрии в долгосрочном периоде.",
        "Konstruksiya kundalik jadal foydalanishga va uzoq muddat davomida geometriyaning barqaror saqlanishiga mo'ljallangan.",
        "The structure is made for heavy daily use and keeps its geometry over the long term."
      ),
      text(
        "Столешницы и опоры выполнены из ЛДСП/ЛМДФ увеличенной толщины, фасады дополнены глянцевыми вставками. Кромочная защита усиленного типа повышает устойчивость к износу.",
        "Stol ustlari va tayanchlar oshirilgan qalinlikdagi LDSP/LMDFdan tayyorlangan, fasadlar yaltiroq qo'shimchalar bilan to'ldirilgan. Kuchaytirilgan qirra himoyasi yeyilishga chidamlilikni oshiradi.",
        "Tops and supports are thicker laminated board (LDSP) or MDF, fronts have glossy inserts. Reinforced edging makes them more resistant to wear."
      ),
      text(
        "Отличительная особенность серии — аккуратные соединения под углом 45° и контраст древесной текстуры с глянцевыми элементами.",
        "Seriyaning ajralib turadigan jihati — 45° burchak ostidagi ozoda birikmalar va yog'och teksturasining yaltiroq elementlar bilan kontrasti.",
        "Its distinctive features are neat 45° joints and the contrast of wood grain with glossy elements."
      ),
      text(
        "Коллекция позволяет сформировать целостный управленческий интерьер в единой архитектуре — от рабочего места до зоны переговоров. Подходит для проектов, где важны статус, функциональность и прогнозируемый ресурс эксплуатации.",
        "Kolleksiya ish o'rnidan muzokara zonasigacha yagona arxitekturadagi yaxlit boshqaruv interyerini yaratish imkonini beradi. Nufuz, funksionallik va oldindan bilinadigan xizmat muddati muhim bo'lgan loyihalarga mos.",
        "The collection makes a complete management interior in one architecture, from the desk to the meeting area. It suits projects where status, function and a predictable service life matter."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Орех Салеве / Антрацит", "Saleve yong'oq / Antratsit", "Saleve Walnut / Anthracite"),
      grade: "comfort",
      finish: "melamine",
      frame: "board",
      back: "hdf",
    },
    related: ["alto", "rectangle", "velion"],
  },
  "new-line": {
    lead: text(
      "NEW LINE — серия для корпоративной среды, рассчитанная на интенсивную ежедневную эксплуатацию.",
      "NEW LINE — kundalik jadal foydalanishga mo'ljallangan, korporativ muhit uchun seriya.",
      "NEW LINE is a series for the corporate environment, made for heavy daily use."
    ),
    about: [
      text(
        "Конструкция выполнена из ЛДСП/ЛМДФ с усиленной кромочной защитой, рабочие поверхности сохраняют геометрию при постоянной нагрузке от техники и документации.",
        "Konstruksiya kuchaytirilgan qirra himoyali LDSP/LMDFdan tayyorlangan, ish yuzalari texnika va hujjatlarning doimiy yuklamasida geometriyasini saqlaydi.",
        "The structure is laminated board (LDSP) or MDF with reinforced edging; work surfaces keep their geometry under the constant load of equipment and documents."
      ),
      text(
        "NEW LINE позволяет укомплектовать кабинет и прилегающие рабочие зоны в едином стиле, с возможностью масштабирования под разные площади — от компактных офисов до административных блоков.",
        "NEW LINE kabinet va unga tutash ish zonalarini yagona uslubda jihozlash imkonini beradi, uni ixcham ofislardan ma'muriy bloklargacha turli maydonlarga moslab kengaytirish mumkin.",
        "NEW LINE furnishes an office and the adjoining work areas in one style and scales to different floor areas, from compact offices to administrative blocks."
      ),
      text(
        "Рациональное решение для проектов, где важны практичность, единая архитектура и контролируемый бюджет.",
        "Amaliylik, yagona arxitektura va nazorat qilinadigan byudjet muhim bo'lgan loyihalar uchun oqilona yechim.",
        "A sensible solution for projects where practicality, a single architecture and a controlled budget matter."
      ),
    ],
    materials: text(
      "ЛДСП и ЛМДФ с усиленной кромочной защитой",
      "Kuchaytirilgan qirra himoyali LDSP va LMDF",
      "LDSP and MDF with reinforced edging"
    ),
    related: ["alto", "ueclid", "rectangle"],
  },
  velion: {
    lead: text(
      "VELION — кабинетная серия премиального уровня для управленческих пространств.",
      "VELION — boshqaruv makonlari uchun premium darajadagi kabinet seriyasi.",
      "VELION is a premium office series for management spaces."
    ),
    about: [
      text(
        "Конструкция сочетает ЛДСП и ЛМДФ с современными матовыми покрытиями, обеспечивая устойчивость к ежедневной нагрузке и стабильность геометрии.",
        "Konstruksiya LDSP va LMDFni zamonaviy mat qoplamalar bilan uyg'unlashtiradi, bu kundalik yuklamaga chidamlilik va barqaror geometriyani ta'minlaydi.",
        "The structure combines laminated board (LDSP) and MDF with modern matt coatings: it resists daily load and keeps its geometry."
      ),
      text(
        "Рабочие поверхности увеличенной толщины усилены металлической траверсой, фасады выполняются со шпоном или матовым лаком. Фурнитура с доводчиками обеспечивает плавную и бесшумную работу.",
        "Oshirilgan qalinlikdagi ish yuzalari metall traversa bilan kuchaytirilgan, fasadlar shpon yoki mat lak bilan bajariladi. Dovodchikli furnitura ravon va shovqinsiz ishlaydi.",
        "Thicker work surfaces are reinforced with a metal crossbar; fronts are veneered or finished in matt lacquer. Soft-close hardware works smoothly and silently."
      ),
      text(
        "Серия включает рабочие столы, системы хранения, переговорные решения и шкафы.",
        "Seriyaga ish stollari, saqlash tizimlari, muzokara yechimlari va shkaflar kiradi.",
        "The series includes desks, storage systems, meeting tables and cabinets."
      ),
      text(
        "Решение для проектов, где важны статус, технологичность и долгосрочный ресурс эксплуатации.",
        "Nufuz, texnologiklik va uzoq xizmat muddati muhim bo'lgan loyihalar uchun yechim.",
        "For projects where status, technology and a long service life matter."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Орех Мачетто / Антрацит", "Machetto yong'oq / Antratsit", "Machetto Walnut / Anthracite"),
      grade: "premium",
      finish: "melamineVeneer",
      frame: "board",
      back: "hdfMdf",
    },
    related: ["line", "metar", "corner"],
  },
  line: {
    lead: text(
      "LINE — кабинетная серия премиального уровня с архитектурной геометрией и металлокаркасом U-образной формы.",
      "LINE — arxitektura geometriyasi va U shaklidagi metall karkasga ega premium darajadagi kabinet seriyasi.",
      "LINE is a premium office series with architectural geometry and a U-shaped metal frame."
    ),
    about: [
      text(
        "Конструкция сочетает ЛДСП/ЛМДФ и металлические опоры, формируя современный управленческий интерьер.",
        "Konstruksiya LDSP/LMDF va metall tayanchlarni uyg'unlashtirib, zamonaviy boshqaruv interyerini yaratadi.",
        "The structure combines laminated board (LDSP) or MDF with metal supports for a modern management interior."
      ),
      text(
        "Комбинированные столешницы увеличенной толщины обеспечивают жёсткость конструкции и устойчивость при ежедневной нагрузке. Фасады выполнены из мебельной плиты, механизмы сочетаются с современной фурнитурой.",
        "Oshirilgan qalinlikdagi kombinatsiyalangan stol ustlari kundalik yuklamada konstruksiya mustahkamligi va barqarorligini ta'minlaydi. Fasadlar mebel plitasidan tayyorlangan, mexanizmlar zamonaviy furnitura bilan uyg'unlashgan.",
        "Combined tops of greater thickness keep the structure rigid and stable under daily load. Fronts are furniture board, and the mechanisms are matched with modern hardware."
      ),
      text(
        "Серия ориентирована на проекты, где важны выразительная архитектура мебели, натуральные материалы и долгосрочный ресурс эксплуатации.",
        "Seriya ifodali mebel arxitekturasi, tabiiy materiallar va uzoq xizmat muddati muhim bo'lgan loyihalarga mo'ljallangan.",
        "The series is meant for projects where expressive furniture architecture, natural materials and a long service life matter."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Дуб Седан / Антрацит", "Sedan eman / Antratsit", "Sedan Oak / Anthracite"),
      grade: "premium",
      finish: "melamine",
      frame: "metal",
      back: "hdfMdf",
    },
    related: ["velion", "metar", "genesis"],
  },
  rift: {
    lead: text(
      "RIFT — серия офисной мебели для управленческих и рабочих пространств с единой архитектурой дизайна.",
      "RIFT — yagona dizayn arxitekturasiga ega, boshqaruv va ish makonlari uchun ofis mebeli seriyasi.",
      "RIFT is an office series for management and work areas with one design architecture."
    ),
    about: [
      text(
        "Чёткая геометрия форм и контрастные тёмные оттенки формируют строгий современный деловой интерьер.",
        "Shakllarning aniq geometriyasi va kontrastli to'q ranglar qat'iy zamonaviy ish interyerini yaratadi.",
        "Clear geometry and contrasting dark tones make a strict modern business interior."
      ),
      text(
        "Конструкция выполнена из ЛДСП/ЛМДФ с износостойкой кромкой и металлическим каркасом из профильной трубы, что обеспечивает устойчивость и стабильность при ежедневной эксплуатации. Рабочие столы устанавливаются на регулируемые опоры.",
        "Konstruksiya yeyilishga chidamli qirrali LDSP/LMDF va profil quvuridan yasalgan metall karkasdan iborat, bu kundalik foydalanishda barqarorlikni ta'minlaydi. Ish stollari sozlanadigan tayanchlarga o'rnatiladi.",
        "The structure is laminated board (LDSP) or MDF with wear-resistant edging on a metal frame of profile tube, which keeps it stable in daily use. Desks stand on adjustable feet."
      ),
      text(
        "Коллекция позволяет оформить офис в едином стиле. Подходит для проектов, где важны функциональность, современный внешний вид и долговечность мебели.",
        "Kolleksiya ofisni yagona uslubda jihozlash imkonini beradi. Funksionallik, zamonaviy ko'rinish va mebelning uzoq xizmat qilishi muhim bo'lgan loyihalarga mos.",
        "The collection furnishes an office in one style. It suits projects where function, a modern look and durability matter."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Легно Табак", "Legno Tabak", "Legno Tabak"),
      grade: "premium",
      finish: "melamine",
      frame: "metal",
      back: "hdfMdf",
    },
    related: ["genesis", "drive", "art-vision"],
  },
  genesis: {
    lead: text(
      "GENESIS — кабинетная серия в современной архитектуре Hi-Tech для управленческих пространств.",
      "GENESIS — boshqaruv makonlari uchun zamonaviy Hi-Tech arxitekturasidagi kabinet seriyasi.",
      "GENESIS is an office series in modern Hi-Tech architecture for management spaces."
    ),
    about: [
      text(
        "Чёткая геометрия, трапециевидные металлические опоры и эффект «парящей» столешницы формируют выразительный современный интерьер.",
        "Aniq geometriya, trapetsiya shaklidagi metall tayanchlar va «havoda suzayotgandek» stol usti effekti ifodali zamonaviy interyer yaratadi.",
        "Clear geometry, trapezoid metal supports and the effect of a “floating” top make an expressive modern interior."
      ),
      text(
        "Рабочие поверхности выполнены из ЛМДФ/ЛДСП со скошенным фрезерованным краем, что обеспечивает аккуратную монолитную геометрию без видимой кромки. Металлокаркас повышает жёсткость конструкции и стабильность при ежедневной эксплуатации.",
        "Ish yuzalari qiya frezerlangan chetli LMDF/LDSPdan tayyorlangan, bu ko'rinadigan qirrasiz, ozoda yaxlit geometriyani ta'minlaydi. Metall karkas kundalik foydalanishda konstruksiya mustahkamligi va barqarorligini oshiradi.",
        "Work surfaces are MDF or laminated board (LDSP) with a milled bevelled edge: neat, monolithic geometry with no visible edging. The metal frame adds rigidity and stability in daily use."
      ),
      text(
        "Серия позволяет полностью укомплектовать кабинет и переговорную зону в единой стилистике.",
        "Seriya kabinet va muzokara zonasini yagona uslubda to'liq jihozlash imkonini beradi.",
        "The series furnishes an office and a meeting area completely in one style."
      ),
      text(
        "Решение для проектов, где важны современная архитектура мебели, функциональность и долгосрочная эксплуатация.",
        "Zamonaviy mebel arxitekturasi, funksionallik va uzoq muddat foydalanish muhim bo'lgan loyihalar uchun yechim.",
        "For projects where modern furniture architecture, function and long use matter."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Кава Бежевый", "Kava bej", "Kava Beige"),
      grade: "premium",
      finish: "melamine",
      frame: "metalLegs",
      back: "hdfMdf",
    },
    related: ["art-vision", "drive", "rift"],
  },
  drive: {
    lead: text(
      "DRIVE — серия офисной мебели для комплексного оснащения кабинета руководителя, рабочих мест персонала и переговорных зон.",
      "DRIVE — rahbar kabineti, xodimlar ish o'rinlari va muzokara zonalarini kompleks jihozlash uchun ofis mebeli seriyasi.",
      "DRIVE is an office series that furnishes an executive office, staff workplaces and meeting areas."
    ),
    about: [
      text(
        "Отличительная особенность коллекции — трапециевидные металлические опоры и строгая геометрия столешниц, формирующие современный деловой интерьер.",
        "Kolleksiyaning ajralib turadigan jihati — trapetsiya shaklidagi metall tayanchlar va stol ustlarining qat'iy geometriyasi, ular zamonaviy ish interyerini yaratadi.",
        "Its distinctive features are trapezoid metal supports and the strict geometry of the tops, which make a modern business interior."
      ),
      text(
        "Рабочие поверхности выполнены из мебельной плиты увеличенной толщины и оснащены кабель-выводами для удобной организации проводов. Конструкция предусматривает металлические опоры повышенной жёсткости и регулируемые ножки для устойчивости на любых покрытиях пола.",
        "Ish yuzalari oshirilgan qalinlikdagi mebel plitasidan tayyorlangan va simlarni qulay tartibga solish uchun kabel chiqishlari bilan jihozlangan. Konstruksiyada yuqori mustahkamlikdagi metall tayanchlar va har qanday polda barqaror turadigan sozlanuvchi oyoqchalar ko'zda tutilgan.",
        "Work surfaces are thicker furniture board with cable outlets that keep wires in order. Metal supports of higher rigidity and adjustable feet stand firmly on any floor."
      ),
      text(
        "Серия легко интегрируется с системами хранения и оперативной мебелью, позволяя оформить офис в едином стиле — от кабинета руководителя до open-space зон.",
        "Seriya saqlash tizimlari va operativ mebel bilan oson uyg'unlashadi, ofisni rahbar kabinetidan open-space zonalargacha yagona uslubda jihozlash imkonini beradi.",
        "The series combines easily with storage systems and operational furniture, so an office gets one style, from the executive room to open-space areas."
      ),
    ],
    materials: text(
      "Мебельная плита увеличенной толщины, металлические опоры",
      "Oshirilgan qalinlikdagi mebel plitasi, metall tayanchlar",
      "Thicker furniture board, metal supports"
    ),
    related: ["genesis", "art-vision", "rift"],
  },
  "art-vision": {
    lead: text(
      "ART VISION — современная система офисной мебели для оснащения рабочих зон.",
      "ART VISION — ish zonalarini jihozlash uchun zamonaviy ofis mebeli tizimi.",
      "ART VISION is a modern office furniture system for work areas."
    ),
    about: [
      text(
        "Коллекция построена на модульном принципе и позволяет формировать различные конфигурации пространств.",
        "Kolleksiya modul tamoyili asosida qurilgan va makonning turli konfiguratsiyalarini yaratish imkonini beradi.",
        "The collection is modular and allows different configurations of a space."
      ),
      text(
        "Конструкция выполнена из ЛДСП/ЛМДФ с износостойкой кромкой и установлена на металлические опоры оригинальной геометрической формы.",
        "Konstruksiya yeyilishga chidamli qirrali LDSP/LMDFdan tayyorlangan va o'ziga xos geometrik shakldagi metall tayanchlarga o'rnatilgan.",
        "The structure is laminated board (LDSP) or MDF with wear-resistant edging on metal supports of an original geometric shape."
      ),
      text(
        "Серия включает рабочие столы, бенч-системы, тумбы и решения для кабинета руководителя, что позволяет оформить офис в едином архитектурном стиле.",
        "Seriyaga ish stollari, bench-tizimlar, tumbalar va rahbar kabineti uchun yechimlar kiradi, bu ofisni yagona arxitektura uslubida jihozlash imkonini beradi.",
        "The series includes desks, bench systems, pedestals and solutions for an executive office, so the whole office keeps one architectural style."
      ),
    ],
    facts: {
      ...COMMON,
      color: text("Эвкалипт / Белый", "Evkalipt / Oq", "Eucalyptus / White"),
      grade: "premium",
      finish: "melamine",
      frame: "metalLegs",
      back: "hdfMdf",
    },
    related: ["genesis", "drive", "rift"],
  },
  metar: {
    lead: text(
      "METAR — кабинетная серия для управленческих пространств премиального уровня.",
      "METAR — premium darajadagi boshqaruv makonlari uchun kabinet seriyasi.",
      "METAR is an office series for premium management spaces."
    ),
    about: [
      text(
        "Чёткая архитектура форм и выразительная геометрия создают сильный визуальный акцент и формируют статусный деловой интерьер.",
        "Shakllarning aniq arxitekturasi va ifodali geometriya kuchli vizual urg'u beradi va nufuzli ish interyerini yaratadi.",
        "Clear architecture of forms and expressive geometry create a strong visual accent and a representative business interior."
      ),
      text(
        "Конструкция сочетает МДФ со шпоном ценных пород дерева и металлические элементы, обеспечивая жёсткость конструкции и долгосрочную эксплуатацию. Отличительная деталь коллекции — характерная линия столешницы со встроенным кабель-менеджментом и USB-выходами.",
        "Konstruksiya qimmatbaho yog'och shponli MDF va metall elementlarni uyg'unlashtirib, mustahkamlik va uzoq xizmat qilishni ta'minlaydi. Kolleksiyaning ajralib turadigan detali — o'rnatilgan kabel-menejment va USB chiqishlariga ega stol ustining o'ziga xos chizig'i.",
        "The structure combines MDF veneered with fine woods and metal elements for rigidity and long service. The distinctive detail is the line of the desktop with built-in cable management and USB outlets."
      ),
      text(
        "Серия позволяет организовать кабинет и зону обсуждений в единой архитектуре.",
        "Seriya kabinet va muhokama zonasini yagona arxitekturada tashkil etish imkonini beradi.",
        "The series arranges an office and a discussion area in one architecture."
      ),
      text(
        "Решение для компаний, где важны представительский уровень кабинета, функциональность и узнаваемый дизайн.",
        "Kabinetning nufuzli darajasi, funksionallik va esda qoladigan dizayn muhim bo'lgan kompaniyalar uchun yechim.",
        "For companies that value a representative office, function and a recognisable design."
      ),
    ],
    materials: text(
      "МДФ со шпоном ценных пород дерева, металл",
      "Qimmatbaho yog'och shponli MDF, metall",
      "MDF veneered with fine woods, metal"
    ),
    related: ["velion", "alto", "altagamma"],
  },
  negoziatore: {
    lead: text(
      "NEGOZIATORE — современная модульная коллекция столов для переговоров, сочетающая ЛДСП/ЛМДФ с прочным металлокаркасом.",
      "NEGOZIATORE — LDSP/LMDFni mustahkam metall karkas bilan uyg'unlashtirgan zamonaviy modulli muzokara stollari kolleksiyasi.",
      "NEGOZIATORE is a modern modular collection of meeting tables that combines laminated board (LDSP) or MDF with a strong metal frame."
    ),
    about: [
      text(
        "Столы отличаются минималистичным дизайном, широким выбором цветов и функциональностью, включая встроенные розетки и кабель-менеджмент. Подходят для переговорных любой величины.",
        "Stollar minimalistik dizayni, ranglarning keng tanlovi va funksionalligi bilan ajralib turadi: o'rnatilgan rozetkalar va kabel-menejment bor. Har qanday kattalikdagi muzokara xonalariga mos.",
        "The tables have a minimalist design, a wide choice of colours, built-in sockets and cable management. They suit meeting rooms of any size."
      ),
    ],
    facts: { top: 32, finish: "matt", frame: "steel" },
    related: ["vesta", "altagamma", "goliath"],
  },
};

/** The board of every series that has a table of characteristics in the catalogue. */
const BOARD = text("ЛДСП или ЛМДФ, 16 и 32 мм", "LDSP yoki LMDF, 16 va 32 mm", "LDSP or MDF, 16 and 32 mm");

/** Series of tables for meetings. The catalogue has one description for all of them. */
const MEETING_LABEL = text("Столы для переговоров", "Muzokara stollari", "Conference tables");
const MEETING_LEAD = text(
  "Столы для переговоров рассчитаны на ежедневную корпоративную нагрузку и длительное использование в офисных и общественных пространствах.",
  "Muzokara stollari kundalik korporativ yuklamaga hamda ofis va jamoat makonlarida uzoq muddat foydalanishga mo'ljallangan.",
  "The meeting tables are made for the daily load of a company and for long use in offices and public spaces."
);
const NOT_TABLES = ["lounge", "parametrium"];

/** What is known about any model of the shop. */
const ANY_MATERIALS = text(
  "ЛДСП 16 или 32 мм, ЛМДФ или МДФ, металлокаркас: зависит от модели",
  "LDSP 16 yoki 32 mm, LMDF yoki MDF, metall karkas: modelga qarab",
  "LDSP 16 or 32 mm, MDF, metal frame: depends on the model"
);

export function getSeriesProfile(slug?: string): SeriesProfile | undefined {
  if (!slug) return undefined;
  const group = getAssortmentConfig(getAssortmentGroupForSeries(slug));
  const own = TEXTS[slug];
  const meeting = group.id === "conference-reception" && !NOT_TABLES.includes(slug);
  return {
    slug,
    categoryLabel: meeting ? MEETING_LABEL : group.name,
    lead: own?.lead ?? (meeting ? MEETING_LEAD : group.description),
    about: own?.about ?? [],
    facts: own?.facts ?? {},
    materials: own ? (own.materials ?? BOARD) : ANY_MATERIALS,
    relatedSlugs: own?.related ?? group.seriesIds.filter((s) => s !== slug).slice(0, 3),
  };
}
