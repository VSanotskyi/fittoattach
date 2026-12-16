import { blurCopy } from "./blur-copy";
import type { Locale } from "./locales";

type Task =
  "blur-photo" | "pdf" | "images-to-pdf" | "compress-pdf" | "merge-pdf";
type Guide = { heading: string; steps: readonly [string, string, string] };

export const toolSteps: Record<Locale, Record<Task, Guide>> = {
  en: {
    "blur-photo": {
      heading: "How to hide details in a photo",
      steps: [
        `Choose a photo. Use “${blurCopy.en.cover}” for sensitive data, as blur can leave text readable.`,
        blurCopy.en.draw,
        `Select “${blurCopy.en.prepare}”, save the image and check it before sharing.`,
      ],
    },
    pdf: {
      heading: "How to save PDF pages as images",
      steps: [
        "Open a PDF without a password. Choose JPG for photos or PNG for text.",
        "Select up to 20 pages and import them.",
        "Check the images and save them individually or together as a ZIP.",
      ],
    },
    "images-to-pdf": {
      heading: "How to make a PDF from photos",
      steps: [
        "Add up to 20 photos and put them in page order.",
        "Choose a page size and set a file size limit for the PDF.",
        "Preview the pages, check that the text is readable and save the PDF.",
      ],
    },
    "compress-pdf": {
      heading: "How to reduce PDF file size",
      steps: [
        "Choose an unsigned PDF with up to 20 pages.",
        "Select a compression level and start compression.",
        "If the file gets smaller, check the fine print in the preview before saving.",
      ],
    },
    "merge-pdf": {
      heading: "How to combine PDF files",
      steps: [
        "Add PDFs with up to 20 pages in total.",
        "Reorder the pages with the arrows and rotate any sideways pages.",
        "Merge the PDFs, preview the result and save the file.",
      ],
    },
  },
  uk: {
    "blur-photo": {
      heading: "Як приховати деталі на фото",
      steps: [
        `Обери фото. Для чутливих даних вибери «${blurCopy.uk.cover}», бо розмитий текст іноді можна прочитати.`,
        blurCopy.uk.draw,
        `Натисни «${blurCopy.uk.prepare}», збережи фото й перевір його перед надсиланням.`,
      ],
    },
    pdf: {
      heading: "Як зберегти сторінки PDF як зображення",
      steps: [
        "Відкрий PDF без пароля. Обери JPG для фото або PNG для тексту.",
        "Вибери до 20 сторінок та імпортуй їх.",
        "Перевір зображення й збережи їх окремо або разом у ZIP-архіві.",
      ],
    },
    "images-to-pdf": {
      heading: "Як створити PDF із фото",
      steps: [
        "Додай до 20 фото й розташуй їх у потрібному порядку.",
        "Обери формат сторінки й задай максимальний розмір PDF.",
        "Переглянь сторінки, перевір, чи добре видно текст, і збережи PDF.",
      ],
    },
    "compress-pdf": {
      heading: "Як зменшити розмір PDF",
      steps: [
        "Обери PDF без цифрового підпису обсягом до 20 сторінок.",
        "Вибери рівень стиснення й стисни PDF.",
        "Якщо файл став меншим, перевір дрібний текст у попередньому перегляді й збережи PDF.",
      ],
    },
    "merge-pdf": {
      heading: "Як об’єднати кілька PDF",
      steps: [
        "Додай PDF, у яких разом до 20 сторінок.",
        "Стрілками зміни порядок сторінок і за потреби поверни їх.",
        "Об’єднай PDF, переглянь результат і збережи файл.",
      ],
    },
  },
  de: {
    "blur-photo": {
      heading: "So verbirgst du Details auf einem Foto",
      steps: [
        `Wähle ein Foto. Nutze für sensible Daten „${blurCopy.de.cover}“, denn unscharfer Text kann lesbar bleiben.`,
        blurCopy.de.draw,
        `Wähle „${blurCopy.de.prepare}“, speichere das Bild und prüfe es vor dem Teilen.`,
      ],
    },
    pdf: {
      heading: "So speicherst du PDF-Seiten als Bilder",
      steps: [
        "Öffne eine PDF ohne Passwort. Wähle JPG für Fotos oder PNG für Text.",
        "Wähle bis zu 20 Seiten aus und importiere sie.",
        "Prüfe die Bilder und speichere sie einzeln oder zusammen als ZIP-Datei.",
      ],
    },
    "images-to-pdf": {
      heading: "So erstellst du eine PDF aus Fotos",
      steps: [
        "Füge bis zu 20 Fotos hinzu und sortiere sie in der gewünschten Reihenfolge.",
        "Wähle das Papierformat und lege die maximale Dateigröße der PDF fest.",
        "Prüfe in der Vorschau, ob der Text lesbar ist, und speichere die PDF.",
      ],
    },
    "compress-pdf": {
      heading: "So verkleinerst du eine PDF",
      steps: [
        "Wähle eine PDF ohne digitale Signatur mit bis zu 20 Seiten.",
        "Wähle die Komprimierungsstufe und starte die Komprimierung.",
        "Ist die Datei kleiner, prüfe vor dem Speichern die kleine Schrift in der Vorschau.",
      ],
    },
    "merge-pdf": {
      heading: "So fügst du mehrere PDFs zusammen",
      steps: [
        "Füge PDFs mit insgesamt bis zu 20 Seiten hinzu.",
        "Sortiere die Seiten mit den Pfeilen und drehe sie bei Bedarf.",
        "Füge die PDFs zusammen, prüfe die Vorschau und speichere die Datei.",
      ],
    },
  },
  fr: {
    "blur-photo": {
      heading: "Comment masquer des détails sur une photo",
      steps: [
        `Choisissez une photo. Pour les données sensibles, utilisez « ${blurCopy.fr.cover} », car un texte flouté peut rester lisible.`,
        blurCopy.fr.draw,
        `Sélectionnez « ${blurCopy.fr.prepare} », enregistrez l’image et vérifiez-la avant de la partager.`,
      ],
    },
    pdf: {
      heading: "Comment convertir un PDF en PNG ?",
      steps: [
        "Ouvrez un PDF sans mot de passe. Choisissez PNG à la place du format JPG proposé par défaut.",
        "Sélectionnez jusqu’à 20 pages et importez-les.",
        "Vérifiez la lisibilité du texte. Enregistrez chaque page séparément ou téléchargez les images dans une archive ZIP.",
      ],
    },
    "images-to-pdf": {
      heading: "Comment créer un PDF à partir de photos",
      steps: [
        "Ajoutez jusqu’à 20 photos et placez-les dans l’ordre souhaité.",
        "Choisissez le format de page et fixez la taille maximale du PDF.",
        "Vérifiez la lisibilité du texte dans l’aperçu et enregistrez le PDF.",
      ],
    },
    "compress-pdf": {
      heading: "Comment réduire la taille d’un PDF",
      steps: [
        "Choisissez un PDF non signé de 20 pages maximum.",
        "Choisissez le niveau de compression et lancez la compression.",
        "Si le fichier est plus léger, vérifiez les petits caractères dans l’aperçu avant de l’enregistrer.",
      ],
    },
    "merge-pdf": {
      heading: "Comment fusionner plusieurs PDF",
      steps: [
        "Ajoutez des PDF contenant au total 20 pages maximum.",
        "Réorganisez les pages avec les flèches et faites-les pivoter si nécessaire.",
        "Fusionnez les PDF, vérifiez l’aperçu et enregistrez le fichier.",
      ],
    },
  },
  it: {
    "blur-photo": {
      heading: "Come nascondere i dettagli di una foto",
      steps: [
        `Scegli una foto. Per i dati sensibili usa «${blurCopy.it.cover}», perché il testo sfocato può restare leggibile.`,
        blurCopy.it.draw,
        `Seleziona «${blurCopy.it.prepare}», salva la foto e controllala prima di condividerla.`,
      ],
    },
    pdf: {
      heading: "Come salvare le pagine di un PDF come immagini",
      steps: [
        "Apri un PDF senza password. Scegli JPG per le foto o PNG per il testo.",
        "Seleziona fino a 20 pagine e importale.",
        "Controlla le immagini e salvale singolarmente o in un archivio ZIP.",
      ],
    },
    "images-to-pdf": {
      heading: "Come creare un PDF dalle foto",
      steps: [
        "Aggiungi fino a 20 foto e disponile nell’ordine desiderato.",
        "Scegli il formato della pagina e imposta la dimensione massima del PDF.",
        "Verifica che il testo sia leggibile nell’anteprima e salva il PDF.",
      ],
    },
    "compress-pdf": {
      heading: "Come ridurre le dimensioni di un PDF",
      steps: [
        "Scegli un PDF senza firma digitale di massimo 20 pagine.",
        "Scegli il livello di compressione e avvia la compressione.",
        "Se il file è più piccolo, controlla i caratteri piccoli nell’anteprima prima di salvarlo.",
      ],
    },
    "merge-pdf": {
      heading: "Come unire più PDF",
      steps: [
        "Aggiungi PDF per un totale di massimo 20 pagine.",
        "Riordina le pagine con le frecce e ruotale se necessario.",
        "Unisci i PDF, controlla l’anteprima e salva il file.",
      ],
    },
  },
  es: {
    "blur-photo": {
      heading: "Cómo ocultar detalles de una foto",
      steps: [
        `Elige una foto. Para los datos sensibles usa «${blurCopy.es.cover}», ya que el texto desenfocado puede seguir siendo legible.`,
        blurCopy.es.draw,
        `Selecciona «${blurCopy.es.prepare}», guarda la imagen y revísala antes de compartirla.`,
      ],
    },
    pdf: {
      heading: "Cómo guardar páginas de un PDF como imágenes",
      steps: [
        "Abre un PDF sin contraseña. Elige JPG para fotos o PNG para texto.",
        "Selecciona hasta 20 páginas e impórtalas.",
        "Revisa las imágenes y guárdalas por separado o en un archivo ZIP.",
      ],
    },
    "images-to-pdf": {
      heading: "Cómo crear un PDF con fotos",
      steps: [
        "Añade hasta 20 fotos y colócalas en el orden que quieras.",
        "Elige el tamaño de página y fija el tamaño máximo del PDF.",
        "Comprueba en la vista previa que el texto se lea bien y guarda el PDF.",
      ],
    },
    "compress-pdf": {
      heading: "Cómo reducir el tamaño de un PDF",
      steps: [
        "Elige un PDF sin firma digital de hasta 20 páginas.",
        "Elige el nivel de compresión e inicia la compresión.",
        "Si el archivo pesa menos, revisa la letra pequeña en la vista previa antes de guardarlo.",
      ],
    },
    "merge-pdf": {
      heading: "Cómo unir varios PDF",
      steps: [
        "Añade archivos PDF con un máximo de 20 páginas en total.",
        "Ordena las páginas con las flechas y gíralas si hace falta.",
        "Une los PDF, revisa la vista previa y guarda el archivo.",
      ],
    },
  },
};
