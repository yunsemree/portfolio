import { T } from './lang';

// Sitedeki bütün metinler burada. Kaynak: yunus-emre-teke-cv-tr/en.pdf

export const me = {
  name: 'Yunus Emre Teke',
  email: 'yeteke68@gmail.com',
  github: 'https://github.com/yunsemree',
  linkedin: 'https://www.linkedin.com/in/yunus-emre-teke-56b454168',
};

export const ui = {
  intro: {
    tr: 'Backend geliştiriciyim. C# ve .NET ile ölçeklenebilir, güvenli, multitenant ve olay güdümlü sistemler inşa ediyorum. Modüler monolitten mikroservise, veritabanı tasarımından canlıya almaya kadar.',
    en: 'I’m a backend developer. I build scalable, secure, multi-tenant and event-driven systems with C# and .NET, from modular monoliths to microservices, from database design to production.',
  },
  write: { tr: 'Bana yaz', en: 'Write to me' },
  toLight: { tr: 'Açık temaya geç', en: 'Switch to light theme' },
  toDark: { tr: 'Koyu temaya geç', en: 'Switch to dark theme' },
  hintSmall: { tr: 'Haritayı yana kaydır', en: 'Scroll the map sideways' },
  hint: { tr: 'Noktaları çek, telleri oynat', en: 'Pull the nodes, pluck the lines' },
  place: { tr: 'Ümraniye, İstanbul', en: 'Ümraniye, Istanbul' },
  statement: { tr: 'İşin görünmeyen tarafını yazıyorum.', en: 'I write the part you don’t see.' },
  statementBody: {
    tr: '2022’den beri ön muhasebe, e-Fatura, ödeme, kargo, e-ticaret ve depo yönetimi projelerinde çalışıyorum. Yeni özellik geliştirmenin yanında performans ve güvenlikle uğraşıyorum. AI kodlama araçlarını da günlük işimde kullanıyorum.',
    en: 'Since 2022 I’ve worked on pre-accounting, e-invoicing, payment, cargo, e-commerce and warehouse projects, on new features as well as performance and security. AI coding tools are part of my daily work too.',
  },
  work: { tr: 'Kendi projelerim', en: 'My own projects' },
  workNote: {
    tr: 'AI kodlama araçlarıyla birlikte geliştirdiğim kişisel projeler.',
    en: 'Personal projects, built together with AI coding tools.',
  },
  jobs: { tr: 'Nerede çalıştım', en: 'Where I’ve worked' },
  tools: { tr: 'Neyle çalışıyorum', en: 'What I work with' },
  study: { tr: 'Eğitim', en: 'Education' },
  contact: { tr: 'Yazmak istersen', en: 'If you’d like to write' },
  back: { tr: 'Ana sayfa', en: 'Home' },
  next: { tr: 'Sıradaki', en: 'Next' },
  stack: { tr: 'Teknolojiler', en: 'Stack' },
  image: { tr: 'Görsel', en: 'Image' },
  sample: { tr: 'Uygulama ekranlarındaki kayıtlar örnek veridir.', en: 'Records shown in the app screens are sample data.' },
  visit: { tr: 'Siteye git', en: 'Visit the site' },
} satisfies Record<string, T>;

export interface Shot {
  src: string;
  alt: T;
  width: number;
  height: number;
}

export interface Project {
  slug: string;
  title: T;
  kind: T;
  summary: T;
  details: T[];
  stack: string[];
  image: string;
  imageAlt: T;
  width: number;
  height: number;
  /** Proje sayfasının zemin ve yazı rengi */
  bg: string;
  ink: string;
  link?: string;
  /** Ürün ekranları; her satır slider’da bir kare, telefon ekranları yan yana durur */
  shots: Shot[][];
}

