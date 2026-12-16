import type { Locale } from "./locales";

type Copy = {
  menu: string;
  closeMenu: string;
  collapse: string;
  expand: string;
  photos: string;
  pdfImages: string;
  metadata: string;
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
    pdfTitle: "PDF to JPG or PNG Converter – No Upload",
    formatChoice: {
      question: "Should I convert a PDF to JPG or PNG?",
      answer:
        "Choose JPG for pages with photos when file size matters. Try PNG for text, diagrams or screenshots. Check small print after saving, especially with a low size limit.",
    },
    pdfDescription:
      "Convert up to 20 PDF pages to JPG or PNG without uploading the file. Zoom in to check text, crop pages and download individual images or a ZIP.",
    faqTitle: "Photo editing and PDF conversion FAQ",
    pdfHeading: "Convert PDF pages to JPG or PNG",
    cropPage: {
      question: "How do I crop a PDF page before saving it as an image?",
      answer:
        "Import the page, choose Edit, then Crop. Drag the corners and choose Apply. Save the result as JPG or PNG. The original PDF stays unchanged.",
    },
    menu: "Tools and help",
    photos: "Compress photos",
    pdfImages: "PDF to JPG/PNG",
    metadata: "Photo metadata",
    faq: "FAQ",
    title: "Frequently asked questions",
    description:
      "Find out how to fit a photo under a file size limit, remove GPS data, combine or compress PDFs and save PDF pages as JPG or PNG.",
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
      "Wandle bis zu 20 PDF-Seiten ohne Upload in JPG oder PNG um. Vergrößere die Vorschau, schneide Seiten zu und speichere die Bilder einzeln oder als ZIP.",
    faqTitle: "Häufige Fragen zu Fotos und PDF-Dateien",
    pdfHeading: "PDF-Seiten in JPG oder PNG umwandeln",
    cropPage: {
      question:
        "Wie schneide ich eine PDF-Seite vor dem Speichern als Bild zu?",
      answer:
        "Importiere die Seite und wähle „Bearbeiten“, dann „Zuschneiden“. Ziehe an den Ecken und wähle „Anwenden“. Speichere das Bild als JPG oder PNG. Die PDF bleibt unverändert.",
    },
    menu: "Werkzeuge und Hilfe",
    photos: "Fotos komprimieren",
    pdfImages: "PDF in JPG/PNG",
    metadata: "Fotometadaten",
    faq: "FAQ",
    title: "Häufige Fragen",
    description:
      "So verkleinerst du Fotos auf die erlaubte Dateigröße, entfernst GPS-Daten, fügst PDFs zusammen, komprimierst sie und speicherst Seiten als JPG oder PNG.",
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
      "Convertissez jusqu’à 20 pages PDF en JPG ou PNG sur votre appareil. Zoomez pour lire le texte, recadrez et enregistrez les images séparément ou en ZIP.",
    faqTitle: "Questions sur les photos et les PDF",
    pdfHeading: "Convertir des pages PDF en JPG ou PNG",
    cropPage: {
      question:
        "Comment recadrer une page PDF avant de l’enregistrer en image ?",
      answer:
        "Importez la page, choisissez « Modifier », puis « Recadrer ». Faites glisser les coins et choisissez « Appliquer ». Enregistrez l’image en JPG ou PNG. Le PDF reste intact.",
    },
    menu: "Outils et aide",
    photos: "Compresser les photos",
    pdfImages: "PDF en JPG/PNG",
    metadata: "Métadonnées",
    faq: "FAQ",
    title: "Questions fréquentes",
    description:
      "Comment respecter la taille maximale d’une photo, supprimer les données GPS, fusionner ou compresser des PDF et convertir leurs pages en JPG ou PNG ?",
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
      "Convierte hasta 20 páginas de PDF a JPG o PNG en tu dispositivo. Amplía el texto, recorta las páginas y guarda las imágenes por separado o en un ZIP.",
    faqTitle: "Preguntas frecuentes sobre fotos y PDF",
    pdfHeading: "Convertir páginas de PDF a JPG o PNG",
    cropPage: {
      question:
        "¿Cómo recorto una página de PDF antes de guardarla como imagen?",
      answer:
        "Importa la página, elige «Editar» y luego «Recortar». Arrastra las esquinas y pulsa «Aplicar». Guarda la imagen en JPG o PNG. El PDF original queda intacto.",
    },
    menu: "Herramientas y ayuda",
    photos: "Comprimir fotos",
    pdfImages: "PDF a JPG/PNG",
    metadata: "Metadatos",
    faq: "Ayuda",
    title: "Preguntas frecuentes",
    description:
      "Aprende a reducir el peso de una foto, eliminar datos GPS, unir o comprimir archivos PDF y guardar sus páginas en JPG o PNG.",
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
      "Converti fino a 20 pagine PDF in JPG o PNG sul tuo dispositivo. Ingrandisci il testo, ritaglia le pagine e salva le immagini singolarmente o in un file ZIP.",
    faqTitle: "Domande frequenti su foto e PDF",
    pdfHeading: "Convertire pagine PDF in JPG o PNG",
    cropPage: {
      question: "Come ritaglio una pagina PDF prima di salvarla come immagine?",
      answer:
        "Importa la pagina, scegli «Modifica» e poi «Ritaglia». Trascina gli angoli e scegli «Applica». Salva l’immagine in JPG o PNG. Il PDF originale resta invariato.",
    },
    menu: "Strumenti e assistenza",
    photos: "Comprimi foto",
    pdfImages: "PDF in JPG/PNG",
    metadata: "Metadati foto",
    faq: "FAQ",
    title: "Domande frequenti",
    description:
      "Scopri come ridurre il peso di una foto, rimuovere i dati GPS, unire o comprimere file PDF e salvare le pagine in JPG o PNG.",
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
      "Перетвори до 20 сторінок PDF на JPG чи PNG без надсилання файлу на сервер. Збільш текст, обріж сторінки й збережи зображення окремо або в ZIP-архіві.",
    faqTitle: "Запитання про фото й конвертацію PDF",
    pdfHeading: "Перетворити PDF на JPG чи PNG",
    cropPage: {
      question: "Як обрізати сторінку PDF перед збереженням як зображення?",
      answer:
        "Імпортуй сторінку, вибери «Редагувати», а потім «Обрізати». Перетягни кути рамки й натисни «Застосувати». Збережи зображення у форматі JPG чи PNG. Оригінал PDF залишиться без змін.",
    },
    menu: "Інструменти й допомога",
    photos: "Стиснути фото",
    pdfImages: "PDF у JPG/PNG",
    metadata: "Метадані фото",
    faq: "Питання",
    title: "Питання та відповіді",
    description:
      "Як стиснути фото до потрібного розміру, видалити GPS-координати, об’єднати або стиснути PDF і зберегти сторінки у форматі JPG чи PNG?",
    question: "Як зберегти лише кілька сторінок PDF?",
    answer:
      "Вибери PDF і відкрий PDF без пароля розміром до 32 МіБ. Познач до 20 сторінок та імпортуй їх. Збережи зображення окремо або завантаж усі готові файли в ZIP-архіві. PDF залишається на твоєму пристрої.",
  },
};

