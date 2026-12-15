import type { Locale } from "./locales";

type Copy = {
  menu: string;
  photos: string;
  faq: string;
  title: string;
  description: string;
  question: string;
  answer: string;
};
export const navigationCopy: Record<Locale, Copy> = {
  en: {
    menu: "Tools and help",
    photos: "Photos",
    faq: "FAQ",
    title: "Frequently asked questions",
    description:
      "Find answers about photo size limits, editing, image formats and converting PDF pages to JPG or PNG in Fit to Attach.",
    question: "Can I save just a few pages of a PDF?",
    answer:
      "Yes. Choose PDF → JPG / PNG and open a PDF without a password (up to 32 MiB). Select up to 20 pages, then import them. Save each image separately or download the finished batch as a ZIP. Your PDF stays on your device.",
  },
  de: {
    menu: "Werkzeuge und Hilfe",
    photos: "Fotos",
    faq: "FAQ",
    title: "Häufige Fragen",
    description:
      "Antworten zu Dateigrößen, Bildbearbeitung, Formaten und der Umwandlung von PDF-Seiten in JPG oder PNG mit Fit to Attach.",
    question: "Kann ich einzelne PDF-Seiten speichern?",
    answer:
      "Ja. Wähle PDF → JPG / PNG und öffne eine PDF ohne Passwortschutz (bis zu 32 MiB). Wähle bis zu 20 Seiten aus und importiere sie. Speichere die Bilder einzeln oder zusammen als ZIP. Die PDF bleibt auf deinem Gerät.",
  },
  fr: {
    menu: "Outils et aide",
    photos: "Photos",
    faq: "FAQ",
    title: "Questions fréquentes",
    description:
      "Retrouvez les réponses sur la taille des fichiers, la retouche, les formats et la conversion de pages PDF en JPG ou PNG avec Fit to Attach.",
    question: "Puis-je enregistrer certaines pages d’un PDF ?",
    answer:
      "Oui. Choisissez PDF → JPG / PNG et ouvrez un PDF sans mot de passe (32 Mio maximum). Sélectionnez jusqu’à 20 pages et importez-les. Enregistrez les images une par une ou dans une archive ZIP. Le PDF reste sur votre appareil.",
  },
  es: {
    menu: "Herramientas y ayuda",
    photos: "Fotos",
    faq: "Ayuda",
    title: "Preguntas frecuentes",
    description:
      "Resuelve dudas sobre límites de tamaño, edición, formatos de imagen y conversión de páginas PDF a JPG o PNG con Fit to Attach.",
    question: "¿Puedo guardar solo algunas páginas de un PDF?",
    answer:
      "Sí. Elige PDF → JPG / PNG y abre un PDF sin contraseña de hasta 32 MiB. Selecciona hasta 20 páginas e impórtalas. Guarda las imágenes por separado o descarga el lote completo en un ZIP. El PDF se queda en tu dispositivo.",
  },
  it: {
    menu: "Strumenti e assistenza",
    photos: "Foto",
    faq: "FAQ",
    title: "Domande frequenti",
    description:
      "Risposte sui limiti di dimensione, sulla modifica delle foto e sulla conversione di pagine PDF in JPG o PNG con Fit to Attach.",
    question: "Posso salvare solo alcune pagine di un PDF?",
    answer:
      "Sì. Scegli PDF → JPG / PNG e apri un PDF senza password fino a 32 MiB. Seleziona fino a 20 pagine e importale. Salva le immagini singolarmente o scaricale in un archivio ZIP. Il PDF rimane sul dispositivo.",
  },
  uk: {
    menu: "Інструменти й допомога",
    photos: "Фото",
    faq: "Питання",
    title: "Питання та відповіді",
    description:
      "Дізнайся, як у Fit to Attach обрати розмір і формат фото, відредагувати зображення й перетворити сторінки PDF на JPG або PNG.",
    question: "Як зберегти лише кілька сторінок PDF?",
    answer:
      "Вибери PDF → JPG / PNG і відкрий PDF без пароля розміром до 32 МіБ. Познач до 20 сторінок та імпортуй їх. Збережи зображення окремо або завантаж усі готові файли в ZIP-архіві. PDF залишається на твоєму пристрої.",
  },
};