export const projects: Project[] = [
  {
    slug: 'muhasebe',
    title: { tr: 'Muhasebe Uygulaması', en: 'Accounting Application' },
    kind: { tr: 'Full stack', en: 'Full stack' },
    summary: {
      tr: 'Cari, kasa, alacak/borç, kredi takibi, sabit gider ve raporlama tek yerde.',
      en: 'Customer and supplier accounts, cash registers, receivables, loans, fixed expenses and reports in one place.',
    },
    details: [
      {
        tr: 'Rol bazlı yetkilendirme var; modüller her organizasyon için ayrı ayrı açılıp kapanabiliyor.',
        en: 'It has role-based authorization, and modules can be switched on or off for each organization.',
      },
      {
        tr: 'Clean Architecture, Modular Monolith ve CQRS (MediatR) üzerine kurulu. Oturumlar JWT ve Redis ile yönetiliyor, 100’ün üzerinde birim testi var.',
        en: 'Built on Clean Architecture, a Modular Monolith and CQRS (MediatR). Sessions run on JWT and Redis, with more than 100 unit tests.',
      },
      {
        tr: 'Test ve imaj üretimi GitHub Actions’ta. Dağıtım Argo CD ve k3s ile GitOps, sürüm geri alma Jenkins ile.',
        en: 'GitHub Actions runs the tests and builds images. Deployment is GitOps with Argo CD and k3s, and Jenkins handles rollbacks.',
      },
    ],
    stack: ['.NET 10', 'EF Core', 'PostgreSQL', 'Redis', 'Angular 19', 'Docker', 'Kubernetes'],
    image: 'work/muhasebe.svg',
    imageAlt: { tr: 'Birbirine bağlı cari, kasa, taksit ve rapor sayfaları, çizim', en: 'Connected sheets for accounts, cash, instalments and reports, drawing' },
    width: 2000,
    height: 1100,
    bg: '#0b1b45',
    ink: '#f4f6fc',
    shots: [
      [
        { src: 'work/muhasebe-pano.webp', alt: { tr: 'Gelir, gider, alacak ve borç özetini gösteren pano', en: 'Dashboard with income, expenses, receivables and payables' }, width: 1920, height: 1200 },
      ],
      [
        { src: 'work/muhasebe-kasa.webp', alt: { tr: 'Aylık dönem özetiyle kasa hareketleri', en: 'Cash register entries with the monthly summary' }, width: 1920, height: 1200 },
      ],
      [
        { src: 'work/muhasebe-kredi.webp', alt: { tr: 'Kredinin taksit taksit ödeme planı', en: 'Loan repayment plan, instalment by instalment' }, width: 1920, height: 1200 },
      ],
    ],
  },
  {
    slug: 'imamoglu-mermer',
    title: { tr: 'İmamoğlu Mermer', en: 'İmamoğlu Mermer' },
    kind: { tr: 'Kurumsal site ve mobil yönetim', en: 'Company site and mobile admin' },
    summary: {
      tr: 'Mermer firması için yönetim panelli web sitesi ve onunla konuşan bir telefon uygulaması.',
      en: 'A website with an admin panel for a marble company, and a phone app that talks to it.',
    },
    details: [
      {
        tr: 'Sitenin içerik yönetim paneli, SEO iyileştirmeleri ve Redis önbelleği var.',
        en: 'The site has a content management panel, SEO improvements and Redis caching.',
      },
      {
        tr: 'Flutter uygulaması SignalR ile anlık bildirim alıyor. Panel ile telefon arasında WebRTC üzerinden sesli görüşme yapılabiliyor.',
        en: 'The Flutter app receives real-time notifications over SignalR, and WebRTC carries voice calls between the panel and the phone.',
      },
    ],
    stack: ['ASP.NET Core 8 MVC', 'PostgreSQL', 'Redis', 'SignalR', 'Flutter', 'Docker'],
    image: 'work/mermer.svg',
    imageAlt: {
      tr: 'Mermer damarları önünde birbirine bağlı web sitesi ve telefon, çizim',
      en: 'A website and a phone connected in front of marble veins, drawing',
    },
    width: 1500,
    height: 1100,
    bg: '#141d36',
    ink: '#f4f6fc',
    link: 'https://imamoglumermer.com.tr',
    shots: [
      [
        { src: 'work/mermer-site.webp', alt: { tr: 'İmamoğlu Mermer ana sayfası', en: 'İmamoğlu Mermer home page' }, width: 1800, height: 1125 },
      ],
      [
        { src: 'work/mermer-projeler.webp', alt: { tr: 'İmamoğlu Mermer projeler sayfası', en: 'İmamoğlu Mermer projects page' }, width: 1800, height: 1125 },
      ],
      [
        { src: 'work/mermer-mobil-ozet.webp', alt: { tr: 'Telefon uygulamasında canlı ziyaretçi özeti', en: 'Live visitor summary in the phone app' }, width: 780, height: 1688 },
        { src: 'work/mermer-mobil-sorular.webp', alt: { tr: 'Telefon uygulamasında cevap bekleyen sorular', en: 'Questions waiting for an answer in the phone app' }, width: 780, height: 1688 },
      ],
    ],
  },
  {
    slug: 'can-telemetri',
    title: { tr: 'CAN Telemetri', en: 'CAN Telemetry' },
    kind: { tr: 'Gömülü yazılım ve mobil, geliştirme aşamasında', en: 'Embedded and mobile, in development' },
    summary: {
      tr: 'Arabanın kendi verisini okuyup telefona taşıyan gömülü yazılım ve uygulaması.',
      en: 'Embedded software and an app that bring a car’s own data to your phone.',
    },
    details: [
      {
        tr: 'ESP32, aracın CAN‑bus/OBD‑II verisini okuyor; Bluetooth veya WiFi üzerinden telefondaki Flutter uygulamasına aktarıyor.',
        en: 'An ESP32 reads the vehicle’s CAN‑bus/OBD‑II data and sends it over Bluetooth or WiFi to a Flutter app.',
      },
    ],
    stack: ['ESP32', 'C++', 'CAN‑bus / OBD‑II', 'Flutter'],
    image: 'work/can.svg',
    imageAlt: { tr: 'Telefona bağlanan OBD‑II soketi, çizim', en: 'OBD‑II connector wired to a phone, drawing' },
    width: 1500,
    height: 1100,
    bg: '#1f4be0',
    ink: '#f4f6fc',
    shots: [
      [
        { src: 'work/can-ana.webp', alt: { tr: 'Aracın devir, hız ve sıcaklık bilgisi', en: 'The car’s rpm, speed and temperature' }, width: 780, height: 1688 },
        { src: 'work/can-devir.webp', alt: { tr: 'Motor devri göstergesi', en: 'Engine speed gauge' }, width: 780, height: 1688 },
      ],
      [
        { src: 'work/can-ham.webp', alt: { tr: 'Ham CAN çerçeveleri, değişen baytlar işaretli', en: 'Raw CAN frames with changing bytes highlighted' }, width: 780, height: 1688 },
        { src: 'work/can-ariza.webp', alt: { tr: 'Okunan arıza kodları', en: 'Fault codes read from the car' }, width: 780, height: 1688 },
      ],
    ],
  },
];