export const photoPdfQuestions: Record<
  Locale,
  { question: string; answer: string }[]
> = {
  en: [
    {
      question: "How can I make a PDF under 2 MB from phone photos?",
      answer:
        "Choose 2 MB as the PDF size limit. Check the final size before saving. If the form requires less than 2 MB, choose 1 MB. Preview small print at full screen before sending.",
    },
    {
      question: "How do I keep a landscape photo from being cropped?",
      answer:
        "Choose automatic orientation so each page follows its photo. The entire edited image fits inside the margins. Choose image size and zero margins to avoid extra white space.",
    },
  ],
  de: [
    {
      question: "Wie erstelle ich aus Handyfotos eine PDF unter 2 MB?",
      answer:
        "Stelle die maximale PDF-Größe auf 2 MB und prüfe die Dateigröße vor dem Speichern. Verlangt das Formular weniger als 2 MB, wähle 1 MB. Prüfe kleine Schrift im Vollbild.",
    },
    {
      question: "Wie bleibt ein Foto im Querformat vollständig sichtbar?",
      answer:
        "Bei automatischer Ausrichtung folgt jede Seite dem Foto. Das bearbeitete Bild passt vollständig zwischen die Ränder. Wähle Bildgröße und 0 mm für ein Ergebnis ohne zusätzliche weiße Ränder.",
    },
  ],
  fr: [
    {
      question:
        "Comment créer un PDF de moins de 2 Mo avec des photos de téléphone ?",
      answer:
        "Fixez la taille maximale à 2 Mo et vérifiez la taille du PDF avant de l’enregistrer. Si le formulaire exige strictement moins de 2 Mo, choisissez 1 Mo. Vérifiez les petits caractères en plein écran.",
    },
    {
      question: "Comment garder toute la photo en mode paysage ?",
      answer:
        "L’orientation automatique adapte chaque page à la photo. L’image retouchée tient entre les marges. Pour éviter les bordures blanches supplémentaires, choisissez la taille de l’image et des marges de 0 mm.",
    },
  ],
  it: [
    {
      question: "Come creo un PDF sotto i 2 MB con le foto del telefono?",
      answer:
        "Imposta la dimensione massima a 2 MB e controlla il peso del PDF prima di salvarlo. Se il modulo richiede meno di 2 MB, scegli 1 MB. Verifica i caratteri piccoli a schermo intero.",
    },
    {
      question: "Come mantengo intera una foto orizzontale?",
      answer:
        "L’orientamento automatico adatta ogni pagina alla foto. L’immagine modificata rientra nei margini. Per evitare bordi bianchi aggiuntivi scegli le dimensioni della foto e margini di 0 mm.",
    },
  ],
  es: [
    {
      question: "¿Cómo creo un PDF de menos de 2 MB con fotos del móvil?",
      answer:
        "Fija el tamaño máximo en 2 MB y comprueba el tamaño del PDF antes de guardarlo. Si el formulario exige menos de 2 MB, elige 1 MB. Revisa la letra pequeña a pantalla completa.",
    },
    {
      question: "¿Cómo evito que se recorte una foto horizontal?",
      answer:
        "La orientación automática adapta cada página a la foto. La imagen editada cabe entera dentro de los márgenes. Para evitar bordes blancos adicionales, elige el tamaño de la imagen y márgenes de 0 mm.",
    },
  ],
  uk: [
    {
      question: "Як зробити PDF до 2 МБ із фото на телефоні?",
      answer:
        "Вибери ліміт 2 МБ і перевір розмір готового PDF перед збереженням. Якщо форма приймає лише файли, менші за 2 МБ, вибери 1 МБ. Переглянь дрібний текст на весь екран.",
    },
    {
      question: "Як умістити горизонтальне фото без обрізання?",
      answer:
        "Вибери автоматичну орієнтацію, щоб кожна сторінка відповідала фото. Відредаговане зображення повністю вміститься між полями. Щоб уникнути додаткових білих країв, вибери розмір фото та поля 0 мм.",
    },
  ],
};
