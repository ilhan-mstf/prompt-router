/**
 * Multi-Language Library SEO & Content Dictionary
 * Single source of truth for Edge SSR (_worker.js) and client reactivity (js/prompt.js).
 */

export const SUPPORTED_LANGS = ['en', 'es', 'tr', 'fr', 'de', 'it', 'pt'];
export const VALID_LIBS = [
  'dev', 'writing', 'marketing', 'job', 'startup',
  'data', 'design', 'student', 'productivity', 'legal', 'sales',
  'stocks', 'finance'
];

export const LIB_LOCALES = {
  dev: {
    en: {
      name: 'Dev & Coding',
      title: 'Best AI Prompts for Developers — Prompt Router',
      desc: 'Curated AI prompts for developers: debugging, code review, refactoring, testing, and architecture. Send to ChatGPT, Claude, Gemini, or DeepSeek in one click.',
      tagline: 'Best AI Prompts for Developers',
      sub: 'Curated prompts for debugging, code review, refactoring, testing, and architecture.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Desarrollo y Código',
      title: 'Los Mejores Prompts de IA para Desarrolladores — Prompt Router',
      desc: 'Prompts de IA para programadores: depuración, revisión de código, refactorización, pruebas y arquitectura. Envíalos a ChatGPT, Claude y Gemini en un clic.',
      tagline: 'Mejores Prompts de IA para Desarrolladores',
      sub: 'Prompts seleccionados para depuración, revisión de código, refactorización y arquitectura.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Yazılım ve Kodlama',
      title: 'Yazılımcılar için En İyi Yapay Zeka Promptları — Prompt Router',
      desc: 'Geliştiriciler için seçilmiş yapay zeka promptları: hata ayıklama, kod inceleme, refaktör, test ve mimari. Tek tıkla ChatGPT, Claude ve Gemini\'ye gönderin.',
      tagline: 'Yazılımcılar için En İyi Yapay Zeka Promptları',
      sub: 'Hata ayıklama, kod inceleme, refaktör, test ve sistem mimarisi için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Développement & Code',
      title: 'Meilleurs Prompts IA pour Développeurs — Prompt Router',
      desc: 'Prompts IA pour développeurs : débogage, revue de code, refactorisation, tests et architecture. Envoyez vers ChatGPT, Claude, Gemini et DeepSeek en un clic.',
      tagline: 'Meilleurs Prompts IA pour Développeurs',
      sub: 'Prompts sélectionnés pour le débogage, la revue de code, les tests et l\'architecture.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Entwicklung & Code',
      title: 'Beste KI-Prompts für Entwickler — Prompt Router',
      desc: 'Kuratierte KI-Prompts für Entwickler: Debugging, Code-Reviews, Refactoring, Testing und Architektur. Mit einem Klick an ChatGPT, Claude und Gemini senden.',
      tagline: 'Beste KI-Prompts für Entwickler',
      sub: 'Kuratierte Prompts für Debugging, Code-Reviews, Refactoring und Architektur.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Sviluppo & Codice',
      title: 'Migliori Prompt AI per Sviluppatori — Prompt Router',
      desc: 'Prompt AI selezionati per sviluppatori: debugging, code review, refactoring, test e architettura software. Invia a ChatGPT, Claude, Gemini con un solo clic.',
      tagline: 'Migliori Prompt AI per Sviluppatori',
      sub: 'Prompt selezionati per debugging, revisione codice, refactoring e architettura.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Desenvolvimento e Código',
      title: 'Melhores Prompts de IA para Desenvolvedores — Prompt Router',
      desc: 'Prompts de IA para desenvolvedores: depuração, revisão de código, refatoração, testes e arquitetura. Envie para ChatGPT, Claude e Gemini em um clique.',
      tagline: 'Melhores Prompts de IA para Desenvolvedores',
      sub: 'Prompts selecionados para depuração, revisão de código, refatoração e arquitetura.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  writing: {
    en: {
      name: 'Writing & Content',
      title: 'Best AI Prompts for Writing & Content — Prompt Router',
      desc: 'Curated AI prompts for writers. Drafting, rewriting, tone adjustment, storytelling, and editing. Send to ChatGPT, Claude, Gemini, and more in one click.',
      tagline: 'Best AI Prompts for Writing & Content',
      sub: 'Curated prompts for drafting, rewriting, tone adjustment, storytelling, and editing.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Redacción y Contenido',
      title: 'Mejores Prompts de IA para Redacción y Escritura — Prompt Router',
      desc: 'Prompts de IA para redactores: borradores, reescritura, ajuste de tono, storytelling y corrección. Envíalos a ChatGPT, Claude, Gemini en un clic.',
      tagline: 'Mejores Prompts de IA para Redacción y Contenido',
      sub: 'Prompts para redacción, reescritura, tono y corrección de estilo.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Yazarlık ve İçerik',
      title: 'Yazarlık ve İçerik için En İyi AI Promptları — Prompt Router',
      desc: 'Yazarlar ve içerik üreticileri için seçilmiş promptlar: taslak, metin geliştirme, ton ayarı ve hikaye anlatımı. Tek tıkla tüm yapay zekalara gönderin.',
      tagline: 'Yazarlık ve İçerik için En İyi Yapay Zeka Promptları',
      sub: 'Taslak çıkarma, metin geliştirme, ton ayarlama ve düzenleme için promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Rédaction & Contenu',
      title: 'Meilleurs Prompts IA pour la Rédaction — Prompt Router',
      desc: 'Prompts IA pour rédacteurs : brouillons, réécriture, ajustement de ton, storytelling et correction. Comparez sur ChatGPT, Claude, Gemini en un clic.',
      tagline: 'Meilleurs Prompts IA pour la Rédaction',
      sub: 'Prompts pour la rédaction, la réécriture, le ton et le storytelling.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Schreiben & Content',
      title: 'Beste KI-Prompts für Schreiben & Content — Prompt Router',
      desc: 'Kuratierte Prompts für Texter: Entwürfe, Umschreiben, Tonalität, Storytelling und Lektorat. Mit einem Klick an ChatGPT, Claude, Gemini senden.',
      tagline: 'Beste KI-Prompts für Schreiben & Content',
      sub: 'Kuratierte Prompts für Entwürfe, Umschreiben, Tonalität und Storytelling.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Scrittura & Contenuti',
      title: 'Migliori Prompt AI per la Scrittura e Content — Prompt Router',
      desc: 'Prompt AI per scrittori e copywriter: bozze, riscrittura, tono di voce, storytelling ed editing. Invia a ChatGPT, Claude, Gemini con un clic.',
      tagline: 'Migliori Prompt AI per Scrittura e Contenuti',
      sub: 'Prompt selezionati per stesura testi, riscrittura, tono ed editing.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Escrita e Conteúdo',
      title: 'Melhores Prompts de IA para Redação e Escrita — Prompt Router',
      desc: 'Prompts de IA para escritores e redatores: rascunhos, reescrita, ajuste de tom e storytelling. Envie para ChatGPT, Claude, Gemini em um clique.',
      tagline: 'Melhores Prompts de IA para Escrita e Conteúdo',
      sub: 'Prompts selecionados para rascunhos, reescrita, ajuste de tom e revisão.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  marketing: {
    en: {
      name: 'Marketing & Growth',
      title: 'Best AI Prompts for Marketing & Growth — Prompt Router',
      desc: 'Curated AI prompts for marketers: SEO, ad copy, email campaigns, social media, and funnel strategy. Send to ChatGPT, Claude, Gemini in one click.',
      tagline: 'Best AI Prompts for Marketing & Growth',
      sub: 'Curated prompts for SEO, copywriting, email campaigns, social media, and ad strategy.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Marketing y Crecimiento',
      title: 'Mejores Prompts de IA para Marketing y Growth — Prompt Router',
      desc: 'Prompts de IA para especialistas en marketing: SEO, textos publicitarios, campañas de email y redes sociales. Envíalos a ChatGPT, Claude, Gemini en un clic.',
      tagline: 'Mejores Prompts de IA para Marketing',
      sub: 'Prompts seleccionados para SEO, copy publicitario, email y redes sociales.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Pazarlama ve Büyüme',
      title: 'Pazarlama için En İyi Yapay Zeka Promptları — Prompt Router',
      desc: 'Pazarlamacılar için yapay zeka promptları: SEO, reklam metni, e-posta kampanyaları ve sosyal medya stratejisi. Tek tıkla ChatGPT, Claude, Gemini\'ye gönderin.',
      tagline: 'Pazarlama ve Büyüme için En İyi Yapay Zeka Promptları',
      sub: 'SEO, reklam metinleri, e-posta kampanyaları ve sosyal medya için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Marketing & Croissance',
      title: 'Meilleurs Prompts IA pour le Marketing & Growth — Prompt Router',
      desc: 'Prompts IA pour le marketing : SEO, copywriting publicitaire, newsletters, réseaux sociaux et conversion.',
      tagline: 'Meilleurs Prompts IA pour le Marketing',
      sub: 'Prompts pour le SEO, le copywriting, les newsletters et la publicité.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Marketing & Growth',
      title: 'Beste KI-Prompts für Marketing und Growth — Prompt Router',
      desc: 'Kuratierte KI-Prompts für Marketing: SEO, Werbetexte, E-Mail-Kampagnen und Social Media. Mit einem Klick an ChatGPT & Claude senden.',
      tagline: 'Beste KI-Prompts für Marketing & Growth',
      sub: 'Prompts für SEO, Werbetexte, E-Mail-Marketing und Social Media.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Marketing & Crescita',
      title: 'Migliori Prompt AI per Marketing & Growth — Prompt Router',
      desc: 'Prompt AI per marketer: SEO, copy pubblicitario, email marketing e social media. Inviali a ChatGPT, Claude e Gemini in un clic.',
      tagline: 'Migliori Prompt AI per Marketing & Crescita',
      sub: 'Prompt per SEO, copywriting pubblicitario, email e social media.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Marketing e Crescimento',
      title: 'Melhores Prompts de IA para Marketing e Growth — Prompt Router',
      desc: 'Prompts de IA para marketing: SEO, anúncios, campanhas de e-mail e redes sociais. Envie para ChatGPT, Claude e Gemini em um clique.',
      tagline: 'Melhores Prompts de IA para Marketing',
      sub: 'Prompts para SEO, redação de anúncios, e-mails e redes sociais.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  job: {
    en: {
      name: 'Job Search & Careers',
      title: 'Best AI Prompts for Job Search & Interviews — Prompt Router',
      desc: 'Curated AI prompts for job seekers: resume optimization, cover letters, mock interviews, and salary negotiation. Send to ChatGPT, Claude, Gemini in one click.',
      tagline: 'Best AI Prompts for Job Search & Careers',
      sub: 'Curated prompts for resume optimization, cover letters, mock interviews, and salary negotiation.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Búsqueda de Empleo',
      title: 'Mejores Prompts de IA para Empleo y CV — Prompt Router',
      desc: 'Prompts de IA para buscar trabajo: optimización de currículum, cartas de presentación y entrevistas.',
      tagline: 'Mejores Prompts de IA para Búsqueda de Empleo',
      sub: 'Prompts para optimizar currículum, cartas de presentación y entrevistas.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'İş Arama ve Kariyer',
      title: 'İş Arama, CV ve Mülakat AI Promptları — Prompt Router',
      desc: 'İş arayanlar için seçilmiş promptlar: CV hazırlama, ön yazı, mülakat simülasyonu ve maaş pazarlığı. Tek tıkla ChatGPT ve Claude\'a gönderin.',
      tagline: 'İş Arama ve Kariyer için En İyi Yapay Zeka Promptları',
      sub: 'CV iyileştirme, ön yazı, mülakat hazırlığı ve maaş pazarlığı için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Recherche d\'Emploi',
      title: 'Meilleurs Prompts IA pour Emploi & CV — Prompt Router',
      desc: 'Prompts IA pour trouver un emploi : optimisation de CV, lettres de motivation et simulations d\'entretiens.',
      tagline: 'Meilleurs Prompts IA pour l\'Emploi',
      sub: 'Prompts pour l\'optimisation de CV, lettres de motivation et entretiens.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Jobsuche & Karriere',
      title: 'Beste KI-Prompts für Jobsuche & Bewerbung — Prompt Router',
      desc: 'Kuratierte KI-Prompts für Bewerber: Lebenslauf-Optimierung, Anschreiben und Interview-Training. Mit einem Klick in ChatGPT & Claude öffnen.',
      tagline: 'Beste KI-Prompts für Jobsuche & Karriere',
      sub: 'Prompts für Lebenslauf-Optimierung, Anschreiben und Vorstellungsgespräche.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Lavoro & Carriera',
      title: 'Migliori Prompt AI per la Ricerca di Lavoro e CV — Prompt Router',
      desc: 'Prompt AI per cercare lavoro: ottimizzazione CV, lettere di presentazione e colloqui. Inviali a ChatGPT, Claude e Gemini in un solo clic.',
      tagline: 'Migliori Prompt AI per Lavoro e Carriera',
      sub: 'Prompt per curriculum, lettere motivazionali e preparazione ai colloqui.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Busca de Emprego',
      title: 'Melhores Prompts de IA para Emprego e Currículo — Prompt Router',
      desc: 'Prompts de IA para buscar emprego: otimização de currículo, cartas de apresentação e entrevistas. Envie para ChatGPT e Claude em um clique.',
      tagline: 'Melhores Prompts de IA para Carreira',
      sub: 'Prompts para otimização de currículo, cartas de apresentação e entrevistas.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  startup: {
    en: {
      name: 'Startup & Founders',
      title: 'Best AI Prompts for Startups & Founders — Prompt Router',
      desc: 'Curated AI prompts for founders: pitch decks, competitive analysis, business model validation, and GTM strategy. Send to ChatGPT, Claude, Gemini in one click.',
      tagline: 'Best AI Prompts for Startups & Founders',
      sub: 'Curated prompts for pitch decks, competitive analysis, business model validation, and GTM strategy.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Startups y Fundadores',
      title: 'Mejores Prompts de IA para Startups y Fundadores — Prompt Router',
      desc: 'Prompts de IA para fundadores: pitch decks, análisis de competencia, modelos de negocio y estrategia.',
      tagline: 'Mejores Prompts de IA para Startups',
      sub: 'Prompts para pitch decks, análisis de competencia y validación de negocio.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Girişim ve Kurucular',
      title: 'Girişimciler ve Kurucular için AI Promptları — Prompt Router',
      desc: 'Girişimciler için yapay zeka promptları: Yatırımcı sunumu (pitch deck), rakip analizi, iş modeli doğrulama ve pazara giriş stratejisi.',
      tagline: 'Girişimciler için En İyi Yapay Zeka Promptları',
      sub: 'Pitch deck hazırlığı, rakip analizi, iş modeli doğrulama ve büyüme stratejisi için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Startups & Fondateurs',
      title: 'Meilleurs Prompts IA pour Startups & Fondateurs — Prompt Router',
      desc: 'Prompts IA pour entrepreneurs : pitch decks, analyse concurrentielle, modèles économiques et stratégie GTM.',
      tagline: 'Meilleurs Prompts IA pour Startups',
      sub: 'Prompts pour pitch decks, analyse concurrentielle et stratégie d\'entreprise.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Startups & Gründer',
      title: 'Beste KI-Prompts für Startups und Gründer — Prompt Router',
      desc: 'Kuratierte Prompts für Gründer: Pitch Decks, Wettbewerbsanalyse, Geschäftsmodellvalidierung und GTM-Strategie.',
      tagline: 'Beste KI-Prompts für Startups & Gründer',
      sub: 'Prompts für Pitch Decks, Wettbewerbsanalyse und Geschäftsmodelle.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Startup & Founder',
      title: 'Migliori Prompt AI per Startup e Imprenditori — Prompt Router',
      desc: 'Prompt AI per fondatori: pitch deck, analisi dei competitor, validazione del modello di business e strategia.',
      tagline: 'Migliori Prompt AI per Startup e Founder',
      sub: 'Prompt per pitch deck, analisi concorrenza e modelli di business.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Startups e Fundadores',
      title: 'Melhores Prompts IA para Startups e Fundadores — Prompt Router',
      desc: 'Prompts de IA para fundadores: pitch decks, análise competitiva, validação de modelos de negócio e GTM.',
      tagline: 'Melhores Prompts de IA para Startups',
      sub: 'Prompts para pitch decks, análise competitiva e modelos de negócio.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  data: {
    en: {
      name: 'Data Analysis',
      title: 'Best AI Prompts for Data Analysis & Science — Prompt Router',
      desc: 'Curated AI prompts for data analysts: SQL queries, Pandas analysis, data visualization, and statistical modeling.',
      tagline: 'Best AI Prompts for Data Analysis & Science',
      sub: 'Curated prompts for SQL queries, Pandas analysis, data visualization, and statistical modeling.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Análisis de Datos',
      title: 'Los Mejores Prompts de IA para Análisis de Datos — Prompt Router',
      desc: 'Prompts de IA para analistas de datos: consultas SQL, análisis con Pandas, visualización y estadística.',
      tagline: 'Mejores Prompts de IA para Análisis de Datos',
      sub: 'Prompts para consultas SQL, análisis con Pandas y visualización.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Veri Analizi',
      title: 'Veri Analizi ve Bilimi için AI Promptları — Prompt Router',
      desc: 'Veri analistleri için seçilmiş promptlar: Karmaşık SQL sorguları, Python Pandas analizi, veri görselleştirme ve istatistiksel modelleme.',
      tagline: 'Veri Analizi ve Bilimi için En İyi Yapay Zeka Promptları',
      sub: 'SQL sorguları, Pandas analizi, veri görselleştirme ve istatistik için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Analyse de Données',
      title: 'Meilleurs Prompts IA pour l\'Analyse de Données — Prompt Router',
      desc: 'Prompts IA pour l\'analyse de données : requêtes SQL, Pandas, visualisations et modèles statistiques.',
      tagline: 'Meilleurs Prompts IA pour les Données',
      sub: 'Prompts pour SQL, analyse Pandas et visualisation de données.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Datenanalyse',
      title: 'Beste KI-Prompts für Datenanalyse & Data Science — Prompt Router',
      desc: 'Kuratierte Prompts für Datenanalysten: SQL-Abfragen, Pandas-Analysen, Datenvisualisierung und Statistik.',
      tagline: 'Beste KI-Prompts für Datenanalyse',
      sub: 'Prompts für SQL-Abfragen, Pandas-Analysen und Datenvisualisierung.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Analisi Dati',
      title: 'Migliori Prompt AI per Analisi Dati e Scienza — Prompt Router',
      desc: 'Prompt AI per analisti di dati: query SQL, script Pandas, visualizzazione dati e modelli statistici.',
      tagline: 'Migliori Prompt AI per Analisi Dati',
      sub: 'Prompt per query SQL, analisi dati e visualizzazioni grafiche.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Análise de Dados',
      title: 'Melhores Prompts de IA para Análise de Dados — Prompt Router',
      desc: 'Prompts de IA para analistas de dados: consultas SQL, análises em Pandas, visualizações e estatística.',
      tagline: 'Melhores Prompts de IA para Análise de Dados',
      sub: 'Prompts para consultas SQL, análises em Pandas e gráficos.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  design: {
    en: {
      name: 'Design & UX',
      title: 'Best AI Prompts for Designers & UX — Prompt Router',
      desc: 'Curated AI prompts for UX/UI designers: user research, personas, interface critiques, accessibility, and design systems.',
      tagline: 'Best AI Prompts for Designers & UX',
      sub: 'Curated prompts for UX research, user personas, UI critiques, accessibility, and design systems.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Diseño y UX',
      title: 'Los Mejores Prompts de IA para Diseñadores y UX — Prompt Router',
      desc: 'Prompts de IA para diseñadores UX/UI: investigación de usuarios, personas, críticas de diseño y accesibilidad.',
      tagline: 'Mejores Prompts de IA para Diseño y UX',
      sub: 'Prompts para investigación UX, personas de usuario y sistemas de diseño.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Tasarım ve UX',
      title: 'Tasarım ve UX için En İyi AI Promptları — Prompt Router',
      desc: 'UX/UI tasarımcıları için seçilmiş promptlar: Kullanıcı araştırması, kullanıcı personaları, arayüz eleştirisi ve erişilebilirlik.',
      tagline: 'Tasarımcılar ve UX için En İyi Yapay Zeka Promptları',
      sub: 'UX araştırması, kullanıcı personaları, arayüz incelemesi ve erişilebilirlik için promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Design & UX',
      title: 'Meilleurs Prompts IA pour Designers & UX — Prompt Router',
      desc: 'Prompts IA pour designers UX/UI : recherche utilisateur, personas, critiques d\'interface et accessibilité.',
      tagline: 'Meilleurs Prompts IA pour le Design & UX',
      sub: 'Prompts pour la recherche UX, les personas et les systèmes de design.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Design & UX',
      title: 'Beste KI-Prompts für Designer und UX — Prompt Router',
      desc: 'Kuratierte Prompts für UX/UI-Designer: Nutzerforschung, Personas, Design-Kritiken und Barrierefreiheit.',
      tagline: 'Beste KI-Prompts für Designer & UX',
      sub: 'Prompts für UX-Research, User Personas und Design-Systeme.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Design & UX',
      title: 'Migliori Prompt AI per Designer e UX — Prompt Router',
      desc: 'Prompt AI per designer UX/UI: ricerca utenti, personas, critiche di interfaccia e accessibilità. Inviali a ChatGPT e Claude in un solo clic.',
      tagline: 'Migliori Prompt AI per Design e UX',
      sub: 'Prompt per ricerca UX, personas e design system.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Design e UX',
      title: 'Melhores Prompts de IA para Designers e UX — Prompt Router',
      desc: 'Prompts de IA para designers UX/UI: pesquisa com usuários, personas, críticas de interface e acessibilidade.',
      tagline: 'Melhores Prompts de IA para Design e UX',
      sub: 'Prompts para pesquisa UX, personas e sistemas de design.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  student: {
    en: {
      name: 'Student & Study',
      title: 'Best AI Prompts for Students & Studying — Prompt Router',
      desc: 'Curated AI prompts for students: active recall, exam prep, complex explanations, study schedules, and research synthesis.',
      tagline: 'Best AI Prompts for Students & Study',
      sub: 'Curated prompts for active recall, exam prep, complex explanations, and research synthesis.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Estudiantes y Estudio',
      title: 'Los Mejores Prompts de IA para Estudiantes — Prompt Router',
      desc: 'Prompts de IA para estudiantes: técnicas de estudio, preparación de exámenes, explicaciones y resúmenes.',
      tagline: 'Mejores Prompts de IA para Estudiantes',
      sub: 'Prompts para repaso activo, preparación de exámenes y explicaciones claras.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Öğrenci ve Ders',
      title: 'Öğrenciler için En İyi Yapay Zeka Promptları — Prompt Router',
      desc: 'Öğrenciler için seçilmiş promptlar: Aktif hatırlama (active recall), sınav hazırlığı, karmaşık konuları basitleştirme ve ders programları.',
      tagline: 'Öğrenciler ve Çalışma için En İyi Yapay Zeka Promptları',
      sub: 'Sınav hazırlığı, karmaşık kavramları açıklama ve özet çıkarma için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Étudiants & Études',
      title: 'Meilleurs Prompts IA pour les Étudiants — Prompt Router',
      desc: 'Prompts IA pour étudiants : révision active, préparation aux examens, explications simples et plannings.',
      tagline: 'Meilleurs Prompts IA pour les Étudiants',
      sub: 'Prompts pour la révision active, les examens et la synthèse de cours.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Studenten & Lernen',
      title: 'Beste KI-Prompts für Studenten und Lernen — Prompt Router',
      desc: 'Kuratierte Prompts für Studenten: Active Recall, Prüfungsvorbereitung, einfache Erklärungen und Lernpläne.',
      tagline: 'Beste KI-Prompts für Studenten & Lernen',
      sub: 'Prompts für Prüfungsvorbereitung, komplexe Erklärungen und Lernpläne.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Studenti & Studio',
      title: 'Migliori Prompt AI per Studenti e Studio — Prompt Router',
      desc: 'Prompt AI per studenti: ripasso attivo, preparazione esami, spiegazioni semplificate e schemi di studio.',
      tagline: 'Migliori Prompt AI per Studenti e Studio',
      sub: 'Prompt per preparazione esami, spiegazioni semplici e sintesi.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Estudantes e Estudos',
      title: 'Melhores Prompts de IA para Estudantes — Prompt Router',
      desc: 'Prompts de IA para estudantes: repetição espaçada, preparação para exames, explicações e resumos. Envie para ChatGPT e Gemini em um clique.',
      tagline: 'Melhores Prompts de IA para Estudantes',
      sub: 'Prompts para preparação de exames, resumos e explicações passo a passo.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  productivity: {
    en: {
      name: 'Productivity',
      title: 'Best AI Prompts for Personal Productivity — Prompt Router',
      desc: 'Curated AI prompts for productivity: time blocking, daily prioritization, meeting summaries, and decision-making.',
      tagline: 'Best AI Prompts for Personal Productivity',
      sub: 'Curated prompts for time blocking, daily prioritization, meeting summaries, and decision-making.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Productividad',
      title: 'Mejores Prompts de IA para Productividad — Prompt Router',
      desc: 'Prompts de IA para productividad: bloqueo de tiempo, priorización diaria, resúmenes de reuniones y foco.',
      tagline: 'Mejores Prompts de IA para Productividad',
      sub: 'Prompts para gestión del tiempo, priorización y toma de decisiones.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Verimlilik',
      title: 'Verimlilik ve Zaman Yönetimi AI Promptları — Prompt Router',
      desc: 'Verimlilik için seçilmiş promptlar: Zaman bloklama, günlük önceliklendirme, toplantı özetleri ve karar alma matrisleri.',
      tagline: 'Kişisel Verimlilik için En İyi Yapay Zeka Promptları',
      sub: 'Zaman bloklama, günlük öncelikler, toplantı özetleri ve karar verme için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Productivité',
      title: 'Meilleurs Prompts IA pour la Productivité — Prompt Router',
      desc: 'Prompts IA pour la productivité : gestion du temps, priorisation quotidienne, synthèses de réunions et organisation.',
      tagline: 'Meilleurs Prompts IA pour la Productivité',
      sub: 'Prompts pour la gestion du temps, les réunions et la prise de décision.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Produktivität',
      title: 'Beste KI-Prompts für persönliche Produktivität — Prompt Router',
      desc: 'Kuratierte Prompts für Produktivität: Zeitmanagement, Tagesplanung, Meeting-Zusammenfassungen und Entscheidungsfindung.',
      tagline: 'Beste KI-Prompts für Produktivität',
      sub: 'Prompts für Zeitmanagement, Priorisierung und Meeting-Notizen.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Produttività',
      title: 'Migliori Prompt AI per la Produttività Personale — Prompt Router',
      desc: 'Prompt AI per la produttività: gestione del tempo, priorità giornaliere, verbali di riunione e organizzazione.',
      tagline: 'Migliori Prompt AI per la Produttività',
      sub: 'Prompt per time-blocking, priorità quotidiane e sintesi riunioni.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Produtividade',
      title: 'Melhores Prompts de IA para Produtividade Pessoal — Prompt Router',
      desc: 'Prompts de IA para produtividade: blocos de tempo, priorização diária, resumos de reuniões e foco. Envie para ChatGPT e Claude em um clique.',
      tagline: 'Melhores Prompts de IA para Produtividade',
      sub: 'Prompts para gestão de tempo, priorização diária e tomadas de decisão.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  legal: {
    en: {
      name: 'Legal & Contracts',
      title: 'Best AI Prompts for Legal & Contracts — Prompt Router',
      desc: 'Curated AI prompts for legal tasks: contract summaries, clause simplification, NDAs, and compliance guidelines.',
      tagline: 'Best AI Prompts for Legal & Contracts',
      sub: 'Curated prompts for contract summaries, clause simplification, NDAs, and compliance guidelines.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Legal y Contratos',
      title: 'Mejores Prompts de IA Legal y Contratos — Prompt Router',
      desc: 'Prompts de IA para el ámbito legal: análisis de contratos, simplificación de cláusulas, NDAs y cumplimiento.',
      tagline: 'Mejores Prompts de IA para Temas Legales',
      sub: 'Prompts para análisis de contratos, simplificación de cláusulas y NDAs.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Hukuk ve Sözleşmeler',
      title: 'Hukuk ve Sözleşmeler için AI Promptları — Prompt Router',
      desc: 'Hukuki belgeler ve sözleşmeler için seçilmiş promptlar: Sözleşme analizi ve özeti, karmaşık maddeleri sadeleştirme, NDA ve mevzuat uyumu.',
      tagline: 'Hukuk ve Sözleşmeler için En İyi Yapay Zeka Promptları',
      sub: 'Sözleşme özeti, madde sadeleştirme, gizlilik anlaşmaları (NDA) ve mevzuat uyumu için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Juridique & Contrats',
      title: 'Meilleurs Prompts IA Juridique & Contrats — Prompt Router',
      desc: 'Prompts IA pour le domaine juridique : analyse de contrats, simplification de clauses, accords de confidentialité et conformité.',
      tagline: 'Meilleurs Prompts IA pour le Juridique',
      sub: 'Prompts pour l\'analyse de contrats, clauses juridiques et accords NDA.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Recht & Verträge',
      title: 'Beste KI-Prompts für Recht und Verträge — Prompt Router',
      desc: 'Kuratierte Prompts für rechtliche Aufgaben: Vertragsanalysen, Klausel-Vereinfachung, Geheimhaltungsverträge (NDA) und Compliance.',
      tagline: 'Beste KI-Prompts für Recht & Verträge',
      sub: 'Prompts für Vertragszusammenfassungen, Klauseln und NDAs.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Legale & Contratti',
      title: 'Migliori Prompt AI per Ambito Legale e Contratti — Prompt Router',
      desc: 'Prompt AI per il settore legale: sintesi di contratti, semplificazione clausole, accordi di riservatezza (NDA) e compliance.',
      tagline: 'Migliori Prompt AI per Contratti e Legale',
      sub: 'Prompt per analisi contratti, clausole legali e conformità.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Jurídico e Contratos',
      title: 'Melhores Prompts de IA para Jurídico e Contratos — Prompt Router',
      desc: 'Prompts de IA para tarefas jurídicas: resumos de contratos, simplificação de cláusulas, NDAs e conformidade legal.',
      tagline: 'Melhores Prompts de IA para Contratos',
      sub: 'Prompts para análise contratual, cláusulas e termos de confidencialidade.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  sales: {
    en: {
      name: 'Sales & Deals',
      title: 'Best AI Prompts for Sales & Deals — Prompt Router',
      desc: 'Curated AI prompts for sales teams: cold outreach, objection handling, discovery calls, and proposal drafting.',
      tagline: 'Best AI Prompts for Sales & Deals',
      sub: 'Curated prompts for cold outreach, objection handling, discovery calls, and proposal drafting.<br>Click any prompt below to load it into the router.'
    },
    es: {
      name: 'Ventas y Negocios',
      title: 'Mejores Prompts de IA para Ventas y Negocios — Prompt Router',
      desc: 'Prompts de IA para equipos de ventas: prospección en frío, manejo de objeciones y propuestas comerciales.',
      tagline: 'Mejores Prompts de IA para Ventas',
      sub: 'Prompts para prospección, manejo de objeciones y propuestas comerciales.<br>Haz clic en cualquier prompt para cargarlo en el router.'
    },
    tr: {
      name: 'Satış ve Anlaşmalar',
      title: 'Satış ve Müşteri İletişimi AI Promptları — Prompt Router',
      desc: 'Satış profesyonelleri için seçilmiş promptlar: Soğuk e-posta (cold outreach), itiraz karşılama, keşif aramaları ve teklif hazırlama.',
      tagline: 'Satış ve Müşteri İlişkileri için En İyi Yapay Zeka Promptları',
      sub: 'Soğuk e-posta, itiraz karşılama, keşif görüşmeleri ve satış teklifleri için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.'
    },
    fr: {
      name: 'Vente & Négociation',
      title: 'Meilleurs Prompts IA Vente & Négociation — Prompt Router',
      desc: 'Prompts IA pour les commerciaux : prospection à froid, traitement des objections et propositions commerciales.',
      tagline: 'Meilleurs Prompts IA pour la Vente',
      sub: 'Prompts pour la prospection, le traitement des objections et les offres commerciales.<br>Cliquez sur un prompt pour le charger dans le routeur.'
    },
    de: {
      name: 'Vertrieb & Sales',
      title: 'Beste KI-Prompts für Vertrieb und Kundengewinnung — Prompt Router',
      desc: 'Kuratierte Prompts für Vertriebsteams: Kaltakquise, Einwandbehandlung, Erstgespräche und Angebotserstellung.',
      tagline: 'Beste KI-Prompts für Vertrieb & Sales',
      sub: 'Prompts für Kaltakquise, Einwandbehandlung und Angebotserstellung.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.'
    },
    it: {
      name: 'Vendite & Trattative',
      title: 'Migliori Prompt AI per Vendite e Trattative — Prompt Router',
      desc: 'Prompt AI per team di vendita: prospezione a freddo, gestione delle obiezioni e stesura di proposte commerciali.',
      tagline: 'Migliori Prompt AI per le Vendite',
      sub: 'Prompt per prospezione commerciale, gestione obiezioni e proposte d\'acquisto.<br>Fai clic su un prompt per caricarlo nel router.'
    },
    pt: {
      name: 'Vendas e Negociações',
      title: 'Melhores Prompts de IA para Vendas e Negociação — Prompt Router',
      desc: 'Prompts de IA para times de vendas: prospecção fria, quebra de objeções e elaboração de propostas comerciais.',
      tagline: 'Melhores Prompts de IA para Vendas',
      sub: 'Prompts para prospecção fria, contorno de objeções e propostas comerciais.<br>Clique em qualquer prompt para carregá-lo no router.'
    }
  },
  stocks: {
    en: {
      name: 'Stock Analysis',
      title: 'Best AI Prompts for Stock Analysis 2027 | Prompt Router',
      desc: '32 free stock analysis AI prompts for 2027 — no login. Visual dashboards, Buffett checks, 10-K & DCF on ChatGPT, Claude, Perplexity & Gemini in 1 click.',
      tagline: 'Best AI Prompts for Stock Analysis',
      sub: 'Curated prompts for visual stock dashboards, Buffett value checks, DCF modeling, and earnings calls.<br>Click any prompt below to load it into the router.',
      faqs: [
        {
          q: 'What are the best AI prompts for stock analysis?',
          a: 'The highest-leverage AI prompts for stock analysis cover visual stock dashboards, portfolio CSV health checks, Warren Buffett value-investing principles, 10-K and 10-Q filing teardowns, DCF valuation modeling, earnings call Q&A audits, and bear-case pre-mortem stress tests. Prompt Router provides 32 structured equity research templates you can customize and launch in one click.'
        },
        {
          q: 'Which AI is best for stock analysis: ChatGPT, Claude, Perplexity, or Gemini?',
          a: 'Investors get the strongest results by pairing live-search AIs like Perplexity, Gemini, and Grok for up-to-date filings, prices, and consensus numbers with deep-reasoning AIs like Claude, ChatGPT, and DeepSeek for financial modeling and thesis critiques. Prompt Router lets you run the same prompt across both groups in seconds.'
        },
        {
          q: 'Can I send the same stock analysis prompt to multiple AIs at once?',
          a: 'Yes. Prompt Router is 100% free with no login required and dispatches your stock analysis prompt pre-filled across 12 leading AI models — including ChatGPT, Claude, Perplexity, Gemini, DeepSeek, and Grok — so you can cross-check calculations and spot hallucinations.'
        },
        {
          q: 'Is my stock watchlist or financial data stored on Prompt Router?',
          a: 'No. Prompt Router uses a strict local-first architecture with zero backend database or user tracking. Your edited prompts, saved templates, and research history stay strictly inside your browser\'s local storage.'
        }
      ]
    },
    es: {
      name: 'Análisis de Acciones',
      title: 'Prompts de IA para Análisis de Acciones 2027 — Prompt Router',
      desc: '32 prompts gratis de análisis bursátil 2027 — sin registro. Dashboards visuales, Buffett, DCF y 10-K en ChatGPT, Claude, Perplexity y Gemini en un clic.',
      tagline: 'Mejores Prompts de IA para Análisis de Acciones',
      sub: 'Prompts seleccionados para dashboards visuales, análisis Warren Buffett, modelos DCF y estados financieros.<br>Haz clic en cualquier prompt para cargarlo en el router.',
      faqs: [
        {
          q: '¿Cuáles son los mejores prompts de IA para analizar acciones?',
          a: 'Nuestros 32 prompts cubren dashboards visuales de acciones, revisión de carteras CSV, principios de Warren Buffett, desglose de informes 10-K, valoración DCF y pruebas de estrés bajistas listos para personalizar en un clic.'
        },
        {
          q: '¿Qué IA es mejor para invertir: ChatGPT, Claude o Perplexity?',
          a: 'Combina modelos con búsqueda en tiempo real como Perplexity y Gemini para datos actualizados con modelos de razonamiento como Claude, ChatGPT y DeepSeek para tesis y valoración.'
        },
        {
          q: '¿Puedo enviar el mismo prompt de análisis bursátil a varias IA a la vez?',
          a: 'Sí. Prompt Router es 100% gratis, sin registro y abre tu prompt ya rellenado en 12 modelos líderes — incluidos ChatGPT, Claude, Perplexity, Gemini, DeepSeek y Grok — para contrastar cálculos.'
        },
        {
          q: '¿Es gratis y privado usar Prompt Router para análisis bursátil?',
          a: 'Sí, 100% gratis y sin registro. Tus prompts y empresas analizadas permanecen solo en el almacenamiento local de tu navegador.'
        }
      ]
    },
    tr: {
      name: 'Hisse Senedi Analizi',
      title: 'Hisse Senedi Analizi AI Promptları 2027 — Prompt Router',
      desc: '2027 için 32 ücretsiz hisse analizi promptu — kayıtsız. Görsel panolar, Buffett analizi, bilanço ve DCF\'yi ChatGPT, Claude, Perplexity ve Gemini\'de açın.',
      tagline: 'Hisse Senedi Analizi için En İyi Yapay Zeka Promptları',
      sub: 'Görsel hisse panoları, Warren Buffett değer yatırımı, DCF değerlemesi ve bilanço analizi için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.',
      faqs: [
        {
          q: 'Hisse senedi analizi için en iyi yapay zeka promptları hangileridir?',
          a: 'En yüksek verimi sağlayan 32 şablon; görsel hisse panoları, portföy CSV kontrolü, Warren Buffett değer yatırımı ilkeleri, bilanço analizi, İNA (DCF) değerlemesi ve ayı senaryosu stres testlerini kapsar.'
        },
        {
          q: 'Hisse analizinde ChatGPT, Claude ve Perplexity nasıl birlikte kullanılır?',
          a: 'Güncel piyasa verileri ve haberler için Perplexity veya Gemini\'yi; derin finansal modelleme ve yatırım tezi eleştirisi için Claude, ChatGPT veya DeepSeek\'i tek tıkla karşılaştırabilirsiniz.'
        },
        {
          q: 'Aynı hisse analizi promptunu birden fazla yapay zekaya gönderebilir miyim?',
          a: 'Evet. Prompt Router tamamen ücretsizdir, üyelik gerektirmez ve promptunuzu ChatGPT, Claude, Perplexity, Gemini, DeepSeek ve Grok dahil 12 önde gelen modelde hazır halde açarak hesaplamaları çapraz doğrulamanızı sağlar.'
        },
        {
          q: 'Prompt Router ücretsiz mi ve finansal verilerim saklanıyor mu?',
          a: 'Tamamen ücretsizdir ve üyelik gerektirmez. Yazdığınız tüm hisse notları ve promptlar yalnızca tarayıcınızın yerel belleğinde kalır.'
        }
      ]
    },
    fr: {
      name: 'Analyse Boursière',
      title: 'Prompts IA pour Analyse Boursière 2027 (DCF) — Prompt Router',
      desc: '32 prompts gratuits d\'analyse boursière 2027 — sans compte. Dashboards visuels, Buffett, DCF et bilans dans ChatGPT, Claude, Perplexity et Gemini.',
      tagline: 'Meilleurs Prompts IA pour l\'Analyse Boursière',
      sub: 'Prompts sélectionnés pour dashboards visuels, critères Warren Buffett, valorisation DCF et bilans.<br>Cliquez sur un prompt pour le charger dans le routeur.',
      faqs: [
        {
          q: 'Quels sont les meilleurs prompts IA pour analyser une action en bourse ?',
          a: 'Nos 32 modèles couvrent les dashboards boursiers visuels, l\'audit de portefeuille CSV, les principes de Warren Buffett, l\'analyse de bilans, la modélisation DCF et le scénario baissier.'
        },
        {
          q: 'Quelle IA choisir pour la bourse : ChatGPT, Claude ou Perplexity ?',
          a: 'Associez des IA connectées au web comme Perplexity ou Gemini pour les chiffres récents avec Claude, ChatGPT ou DeepSeek pour le raisonnement financier et l\'analyse critique.'
        },
        {
          q: 'Puis-je envoyer le même prompt d\'analyse boursière à plusieurs IA à la fois ?',
          a: 'Oui. Prompt Router est 100 % gratuit, sans inscription, et pré-remplit votre prompt sur 12 modèles majeurs — dont ChatGPT, Claude, Perplexity, Gemini, DeepSeek et Grok — pour recouper les calculs.'
        },
        {
          q: 'Prompt Router est-il gratuit et sans création de compte ?',
          a: 'Oui, l\'outil est 100 % gratuit, sans compte ni base de données serveur : vos prompts restent exclusivement dans votre navigateur.'
        }
      ]
    },
    de: {
      name: 'Aktienanalyse',
      title: 'KI-Prompts für Aktienanalyse 2027 (DCF, Bilanz) | Prompt Router',
      desc: '32 kostenlose KI-Prompts für Aktienanalyse 2027 — ohne Login. Visuelle Dashboards, Buffett, Bilanz & DCF in ChatGPT, Claude, Perplexity & Gemini öffnen.',
      tagline: 'Beste KI-Prompts für Aktienanalyse',
      sub: 'Kuratierte Prompts für visuelle Dashboards, Warren-Buffett-Checks, DCF-Modelle und Bilanzprüfungen.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.',
      faqs: [
        {
          q: 'Welche KI-Prompts eignen sich am besten für die Aktienanalyse?',
          a: 'Besonders wirkungsvoll sind unsere 32 strukturierten Prompts für visuelle Aktien-Dashboards, Depot-CSV-Checks, Warren-Buffett-Prinzipien, Geschäftsberichte (10-K), DCF-Bewertungen und Bear-Case-Stresstests, die du mit einem Klick anpassen kannst.'
        },
        {
          q: 'Welche KI ist für Aktien besser: ChatGPT, Claude oder Perplexity?',
          a: 'Nutze Live-Search-KIs wie Perplexity oder Gemini für aktuelle Zahlen und Quartalsberichte und vergleiche die Analyse direkt mit Claude, ChatGPT oder DeepSeek.'
        },
        {
          q: 'Kann ich denselben Aktienanalyse-Prompt gleichzeitig an mehrere KIs senden?',
          a: 'Ja. Prompt Router ist zu 100 % kostenlos, funktioniert ohne Login und öffnet deinen Prompt vorausgefüllt in 12 führenden KI-Modellen – darunter ChatGPT, Claude, Perplexity, Gemini, DeepSeek und Grok.'
        },
        {
          q: 'Ist Prompt Router kostenlos und werden meine Depotdaten gespeichert?',
          a: 'Ja, Prompt Router ist komplett kostenlos und funktioniert ohne Login. Alle Prompts bleiben lokal in deinem Browser und werden nicht auf unseren Servern gespeichert.'
        }
      ]
    },
    it: {
      name: 'Analisi Azionaria',
      title: 'Prompt AI per Analisi Azionaria 2027 (DCF) — Prompt Router',
      desc: '32 prompt gratis per analisi azionaria 2027 — senza login. Dashboard visive, Buffett, DCF e bilanci su ChatGPT, Claude, Perplexity e Gemini in un clic.',
      tagline: 'Migliori Prompt AI per Analisi Azionaria',
      sub: 'Prompt selezionati per dashboard azionarie visive, principi Warren Buffett, modelli DCF e bilanci.<br>Fai clic su un prompt per caricarlo nel router.',
      faqs: [
        {
          q: 'Quali sono i migliori prompt AI per l\'analisi delle azioni?',
          a: 'I nostri 32 prompt più efficaci coprono dashboard azionarie visive, check CSV di portafoglio, principi di Warren Buffett, analisi di bilancio 10-K, valutazione DCF e stress test ribassisti.'
        },
        {
          q: 'Quale AI è migliore per analizzare azioni: ChatGPT, Claude o Perplexity?',
          a: 'Combina AI con ricerca live come Perplexity e Gemini per i dati aggiornati con modelli di ragionamento come Claude, ChatGPT e DeepSeek per modellazione finanziaria e tesi critiche.'
        },
        {
          q: 'Posso inviare lo stesso prompt di analisi azionaria a più AI contemporaneamente?',
          a: 'Sì. Prompt Router è gratuito al 100%, senza login e apre il tuo prompt precompilato su 12 modelli AI leader — inclusi ChatGPT, Claude, Perplexity, Gemini, DeepSeek e Grok — per confrontare i calcoli.'
        },
        {
          q: 'Prompt Router è gratuito e tutela la privacy delle mie analisi?',
          a: 'Sì, è 100% gratuito e senza account: i tuoi prompt e le note restano esclusivamente nella memoria locale del browser.'
        }
      ]
    },
    pt: {
      name: 'Análise de Ações',
      title: 'Prompts de IA para Análise de Ações 2027 — Prompt Router',
      desc: '32 prompts grátis de análise de ações 2027 — sem login. Dashboards visuais, Buffett, DCF e balanços no ChatGPT, Claude, Perplexity e Gemini em 1 clique.',
      tagline: 'Melhores Prompts de IA para Análise de Ações',
      sub: 'Prompts selecionados para dashboards visuais, princípios Warren Buffett, valuation DCF e balanços.<br>Clique em qualquer prompt para carregá-lo no router.',
      faqs: [
        {
          q: 'Quais são os melhores prompts de IA para análise de ações?',
          a: 'Nossos 32 prompts mais eficazes cobrem dashboards visuais de ações, check de carteira CSV, princípios de Warren Buffett, análise de balanços, valuation DCF, segurança de dividendos e teses contrárias.'
        },
        {
          q: 'Qual IA é melhor para analisar ações: ChatGPT, Claude ou Perplexity?',
          a: 'Combine IAs com busca em tempo real como Perplexity e Gemini para dados recentes com modelos analíticos como Claude, ChatGPT e DeepSeek para revisar premissas de valuation.'
        },
        {
          q: 'Posso enviar o mesmo prompt de análise de ações para várias IAs de uma vez?',
          a: 'Sim. O Prompt Router é 100% gratuito, sem login e abre seu prompt já preenchido em 12 modelos líderes — incluindo ChatGPT, Claude, Perplexity, Gemini, DeepSeek e Grok — para conferir os cálculos.'
        },
        {
          q: 'O Prompt Router é gratuito e exige cadastro?',
          a: 'É 100% gratuito e sem login. Seus prompts e rascunhos ficam armazenados apenas localmente no seu navegador.'
        }
      ]
    }
  },
  finance: {
    en: {
      name: 'Personal Finance',
      title: 'Best AI Prompts for Personal Finance 2027 | Prompt Router',
      desc: '24 free personal finance AI prompts for 2027 — no login. 50/30/20 budgets, debt payoff, ETFs & FI/RE on ChatGPT, Claude, Perplexity & Gemini.',
      tagline: 'Best AI Prompts for Personal Finance',
      sub: 'Curated prompts for budgeting frameworks, debt snowball vs avalanche, asset allocation, and FIRE planning.<br>Click any prompt below to load it into the router.',
      faqs: [
        {
          q: 'What are the best AI prompts for personal finance and budgeting?',
          a: 'Effective personal finance prompts give the AI your net monthly income, fixed expenses, interest rates, and time horizon to build 50/30/20 or zero-based budgets, subscription audits, emergency fund timelines, and long-term index fund asset allocations. Prompt Router includes 24 ready-to-run templates across budgeting, debt, investing, taxes, and FI/RE.'
        },
        {
          q: 'How can I use ChatGPT or Claude for debt payoff and saving goals?',
          a: 'Select a debt snowball vs. avalanche prompt or saving-goal template, fill in your balances, APRs, and monthly surplus, and send it to ChatGPT, Claude, Perplexity, or Gemini in one click to generate month-by-month amortization tables, interest savings comparisons, and realistic milestones.'
        },
        {
          q: 'Is it safe to use Prompt Router for personal finance prompts?',
          a: 'Yes. Prompt Router has a strict zero-backend, local-first privacy architecture — we never store, log, or transmit your prompts to our own servers, and your drafts stay in your browser. As a best practice, always use rounded estimates and avoid pasting sensitive bank account numbers, SSNs, or tax IDs into any AI chat.'
        },
        {
          q: 'Is Prompt Router free and does it require an account?',
          a: 'Prompt Router is 100% free with no account, subscription, or API key required. You can customize any personal finance prompt and launch it pre-filled across 12 AI models immediately.'
        }
      ]
    },
    es: {
      name: 'Finanzas Personales',
      title: 'Prompts de IA para Finanzas Personales 2027 — Prompt Router',
      desc: '24 prompts gratis de finanzas personales 2027 — sin registro. Presupuesto 50/30/20, deudas, ETFs y ahorro en ChatGPT, Claude, Perplexity y Gemini.',
      tagline: 'Mejores Prompts de IA para Finanzas Personales',
      sub: 'Prompts seleccionados para presupuestos, pago de deudas, asignación de activos y planificación de retiro.<br>Haz clic en cualquier prompt para cargarlo en el router.',
      faqs: [
        {
          q: '¿Cuáles son los mejores prompts de IA para finanzas personales y presupuesto?',
          a: 'Los mejores prompts estructuran tu presupuesto 50/30/20, comparan métodos bola de nieve vs. avalancha para deudas y diseñan carteras con fondos indexados según tu horizonte.'
        },
        {
          q: '¿Cómo usar ChatGPT o Claude para liquidar deudas y metas de ahorro?',
          a: 'Elige una plantilla de bola de nieve vs. avalancha o meta de ahorro, introduce tus saldos, TAE y excedente mensual, y envíala a ChatGPT, Claude, Perplexity o Gemini en un clic para generar tablas de amortización.'
        },
        {
          q: '¿Es seguro usar Prompt Router para planificar mis finanzas?',
          a: 'Sí. Prompt Router no tiene base de datos ni guarda tus textos en servidor. Usa cifras aproximadas y evita introducir números de cuenta bancaria o documentos personales.'
        },
        {
          q: '¿Necesito crear cuenta o pagar por usar estos prompts?',
          a: 'No. Es 100% gratuito y sin registro: envías cualquier plantilla en un clic a ChatGPT, Claude, Perplexity o Gemini.'
        }
      ]
    },
    tr: {
      name: 'Kişisel Finans',
      title: 'Kişisel Finans ve Bütçe AI Promptları 2027 — Prompt Router',
      desc: '2027 için 24 ücretsiz kişisel finans promptu — kayıtsız. 50/30/20 bütçe, borç kapatma, acil fon ve ETF planını ChatGPT, Claude ve Perplexity\'de açın.',
      tagline: 'Kişisel Finans için En İyi Yapay Zeka Promptları',
      sub: 'Bütçeleme stratejileri, borç kartopu yöntemi, portföy dağılımı ve finansal özgürlük planlaması için seçilmiş promptlar.<br>Aşağıdaki herhangi bir prompta tıklayarak router\'a yükleyin.',
      faqs: [
        {
          q: 'Bütçe ve kişisel finans için en iyi yapay zeka promptları nelerdir?',
          a: '50/30/20 bütçe optimizasyonu, kartopu ve çığ yöntemleriyle borç kapatma planı, acil durum fonu hesaplama ve uzun vadeli endeks/ETF varlık dağılımı şablonları en yüksek faydayı sağlar.'
        },
        {
          q: 'Borç kapatma ve birikim hedefleri için ChatGPT veya Claude nasıl kullanılır?',
          a: 'Kartopu ve çığ karşılaştırma veya birikim hedefi şablonunu seçin; bakiyelerinizi, faiz oranlarını ve aylık tasarruf tutarınızı girip tek tıkla ChatGPT, Claude, Perplexity veya Gemini\'de ödeme planı oluşturun.'
        },
        {
          q: 'Kişisel finans promptlarını Prompt Router\'da kullanmak güvenli mi?',
          a: 'Evet. Prompt Router sunucusuz ve yerel öncelikli çalışır; yazdıklarınız sunucuya kaydedilmez. Ek güvenlik için hesap numarası veya kimlik bilgisi paylaşmadan yuvarlanmış tutarlar kullanın.'
        },
        {
          q: 'Prompt Router tamamen ücretsiz ve üyelik gerektirmiyor mu?',
          a: 'Evet, tamamen ücretsizdir ve hesap açmadan ChatGPT, Claude, Perplexity veya Gemini\'ye tek tıkla prompt gönderebilirsiniz.'
        }
      ]
    },
    fr: {
      name: 'Finances Personnelles',
      title: 'Prompts IA Finances Personnelles 2027 — Prompt Router',
      desc: '24 prompts gratuits finances personnelles 2027 — sans compte. Budget 50/30/20, dettes, épargne et ETF sur ChatGPT, Claude, Perplexity et Gemini.',
      tagline: 'Meilleurs Prompts IA pour les Finances Personnelles',
      sub: 'Prompts sélectionnés pour l\'optimisation du budget, le remboursement des dettes et la planification financière.<br>Cliquez sur un prompt pour le charger dans le routeur.',
      faqs: [
        {
          q: 'Quels sont les meilleurs prompts IA pour gérer son budget et ses finances ?',
          a: 'Les modèles les plus efficaces couvrent la règle 50/30/20, l\'audit des abonnements, le remboursement des dettes (boule de neige vs avalanche) et l\'allocation en ETF indiciels.'
        },
        {
          q: 'Comment utiliser ChatGPT ou Claude pour rembourser ses dettes et épargner ?',
          a: 'Choisissez un modèle boule de neige vs avalanche ou objectif d\'épargne, indiquez vos soldes, taux d\'intérêt et capacité mensuelle, puis envoyez-le en un clic à ChatGPT, Claude, Perplexity ou Gemini.'
        },
        {
          q: 'Est-il sûr d\'utiliser Prompt Router pour des prompts financiers ?',
          a: 'Oui, Prompt Router fonctionne sans base de données serveur et garde vos textes dans votre navigateur. Par prudence, saisissez des montants arrondis sans numéros de compte.'
        },
        {
          q: 'Faut-il un compte ou un abonnement pour utiliser Prompt Router ?',
          a: 'Non, l\'outil est 100 % gratuit et sans inscription pour envoyer vos prompts vers ChatGPT, Claude, Perplexity ou Gemini.'
        }
      ]
    },
    de: {
      name: 'Persönliche Finanzen',
      title: 'KI-Prompts für persönliche Finanzen 2027 — Prompt Router',
      desc: '24 kostenlose KI-Prompts für Finanzen 2027 — ohne Login. Budget, Schuldenabbau, ETF-Sparplan & Altersvorsorge in ChatGPT, Claude & Perplexity.',
      tagline: 'Beste KI-Prompts für persönliche Finanzen',
      sub: 'Kuratierte Prompts für Budgetierung, Schuldenabbau, Asset-Allocation und finanzielle Unabhängigkeit.<br>Klicke auf einen Prompt, um ihn in den Router zu laden.',
      faqs: [
        {
          q: 'Welche KI-Prompts helfen am besten bei Budget, ETFs und Vermögensaufbau?',
          a: 'Bewährt sind Prompts für das 50/30/20-Haushaltsbudget, einen Tilgungsplan (Schneeball- vs. Lawinenmethode), Notgroschen-Berechnung, ETF-Portfolio-Allokation und FI/RE-Szenarien.'
        },
        {
          q: 'Wie nutze ich ChatGPT oder Claude für Schuldenabbau und Sparziele?',
          a: 'Wähle eine Vorlage für Schneeball- vs. Lawinenmethode oder Sparziele, trage Restschulden, Zinssätze und monatliche Sparrate ein und sende den Prompt mit einem Klick an ChatGPT, Claude oder Perplexity.'
        },
        {
          q: 'Ist die Nutzung von Prompt Router für persönliche Finanzdaten sicher?',
          a: 'Ja. Prompt Router speichert keine Eingaben auf eigenen Servern, sondern arbeitet lokal im Browser. Gib aus Datenschutzgründen dennoch nur gerundete Beträge und keine Kontonummern ein.'
        },
        {
          q: 'Ist Prompt Router kostenlos und ohne Registrierung nutzbar?',
          a: 'Ja, alle 24 Finanz-Prompts lassen sich kostenlos und ohne Login mit einem Klick an ChatGPT, Claude, Perplexity oder Gemini senden.'
        }
      ]
    },
    it: {
      name: 'Finanza Personale',
      title: 'Migliori Prompt AI Finanza Personale 2027 — Prompt Router',
      desc: '24 prompt gratis di finanza personale 2027 — senza login. Budget 50/30/20, debiti, risparmio ed ETF su ChatGPT, Claude, Perplexity e Gemini.',
      tagline: 'Migliori Prompt AI per la Finanza Personale',
      sub: 'Prompt selezionati per budgeting, rimborso debiti, asset allocation e libertà finanziaria.<br>Fai clic su un prompt per caricarlo nel router.',
      faqs: [
        {
          q: 'Quali sono i migliori prompt AI per gestire budget e finanza personale?',
          a: 'I template più utili includono il budget 50/30/20, il piano di estinzione debiti (valanga vs palla di neve), il fondo di emergenza, l\'allocazione in ETF e la pianificazione FI/RE.'
        },
        {
          q: 'Come usare ChatGPT o Claude per estinguere debiti e obiettivi di risparmio?',
          a: 'Seleziona un modello valanga vs palla di neve o un obiettivo di risparmio, inserisci saldi, tassi e margine mensile e invialo con un clic a ChatGPT, Claude, Perplexity o Gemini per ottenere un piano dettagliato.'
        },
        {
          q: 'È sicuro usare Prompt Router per la propria pianificazione finanziaria?',
          a: 'Sì: Prompt Router è local-first e non salva i tuoi testi su nessun server. Come buona norma, usa cifre arrotondate ed evita di inserire IBAN o codici fiscali.'
        },
        {
          q: 'Prompt Router è gratuito e richiede un account?',
          a: 'È 100% gratuito e senza registrazione: puoi inviare qualsiasi prompt a ChatGPT, Claude, Perplexity o Gemini in un clic.'
        }
      ]
    },
    pt: {
      name: 'Finanças Pessoais',
      title: 'Prompts de IA para Finanças Pessoais 2027 — Prompt Router',
      desc: '24 prompts grátis de finanças pessoais 2027 — sem login. Orçamento 50/30/20, dívidas, reserva e ETFs no ChatGPT, Claude, Perplexity e Gemini.',
      tagline: 'Melhores Prompts de IA para Finanças Pessoais',
      sub: 'Prompts selecionados para orçamento, quitação de dívidas, alocação de ativos e independência financeira.<br>Clique em qualquer prompt para carregá-lo no router.',
      faqs: [
        {
          q: 'Quais são os melhores prompts de IA para finanças pessoais e orçamento?',
          a: 'Os prompts mais práticos cobrem orçamento 50/30/20, quitação de dívidas (bola de neve vs. avalanche), reserva de emergência, alocação de investimentos e metas de aposentadoria.'
        },
        {
          q: 'Como usar o ChatGPT ou o Claude para quitar dívidas e metas de poupança?',
          a: 'Escolha um modelo bola de neve vs. avalanche ou meta de poupança, preencha seus saldos, juros e sobra mensal e envie em um clique para ChatGPT, Claude, Perplexity ou Gemini gerar seu plano.'
        },
        {
          q: 'É seguro usar o Prompt Router para montar meu planejamento financeiro?',
          a: 'Sim. O Prompt Router não possui banco de dados nem armazena seus prompts no servidor. Por segurança, use valores aproximados e nunca insira CPF ou números de conta.'
        },
        {
          q: 'O Prompt Router é gratuito e precisa de cadastro?',
          a: 'É 100% gratuito e sem login: basta clicar para enviar o prompt preenchido para ChatGPT, Claude, Perplexity ou Gemini.'
        }
      ]
    }
  }
};

export const APP_LOCALES = {
  es: {
    title: 'Prompt Router \u2014 Env\u00eda un Prompt a ChatGPT, Claude y Gemini',
    desc: 'Escribe un prompt y \u00e1brelo en ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok y Meta AI. Compara respuestas de IA al instante \u2014 gratis y sin registro.',
    metaDesc: 'Escribe un prompt y \u00e1brelo en ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok y Meta AI. Compara respuestas de IA al instante \u2014 gratis y sin registro.',
    ogLocale: 'es_ES',
    ogImageAlt: 'Prompt Router \u2014 un prompt, toda la IA',
    taglineHTML: 'Escribe una vez, <em>env\u00eda a todas partes</em>',
    heroSub: 'Compara respuestas de ChatGPT, Claude, Gemini y muchas m\u00e1s en un solo clic.',
    quickPrompts: 'Prompts r\u00e1pidos',
    lblQuickPrompts: 'Prompts r\u00e1pidos',
    savedPrompts: 'Guardados',
    lblSavedPrompts: 'Guardados',
    history: 'Historial',
    lblHistory: 'Historial',
    sidebar: 'Men\u00fa',
    lblToggleSidebar: 'Men\u00fa',
    newPrompt: 'Nuevo prompt',
    search: 'Buscar prompts...',
    lblProviders: 'Abrir en',
    placeholder: 'Escribe o pega tu prompt aqu\u00ed\u2026',
    copyBtn: 'Copiar',
    saveBtn: 'Guardar',
    clearBtn: 'Borrar',
    lblCats: 'Categor\u00edas',
    lblPrompts: 'Prompts',
    lblPrompt: 'Tu prompt',
    lblRelated: 'Explorar m\u00e1s bibliotecas de prompts',
    lblAll: 'Todos',
    promptLibraries: 'Bibliotecas de prompts',
    footerDescIntro: 'es una herramienta gratuita para ingenieros de prompts, desarrolladores y usuarios avanzados de IA. Escribe tu prompt una vez y env\u00edalo instant\u00e1neamente a',
    footerDescOutro: 'Sin cuenta. Sin datos almacenados.',
    topbarLibraries: 'Bibliotecas',
    charSingular: 'car\u00e1cter',
    charPlural: 'caracteres',
    noMatches: 'No hay prompts que coincidan.',
    toastHistoryCleared: 'Historial borrado',
    toastEscAgain: 'Pulsa Esc otra vez para borrar el prompt',
    toastLargePrompt: 'Prompt largo ({count} caracteres). Copiado \u2014 p\u00e9galo en {name}.',
    toastCopiedOpen: '\u00a1Copiado! P\u00e9galo en {name}',
    conjAnd: 'y',
    dismissTemplate: 'Quitar plantilla',
    openInProvider: 'Abrir prompt en {name}',
    themeLight: 'Cambiar a modo claro',
    themeDark: 'Cambiar a modo oscuro',
    footerHome: 'Inicio',
    footerBlog: 'Blog',
    footerFaq: 'Preguntas frecuentes',
    homeBreadcrumb: 'Inicio',
    footerDisclaimer: 'Enrutador multi-LLM gratuito y de acceso abierto. Sin afiliaci\u00f3n con OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu ni Meta.',
    footerMade: 'Hecho con \u2764\ufe0f en M\u00fanich',
    skipToContent: 'Ir al contenido principal',
    titleCopy: 'Copiar al portapapeles (\u2318 C)',
    titleSave: 'Guardar prompt (\u2318 S)',
    titleClear: 'Borrar prompt (Esc)',
    titleCollapseSidebar: 'Contraer barra lateral (\u2318 B)',
    titleToggleSidebar: 'Mostrar/ocultar barra lateral (\u2318 B)',
    titleNewPrompt: 'Nuevo prompt (Esc)',
    ariaPromptText: 'Texto del prompt',
    ariaLangSelector: 'Selector de idioma',
    untitledPrompt: 'Prompt sin t\u00edtulo',
    savedPromptFallback: 'Prompt guardado',
  },
  it: {
    title: 'Prompt Router \u2014 Invia un Prompt a ChatGPT, Claude e Gemini',
    desc: 'Scrivi un prompt e aprilo su ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok e Meta AI. Confronta le risposte AI in pochi secondi \u2014 gratis, senza login.',
    metaDesc: 'Scrivi un prompt e aprilo su ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok e Meta AI. Confronta le risposte AI in pochi secondi \u2014 gratis, senza login.',
    ogLocale: 'it_IT',
    ogImageAlt: 'Prompt Router \u2014 un prompt, ogni AI',
    taglineHTML: 'Scrivi una volta, <em>invia ovunque</em>',
    heroSub: 'Confronta le risposte di ChatGPT, Claude, Gemini e molti altri in un solo clic.',
    quickPrompts: 'Prompt rapidi',
    lblQuickPrompts: 'Prompt rapidi',
    savedPrompts: 'Salvati',
    lblSavedPrompts: 'Salvati',
    history: 'Cronologia',
    lblHistory: 'Cronologia',
    sidebar: 'Menu',
    lblToggleSidebar: 'Menu',
    newPrompt: 'Nuovo prompt',
    search: 'Cerca prompt...',
    lblProviders: 'Apri in',
    placeholder: 'Scrivi o incolla il tuo prompt qui\u2026',
    copyBtn: 'Copia',
    saveBtn: 'Salva',
    clearBtn: 'Cancella',
    lblCats: 'Categorie',
    lblPrompts: 'Modelli',
    lblPrompt: 'Il tuo prompt',
    lblRelated: 'Esplora altre raccolte di prompt',
    lblAll: 'Tutti',
    promptLibraries: 'Raccolte di prompt',
    footerDescIntro: '\u00e8 uno strumento gratuito per prompt engineer, sviluppatori e utenti avanzati di IA. Scrivi il tuo prompt una volta e invialo istantaneamente a',
    footerDescOutro: 'Nessun account richiesto. Nessun dato memorizzato.',
    topbarLibraries: 'Librerie',
    charSingular: 'carattere',
    charPlural: 'caratteri',
    noMatches: 'Nessun prompt corrispondente.',
    toastHistoryCleared: 'Cronologia cancellata',
    toastEscAgain: 'Premi di nuovo Esc per cancellare',
    toastLargePrompt: 'Prompt lungo ({count} caratteri). Copiato \u2014 incolla in {name}.',
    toastCopiedOpen: 'Copiato! Incolla in {name}',
    conjAnd: 'e',
    dismissTemplate: 'Rimuovi modello',
    openInProvider: 'Apri prompt in {name}',
    themeLight: 'Passa alla modalit\u00e0 chiara',
    themeDark: 'Passa alla modalit\u00e0 scura',
    footerHome: 'Home',
    footerBlog: 'Blog',
    footerFaq: 'FAQ',
    homeBreadcrumb: 'Home',
    footerDisclaimer: 'Router multi-LLM gratuito e ad accesso aperto. Non affiliato a OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu o Meta.',
    footerMade: 'Fatto con \u2764\ufe0f a Monaco di Baviera',
    skipToContent: 'Vai al contenuto principale',
    titleCopy: 'Copia negli appunti (\u2318 C)',
    titleSave: 'Salva prompt (\u2318 S)',
    titleClear: 'Cancella prompt (Esc)',
    titleCollapseSidebar: 'Comprimi barra laterale (\u2318 B)',
    titleToggleSidebar: 'Mostra/nascondi barra laterale (\u2318 B)',
    titleNewPrompt: 'Nuovo prompt (Esc)',
    ariaPromptText: 'Testo del prompt',
    ariaLangSelector: 'Selettore lingua',
    untitledPrompt: 'Prompt senza titolo',
    savedPromptFallback: 'Prompt salvato',
  },
  pt: {
    title: 'Prompt Router \u2014 Envie um Prompt ao ChatGPT, Claude e Gemini',
    desc: 'Escreva um prompt e abra no ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok e Meta AI. Compare respostas de IA lado a lado \u2014 gratuito e sem cadastro.',
    metaDesc: 'Escreva um prompt e abra no ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok e Meta AI. Compare respostas de IA lado a lado \u2014 gratuito e sem cadastro.',
    ogLocale: 'pt_BR',
    ogImageAlt: 'Prompt Router \u2014 um prompt, toda IA',
    taglineHTML: 'Escreva uma vez, <em>envie para qualquer lugar</em>',
    heroSub: 'Compare respostas do ChatGPT, Claude, Gemini e muitos outros em um clique.',
    quickPrompts: 'Prompts r\u00e1pidos',
    lblQuickPrompts: 'Prompts r\u00e1pidos',
    savedPrompts: 'Salvos',
    lblSavedPrompts: 'Salvos',
    history: 'Hist\u00f3rico',
    lblHistory: 'Hist\u00f3rico',
    sidebar: 'Menu',
    lblToggleSidebar: 'Menu',
    newPrompt: 'Novo prompt',
    search: 'Buscar prompts...',
    lblProviders: 'Abrir em',
    placeholder: 'Digite ou cole seu prompt aqui\u2026',
    copyBtn: 'Copiar',
    saveBtn: 'Salvar',
    clearBtn: 'Limpar',
    lblCats: 'Categorias',
    lblPrompts: 'Prompts',
    lblPrompt: 'Seu prompt',
    lblRelated: 'Explorar mais bibliotecas de prompts',
    lblAll: 'Todos',
    promptLibraries: 'Bibliotecas de prompts',
    footerDescIntro: '\u00e9 uma ferramenta gratuita para engenheiros de prompt, desenvolvedores e usu\u00e1rios avan\u00e7ados de IA. Escreva seu prompt uma vez e envie instantaneamente para',
    footerDescOutro: 'Sem conta. Sem dados armazenados.',
    topbarLibraries: 'Bibliotecas',
    charSingular: 'caractere',
    charPlural: 'caracteres',
    noMatches: 'Nenhum prompt encontrado.',
    toastHistoryCleared: 'Hist\u00f3rico limpo',
    toastEscAgain: 'Pressione Esc novamente para limpar',
    toastLargePrompt: 'Prompt grande ({count} caracteres). Copiado \u2014 cole no {name}.',
    toastCopiedOpen: 'Copiado! Cole no {name}',
    conjAnd: 'e',
    dismissTemplate: 'Remover modelo',
    openInProvider: 'Abrir prompt no {name}',
    themeLight: 'Mudar para modo claro',
    themeDark: 'Mudar para modo escuro',
    footerHome: 'In\u00edcio',
    footerBlog: 'Blog',
    footerFaq: 'Perguntas frequentes',
    homeBreadcrumb: 'In\u00edcio',
    footerDisclaimer: 'Roteador multi-LLM gratuito e de acesso aberto. Sem afilia\u00e7\u00e3o com OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu ou Meta.',
    footerMade: 'Feito com \u2764\ufe0f em Munique',
    skipToContent: 'Ir para o conte\u00fado principal',
    titleCopy: 'Copiar para a \u00e1rea de transfer\u00eancia (\u2318 C)',
    titleSave: 'Salvar prompt (\u2318 S)',
    titleClear: 'Limpar prompt (Esc)',
    titleCollapseSidebar: 'Recolher barra lateral (\u2318 B)',
    titleToggleSidebar: 'Alternar barra lateral (\u2318 B)',
    titleNewPrompt: 'Novo prompt (Esc)',
    ariaPromptText: 'Texto do prompt',
    ariaLangSelector: 'Seletor de idioma',
    untitledPrompt: 'Prompt sem t\u00edtulo',
    savedPromptFallback: 'Prompt salvo',
  },
  fr: {
    title: 'Prompt Router \u2014 Envoyez un Prompt \u00e0 ChatGPT, Claude & Gemini',
    desc: "\u00c9crivez un prompt pour ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok et Meta AI. Comparez les r\u00e9ponses IA en quelques secondes \u2014 gratuit, sans compte.",
    metaDesc: "\u00c9crivez un prompt pour ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok et Meta AI. Comparez les r\u00e9ponses IA en quelques secondes \u2014 gratuit, sans compte.",
    ogLocale: 'fr_FR',
    ogImageAlt: "Prompt Router \u2014 un prompt, toute l'IA",
    taglineHTML: '\u00c9crivez une fois, <em>envoyez partout</em>',
    heroSub: 'Comparez les r\u00e9ponses de ChatGPT, Claude, Gemini et bien d\'autres en un clic.',
    quickPrompts: 'Mod\u00e8les rapides',
    lblQuickPrompts: 'Mod\u00e8les rapides',
    savedPrompts: 'Enregistr\u00e9s',
    lblSavedPrompts: 'Enregistr\u00e9s',
    history: 'Historique',
    lblHistory: 'Historique',
    sidebar: 'Menu',
    lblToggleSidebar: 'Menu',
    newPrompt: 'Nouveau prompt',
    search: 'Rechercher des prompts...',
    lblProviders: 'Ouvrir dans',
    placeholder: 'Tapez ou collez votre prompt ici\u2026',
    copyBtn: 'Copier',
    saveBtn: 'Enregistrer',
    clearBtn: 'Effacer',
    lblCats: 'Cat\u00e9gories',
    lblPrompts: 'Prompts',
    lblPrompt: 'Votre prompt',
    lblRelated: 'Explorer d\'autres biblioth\u00e8ques de prompts',
    lblAll: 'Tous',
    promptLibraries: 'Biblioth\u00e8ques de prompts',
    footerDescIntro: "est un outil gratuit pour les ing\u00e9nieurs de prompt, les d\u00e9veloppeurs et les utilisateurs avanc\u00e9s de l'IA. R\u00e9digez votre prompt une fois et envoyez-le instantan\u00e9ment dans",
    footerDescOutro: 'Aucun compte requis. Aucune donn\u00e9e stock\u00e9e.',
    topbarLibraries: 'Biblioth\u00e8ques',
    charSingular: 'caract\u00e8re',
    charPlural: 'caract\u00e8res',
    noMatches: 'Aucun prompt correspondant.',
    toastHistoryCleared: 'Historique effac\u00e9',
    toastEscAgain: 'Appuyez encore sur \u00c9chap pour effacer',
    toastLargePrompt: 'Prompt long ({count} car.). Copi\u00e9 \u2014 collez dans {name}.',
    toastCopiedOpen: 'Copi\u00e9 ! Collez dans {name}',
    conjAnd: 'et',
    dismissTemplate: 'Retirer le mod\u00e8le',
    openInProvider: 'Ouvrir dans {name}',
    themeLight: 'Passer au th\u00e8me clair',
    themeDark: 'Passer au th\u00e8me sombre',
    footerHome: 'Accueil',
    footerBlog: 'Blog',
    footerFaq: 'FAQ',
    homeBreadcrumb: 'Accueil',
    footerDisclaimer: 'Routeur multi-LLM gratuit et en acc\u00e8s libre. Non affili\u00e9 \u00e0 OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu ou Meta.',
    footerMade: 'Fait avec \u2764\ufe0f \u00e0 Munich',
    skipToContent: 'Aller au contenu principal',
    titleCopy: 'Copier dans le presse-papiers (\u2318 C)',
    titleSave: 'Enregistrer le prompt (\u2318 S)',
    titleClear: 'Effacer le prompt (Esc)',
    titleCollapseSidebar: 'R\u00e9duire la barre lat\u00e9rale (\u2318 B)',
    titleToggleSidebar: 'Afficher/masquer la barre lat\u00e9rale (\u2318 B)',
    titleNewPrompt: 'Nouveau prompt (Esc)',
    ariaPromptText: 'Texte du prompt',
    ariaLangSelector: 'S\u00e9lecteur de langue',
    untitledPrompt: 'Prompt sans titre',
    savedPromptFallback: 'Prompt enregistr\u00e9',
  },
  de: {
    title: 'Prompt Router \u2014 Ein Prompt f\u00fcr ChatGPT, Claude, Gemini & mehr',
    desc: 'Prompt Router: Schreib einen Prompt f\u00fcr ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok & Meta AI. KI-Antworten vergleichen \u2014 kostenlos, ohne Login.',
    metaDesc: 'Prompt Router: Schreib einen Prompt f\u00fcr ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok & Meta AI. KI-Antworten vergleichen \u2014 kostenlos, ohne Login.',
    ogLocale: 'de_DE',
    ogImageAlt: 'Prompt Router \u2014 ein Prompt, jede KI',
    taglineHTML: 'Einmal schreiben, <em>\u00fcberall senden</em>',
    heroSub: 'Vergleiche Antworten von ChatGPT, Claude, Gemini und vielen weiteren mit einem Klick.',
    quickPrompts: 'Schnellvorlagen',
    lblQuickPrompts: 'Schnellvorlagen',
    savedPrompts: 'Gespeichert',
    lblSavedPrompts: 'Gespeichert',
    history: 'Verlauf',
    lblHistory: 'Verlauf',
    sidebar: 'Men\u00fc',
    lblToggleSidebar: 'Men\u00fc',
    newPrompt: 'Neuer Prompt',
    search: 'Prompts durchsuchen...',
    lblProviders: '\u00d6ffnen in',
    placeholder: 'Deinen Prompt hier eingeben oder einf\u00fcgen\u2026',
    copyBtn: 'Kopieren',
    saveBtn: 'Speichern',
    clearBtn: 'L\u00f6schen',
    lblCats: 'Kategorien',
    lblPrompts: 'Prompts',
    lblPrompt: 'Dein Prompt',
    lblRelated: 'Weitere Prompt-Bibliotheken entdecken',
    lblAll: 'Alle',
    promptLibraries: 'Prompt-Bibliotheken',
    footerDescIntro: 'ist ein kostenloses Tool f\u00fcr Prompt-Engineers, Entwickler und fortgeschrittene KI-Nutzer. Schreibe deinen Prompt einmal und sende ihn sofort an',
    footerDescOutro: 'Kein Konto erforderlich. Keine Daten gespeichert.',
    topbarLibraries: 'Bibliotheken',
    charSingular: 'Zeichen',
    charPlural: 'Zeichen',
    noMatches: 'Keine passenden Prompts.',
    toastHistoryCleared: 'Verlauf gel\u00f6scht',
    toastEscAgain: 'Esc erneut dr\u00fccken zum Leeren',
    toastLargePrompt: 'Langer Prompt ({count} Zeichen). Kopiert \u2014 in {name} einf\u00fcgen.',
    toastCopiedOpen: 'Kopiert! In {name} einf\u00fcgen',
    conjAnd: 'und',
    dismissTemplate: 'Vorlage entfernen',
    openInProvider: 'Prompt in {name} \u00f6ffnen',
    themeLight: 'Zum hellen Modus wechseln',
    themeDark: 'Zum dunklen Modus wechseln',
    footerHome: 'Startseite',
    footerBlog: 'Blog',
    footerFaq: 'FAQ',
    homeBreadcrumb: 'Startseite',
    footerDisclaimer: 'Kostenloser, frei zug\u00e4nglicher Multi-LLM-Router. Nicht verbunden mit OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu oder Meta.',
    footerMade: 'Mit \u2764\ufe0f in M\u00fcnchen gemacht',
    skipToContent: 'Zum Hauptinhalt springen',
    titleCopy: 'In die Zwischenablage kopieren (\u2318 C)',
    titleSave: 'Prompt speichern (\u2318 S)',
    titleClear: 'Prompt l\u00f6schen (Esc)',
    titleCollapseSidebar: 'Seitenleiste einklappen (\u2318 B)',
    titleToggleSidebar: 'Seitenleiste umschalten (\u2318 B)',
    titleNewPrompt: 'Neuer Prompt (Esc)',
    ariaPromptText: 'Prompt-Text',
    ariaLangSelector: 'Sprachauswahl',
    untitledPrompt: 'Unbenannter Prompt',
    savedPromptFallback: 'Gespeicherter Prompt',
  },
  tr: {
    title: 'Prompt Router \u2014 Tek Promptu ChatGPT, Claude ve Gemini\u2019de A\u00e7',
    desc: 'Tek prompt yaz\u0131n; ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok ve Meta AI\u2019da an\u0131nda a\u00e7\u0131n. Yapay zeka yan\u0131tlar\u0131n\u0131 kar\u015f\u0131la\u015ft\u0131r\u0131n \u2014 \u00fccretsiz, kay\u0131ts\u0131z.',
    metaDesc: 'Tek prompt yaz\u0131n; ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok ve Meta AI\u2019da an\u0131nda a\u00e7\u0131n. Yapay zeka yan\u0131tlar\u0131n\u0131 kar\u015f\u0131la\u015ft\u0131r\u0131n \u2014 \u00fccretsiz, kay\u0131ts\u0131z.',
    ogLocale: 'tr_TR',
    ogImageAlt: 'Prompt Router \u2014 bir prompt, t\u00fcm yapay zeka',
    taglineHTML: 'Bir kez yaz, <em>her yere g\u00f6nder</em>',
    heroSub: 'ChatGPT, Claude, Gemini ve \u00e7ok daha fazlas\u0131n\u0131n yan\u0131tlar\u0131n\u0131 tek t\u0131kla kar\u015f\u0131la\u015ft\u0131r\u0131n.',
    quickPrompts: 'H\u0131zl\u0131 Promptlar',
    lblQuickPrompts: 'H\u0131zl\u0131 Promptlar',
    savedPrompts: 'Kaydedilenler',
    lblSavedPrompts: 'Kaydedilenler',
    history: 'Ge\u00e7mi\u015f',
    lblHistory: 'Ge\u00e7mi\u015f',
    sidebar: 'Men\u00fc',
    lblToggleSidebar: 'Men\u00fc',
    newPrompt: 'Yeni prompt',
    search: 'Promptlarda ara...',
    lblProviders: '\u015eurada a\u00e7',
    placeholder: 'Prompt\u2019unuzu buraya yaz\u0131n veya yap\u0131\u015ft\u0131r\u0131n\u2026',
    copyBtn: 'Kopyala',
    saveBtn: 'Kaydet',
    clearBtn: 'Temizle',
    lblCats: 'Kategoriler',
    lblPrompts: 'Promptlar',
    lblPrompt: 'Prompt\u2019unuz',
    lblRelated: 'Daha fazla prompt k\u00fct\u00fcphanesi ke\u015ffedin',
    lblAll: 'T\u00fcm\u00fc',
    promptLibraries: 'Prompt K\u00fct\u00fcphaneleri',
    footerDescIntro: "prompt m\u00fchendisleri, geli\u015ftiriciler ve ileri d\u00fczey yapay zeka kullan\u0131c\u0131lar\u0131 i\u00e7in \u00fccretsiz bir ara\u00e7t\u0131r. Prompt'unuzu bir kez yaz\u0131n ve an\u0131nda \u015furaya g\u00f6nderin:",
    footerDescOutro: 'Hesap gerekmez. Veri saklanmaz.',
    topbarLibraries: 'K\u00fct\u00fcphaneler',
    charSingular: 'karakter',
    charPlural: 'karakter',
    noMatches: 'E\u015fle\u015fen prompt yok.',
    toastHistoryCleared: 'Ge\u00e7mi\u015f temizlendi',
    toastEscAgain: 'Temizlemek i\u00e7in tekrar Esc tu\u015funa bas\u0131n',
    toastLargePrompt: 'Prompt \u00e7ok uzun ({count} karakter). Panoya kopyaland\u0131 \u2014 {name} i\u00e7ine yap\u0131\u015ft\u0131r\u0131n.',
    toastCopiedOpen: 'Kopyaland\u0131! {name} i\u00e7ine yap\u0131\u015ft\u0131r\u0131n',
    conjAnd: 've',
    dismissTemplate: '\u015eablonu kald\u0131r',
    openInProvider: '{name} ile a\u00e7',
    themeLight: 'A\u00e7\u0131k temaya ge\u00e7',
    themeDark: 'Koyu temaya ge\u00e7',
    footerHome: 'Ana Sayfa',
    footerBlog: 'Blog',
    footerFaq: 'SSS',
    homeBreadcrumb: 'Ana Sayfa',
    footerDisclaimer: '\u00dccretsiz, a\u00e7\u0131k eri\u015fimli \u00e7oklu LLM y\u00f6nlendirici. OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu veya Meta ile ba\u011flant\u0131l\u0131 de\u011fildir.',
    footerMade: 'M\u00fcnih\u2019te \u2764\ufe0f ile yap\u0131ld\u0131',
    skipToContent: 'Ana i\u00e7eri\u011fe atla',
    titleCopy: 'Panoya kopyala (\u2318 C)',
    titleSave: 'Promptu kaydet (\u2318 S)',
    titleClear: 'Promptu temizle (Esc)',
    titleCollapseSidebar: 'Kenar \u00e7ubu\u011funu daralt (\u2318 B)',
    titleToggleSidebar: 'Kenar \u00e7ubu\u011funu a\u00e7/kapat (\u2318 B)',
    titleNewPrompt: 'Yeni prompt (Esc)',
    ariaPromptText: 'Prompt metni',
    ariaLangSelector: 'Dil se\u00e7ici',
    untitledPrompt: 'Ba\u015fl\u0131ks\u0131z Prompt',
    savedPromptFallback: 'Kay\u0131tl\u0131 Prompt',
  },
  en: {
    title: 'Prompt Router \u2014 Send One Prompt to ChatGPT, Claude, Gemini & More',
    desc: 'Write one prompt and open it in ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok, Meta AI & more. Compare AI responses side-by-side \u2014 free, no login.',
    metaDesc: 'Write one prompt and open it in ChatGPT, Claude, Gemini, Perplexity, DeepSeek, Grok, Meta AI & more. Compare AI responses side-by-side \u2014 free, no login.',
    ogLocale: 'en_US',
    ogImageAlt: 'Prompt Router \u2014 one prompt, every AI',
    taglineHTML: 'Write once, <em>send everywhere</em>',
    heroSub: 'Compare responses from ChatGPT, Claude, Gemini, and many more in one click.',
    quickPrompts: 'Quick Prompts',
    lblQuickPrompts: 'Quick Prompts',
    savedPrompts: 'Saved',
    lblSavedPrompts: 'Saved',
    history: 'History',
    lblHistory: 'History',
    sidebar: 'Sidebar',
    lblToggleSidebar: 'Sidebar',
    newPrompt: 'New prompt',
    search: 'Search prompts...',
    lblProviders: 'Open in',
    placeholder: 'Write your prompt here, then pick an AI below...',
    copyBtn: 'Copy',
    saveBtn: 'Save',
    clearBtn: 'Clear',
    lblCats: 'Categories',
    lblPrompts: 'Prompts',
    lblPrompt: 'Your prompt',
    lblRelated: 'Explore more prompt libraries',
    lblAll: 'All',
    promptLibraries: 'Prompt Libraries',
    footerDescIntro: 'is a free tool for prompt engineers, developers, and AI power users. Write your prompt once and send it instantly to',
    footerDescOutro: 'No account needed. No data stored.',
    topbarLibraries: 'Libraries',
    charSingular: 'character',
    charPlural: 'characters',
    noMatches: 'No matching prompts.',
    toastHistoryCleared: 'History cleared',
    toastEscAgain: 'Press Esc again to clear prompt',
    toastLargePrompt: 'Prompt is large ({count} chars). Copied \u2014 paste into {name}.',
    toastCopiedOpen: 'Copied! Paste into {name}',
    conjAnd: 'and',
    dismissTemplate: 'Dismiss template',
    openInProvider: 'Open prompt in {name}',
    themeLight: 'Switch to light mode',
    themeDark: 'Switch to dark mode',
    footerHome: 'Home',
    footerBlog: 'Blog',
    footerFaq: 'FAQ',
    homeBreadcrumb: 'Home',
    footerDisclaimer: 'Free, open-access multi-LLM router. Not affiliated with OpenAI, Anthropic, Google, Microsoft, Perplexity, DeepSeek, xAI, Mistral, Alibaba, Moonshot, Zhipu, or Meta.',
    footerMade: 'Made with \u2764\ufe0f in Munich',
    skipToContent: 'Skip to main content',
    titleCopy: 'Copy to clipboard (\u2318 C)',
    titleSave: 'Save prompt (\u2318 S)',
    titleClear: 'Clear prompt (Esc)',
    titleCollapseSidebar: 'Collapse sidebar (\u2318 B)',
    titleToggleSidebar: 'Toggle sidebar (\u2318 B)',
    titleNewPrompt: 'New prompt (Esc)',
    ariaPromptText: 'Prompt text',
    ariaLangSelector: 'Language selector',
    untitledPrompt: 'Untitled Prompt',
    savedPromptFallback: 'Saved Prompt',
  }
};