export interface Job {
  company: string;
  role: T;
  when: T;
  about: T;
  points: T[];
  stack: string;
}

export const jobs: Job[] = [
  {
    company: 'CG Bilgi Yazılım',
    role: { tr: 'Mid. Backend Developer', en: 'Mid-Level Backend Developer' },
    when: { tr: 'Eylül 2025, sürüyor', en: 'Sep 2025 to now' },
    about: { tr: 'Ön muhasebe ve e-dönüşüm platformu Bimasraf.', en: 'Bimasraf, a pre-accounting and e-transformation platform.' },
    points: [
      {
        tr: 'Canlıdaki ön muhasebe uygulamasında yeni özelliklerin teknik tasarımı, altyapısı ve geliştirilmesi.',
        en: 'Technical design, groundwork and development of new features in a live pre-accounting application.',
      },
      {
        tr: 'E-Fatura özel entegratörlük geliştirmelerinde süreç planlaması ve geliştirme.',
        en: 'Process planning and development for e-Invoice special integrator services.',
      },
      {
        tr: 'Uygulama genelinde performans iyileştirmeleri, güvenlik geliştirmeleri ve hata giderme.',
        en: 'Performance improvements, security enhancements and bug fixes across the product.',
      },
    ],
    stack: '.NET 8–10, Modular Monolith, CQRS, SQL Server, PostgreSQL, MongoDB, Redis, RabbitMQ, Sentry, Grafana',
  },
  {
    company: 'Detaysoft',
    role: { tr: 'Mid. Backend Developer', en: 'Mid-Level Backend Developer' },
    when: { tr: 'Aralık 2023 – Haziran 2025', en: 'Dec 2023 – Jun 2025' },
    about: {
      tr: 'Ar-Ge merkezi bulunan SAP iş ortağı ve yazılım danışmanlığı firması.',
      en: 'SAP partner and software consultancy with an in-house R&D center.',
    },
    points: [
      {
        tr: 'e-Fatura, e-Hesap Özeti ve e-Ödeme projelerinde planlama, geliştirme, bakım ve destek.',
        en: 'Planned, developed, maintained and supported e-Invoice, e-Account Statement and e-Payment projects.',
      },
      {
        tr: 'KVKK Ar-Ge projesi ve SAP için yardımcı programlar.',
        en: 'An R&D project on KVKK (Turkish data protection law) and helper programs for SAP.',
      },
      {
        tr: 'Sıfırdan uygulamalar, LINQ ve SQL düzeyinde sorgu optimizasyonu, Serilog/NLog ile log altyapısı.',
        en: 'Applications from scratch, query optimization at the LINQ and SQL level, logging with Serilog and NLog.',
      },
    ],
    stack: '.NET 5–9, RabbitMQ, MassTransit, Redis, Docker, Elasticsearch, MongoDB, PostgreSQL, MySQL, SQL Server',
  },
  {
    company: 'Enoca',
    role: { tr: 'Jr. Backend Developer', en: 'Junior Backend Developer' },
    when: { tr: 'Ocak 2022 – Kasım 2023', en: 'Jan 2022 – Nov 2023' },
    about: {
      tr: 'Danışmanlık verilen kargo, e-ticaret ve depo yönetimi projeleri.',
      en: 'Cargo, e-commerce and warehouse management projects for consulting clients.',
    },
    points: [
      {
        tr: 'N‑Layer ve mikroservis mimarisindeki projelerde geliştirme, bakım ve destek.',
        en: 'Development, maintenance and support on N‑Layer and microservice projects.',
      },
      {
        tr: 'Razor Pages uygulamalarında API iletişimi ve JavaScript ile dinamik sayfalar.',
        en: 'API communication in Razor Pages applications and dynamic pages with JavaScript.',
      },
    ],
    stack: '.NET 5/6, RabbitMQ, MassTransit, Redis, Docker, MongoDB, SQL Server, JavaScript',
  },
];

