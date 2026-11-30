export type Lang = "en" | "es";

export const translations = {
  en: {
    nav: {
      how: "How it works",
      search: "Search",
      pricing: "Pricing",
      cta: "Find my home",
      menu: "Menu",
    },
    hero: {
      label: "For international students · IE University Madrid",
      title: "Arrive already home.",
      sub: "Real, available Madrid homes matched to your budget, your campus and your life — in English or Spanish — so you never have to settle for the only flat that replied.",
      primary: "Find my home",
      secondary: "How it works",
      scroll: "Scroll",
    },
    problem: {
      label: "Why LookaHome",
      items: [
        {
          stat: "2 weeks",
          text: "Many students only secure housing two weeks before classes begin.",
        },
        {
          stat: "10 → 2",
          text: "One student messaged ten landlords. Two replied. One flat was already gone.",
        },
        {
          stat: "6 of 6",
          text: "Every student whose search we mapped in detail ended up outside their first-choice neighbourhood.",
        },
      ],
      caption: "Based on interviews with 15 international students, 2026.",
    },
    how: {
      label: "How it works",
      title: "Three steps, no account.",
      steps: [
        {
          n: "01",
          title: "Tell us how you want to live",
          text: "Budget, dates, bedrooms and bathrooms, neighbourhood feel, the amenities you need (washing machine, air conditioning) and what you want nearby (gym, supermarket).",
        },
        {
          n: "02",
          title: "See only homes that fit",
          text: "Real, available listings ranked by fit, with commute times to IE Tower and María de Molina and the nearest metro or bus stop.",
        },
        {
          n: "03",
          title: "Ask before you sign",
          text: "An assistant answers your questions about each home, in your language, and tells you honestly what still needs checking with the landlord.",
        },
      ],
    },
    campuses: {
      label: "Both campuses",
      title: "Close to where you study.",
      text: "Every home shows how long it takes to reach both campuses by public transport.",
      one: { name: "IE Tower", addr: "Paseo de la Castellana 259" },
      two: { name: "María de Molina", addr: "Calle María de Molina 11–13" },
    },
    areas: {
      label: "Neighbourhood feel",
      title: "Choose the life, then the flat.",
      items: [
        {
          title: "Lively & central",
          text: "Late dinners, terraces and everything within walking distance.",
          areas: "Malasaña · Chueca",
        },
        {
          title: "Quiet & residential",
          text: "Leafy streets, classic balconies and calm mornings.",
          areas: "Chamberí · Arapiles",
        },
        {
          title: "Student hub",
          text: "Close to campuses, affordable menus and easy transport.",
          areas: "Moncloa · Argüelles",
        },
        {
          title: "Upscale",
          text: "Elegant buildings, wide avenues and a refined pace.",
          areas: "Salamanca · Almagro",
        },
        {
          title: "Outer & affordable",
          text: "More space for your money, local life and a metro ride in.",
          areas: "Usera · Carabanchel · Vallecas",
        },
      ],
    },
    trust: {
      label: "Built on honesty",
      lines: [
        "Real listings, not stock photos.",
        "Clear about what we know — and what you should still ask.",
        "No account needed to start exploring.",
      ],
    },
    final: {
      title: "Start your search before the deadline starts you.",
      cta: "Find my home",
    },
    footer: {
      tagline: "Housing search for international students in Madrid.",
      note: "Prototype — built for IE University research. Listings sourced from idealista.",
      rights: "© 2026 LookaHome.",
    },
    soon: {
      label: "Coming soon",
      search: {
        title: "The search experience is on its way.",
        text: "Soon you will be able to filter real Madrid homes by budget, dates, amenities and commute to both IE campuses.",
      },
      pricing: {
        title: "Pricing is on its way.",
        text: "Simple and transparent. We will publish it here before launch.",
      },
      how: {
        title: "The full story is on its way.",
        text: "A detailed walkthrough of how LookaHome matches you with homes. For now, see the summary on the home page.",
      },
      listing: {
        title: "This home is not available yet.",
        text: "Individual listing pages arrive in the next step of the prototype.",
      },
      back: "Back home",
    },
  },
  es: {
    nav: {
      how: "Cómo funciona",
      search: "Buscar",
      pricing: "Precios",
      cta: "Encuentra tu casa",
      menu: "Menú",
    },
    hero: {
      label: "Para estudiantes internacionales · IE University Madrid",
      title: "Llega y estarás en casa.",
      sub: "Pisos reales y disponibles en Madrid según tu presupuesto, tu campus y tu forma de vivir — en inglés o en español — para que nunca tengas que conformarte con el único piso que te contestó.",
      primary: "Encuentra tu casa",
      secondary: "Cómo funciona",
      scroll: "Desliza",
    },
    problem: {
      label: "Por qué LookaHome",
      items: [
        {
          stat: "2 semanas",
          text: "Muchos estudiantes no cierran su piso hasta dos semanas antes de empezar las clases.",
        },
        {
          stat: "10 → 2",
          text: "Un estudiante escribió a diez caseros. Le contestaron dos. Un piso ya estaba alquilado.",
        },
        {
          stat: "6 de 6",
          text: "Todos los estudiantes cuya búsqueda seguimos en detalle acabaron fuera de su barrio preferido.",
        },
      ],
      caption: "A partir de entrevistas con 15 estudiantes internacionales, 2026.",
    },
    how: {
      label: "Cómo funciona",
      title: "Tres pasos, sin registro.",
      steps: [
        {
          n: "01",
          title: "Cuéntanos cómo quieres vivir",
          text: "Presupuesto, fechas, habitaciones y baños, el ambiente del barrio, los servicios que necesitas (lavadora, aire acondicionado) y lo que quieres tener cerca (gimnasio, supermercado).",
        },
        {
          n: "02",
          title: "Ve solo los pisos que encajan",
          text: "Anuncios reales y disponibles ordenados por afinidad, con el tiempo de trayecto a IE Tower y a María de Molina y la parada de metro o autobús más cercana.",
        },
        {
          n: "03",
          title: "Pregunta antes de firmar",
          text: "Un asistente responde a tus dudas sobre cada piso, en tu idioma, y te dice con honestidad qué conviene confirmar con el casero.",
        },
      ],
    },
    campuses: {
      label: "Los dos campus",
      title: "Cerca de donde estudias.",
      text: "Cada piso indica cuánto se tarda en llegar a los dos campus en transporte público.",
      one: { name: "IE Tower", addr: "Paseo de la Castellana 259" },
      two: { name: "María de Molina", addr: "Calle María de Molina 11–13" },
    },
    areas: {
      label: "Ambiente del barrio",
      title: "Elige primero la vida, después el piso.",
      items: [
        {
          title: "Animado y céntrico",
          text: "Cenas tardías, terrazas y todo a un paseo de distancia.",
          areas: "Malasaña · Chueca",
        },
        {
          title: "Tranquilo y residencial",
          text: "Calles con árboles, balcones clásicos y mañanas en calma.",
          areas: "Chamberí · Arapiles",
        },
        {
          title: "Zona estudiantil",
          text: "Cerca de los campus, menús asequibles y buen transporte.",
          areas: "Moncloa · Argüelles",
        },
        {
          title: "Elegante",
          text: "Edificios señoriales, avenidas anchas y un ritmo pausado.",
          areas: "Salamanca · Almagro",
        },
        {
          title: "Periferia asequible",
          text: "Más espacio por tu dinero, vida de barrio y el metro a mano.",
          areas: "Usera · Carabanchel · Vallecas",
        },
      ],
    },
    trust: {
      label: "Hecho con honestidad",
      lines: [
        "Anuncios reales, no fotos de catálogo.",
        "Claros con lo que sabemos — y con lo que aún deberías preguntar.",
        "No necesitas cuenta para empezar a explorar.",
      ],
    },
    final: {
      title: "Empieza tu búsqueda antes de que te empiece el plazo.",
      cta: "Encuentra tu casa",
    },
    footer: {
      tagline: "Búsqueda de vivienda para estudiantes internacionales en Madrid.",
      note: "Prototipo — creado para una investigación de IE University. Anuncios procedentes de idealista.",
      rights: "© 2026 LookaHome.",
    },
    soon: {
      label: "Muy pronto",
      search: {
        title: "El buscador está en camino.",
        text: "Pronto podrás filtrar pisos reales de Madrid por presupuesto, fechas, servicios y trayecto a los dos campus del IE.",
      },
      pricing: {
        title: "Los precios están en camino.",
        text: "Sencillos y transparentes. Los publicaremos aquí antes del lanzamiento.",
      },
      how: {
        title: "La explicación completa está en camino.",
        text: "Un recorrido detallado de cómo LookaHome te encuentra piso. Mientras tanto, tienes el resumen en la página principal.",
      },
      listing: {
        title: "Este piso aún no está disponible.",
        text: "Las páginas de cada anuncio llegarán en el siguiente paso del prototipo.",
      },
      back: "Volver al inicio",
    },
  },
} as const;

export type Dict = (typeof translations)["en"];
