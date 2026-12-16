import type { Locale } from "./locales";

import type { ImageError } from "../../lib/image-processing";

export type Dictionary = {
  title: string;
  nextStep: string;
  description: string;
  heading: string;
  introduction: string;
  guide: {
    heading: string;
    steps: string[];
    questions: { question: string; answer: string }[];
  };
  photo: {
    choose: string;
    batchLimit: string;
    batchQueued: string;
    batchOriginal: string;
    batchSave: string;
    batchSaveFile: string;
    noFile: string;
    supportedFormats: string;
    sizeLimit: string;
    strictLimit: string;
    customLimit: string;
    customValue: string;
    limitUnit: string;
    invalidLimit: string;
    kilobytes: string;
    megabytes: string;
    processing: string;
    outputFormat: string;
    before: string;
    readyOutput: string;
    largerThanOriginal: string;
    unchanged: string;
    openPreview: string;
    closePreview: string;
    previewUnavailable: string;
    transparency: string;
    animation: string;
    confirmAnimation: string;
    confirm: string;
    cancel: string;
    save: string;
    errors: Record<Exclude<ImageError, "cancelled">, string>;
  };
  languageNavigation: string;
  suggestion: string;
  dismiss: string;
};

export const dictionaries = {
  en: {
    title: "Compress Images to 2 MB or Less Online | Fit to Attach",
    description:
      "Crop and compress up to 20 photos to 2 MB each for online forms. Choose 1.9 MB for a strict limit. Your photos stay on your device.",
    heading: "Compress an image to 2 MB or less",
    nextStep: "Does the form allow only half as much per photo?",
    introduction:
      "Crop photos and adjust brightness for online forms. Fit to Attach processes each image on your device.",
    guide: {
      heading: "How to compress a photo to 2 MB",
      steps: [
        "Choose a photo and leave the limit at 2 MB. If the form requires 500 KB, select that limit instead. The limit applies to each photo separately.",
        "For an iPhone photo in HEIC format, choose JPEG if the form asks for JPG. JPG and JPEG are the same format.",
        "Check the file size and save the result. If the original already meets both requirements, attach it directly to the form.",
      ],
      questions: [
        {
          question: "How do I compress an image to less than 2 MB?",
          answer:
            "Choose 1.9 MB as the size limit per photo. The default 2 MB limit also accepts files of exactly 2 MB.",
        },
        {
          question: "Can I compress a photo to 100 KB?",
          answer:
            "Choose 100 KB. This is the smallest limit. Check that small text is still readable before attaching the photo.",
        },
        {
          question: "Why does the form still reject my photo?",
          answer:
            "Check the required file format and pixel dimensions. A photo can meet the size limit and still be too wide. If the form requires JPG, choose JPEG and attach the saved file.",
        },
        {
          question: "How do I crop a photo to a square and keep it under 2 MB?",
          answer:
            "Choose Edit, then Crop, select 1:1 and drag the frame to position your subject. Select Apply, then choose 1.9 MB for a strict limit. Use Reset in the editor to restore the full photo.",
        },
        {
          question: "How can I brighten a dark photo before compressing it?",
          answer:
            "Choose Edit, then Adjust. Increase Brightness until you can see detail in the shadows. Hold the eye button to compare with the original. Choose Apply and check the file size before saving.",
        },
      ],
    },
    photo: {
      choose: "Choose a photo",
      batchLimit: "Up to 20 photos at a time",
      batchQueued: "Queued",
      batchOriginal: "Use the original",
      batchSave: "Save",
      batchSaveFile: "Save {file}",
      noFile: "No file selected",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Size limit per photo",
      strictLimit: "Under 2\u00a0MB? Use 1.9\u00a0MB",
      customLimit: "Custom limit",
      customValue: "Limit value",
      limitUnit: "Limit unit",
      invalidLimit:
        "Enter a value from 100 KB to 10 MB. Use whole KB or decimal MB.",
      kilobytes: "KB",
      megabytes: "MB",
      processing: "Processing photo...",
      outputFormat: "Output format",
      before: "Original",
      readyOutput: "Ready {format}",
      largerThanOriginal:
        "The {format} is larger than the original, but still fits the {limit} limit.",
      unchanged: "This file is already within {limit}. Use the original.",
      openPreview: "Open preview: {photo}",
      closePreview: "Close preview",
      previewUnavailable: "Preview unavailable",
      transparency:
        "This image has transparent areas. JPEG will replace them with a white background.",
      animation: "This image is animated. Only the first frame will be saved.",
      confirmAnimation: "Use first frame",
      confirm: "Use white background",
      cancel: "Cancel",
      save: "Save {format}",
      errors: {
        unsupportedFormat:
          "This format is unsupported. Choose a listed photo format.",
        invalidImage:
          "This image could not be read. Try choosing another copy.",
        inputTooLarge: "The source file exceeds the 32 MiB limit.",
        sourceEdgeTooLarge:
          "The image exceeds the decode limit of 8,192 pixels per side.",
        jpegSourceTooManyPixels:
          "The JPEG exceeds the decode limit of 50 megapixels.",
        pngSourceTooManyPixels:
          "The PNG exceeds the decode limit of 26 megapixels.",
        imageSourceTooManyPixels:
          "This image exceeds the decode limit of 26 megapixels.",
        heicDecodeFailed:
          "This HEIC or HEIF photo could not be opened. Try another copy.",
        decodeResizeFailed:
          "Your browser did not resize this JPEG to the decode limit of 4,096 pixels per side. Choose a smaller copy.",
        encodingFailed:
          "Your browser could not create {format}. Try another format or photo.",
        transparencyLost:
          "Your browser could not preserve transparency in {format}.",
        invalidDimensions:
          "Use whole numbers from 1 to 8192 px, up to 16 megapixels, or 1–400%.",
        limitUnreachable: "This photo could not fit within {limit}.",
      },
    },
    languageNavigation: "Choose a language",
    suggestion: "Switch to English",
    dismiss: "Dismiss",
  },
  de: {
    title: "Bild auf maximal 2 MB verkleinern – ohne Upload | Fit to Attach",
    description:
      "Schneide bis zu 20 Fotos zu und verkleinere sie auf je 2 MB. Für weniger als 2 MB wähle 1,9 MB. Alle Bilder bleiben auf deinem Gerät.",
    heading: "Bild auf 2 MB oder weniger verkleinern",
    nextStep: "Erlaubt das Formular pro Foto nur die Hälfte?",
    introduction:
      "Schneide Fotos für Onlineformulare zu und passe die Helligkeit an. Fit to Attach verarbeitet jedes Bild auf deinem Gerät.",
    guide: {
      heading: "So verkleinerst du ein Foto auf 2 MB",
      steps: [
        "Wähle ein Foto aus und lass das Limit bei 2 MB. Verlangt das Formular höchstens 500 KB, wähle diesen Wert. Das Limit gilt für jedes Foto einzeln.",
        "Wenn du ein HEIC-Foto vom iPhone hast und das Formular JPG verlangt, wähle JPEG. JPG und JPEG sind dasselbe Format.",
        "Prüfe die Dateigröße und speichere das Ergebnis. Erfüllt das Original bereits beide Vorgaben, kannst du es direkt im Formular anhängen.",
      ],
      questions: [
        {
          question: "Wie verkleinere ich ein Bild auf unter 2 MB?",
          answer:
            "Wähle 1,9 MB als Limit pro Foto. Beim Standardlimit von 2 MB darf die Datei genau 2 MB groß sein.",
        },
        {
          question: "Kann ich ein Foto auf 100 KB verkleinern?",
          answer:
            "Wähle 100 KB. Das ist der kleinste mögliche Wert. Prüfe vor dem Anhängen, ob kleine Schrift noch lesbar ist.",
        },
        {
          question: "Warum lehnt das Formular mein Foto trotzdem ab?",
          answer:
            "Prüfe das geforderte Dateiformat und die Maße in Pixeln. Auch eine kleine Datei kann ein zu breites Bild enthalten. Wenn JPG verlangt wird, wähle JPEG und hänge die gespeicherte Datei an.",
        },
        {
          question:
            "Wie schneide ich ein Foto quadratisch zu und bleibe unter 2 MB?",
          answer:
            "Wähle „Bearbeiten“, dann „Zuschneiden“ und dann 1:1. Verschiebe den Rahmen, bis der Ausschnitt passt. Wähle „Anwenden“ und stelle das Limit auf 1,9 MB. Mit „Zurücksetzen“ stellst du das ganze Bild wieder her.",
        },
        {
          question: "Wie helle ich ein dunkles Foto vor dem Verkleinern auf?",
          answer:
            "Wähle „Bearbeiten“ und dann „Anpassen“. Erhöhe die Helligkeit, bis Details im Schatten erkennbar sind. Halte das Augensymbol gedrückt, um das Original zu sehen. Wähle „Anwenden“ und prüfe vor dem Speichern die Dateigröße.",
        },
      ],
    },
    photo: {
      choose: "Foto auswählen",
      batchLimit: "Bis zu 20 Fotos auf einmal",
      batchQueued: "In der Warteschlange",
      batchOriginal: "Original verwenden",
      batchSave: "Speichern",
      batchSaveFile: "{file} speichern",
      noFile: "Keine Datei ausgewählt",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Größenlimit pro Foto",
      strictLimit: "Unter 2\u00a0MB? 1,9\u00a0MB wählen",
      customLimit: "Eigenes Limit",
      customValue: "Grenzwert",
      limitUnit: "Einheit",
      invalidLimit:
        "Gib einen Wert zwischen 100 KB und 10 MB ein. Verwende ganze KB oder Dezimalzahlen in MB.",
      kilobytes: "KB",
      megabytes: "MB",
      processing: "Foto wird verarbeitet...",
      outputFormat: "Ausgabeformat",
      before: "Original",
      readyOutput: "Fertiges {format}",
      largerThanOriginal:
        "Das {format} ist größer als das Original, überschreitet aber das Limit von {limit} nicht.",
      unchanged:
        "Die Datei ist bereits höchstens {limit} groß. Verwende das Original.",
      openPreview: "Fotovorschau öffnen: {photo}",
      closePreview: "Fotovorschau schließen",
      previewUnavailable: "Keine Vorschau verfügbar",
      transparency:
        "Dieses Bild enthält transparente Bereiche. Im JPEG werden sie durch einen weißen Hintergrund ersetzt.",
      animation:
        "Dieses Bild ist animiert. Nur das erste Bild wird gespeichert.",
      confirmAnimation: "Erstes Bild verwenden",
      confirm: "Weißen Hintergrund verwenden",
      cancel: "Abbrechen",
      save: "{format} speichern",
      errors: {
        unsupportedFormat:
          "Dieses Format wird nicht unterstützt. Wähle ein aufgeführtes Fotoformat.",
        invalidImage:
          "Dieses Bild konnte nicht gelesen werden. Wähle eine andere Kopie.",
        inputTooLarge: "Die Quelldatei überschreitet die Grenze von 32 MiB.",
        sourceEdgeTooLarge:
          "Das Bild überschreitet die Dekodiergrenze von 8.192 Pixeln pro Seite.",
        jpegSourceTooManyPixels:
          "Das JPEG überschreitet die Dekodiergrenze von 50 Megapixeln.",
        pngSourceTooManyPixels:
          "Das PNG überschreitet die Dekodiergrenze von 26 Megapixeln.",
        imageSourceTooManyPixels:
          "Das Bild überschreitet die Dekodiergrenze von 26 Megapixeln.",
        heicDecodeFailed:
          "Dieses HEIC- oder HEIF-Foto konnte nicht geöffnet werden. Versuche es mit einer anderen Kopie.",
        decodeResizeFailed:
          "Dein Browser konnte das JPEG nicht auf höchstens 4.096 Pixel pro Seite dekodieren. Wähle eine kleinere Kopie.",
        encodingFailed:
          "Dein Browser konnte {format} nicht erstellen. Versuche es mit einem anderen Format oder Foto.",
        transparencyLost:
          "Dein Browser konnte die Transparenz in {format} nicht erhalten.",
        invalidDimensions:
          "Ganze Zahlen von 1 bis 8192 px, bis 16 Megapixel oder 1–400 %.",
        limitUnreachable:
          "Dieses Foto lässt sich nicht auf {limit} verkleinern.",
      },
    },
    languageNavigation: "Sprache auswählen",
    suggestion: "Zu Deutsch wechseln",
    dismiss: "Schließen",
  },
  fr: {
    title: "Compresser une image à 2 Mo ou moins en ligne | Fit to Attach",
    description:
      "Recadrez et compressez jusqu’à 20 photos à 2 Mo chacune. Pour rester sous 2 Mo, choisissez 1,9 Mo. Vos photos restent sur votre appareil.",
    heading: "Compresser une image à 2 Mo maximum",
    nextStep:
      "Le formulaire accepte seulement la moitié de ce poids par photo ?",
    introduction:
      "Recadrez vos photos et ajustez la luminosité pour vos formulaires en ligne. Fit to Attach traite les images sur votre appareil.",
    guide: {
      heading: "Comment compresser une photo à 2 Mo",
      steps: [
        "Choisissez une photo et gardez la limite de 2 Mo. Si le formulaire impose un maximum de 500 Ko, sélectionnez cette limite. Elle s’applique à chaque photo.",
        "Pour une photo HEIC prise avec un iPhone, choisissez JPEG si le formulaire demande un fichier JPG. JPG et JPEG désignent le même format.",
        "Vérifiez la taille du fichier et enregistrez le résultat. Si la photo d’origine respecte déjà les deux critères, joignez-la directement au formulaire.",
      ],
      questions: [
        {
          question: "Comment réduire une image à moins de 2 Mo ?",
          answer:
            "Choisissez 1,9 Mo par photo. La limite par défaut de 2 Mo autorise aussi les fichiers de 2 Mo exactement.",
        },
        {
          question: "Puis-je compresser une photo à 100 Ko ?",
          answer:
            "Choisissez 100 Ko. C’est la limite minimale. Vérifiez que les petits caractères restent lisibles avant de joindre la photo.",
        },
        {
          question: "Pourquoi le formulaire refuse-t-il encore ma photo ?",
          answer:
            "Vérifiez le format demandé et les dimensions en pixels. Même si le fichier respecte la limite, la photo peut être trop large. Si le formulaire exige un JPG, choisissez JPEG et joignez le fichier enregistré.",
        },
        {
          question:
            "Comment recadrer une photo au format carré et rester sous 2 Mo ?",
          answer:
            "Choisissez « Modifier », puis « Recadrer », puis 1:1. Déplacez le cadre pour centrer le sujet. Sélectionnez « Appliquer » et fixez la limite à 1,9 Mo. Pour retrouver la photo entière, choisissez « Réinitialiser ».",
        },
        {
          question:
            "Comment éclaircir une photo sombre avant de la compresser ?",
          answer:
            "Choisissez « Modifier », puis « Réglages ». Augmentez la luminosité pour faire ressortir les détails dans les ombres. Maintenez le doigt sur l’icône en forme d’œil pour voir l’original. Choisissez « Appliquer » et vérifiez la taille du fichier avant de l’enregistrer.",
        },
      ],
    },
    photo: {
      choose: "Choisir une photo",
      batchLimit: "Jusqu’à 20 photos à la fois",
      batchQueued: "En attente",
      batchOriginal: "Utilisez l’original",
      batchSave: "Enregistrer",
      batchSaveFile: "Enregistrer {file}",
      noFile: "Aucun fichier sélectionné",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Taille maximale par photo",
      strictLimit: "Moins de 2\u00a0Mo ? Choisir 1,9\u00a0Mo",
      customLimit: "Limite personnalisée",
      customValue: "Valeur de la limite",
      limitUnit: "Unité",
      invalidLimit:
        "Saisissez une valeur de 100 Ko à 10 Mo. Utilisez des Ko entiers ou des Mo décimaux.",
      kilobytes: "Ko",
      megabytes: "Mo",
      processing: "Traitement de la photo...",
      outputFormat: "Format de sortie",
      before: "Originale",
      readyOutput: "{format} prêt",
      largerThanOriginal:
        "Le {format} est plus volumineux que l’original, mais reste dans la limite de {limit}.",
      unchanged: "Le fichier fait déjà {limit} ou moins. Utilisez l'original.",
      openPreview: "Ouvrir l’aperçu : {photo}",
      closePreview: "Fermer l’aperçu",
      previewUnavailable: "Aperçu indisponible",
      transparency:
        "Cette image contient des zones transparentes. Le JPEG les remplacera par un fond blanc.",
      animation:
        "Cette image est animée. Seule la première image sera enregistrée.",
      confirmAnimation: "Utiliser la première image",
      confirm: "Utiliser un fond blanc",
      cancel: "Annuler",
      save: "Enregistrer le {format}",
      errors: {
        unsupportedFormat:
          "Ce format n’est pas pris en charge. Choisissez un format photo indiqué.",
        invalidImage: "Cette image est illisible. Essayez une autre copie.",
        inputTooLarge: "Le fichier source dépasse la limite de 32 Mio.",
        sourceEdgeTooLarge:
          "L'image dépasse la limite de décodage de 8 192 pixels par côté.",
        jpegSourceTooManyPixels:
          "Le JPEG dépasse la limite de décodage de 50 mégapixels.",
        pngSourceTooManyPixels:
          "Le PNG dépasse la limite de décodage de 26 mégapixels.",
        imageSourceTooManyPixels:
          "L’image dépasse la limite de décodage de 26 mégapixels.",
        heicDecodeFailed:
          "Cette photo HEIC ou HEIF n’a pas pu être ouverte. Essayez une autre copie.",
        decodeResizeFailed:
          "Votre navigateur n'a pas pu décoder le JPEG en le réduisant à 4 096 pixels par côté au maximum. Choisissez une copie plus petite.",
        encodingFailed:
          "Votre navigateur n'a pas pu créer le fichier {format}. Essayez un autre format ou une autre photo.",
        transparencyLost:
          "Votre navigateur n'a pas pu conserver la transparence en {format}.",
        invalidDimensions:
          "Utilisez des entiers de 1 à 8192 px, jusqu’à 16 mégapixels, ou de 1 à 400 %.",
        limitUnreachable: "Impossible de réduire cette photo à {limit}.",
      },
    },
    languageNavigation: "Choisir la langue",
    suggestion: "Passer au français",
    dismiss: "Fermer",
  },
  it: {
    title: "Comprimere foto fino a 2 MB nel browser | Fit to Attach",
    description:
      "Ritaglia e comprimi fino a 20 foto a 2 MB ciascuna. Per restare sotto i 2 MB, scegli 1,9 MB. Le foto rimangono sul tuo dispositivo.",
    heading: "Comprimere una foto fino a 2 MB",
    nextStep: "Il modulo accetta solo la metà di questo peso per foto?",
    introduction:
      "Ritaglia le foto e regola la luminosità per i moduli online. Fit to Attach elabora le immagini sul tuo dispositivo.",
    guide: {
      heading: "Come comprimere una foto a 2 MB",
      steps: [
        "Scegli una foto e lascia il limite a 2 MB. Se il modulo accetta al massimo 500 KB, seleziona quel limite. Il limite vale per ogni singola foto.",
        "Se hai una foto HEIC scattata con un iPhone e il modulo richiede un file JPG, scegli JPEG. JPG e JPEG indicano lo stesso formato.",
        "Controlla le dimensioni del file e salva il risultato. Se la foto originale soddisfa già entrambi i requisiti, allegala direttamente al modulo.",
      ],
      questions: [
        {
          question: "Come ridurre una foto a meno di 2 MB?",
          answer:
            "Scegli il limite di 1,9 MB per foto. Il limite predefinito di 2 MB ammette anche file di 2 MB esatti.",
        },
        {
          question: "Posso comprimere una foto a 100 KB?",
          answer:
            "Scegli 100 KB. È il limite minimo. Prima di allegare la foto, verifica che i caratteri piccoli siano ancora leggibili.",
        },
        {
          question: "Perché il modulo rifiuta ancora la foto?",
          answer:
            "Controlla il formato richiesto e le dimensioni in pixel. Anche se il file rispetta il limite, la foto può essere troppo larga. Se il modulo richiede un JPG, scegli JPEG e allega il file salvato.",
        },
        {
          question: "Come ritagliare una foto quadrata e restare sotto i 2 MB?",
          answer:
            "Seleziona «Modifica», poi «Ritaglia» e scegli 1:1. Sposta il riquadro per centrare il soggetto, premi «Applica» e imposta il limite a 1,9 MB. Per tornare alla foto intera, premi «Ripristina».",
        },
        {
          question: "Come posso schiarire una foto scura prima di comprimerla?",
          answer:
            "Seleziona «Modifica», poi «Regola». Aumenta la luminosità finché riesci a distinguere i dettagli nelle ombre. Tieni premuta l’icona dell’occhio per vedere l’originale. Premi «Applica» e controlla le dimensioni del file prima di salvarlo.",
        },
      ],
    },
    photo: {
      choose: "Scegli una foto",
      batchLimit: "Fino a 20 foto alla volta",
      batchQueued: "In coda",
      batchOriginal: "Usa l’originale",
      batchSave: "Salva",
      batchSaveFile: "Salva {file}",
      noFile: "Nessun file selezionato",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Limite di dimensione per foto",
      strictLimit: "Meno di 2\u00a0MB? Scegli 1,9\u00a0MB",
      customLimit: "Limite personalizzato",
      customValue: "Valore del limite",
      limitUnit: "Unità",
      invalidLimit:
        "Inserisci un valore da 100 KB a 10 MB. Usa KB interi o MB decimali.",
      kilobytes: "KB",
      megabytes: "MB",
      processing: "Elaborazione della foto...",
      outputFormat: "Formato di output",
      before: "Originale",
      readyOutput: "{format} pronto",
      largerThanOriginal:
        "Il {format} è più grande dell’originale, ma rientra nel limite di {limit}.",
      unchanged: "Il file rientra già nel limite di {limit}. Usa l'originale.",
      openPreview: "Apri anteprima: {photo}",
      closePreview: "Chiudi anteprima",
      previewUnavailable: "Anteprima non disponibile",
      transparency:
        "Questa immagine contiene aree trasparenti. Il JPEG le sostituirà con uno sfondo bianco.",
      animation:
        "Questa immagine è animata. Verrà salvato solo il primo fotogramma.",
      confirmAnimation: "Usa il primo fotogramma",
      confirm: "Usa uno sfondo bianco",
      cancel: "Annulla",
      save: "Salva {format}",
      errors: {
        unsupportedFormat:
          "Questo formato non è supportato. Scegli uno dei formati indicati.",
        invalidImage:
          "Impossibile leggere questa immagine. Prova un'altra copia.",
        inputTooLarge: "Il file di origine supera il limite di 32 MiB.",
        sourceEdgeTooLarge:
          "L'immagine supera il limite di decodifica di 8.192 pixel per lato.",
        jpegSourceTooManyPixels:
          "Il JPEG supera il limite di decodifica di 50 megapixel.",
        pngSourceTooManyPixels:
          "Il PNG supera il limite di decodifica di 26 megapixel.",
        imageSourceTooManyPixels:
          "L’immagine supera il limite di decodifica di 26 megapixel.",
        heicDecodeFailed:
          "Impossibile aprire questa foto HEIC o HEIF. Prova un’altra copia.",
        decodeResizeFailed:
          "Il browser non è riuscito a decodificare il JPEG riducendolo a un massimo di 4.096 pixel per lato. Scegli una copia più piccola.",
        encodingFailed:
          "Il browser non è riuscito a creare il file {format}. Prova un altro formato o un'altra foto.",
        transparencyLost:
          "Il browser non è riuscito a mantenere la trasparenza in {format}.",
        invalidDimensions:
          "Usa numeri interi da 1 a 8192 px, fino a 16 megapixel, o da 1 a 400%.",
        limitUnreachable: "Impossibile ridurre questa foto a {limit}.",
      },
    },
    languageNavigation: "Scegli la lingua",
    suggestion: "Passa all'italiano",
    dismiss: "Chiudi",
  },
  es: {
    title: "Comprimir fotos a 2 MB o menos en línea | Fit to Attach",
    description:
      "Recorta y comprime hasta 20 fotos a 2 MB cada una. Para obtener menos de 2 MB, elige 1,9 MB. Tus fotos se quedan en tu dispositivo.",
    heading: "Comprimir una imagen a 2 MB o menos",
    nextStep: "¿El formulario solo permite la mitad de ese tamaño por foto?",
    introduction:
      "Recorta fotos y ajusta el brillo para formularios en línea. Fit to Attach procesa las imágenes en tu dispositivo.",
    guide: {
      heading: "Cómo comprimir una foto a 2 MB",
      steps: [
        "Elige una foto y deja el límite en 2 MB. Si el formulario admite un máximo de 500 KB, selecciona ese límite. Se aplica a cada foto por separado.",
        "Si tienes una foto HEIC de un iPhone y el formulario pide un archivo JPG, elige JPEG. JPG y JPEG son el mismo formato.",
        "Comprueba el tamaño del archivo y guarda el resultado. Si la foto original ya cumple ambos requisitos, adjúntala directamente al formulario.",
      ],
      questions: [
        {
          question: "¿Cómo comprimo una imagen a menos de 2 MB?",
          answer:
            "Elige el límite de 1,9 MB por foto. El límite predeterminado de 2 MB también admite archivos de exactamente 2 MB.",
        },
        {
          question: "¿Puedo comprimir una foto a 100 KB?",
          answer:
            "Elige 100 KB. Es el límite mínimo. Antes de adjuntar la foto, comprueba que la letra pequeña siga siendo legible.",
        },
        {
          question: "¿Por qué el formulario sigue rechazando la foto?",
          answer:
            "Revisa el formato y las dimensiones en píxeles que exige el formulario. Aunque el archivo cumpla el límite, la foto puede ser demasiado ancha. Si te piden JPG, elige JPEG y adjunta el archivo guardado.",
        },
        {
          question: "¿Cómo recorto una foto cuadrada que pese menos de 2 MB?",
          answer:
            "Pulsa «Editar» y luego «Recortar», elige 1:1 y mueve el marco para centrar el sujeto. Pulsa «Aplicar» y selecciona el límite de 1,9 MB. Para recuperar la foto completa, pulsa «Restablecer».",
        },
        {
          question: "¿Cómo aclaro una foto oscura antes de comprimirla?",
          answer:
            "Pulsa «Editar» y luego «Ajustes». Aumenta el brillo hasta distinguir los detalles en las sombras. Mantén pulsado el icono del ojo para ver el original. Pulsa «Aplicar» y comprueba el tamaño del archivo antes de guardarlo.",
        },
      ],
    },
    photo: {
      choose: "Elegir una foto",
      batchLimit: "Hasta 20 fotos a la vez",
      batchQueued: "En cola",
      batchOriginal: "Usa el original",
      batchSave: "Guardar",
      batchSaveFile: "Guardar {file}",
      noFile: "Ningún archivo seleccionado",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Límite de tamaño por foto",
      strictLimit: "¿Menos de 2\u00a0MB? Usar 1,9\u00a0MB",
      customLimit: "Límite personalizado",
      customValue: "Valor del límite",
      limitUnit: "Unidad",
      invalidLimit:
        "Introduce un valor entre 100 KB y 10 MB. Usa KB enteros o MB decimales.",
      kilobytes: "KB",
      megabytes: "MB",
      processing: "Procesando foto...",
      outputFormat: "Formato de salida",
      before: "Original",
      readyOutput: "{format} listo",
      largerThanOriginal:
        "El {format} pesa más que el original, pero cumple el límite de {limit}.",
      unchanged:
        "El archivo ya está dentro del límite de {limit}. Usa el original.",
      openPreview: "Abrir vista previa: {photo}",
      closePreview: "Cerrar vista previa",
      previewUnavailable: "Vista previa no disponible",
      transparency:
        "Esta imagen tiene zonas transparentes. El JPEG las sustituirá por un fondo blanco.",
      animation:
        "Esta imagen es animada. Solo se guardará el primer fotograma.",
      confirmAnimation: "Usar el primer fotograma",
      confirm: "Usar fondo blanco",
      cancel: "Cancelar",
      save: "Guardar {format}",
      errors: {
        unsupportedFormat:
          "Este formato no es compatible. Elige uno de los formatos indicados.",
        invalidImage: "No se pudo leer esta imagen. Prueba con otra copia.",
        inputTooLarge: "El archivo de origen supera el límite de 32 MiB.",
        sourceEdgeTooLarge:
          "La imagen supera el límite de decodificación de 8.192 píxeles por lado.",
        jpegSourceTooManyPixels:
          "El JPEG supera el límite de decodificación de 50 megapíxeles.",
        pngSourceTooManyPixels:
          "El PNG supera el límite de decodificación de 26 megapíxeles.",
        imageSourceTooManyPixels:
          "La imagen supera el límite de decodificación de 26 megapíxeles.",
        heicDecodeFailed:
          "No se pudo abrir esta foto HEIC o HEIF. Prueba con otra copia.",
        decodeResizeFailed:
          "El navegador no pudo decodificar el JPEG reduciéndolo a un máximo de 4.096 píxeles por lado. Elige una copia más pequeña.",
        encodingFailed:
          "El navegador no pudo crear el archivo {format}. Prueba otro formato u otra foto.",
        transparencyLost:
          "El navegador no pudo conservar la transparencia en {format}.",
        invalidDimensions:
          "Usa enteros de 1 a 8192 px, hasta 16 megapíxeles, o del 1 al 400 %.",
        limitUnreachable: "No se pudo reducir esta foto a {limit}.",
      },
    },
    languageNavigation: "Elige el idioma",
    suggestion: "Cambiar a español",
    dismiss: "Cerrar",
  },
  uk: {
    title: "Стиснути фото до 2 МБ онлайн без завантаження | Fit to Attach",
    description:
      "Обріж і стисни до 20 фото за раз. Ліміт 2 МБ діє для кожного файлу. Якщо потрібно менше ніж 2 МБ, вибери 1,9 МБ. Фото залишаються на пристрої.",
    heading: "Стиснути фото до 2 МБ",
    nextStep: "Форма дозволяє вдвічі менший файл для кожного фото?",
    introduction:
      "Обріж фото для анкети й налаштуй яскравість. Fit to Attach обробляє зображення на твоєму пристрої.",
    guide: {
      heading: "Як стиснути фото до 2 МБ",
      steps: [
        "Обери фото й залиш ліміт 2 МБ. Якщо форма приймає файли до 500 КБ, обери цей ліміт. Він діє для кожного фото окремо.",
        "Якщо фото з iPhone має формат HEIC, а форма вимагає JPG, обери JPEG. JPG і JPEG позначають той самий формат.",
        "Перевір розмір файлу та збережи результат. Якщо оригінал уже підходить за розміром і форматом, прикріпи його до форми без змін.",
      ],
      questions: [
        {
          question: "Як зробити фото меншим за 2 МБ?",
          answer:
            "Вибери ліміт 1,9 МБ для кожного фото. Стандартний ліміт 2 МБ допускає файли розміром рівно 2 МБ.",
        },
        {
          question: "Як стиснути фото до 100 КБ?",
          answer:
            "Обери 100 КБ. Це найменший доступний ліміт. Перш ніж прикріпити фото, перевір, чи можна прочитати дрібний текст.",
        },
        {
          question: "Чому форма досі не приймає фото?",
          answer:
            "Перевір вимоги до формату файлу й розмірів у пікселях. Навіть якщо файл вкладається в ліміт, фото може бути зашироким. Якщо потрібен JPG, обери JPEG і прикріпи збережений файл.",
        },
        {
          question:
            "Як обрізати фото до квадрата й зменшити файл до менш ніж 2 МБ?",
          answer:
            "Натисни «Редагувати», потім «Обрізати», вибери 1:1 і пересунь рамку, щоб у ній залишилася потрібна частина фото. Натисни «Застосувати» й вибери ліміт 1,9 МБ. Щоб повернути повний кадр, натисни «Скинути» в редакторі.",
        },
        {
          question: "Як освітлити темне фото перед стисненням?",
          answer:
            "Натисни «Редагувати» й вибери «Корекція». Збільшуй яскравість, доки не побачиш деталі в тінях. Утримуй кнопку з оком, щоб порівняти з оригіналом. Натисни «Застосувати» й перевір розмір файлу перед збереженням.",
        },
      ],
    },
    photo: {
      choose: "Обрати фото",
      batchLimit: "До 20 фото за раз",
      batchQueued: "У черзі",
      batchOriginal: "Використай оригінал",
      batchSave: "Зберегти",
      batchSaveFile: "Зберегти {file}",
      noFile: "Файл не вибрано",
      supportedFormats: "JPG, PNG, WebP, AVIF, GIF, BMP, HEIC/HEIF",
      sizeLimit: "Ліміт розміру на фото",
      strictLimit: "Менше ніж 2\u00a0МБ? Вибрати 1,9\u00a0МБ",
      customLimit: "Свій ліміт",
      customValue: "Значення ліміту",
      limitUnit: "Одиниця ліміту",
      invalidLimit:
        "Введи від 100 КБ до 10 МБ. Для КБ використовуй ціле число, для МБ можна десяткове.",
      kilobytes: "КБ",
      megabytes: "МБ",
      processing: "Обробка фото...",
      outputFormat: "Вихідний формат",
      before: "Оригінал",
      readyOutput: "Готовий {format}",
      largerThanOriginal:
        "{format} більший за оригінал, але вкладається в ліміт {limit}.",
      unchanged: "Файл уже вкладається в ліміт {limit}. Використай оригінал.",
      openPreview: "Відкрити прев’ю: {photo}",
      closePreview: "Закрити прев’ю",
      previewUnavailable: "Прев’ю недоступне",
      transparency:
        "Це зображення має прозорі ділянки. У JPEG їх замінить білий фон.",
      animation: "Зображення анімоване. Збережеться лише перший кадр.",
      confirmAnimation: "Використати перший кадр",
      confirm: "Використати білий фон",
      cancel: "Скасувати",
      save: "Зберегти {format}",
      errors: {
        unsupportedFormat:
          "Цей формат не підтримується. Обери один із перелічених форматів фото.",
        invalidImage:
          "Не вдалося прочитати зображення. Спробуй обрати іншу копію.",
        inputTooLarge: "Вхідний файл перевищує ліміт 32 МіБ.",
        sourceEdgeTooLarge:
          "Зображення перевищує ліміт декодування 8 192 пікселі на сторону.",
        jpegSourceTooManyPixels:
          "JPEG перевищує ліміт декодування 50 мегапікселів.",
        pngSourceTooManyPixels:
          "PNG перевищує ліміт декодування 26 мегапікселів.",
        imageSourceTooManyPixels:
          "Зображення перевищує ліміт декодування 26 мегапікселів.",
        heicDecodeFailed:
          "Не вдалося відкрити це фото HEIC або HEIF. Спробуй іншу копію.",
        decodeResizeFailed:
          "Браузер не зміг декодувати JPEG зі зменшенням до 4 096 пікселів на сторону. Обери меншу копію.",
        encodingFailed:
          "Браузер не зміг створити файл {format}. Спробуй інший формат або фото.",
        transparencyLost: "Браузер не зміг зберегти прозорість у {format}.",
        invalidDimensions:
          "Введи цілі числа від 1 до 8192 пікселів, до 16 мегапікселів, або від 1 до 400%.",
        limitUnreachable: "Фото не вдалося вмістити в {limit}.",
      },
    },
    languageNavigation: "Обрати мову",
    suggestion: "Перейти на українську",
    dismiss: "Закрити",
  },
} satisfies Record<Locale, Dictionary>;