export const tools: { name: T; items: string }[] = [
  { name: { tr: 'Backend', en: 'Backend' }, items: 'C#, .NET Core, .NET Framework, ASP.NET Core MVC, Razor Pages, REST, SOAP, EF Core, LINQ, SignalR' },
  { name: { tr: 'Mimari', en: 'Architecture' }, items: 'Modular Monolith, Clean Architecture, CQRS, Microservices, N‑Layer' },
  { name: { tr: 'Veri ve mesajlaşma', en: 'Data and messaging' }, items: 'SQL Server, PostgreSQL, MySQL, MongoDB, Redis, Elasticsearch, RabbitMQ, MassTransit' },
  { name: { tr: 'Yayın ve izleme', en: 'Shipping and monitoring' }, items: 'Docker, Kubernetes (k3s), GitHub Actions, Argo CD, Jenkins, Serilog, Sentry, Grafana' },
  { name: { tr: 'AI araçları', en: 'AI tools' }, items: 'Claude Code, Cursor, graphify' },
  { name: { tr: 'Arayüz ve mobil', en: 'Frontend and mobile' }, items: 'JavaScript, Angular, Flutter' },
];

export const schools: { name: T; school: T; when: string }[] = [
  {
    name: { tr: 'Bilgisayar Programcılığı', en: 'Computer Programming' },
    school: { tr: 'Atatürk Üniversitesi, Erzurum', en: 'Atatürk University, Erzurum' },
    when: '2020–2022',
  },
  {
    name: { tr: 'Fen Bilgisi Öğretmenliği', en: 'Science Teaching' },
    school: { tr: 'Sivas Cumhuriyet Üniversitesi', en: 'Sivas Cumhuriyet University' },
    when: '2018–2022',
  },
];
