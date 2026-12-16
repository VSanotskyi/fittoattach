import type { Locale } from "./locales";
export const pdfActions = {
  en: {
    "split-pdf": {
      menu: "Split PDF",
      title: "Split a PDF into separate files",
      search: "Split PDF online by page range or extract pages",
      description:
        "Extract individual PDF pages or split a document into several PDFs in your browser. Check each group and save the files separately or in a ZIP.",
      heading: "How to split a PDF by page range",
      question: "Will I still be able to select text?",
      answer:
        "Yes, pages are copied directly. Text in a scan stays part of the image. Splitting a PDF does not remove hidden information from a page.",
      ranges: "Page ranges",
      hint: "Separate files with commas. For example, 1–3, 5 creates two PDFs.",
      invalid:
        "Use existing pages only once and enter ranges in ascending order.",
      each: "One file per page",
      steps: [
        "Choose a PDF from your device.",
        "Enter groups such as 1–3, 5 to create two files. Check the page previews.",
        "Prepare the PDFs, then save one file or download all parts as a ZIP.",
      ],
    },
    "sign-pdf": {
      menu: "Sign PDF",
      title: "Add a handwritten signature to a PDF",
      search: "Sign a PDF online with a handwritten signature",
      description:
        "Draw a signature with a finger, pen or mouse. Choose a page, adjust the signature and save a copy on your device. Your PDF stays in your browser.",
      heading: "How to add your signature to a PDF",
      question: "Does the signature verify my identity?",
      answer:
        "This drawing provides no cryptographic verification of identity or document integrity. If a certificate is required, use a digital signing service.",
      keyboard: "Space toggles the pen. Draw with the arrow keys.",
      pad: "Draw your signature",
      move: "Drag or use the arrow keys to move the signature.",
      size: "Signature size",
      place: "Place signature",
      undo: "Undo placement",
      steps: [
        "Choose a PDF and find the page you want to sign.",
        "Draw in the box and place your signature. Drag to move it or use the arrow keys.",
        "Adjust the size, prepare the PDF and check the copy before saving.",
      ],
    },
    confirm: "Replace PDF",
    replace: "Replace this PDF and discard your edits?",
    prepare: "Prepare PDF",
  },
  uk: {
    "split-pdf": {
      menu: "Розділити PDF",
      title: "Розділи PDF на окремі файли",
      search: "Розділити PDF онлайн або витягти сторінки",
      description:
        "Витягни окремі сторінки або розділи PDF на кілька файлів у браузері. Перевір кожну групу й збережи документи окремо або в ZIP-архіві.",
      heading: "Як розділити PDF за діапазонами сторінок",
      question: "Чи можна буде виділити текст?",
      answer:
        "Так, сторінки копіюються без перетворення на зображення. Текст на сканах залишиться частиною зображення. Поділ PDF не видаляє прихованих даних зі сторінки.",
      ranges: "Діапазони сторінок",
      hint: "Розділяй файли комами. Наприклад, 1–3, 5 створить два PDF.",
      invalid:
        "Вказуй наявні сторінки без повторів і записуй кожен діапазон від меншого числа до більшого.",
      each: "По файлу на сторінку",
      steps: [
        "Вибери PDF на своєму пристрої.",
        "Введи, наприклад, 1–3, 5, щоб отримати два файли. Перевір сторінки в кожній групі.",
        "Підготуй PDF і збережи потрібний файл або завантаж усе одним ZIP-архівом.",
      ],
    },
    "sign-pdf": {
      menu: "Підписати PDF",
      title: "Додай рукописний підпис до PDF",
      search: "Підписати PDF онлайн від руки",
      description:
        "Намалюй підпис пальцем, стилусом або мишею. Вибери сторінку, розмісти підпис і збережи копію документа. PDF залишається у браузері.",
      heading: "Як додати підпис до PDF",
      question: "Чи підтверджує підпис мою особу?",
      answer:
        "Малюнок не забезпечує криптографічної перевірки особи чи цілісності документа. Якщо потрібен КЕП, скористайся сервісом електронного підпису.",
      keyboard: "Пробіл піднімає або опускає перо. Малюй стрілками.",
      pad: "Намалюй підпис",
      move: "Перетягни підпис або перемісти його стрілками на клавіатурі.",
      size: "Розмір підпису",
      place: "Розмістити підпис",
      undo: "Скасувати розміщення",
      steps: [
        "Вибери PDF і знайди потрібну сторінку.",
        "Намалюй підпис у полі та додай його на сторінку. Перетягни підпис або скористайся стрілками.",
        "Налаштуй розмір, підготуй PDF і перевір копію перед збереженням.",
      ],
    },
    confirm: "Замінити PDF",
    replace: "Замінити PDF і відкинути зміни?",
    prepare: "Підготувати PDF",
  },
  de: {
    "split-pdf": {
      menu: "PDF teilen",
      title: "PDF in einzelne Dateien aufteilen",
      search: "PDF online teilen oder Seiten extrahieren",
      description:
        "Extrahiere einzelne Seiten oder teile deine PDF im Browser nach Seitenbereichen. Prüfe die Vorschau und speichere die Dateien einzeln oder als ZIP.",
      heading: "So teilst du eine PDF nach Seitenbereichen",
      question: "Bleibt der Text auswählbar?",
      answer:
        "Ja, die Seiten werden direkt kopiert. Text in einem Scan bleibt Teil des Bildes. Verborgene Daten auf einer Seite bleiben erhalten.",
      ranges: "Seitenbereiche",
      hint: "Trenne die Dateien durch Kommas. 1–3, 5 ergibt zwei PDFs.",
      invalid:
        "Verwende jede vorhandene Seite nur einmal und gib Bereiche in aufsteigender Reihenfolge ein.",
      each: "Eine Datei pro Seite",
      steps: [
        "Wähle eine PDF auf deinem Gerät aus.",
        "Gib z. B. 1–3, 5 für zwei Dateien ein und prüfe die Vorschau.",
        "Erstelle die PDFs und speichere einzelne Teile oder alle zusammen als ZIP.",
      ],
    },
    "sign-pdf": {
      menu: "PDF unterschreiben",
      title: "PDF von Hand unterschreiben",
      search: "PDF online mit eigener Unterschrift versehen",
      description:
        "Zeichne deine Unterschrift mit Finger, Stift oder Maus. Wähle eine Seite, passe die Größe an und speichere eine Kopie. Die PDF bleibt im Browser.",
      heading: "So fügst du eine Unterschrift ein",
      question: "Bestätigt die Unterschrift meine Identität?",
      answer:
        "Die Zeichnung bietet keine kryptografische Prüfung von Identität oder Dokumentintegrität. Für ein Zertifikat brauchst du einen digitalen Signaturdienst.",
      keyboard:
        "Leertaste hebt oder senkt den Stift. Zeichne mit den Pfeiltasten.",
      pad: "Unterschrift zeichnen",
      move: "Ziehe die Unterschrift oder verschiebe sie mit den Pfeiltasten.",
      size: "Größe der Unterschrift",
      place: "Unterschrift platzieren",
      undo: "Platzierung rückgängig machen",
      steps: [
        "Öffne eine PDF und wähle die Seite.",
        "Zeichne im Feld und platziere die Unterschrift per Ziehen oder mit den Pfeiltasten.",
        "Passe die Größe an, erstelle die PDF und prüfe die Kopie vor dem Speichern.",
      ],
    },
    confirm: "PDF ersetzen",
    replace: "PDF ersetzen und Änderungen verwerfen?",
    prepare: "PDF erstellen",
  },
  fr: {
    "split-pdf": {
      menu: "Diviser un PDF",
      title: "Diviser un PDF en plusieurs fichiers",
      search: "Diviser un PDF en ligne ou extraire des pages",
      description:
        "Extrayez des pages ou découpez votre PDF par plages dans le navigateur. Vérifiez les groupes et enregistrez les fichiers séparément ou au format ZIP.",
      heading: "Comment découper un PDF par plages de pages",
      question: "Le texte reste-t-il sélectionnable ?",
      answer:
        "Oui, les pages sont copiées directement. Le texte numérisé reste dans l’image. Les données cachées sur une page sont conservées.",
      ranges: "Plages de pages",
      hint: "Séparez les fichiers par des virgules. Par exemple, 1–3, 5 crée deux PDF.",
      invalid:
        "Utilisez chaque page existante une seule fois et saisissez les plages dans l’ordre croissant.",
      each: "Un fichier par page",
      steps: [
        "Choisissez un PDF sur votre appareil.",
        "Saisissez par exemple 1–3, 5 pour créer deux fichiers. Vérifiez les aperçus.",
        "Préparez les PDF et enregistrez un fichier ou téléchargez le tout au format ZIP.",
      ],
    },
    "sign-pdf": {
      menu: "Signer un PDF",
      title: "Ajouter une signature manuscrite à un PDF",
      search: "Signer un PDF en ligne à la main",
      description:
        "Tracez votre signature au doigt, au stylet ou à la souris. Choisissez la page, ajustez la taille et enregistrez une copie. Le PDF reste dans votre navigateur.",
      heading: "Comment signer un PDF à la main",
      question: "La signature prouve-t-elle mon identité ?",
      answer:
        "Le dessin ne permet aucune vérification cryptographique de votre identité ou de l’intégrité du document. Pour un certificat, utilisez un service de signature numérique.",
      keyboard:
        "La barre d’espace lève ou pose le stylo. Tracez avec les flèches.",
      pad: "Tracez votre signature",
      move: "Déplacez la signature à la souris, au doigt ou avec les flèches du clavier.",
      size: "Taille de la signature",
      place: "Placer la signature",
      undo: "Annuler le placement",
      steps: [
        "Ouvrez votre PDF et choisissez la page à signer.",
        "Tracez votre signature dans le cadre et placez-la par glissement ou avec les flèches du clavier.",
        "Ajustez la taille, préparez le PDF et vérifiez la copie avant de l’enregistrer.",
      ],
    },
    confirm: "Remplacer le PDF",
    replace: "Remplacer le PDF et abandonner les modifications ?",
    prepare: "Préparer le PDF",
  },
  es: {
    "split-pdf": {
      menu: "Dividir PDF",
      title: "Dividir un PDF en varios archivos",
      search: "Dividir PDF en línea o extraer páginas",
      description:
        "Extrae páginas sueltas o divide tu PDF por intervalos en el navegador. Revisa cada grupo y guarda los archivos por separado o juntos en un ZIP.",
      heading: "Cómo dividir un PDF por intervalos",
      question: "¿Podré seguir seleccionando el texto?",
      answer:
        "Sí, las páginas se copian directamente. El texto escaneado sigue siendo parte de la imagen. Los datos ocultos de una página se conservan.",
      ranges: "Intervalos de páginas",
      hint: "Separa los archivos con comas. Por ejemplo, 1–3, 5 crea dos PDF.",
      invalid:
        "Usa páginas existentes sin repetirlas y escribe cada intervalo en orden ascendente.",
      each: "Un archivo por página",
      steps: [
        "Elige un PDF de tu dispositivo.",
        "Escribe, por ejemplo, 1–3, 5 para crear dos archivos. Comprueba las vistas previas.",
        "Prepara los PDF y guarda un archivo o descarga todos en un ZIP.",
      ],
    },
    "sign-pdf": {
      menu: "Firmar PDF",
      title: "Añadir una firma manuscrita a un PDF",
      search: "Firmar un PDF en línea a mano",
      description:
        "Dibuja tu firma con el dedo, un lápiz digital o el ratón. Elige la página, ajusta la firma y guarda una copia. El PDF se queda en tu navegador.",
      heading: "Cómo firmar un PDF a mano",
      question: "¿La firma acredita mi identidad?",
      answer:
        "El dibujo no ofrece verificación criptográfica de la identidad ni de la integridad del documento. Si necesitas un certificado, usa un servicio de firma digital.",
      keyboard:
        "Pulsa espacio para subir o bajar el lápiz. Dibuja con las flechas.",
      pad: "Dibuja tu firma",
      move: "Arrastra la firma o usa las flechas del teclado para moverla.",
      size: "Tamaño de la firma",
      place: "Colocar firma",
      undo: "Deshacer colocación",
      steps: [
        "Abre un PDF y elige la página.",
        "Dibuja en el recuadro y coloca la firma. Arrástrala o usa las flechas del teclado.",
        "Ajusta el tamaño, prepara el PDF y revisa la copia antes de guardarla.",
      ],
    },
    confirm: "Reemplazar PDF",
    replace: "¿Reemplazar el PDF y descartar los cambios?",
    prepare: "Preparar PDF",
  },
  it: {
    "split-pdf": {
      menu: "Dividi PDF",
      title: "Dividi un PDF in più file",
      search: "Dividere un PDF online o estrarre pagine",
      description:
        "Estrai singole pagine o dividi un PDF per intervalli nel browser. Controlla i gruppi e salva i file separatamente o insieme in un archivio ZIP.",
      heading: "Come dividere un PDF per intervalli",
      question: "Il testo rimane selezionabile?",
      answer:
        "Sì, le pagine vengono copiate direttamente. Il testo di una scansione rimane parte dell’immagine. I dati nascosti nella pagina vengono conservati.",
      ranges: "Intervalli di pagine",
      hint: "Separa i file con virgole. Ad esempio, 1–3, 5 crea due PDF.",
      invalid:
        "Usa ogni pagina esistente una sola volta e indica gli intervalli in ordine crescente.",
      each: "Un file per pagina",
      steps: [
        "Scegli un PDF sul dispositivo.",
        "Inserisci ad esempio 1–3, 5 per creare due file. Controlla le anteprime.",
        "Prepara i PDF e salva un file o scaricali tutti in un archivio ZIP.",
      ],
    },
    "sign-pdf": {
      menu: "Firma PDF",
      title: "Aggiungi una firma a mano a un PDF",
      search: "Firmare un PDF online a mano",
      description:
        "Disegna la firma con un dito, una penna digitale o il mouse. Scegli la pagina, regola la firma e salva una copia. Il PDF rimane nel browser.",
      heading: "Come firmare un PDF a mano",
      question: "La firma conferma la mia identità?",
      answer:
        "Il disegno non offre una verifica crittografica dell’identità o dell’integrità del documento. Se serve un certificato, usa un servizio di firma digitale.",
      keyboard:
        "Premi spazio per alzare o abbassare la penna. Disegna con le frecce.",
      pad: "Disegna la firma",
      move: "Trascina la firma o usa i tasti freccia per spostarla.",
      size: "Dimensioni della firma",
      place: "Posiziona firma",
      undo: "Annulla posizionamento",
      steps: [
        "Apri il PDF e scegli la pagina da firmare.",
        "Disegna nel riquadro e posiziona la firma trascinandola o usando i tasti freccia.",
        "Regola le dimensioni, prepara il PDF e controlla la copia prima di salvarla.",
      ],
    },
    confirm: "Sostituisci PDF",
    replace: "Sostituire il PDF e scartare le modifiche?",
    prepare: "Prepara PDF",
  },
};
export type ActionCopy = (typeof pdfActions)[Locale];
