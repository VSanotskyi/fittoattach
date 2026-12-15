import type { Locale } from "./locales";

type Copy = {
  menu: string;
  closeMenu: string;
  collapse: string;
  expand: string;
  photos: string;
  faq: string;
  title: string;
  faqTitle: string;
  pdfTitle: string;
  formatChoice: { question: string; answer: string };
  pdfHeading: string;
  pdfDescription: string;
  cropPage: { question: string; answer: string };
  description: string;
  question: string;
  answer: string;
};
export const navigationCopy: Record<Locale, Copy> = {
  en: {
    closeMenu: "Close menu",
    collapse: "Collapse sidebar",
    expand: "Expand sidebar",
    pdfTitle: "PDF to JPG or PNG Converter Online",
    formatChoice: {
      question: "Should I convert a PDF to JPG or PNG?",
      answer:
        "Choose JPG for pages with photos when file size matters. Try PNG for text, diagrams or screenshots. Check small print after saving, especially with a low size limit.",
    },
    pdfDescription:
      "Convert up to 20 PDF pages to JPG or PNG in your browser. Crop or rotate each page and save images separately or together in a ZIP file.",
    faqTitle: "Photo editing and PDF conversion FAQ",
    pdfHeading: "Convert PDF pages to JPG or PNG",
    cropPage: {
      question: "How do I crop a PDF page before saving it as an image?",
      answer:
        "Import the page, choose Edit, then Crop. Drag the corners and choose Apply. Save the result as JPG or PNG. The original PDF stays unchanged.",
    },
    menu: "Tools and help",
    photos: "Photos",
    faq: "FAQ",
    title: "Frequently asked questions",
    description:
      "Find answers about photo size limits, editing, image formats and converting PDF pages to JPG or PNG in Fit to Attach.",
    question: "Can I save just a few pages of a PDF?",
    answer:
      "Yes. Choose PDF and open a PDF without a password (up to 32 MiB). Select up to 20 pages, then import them. Save each image separately or download the finished batch as a ZIP. Your PDF stays on your device.",
  },
  de: {
    closeMenu: "Menü schließen",
    collapse: "Seitenleiste einklappen",
    expand: "Seitenleiste ausklappen",
    pdfTitle: "PDF in JPG oder PNG umwandeln – ohne Upload",
    formatChoice: {
      question: "Soll ich eine PDF in JPG oder PNG umwandeln?",
      answer:
        "Wähle JPG für Seiten mit Fotos, wenn die Dateigröße wichtig ist. Probiere PNG für Text, Diagramme oder Screenshots. Prüfe nach dem Speichern, ob kleine Schrift noch lesbar ist.",
    },
    pdfDescription:
      "Wandle bis zu 20 PDF-Seiten im Browser in JPG oder PNG um. Schneide die Bilder zu, drehe sie und speichere sie einzeln oder als ZIP-Datei.",
    faqTitle: "Häufige Fragen zu Fotos und PDF-Dateien",
    pdfHeading: "PDF-Seiten in JPG oder PNG umwandeln",
    cropPage: {
      question:
        "Wie schneide ich eine PDF-Seite vor dem Speichern als Bild zu?",
      answer:
        "Importiere die Seite und wähle „Bearbeiten“, dann „Zuschneiden“. Ziehe an den Ecken und wähle „Anwenden“. Speichere das Bild als JPG oder PNG. Die PDF bleibt unverändert.",
    },
    menu: "Werkzeuge und Hilfe",
    photos: "Fotos",
    faq: "FAQ",
    title: "Häufige Fragen",
    description:
      "Antworten zu Dateigrößen, Bildbearbeitung, Formaten und der Umwandlung von PDF-Seiten in JPG oder PNG mit Fit to Attach.",
    question: "Kann ich einzelne PDF-Seiten speichern?",
    answer:
      "Ja. Wähle PDF und öffne eine PDF ohne Passwortschutz (bis zu 32 MiB). Wähle bis zu 20 Seiten aus und importiere sie. Speichere die Bilder einzeln oder zusammen als ZIP. Die PDF bleibt auf deinem Gerät.",
  },
  fr: {
    closeMenu: "Fermer le menu",
    collapse: "Réduire la barre latérale",
    expand: "Développer la barre latérale",
    pdfTitle: "Convertir un PDF en JPG ou PNG en ligne",
    formatChoice: {
      question: "Faut-il convertir un PDF en JPG ou en PNG ?",
      answer:
        "Choisissez JPG pour les pages avec des photos si le poids du fichier est important. Essayez PNG pour le texte, les schémas ou les captures d’écran. Vérifiez que les petits caractères restent lisibles après l’enregistrement.",
    },
    pdfDescription:
      "Convertissez jusqu’à 20 pages PDF en JPG ou PNG dans votre navigateur. Recadrez ou faites pivoter les images et enregistrez-les séparément ou en ZIP.",
    faqTitle: "Questions sur les photos et les PDF",
    pdfHeading: "Convertir des pages PDF en JPG ou PNG",
    cropPage: {
      question:
        "Comment recadrer une page PDF avant de l’enregistrer en image ?",
      answer:
        "Importez la page, choisissez « Modifier », puis « Recadrer ». Faites glisser les coins et choisissez « Appliquer ». Enregistrez l’image en JPG ou PNG. Le PDF reste intact.",
    },
    menu: "Outils et aide",
    photos: "Photos",
    faq: "FAQ",
    title: "Questions fréquentes",
    description:
      "Retrouvez les réponses sur la taille des fichiers, la retouche, les formats et la conversion de pages PDF en JPG ou PNG avec Fit to Attach.",
    question: "Puis-je enregistrer certaines pages d’un PDF ?",
    answer:
      "Oui. Choisissez PDF et ouvrez un PDF sans mot de passe (32 Mio maximum). Sélectionnez jusqu’à 20 pages et importez-les. Enregistrez les images une par une ou dans une archive ZIP. Le PDF reste sur votre appareil.",
  },
  es: {
    closeMenu: "Cerrar menú",
    collapse: "Contraer barra lateral",
    expand: "Expandir barra lateral",
    pdfTitle: "Convertir PDF a JPG o PNG en línea",
    formatChoice: {
      question: "¿Conviene convertir un PDF a JPG o a PNG?",
      answer:
        "Elige JPG para páginas con fotos si importa el tamaño del archivo. Prueba PNG para texto, diagramas o capturas de pantalla. Después de guardar, comprueba que la letra pequeña se lea bien.",
    },
    pdfDescription:
      "Convierte hasta 20 páginas de PDF a JPG o PNG en tu navegador. Recorta o gira las imágenes y guárdalas por separado o en un archivo ZIP.",
    faqTitle: "Preguntas frecuentes sobre fotos y PDF",
    pdfHeading: "Convertir páginas de PDF a JPG o PNG",
    cropPage: {
      question:
        "¿Cómo recorto una página de PDF antes de guardarla como imagen?",
      answer:
        "Importa la página, elige «Editar» y luego «Recortar». Arrastra las esquinas y pulsa «Aplicar». Guarda la imagen en JPG o PNG. El PDF original queda intacto.",
    },
    menu: "Herramientas y ayuda",
    photos: "Fotos",
    faq: "Ayuda",
    title: "Preguntas frecuentes",
    description:
      "Resuelve dudas sobre límites de tamaño, edición, formatos de imagen y conversión de páginas PDF a JPG o PNG con Fit to Attach.",
    question: "¿Puedo guardar solo algunas páginas de un PDF?",
    answer:
      "Sí. Elige PDF y abre un PDF sin contraseña de hasta 32 MiB. Selecciona hasta 20 páginas e impórtalas. Guarda las imágenes por separado o descarga el lote completo en un ZIP. El PDF se queda en tu dispositivo.",
  },
  it: {
    closeMenu: "Chiudi menu",
    collapse: "Comprimi barra laterale",
    expand: "Espandi barra laterale",
    pdfTitle: "Convertire PDF in JPG o PNG online",
    formatChoice: {
      question: "È meglio convertire un PDF in JPG o PNG?",
      answer:
        "Scegli JPG per le pagine con foto se conta la dimensione del file. Prova PNG per testo, diagrammi o schermate. Dopo il salvataggio verifica che i caratteri piccoli siano leggibili.",
    },
    pdfDescription:
      "Converti fino a 20 pagine PDF in JPG o PNG nel browser. Ritaglia o ruota le immagini e salvale singolarmente o in un archivio ZIP.",
    faqTitle: "Domande frequenti su foto e PDF",
    pdfHeading: "Convertire pagine PDF in JPG o PNG",
    cropPage: {
      question: "Come ritaglio una pagina PDF prima di salvarla come immagine?",
      answer:
        "Importa la pagina, scegli «Modifica» e poi «Ritaglia». Trascina gli angoli e scegli «Applica». Salva l’immagine in JPG o PNG. Il PDF originale resta invariato.",
    },
    menu: "Strumenti e assistenza",
    photos: "Foto",
    faq: "FAQ",
    title: "Domande frequenti",
    description:
      "Risposte sui limiti di dimensione, sulla modifica delle foto e sulla conversione di pagine PDF in JPG o PNG con Fit to Attach.",
    question: "Posso salvare solo alcune pagine di un PDF?",
    answer:
      "Sì. Scegli PDF e apri un PDF senza password fino a 32 MiB. Seleziona fino a 20 pagine e importale. Salva le immagini singolarmente o scaricale in un archivio ZIP. Il PDF rimane sul dispositivo.",
  },
  uk: {
    closeMenu: "Закрити меню",
    collapse: "Згорнути бічну панель",
    expand: "Розгорнути бічну панель",
    pdfTitle: "Конвертувати PDF у JPG або PNG онлайн",
    formatChoice: {
      question: "Який формат вибрати для сторінок PDF — JPG чи PNG?",
      answer:
        "Вибери JPG для сторінок із фотографіями, якщо важливий розмір файлу. Для тексту, схем і знімків екрана спробуй PNG. Після збереження перевір, чи добре видно дрібний текст.",
    },
    pdfDescription:
      "Перетвори до 20 сторінок PDF на JPG чи PNG у браузері. Обріж або поверни зображення та збережи їх окремо чи разом у ZIP-архіві.",
    faqTitle: "Запитання про фото й конвертацію PDF",
    pdfHeading: "Як перетворити сторінки PDF на JPG чи PNG",
    cropPage: {
      question: "Як обрізати сторінку PDF перед збереженням як зображення?",
      answer:
        "Імпортуй сторінку, вибери «Редагувати», а потім «Обрізати». Перетягни кути рамки й натисни «Застосувати». Збережи зображення у форматі JPG чи PNG. Оригінал PDF залишиться без змін.",
    },
    menu: "Інструменти й допомога",
    photos: "Фото",
    faq: "Питання",
    title: "Питання та відповіді",
    description:
      "Дізнайся, як у Fit to Attach обрати розмір і формат фото, відредагувати зображення й перетворити сторінки PDF на JPG або PNG.",
    question: "Як зберегти лише кілька сторінок PDF?",
    answer:
      "Вибери PDF і відкрий PDF без пароля розміром до 32 МіБ. Познач до 20 сторінок та імпортуй їх. Збережи зображення окремо або завантаж усі готові файли в ZIP-архіві. PDF залишається на твоєму пристрої.",
  },
};
