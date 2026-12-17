import type { Dictionary } from "./dictionaries";
import type { Locale, Tool } from "./locales";

type ToolCopy = Pick<
  Dictionary,
  "title" | "nextStep" | "heading" | "description" | "introduction" | "guide"
>;

export const toolCopy: Record<
  Locale,
  {
    related: string;
    home: { sizes: string; formats: string; hint: string; pdf: string };
  } & Record<Tool, ToolCopy>
> = {
  en: {
    home: {
      sizes: "File size and dimensions",
      formats: "Does the form reject your file format?",
      pdf: "What do you need to do with your PDF?",
      hint: "Choose the format of your original file. For PDF pages, use JPG for photos and PNG for small text or diagrams.",
    },
    kb100: {
      heading: "Compress an image to 100 KB",
      title: "Compress a Photo to 100 KB for a Form",
      description:
        "Reduce a portrait to 100 KB or less on your device. See how the limit can affect pixel dimensions and check the result before attaching it.",
      nextStep:
        "Need at least 600 pixels in height? If the form allows a larger file, try the next limit.",
      introduction:
        "Choose a photo to fit a 100,000-byte limit. Processing stays on your device.",
      guide: {
        heading: "Keep small details readable",
        steps: [
          "Start with the original photo and select JPEG for a portrait.",
          "Zoom in on the result to check edges and small text.",
          "If details blur, choose Edit, then Crop to remove empty margins. Select Apply.",
        ],
        questions: [
          {
            question: "Will my file be exactly 100 KB?",
            answer:
              "100 KB is the maximum. A smaller file is ready to use if it meets the form’s other requirements.",
          },
        ],
      },
    },
    kb200: {
      heading: "Compress an image to 200 KB",
      title: "Compress an Image to 200 KB Online",
      description:
        "Compress an image to 200 KB or less in your browser. Save it as a JPG and check the file size and pixel dimensions before submitting your form.",
      nextStep:
        "Does the form have a separate 100 KB limit for a profile picture?",
      introduction:
        "Choose up to 20 photos. The 200\u00a0KB limit applies to each photo. Keep JPEG selected if your form asks for a JPG.",
      guide: {
        heading: "Prepare a photo for a 200\u00a0KB upload",
        steps: [
          "Check the form’s accepted formats and minimum pixel dimensions.",
          "Select your photo and compare the compressed copy with the original.",
          "Save the copy and check its dimensions in the file properties before submitting.",
        ],
        questions: [
          {
            question: "How do I save a JPG under 200\u00a0KB?",
            answer:
              "Keep JPEG selected and set Custom limit to 190\u00a0KB. Check the saved photo’s pixel dimensions against the form’s requirements.",
          },
        ],
      },
    },
    mb1: {
      heading: "Compress an image to 1 MB",
      title: "Compress Photos to 1 MB Each",
      description:
        "Reduce up to 20 images to 1 MB each without uploading them. Compare the result with the original and plan the total size of your attachments.",
      nextStep: "Sharing a 1 MB file allowance between two photos?",
      introduction: "Each photo has its own 1 MB limit of 1,000,000 bytes.",
      guide: {
        heading: "Fit multiple photos into an attachment limit",
        steps: [
          "Check whether the limit applies per file or to the entire message.",
          "Select the original photos together to avoid compressing a saved copy twice.",
          "Check the combined size before attaching the files. Email encoding adds overhead.",
        ],
        questions: [
          {
            question: "Can I attach two photos with a shared 1 MB limit?",
            answer:
              "Try 500 KB per photo for a combined file limit. For a message size limit, leave extra space for encoding and text.",
          },
        ],
      },
    },
    png: {
      heading: "Convert PNG to JPG",
      title: "Convert PNG to JPG with a White Background",
      description:
        "Convert a PNG screenshot to JPG on your device. Confirm a white background for transparent areas and check small text before saving.",
      nextStep: "Is the downloaded image a .webp file instead?",
      introduction:
        "Choose a PNG to create a JPEG with a starting limit of 5 MB.",
      guide: {
        heading: "Check a screenshot before saving as JPG",
        steps: [
          "Select the original PNG and leave JPEG selected.",
          "If the image has transparent areas, confirm a white background to continue.",
          "Inspect small text and icons in the preview. Keep the original PNG if the edges look fuzzy.",
        ],
        questions: [
          {
            question: "Can a JPG keep a transparent background?",
            answer:
              "JPEG has no transparency. Choose PNG or WebP if you need to place a cutout over another background.",
          },
        ],
      },
    },
    webp: {
      heading: "Convert WebP to JPG",
      title: "Convert WebP to JPG Online",
      description:
        "Turn WebP into JPG in your browser. Preview the still frame of an animation, check the file size and save a JPEG for your form.",
      nextStep: "Is the source a transparent PNG screenshot?",
      introduction:
        "Select a WebP file. JPEG is selected with a 5 MB limit that you can change.",
      guide: {
        heading: "Make a WebP image compatible with a form",
        steps: [
          "Choose the downloaded .webp file without renaming it.",
          "For an animation, confirm that you want a single frame. Check the preview before saving.",
          "Save the JPG and check its size. Lower the limit if the form requires a smaller file.",
        ],
        questions: [
          {
            question: "Why is the JPG larger than the WebP?",
            answer:
              "WebP can store the same scene in fewer bytes. Changing the extension alone won’t convert the image.",
          },
        ],
      },
    },

    related: "More tools",
    compress: {
      heading: "Compress an image to 500 KB",
      title: "Compress JPG or PNG to 500 KB",
      description:
        "Compress JPG and PNG images to 500 KB or less per file. Choose up to 20 photos, preview each result and save it on your device.",
      nextStep:
        "Need to fit five equally sized photos into 1 MB of file space?",
      introduction:
        "Choose up to 20 photos to compress on your device. The preset limits each file to 500\u00a0KB.",
      guide: {
        heading: "How to reduce a photo to 500\u00a0KB",
        steps: [
          "Choose a photo and keep JPEG for a smaller file. If you need a transparent background, select PNG or WebP instead.",
          "Compare the result with the original. Zoom in on faces or small print to check that important details are clear.",
          "Save the new file. If the original already meets the size and format requirements, attach it directly.",
        ],
        questions: [
          {
            question: "Does 500\u00a0KB mean 500 × 500 pixels?",
            answer:
              "No. The 500\u00a0KB limit is 500,000 bytes per file. For a square photo, choose Edit, then Crop. Select 1:1 and click Apply. If the form requires exactly 500 × 500 pixels, check the saved file’s dimensions. Compression can reduce them.",
          },
          {
            question: "How do I compress a JPG to 500\u00a0KB or less?",
            answer:
              "Choose your JPG and keep JPEG selected. The preset allows exactly 500\u00a0KB. If the form requires less than 500\u00a0KB, set Custom limit to 490\u00a0KB.",
          },
        ],
      },
    },
    heic: {
      heading: "Convert HEIC to JPG",
      title: "Convert HEIC to JPG for iPhone Photos",
      description:
        "Turn HEIC or HEIF photos into JPG files in your browser. Check the orientation and set a size limit before attaching an iPhone photo to a form.",
      nextStep:
        "Does the form require a JPG of 500 KB or less? Use the original HEIC directly with this limit.",
      introduction:
        "Choose HEIC or HEIF photos from your phone or computer. JPEG is selected with a 5 MB limit per photo.",
      guide: {
        heading: "How to save an iPhone photo as JPG",
        steps: [
          "Choose the original HEIC file from Photos or Files on iPhone, or from a folder on your computer.",
          "Keep JPEG selected. For an application with a smaller upload limit, choose 2 MB or 500 KB per photo.",
          "Save each JPEG and attach the new .jpg file. Keep the HEIC original for future edits.",
        ],
        questions: [
          {
            question: "Can I just rename .heic to .jpg?",
            answer:
              "Changing the extension leaves the HEIC data intact. Conversion creates a JPEG that a site accepting JPG can read.",
          },
          {
            question: "Will the JPG look identical?",
            answer:
              "JPEG compression can soften detail. Check the preview before saving. Converting the original once avoids repeated compression.",
          },
        ],
      },
    },
  },
  de: {
    home: {
      sizes: "Dateigröße und Bildmaße",
      formats: "Akzeptiert das Formular dein Dateiformat nicht?",
      pdf: "Was möchtest du mit deiner PDF machen?",
      hint: "Wähle das Format deiner Originaldatei. Speichere PDF-Seiten mit Fotos als JPG und Seiten mit kleiner Schrift oder Diagrammen als PNG.",
    },
    kb100: {
      heading: "Bild auf 100 KB verkleinern",
      title: "Foto für ein Formular auf 100 KB verkleinern",
      description:
        "Verkleinere ein Porträt auf höchstens 100 KB. Sieh dir an, wie sich die Pixelmaße ändern können, und prüfe die Vorschau vor dem Anhängen.",
      nextStep:
        "Muss das Bild mindestens 600 Pixel hoch sein? Falls die Datei größer sein darf, probiere das nächste Limit.",
      introduction:
        "Wähle ein Bild für ein Formular mit einem Limit von 100.000 Byte. Es bleibt auf deinem Gerät.",
      guide: {
        heading: "So bleiben Details erkennbar",
        steps: [
          "Wähle das Originalfoto und für ein Porträt das Format JPEG.",
          "Vergrößere die Vorschau und prüfe Konturen und kleine Schrift.",
          "Sind Details unscharf? Wähle „Bearbeiten“ und dann „Zuschneiden“, entferne leere Ränder und klicke auf „Anwenden“.",
        ],
        questions: [
          {
            question: "Wird die Datei genau 100 KB groß?",
            answer:
              "100 KB ist die Obergrenze. Auch eine kleinere Datei eignet sich, wenn sie die übrigen Vorgaben erfüllt.",
          },
        ],
      },
    },
    kb200: {
      heading: "Bild auf 200 KB verkleinern",
      title: "Bild online auf 200 KB verkleinern",
      description:
        "Reduziere ein JPG oder Handyfoto im Browser auf 200 KB. Für weniger als 200 KB wähle 190 KB und prüfe die Pixelmaße vor dem Absenden.",
      nextStep: "Gilt für das Profilbild eine eigene Grenze von 100 KB?",
      introduction:
        "Das Limit von 200 KB gilt pro Bild. Wähle bis zu 20 Fotos gleichzeitig aus.",
      guide: {
        heading: "Ein Foto für ein Formular vorbereiten",
        steps: [
          "Prüfe die zulässigen Formate und die Mindestmaße in Pixeln.",
          "Wähle dein Foto aus und vergleiche die Vorschau mit dem Original.",
          "Speichere die Datei und prüfe die Pixelmaße in den Dateieigenschaften.",
        ],
        questions: [
          {
            question: "Was bedeutet weniger als 200 KB?",
            answer:
              "Wähle ein eigenes Limit von 190 KB, um sicher unter der Grenze zu bleiben.",
          },
        ],
      },
    },
    mb1: {
      heading: "Bild auf 1 MB verkleinern",
      title: "Fotos auf jeweils 1 MB verkleinern",
      description:
        "Reduziere bis zu 20 Bilder im Browser auf je 1 MB. Vergleiche die Vorschau mit dem Original und prüfe die Gesamtgröße deiner Anhänge.",
      nextStep: "Teilen sich zwei Fotos ein Dateilimit von insgesamt 1 MB?",
      introduction:
        "Für jedes Foto gilt ein Limit von 1 MB oder 1.000.000 Byte.",
      guide: {
        heading: "Mehrere Fotos als Anhang verschicken",
        steps: [
          "Prüfe, ob die Grenze für jede Datei oder für die ganze Nachricht gilt.",
          "Wähle die Originale zusammen aus, um eine zweite Komprimierung zu vermeiden.",
          "Prüfe die Gesamtgröße und plane Platz für die E-Mail-Kodierung ein.",
        ],
        questions: [
          {
            question: "Wie passen zwei Fotos zusammen in 1 MB?",
            answer:
              "Probiere 500 KB pro Bild. Gilt das Limit für die gesamte Nachricht, lass zusätzlich Platz für Text und Kodierung.",
          },
        ],
      },
    },
    png: {
      heading: "PNG in JPG umwandeln",
      title: "PNG in JPG mit weißem Hintergrund umwandeln",
      description:
        "Wandle einen PNG-Screenshot auf deinem Gerät in JPG um. Bestätige bei Transparenz den weißen Hintergrund und prüfe kleine Schrift.",
      nextStep: "Hat das heruntergeladene Bild die Endung .webp?",
      introduction:
        "Wähle eine PNG-Datei. Für die JPEG-Ausgabe sind zunächst 5 MB eingestellt.",
      guide: {
        heading: "Einen Screenshot als JPG speichern",
        steps: [
          "Öffne das Original im PNG-Format und behalte JPEG als Ausgabeformat bei.",
          "Bestätige bei transparenten Flächen den weißen Hintergrund.",
          "Prüfe Text und Symbole in der Vorschau. Behalte bei unscharfen Kanten das PNG.",
        ],
        questions: [
          {
            question: "Bleibt der Hintergrund transparent?",
            answer:
              "JPEG unterstützt keine Transparenz. Wähle PNG oder WebP für ein freigestelltes Motiv.",
          },
        ],
      },
    },
    webp: {
      heading: "WebP in JPG umwandeln",
      title: "WebP online in JPG umwandeln",
      description:
        "Erstelle aus WebP ein JPG im Browser. Prüfe bei Animationen das Standbild und passe die Dateigröße für dein Formular an.",
      nextStep:
        "Ist das Original ein PNG-Screenshot mit transparenten Flächen?",
      introduction:
        "Wähle eine WebP-Datei. Für JPEG kannst du das voreingestellte Limit von 5 MB ändern.",
      guide: {
        heading: "WebP für ein Formular konvertieren",
        steps: [
          "Wähle die heruntergeladene WebP-Datei mit der ursprünglichen Endung.",
          "Bestätige bei Animationen die Übernahme eines einzelnen Bildes und prüfe die Vorschau.",
          "Speichere das JPG und senke bei Bedarf das Größenlimit.",
        ],
        questions: [
          {
            question: "Warum ist das JPG größer als die WebP-Datei?",
            answer:
              "WebP kann dasselbe Motiv mit weniger Speicherplatz darstellen. Eine andere Dateiendung allein ändert das Format nicht.",
          },
        ],
      },
    },

    related: "Weitere Werkzeuge",
    compress: {
      heading: "Bild auf 500 KB verkleinern",
      title: "JPG oder PNG auf 500 KB verkleinern",
      description:
        "Verkleinere Fotos für ein Formular auf je 500 KB. Prüfe kleine Schrift in der Vorschau und wähle PNG oder WebP für transparente Flächen.",
      nextStep:
        "Dürfen fünf gleich große Bilder zusammen höchstens 1 MB belegen?",
      introduction:
        "500 KB sind voreingestellt. Wähle bis zu 20 Fotos aus, um sie direkt auf deinem Gerät zu verkleinern.",
      guide: {
        heading: "So komprimierst du ein Foto auf 500 KB",
        steps: [
          "Wähle dein Foto aus. JPEG eignet sich für Fotos. Für einen transparenten Hintergrund wähle PNG oder WebP.",
          "Vergleiche die Vorschau mit dem Original. Prüfe besonders Gesichter und kleine Schrift.",
          "Speichere die neue Datei. Stimmen Größe und Format schon beim Original, kannst du es direkt anhängen.",
        ],
        questions: [
          {
            question: "Sind 500 KB dasselbe wie 500 × 500 Pixel?",
            answer:
              "Nein. 500 KB sind 500.000 Byte pro Datei. Für ein quadratisches Bild wähle „Bearbeiten“, „Zuschneiden“, 1:1 und „Anwenden“. Sind genau 500 × 500 Pixel gefordert, prüfe die gespeicherte Datei. Durch die Komprimierung können die Pixelmaße kleiner werden.",
          },
          {
            question: "Wie bleibe ich unter 500 KB?",
            answer:
              "Die Voreinstellung erlaubt genau 500 KB. Wenn die Datei kleiner sein muss, wähle „Eigenes Limit“ und gib 490 KB ein.",
          },
        ],
      },
    },
    heic: {
      heading: "HEIC in JPG umwandeln",
      title: "HEIC in JPG umwandeln – bis zu 20 Fotos",
      description:
        "Wandle bis zu 20 HEIC- oder HEIF-Fotos kostenlos in JPG um. Lege ein Größenlimit pro Bild fest und speichere jedes JPG direkt auf deinem Gerät.",
      nextStep:
        "Darf das JPG höchstens 500 KB groß sein? Verwende das HEIC-Original direkt mit diesem Limit.",
      introduction:
        "Wähle HEIC- oder HEIF-Dateien vom Handy oder Computer. JPEG und ein Limit von 5 MB pro Foto sind voreingestellt.",
      guide: {
        heading: "Mehrere HEIC-Dateien in JPG umwandeln",
        steps: [
          "Wähle bis zu 20 HEIC- oder HEIF-Fotos aus. Auf dem iPhone findest du die Originale in „Fotos“ oder „Dateien“.",
          "Lass JPEG als Ausgabeformat eingestellt. Erlaubt das Formular nur 500\u00a0KB pro Foto, wähle 500\u00a0KB statt 5\u00a0MB. Das Limit gilt für jedes Bild einzeln.",
          "Prüfe die Ausrichtung und speichere jedes JPG einzeln. Bewahre die Originale für spätere Änderungen auf.",
        ],
        questions: [
          {
            question: "Kann ich HEIC kostenlos in JPG umwandeln?",
            answer:
              "Ja, du kannst die Fotos kostenlos und ohne Konto umwandeln. Sie bleiben auf deinem Gerät.",
          },
          {
            question: "Reicht es, .heic in .jpg umzubenennen?",
            answer:
              "Nein. Die Bilddaten bleiben dabei im HEIC-Format. Erst die Umwandlung erzeugt eine JPEG-Datei, die das Formular lesen kann.",
          },
          {
            question: "Bleibt die Bildqualität erhalten?",
            answer:
              "Bei der JPEG-Komprimierung können feine Details verloren gehen. Prüfe die Vorschau und verwende für einen neuen Versuch das Original.",
          },
        ],
      },
    },
  },
  fr: {
    home: {
      sizes: "Poids et dimensions de l'image",
      formats: "Le formulaire refuse le format du fichier ?",
      pdf: "Que voulez-vous faire avec votre PDF ?",
      hint: "Choisissez le format du fichier d'origine. Pour les pages d'un PDF, privilégiez le JPG pour les photos et le PNG pour les petits caractères ou les schémas.",
    },
    kb100: {
      heading: "Compresser une image à 100 Ko",
      title: "Compresser une photo à 100 Ko pour un formulaire",
      description:
        "Réduisez un portrait à 100 Ko maximum sur votre appareil. Vérifiez les dimensions en pixels et la netteté du résultat avant de joindre le fichier.",
      nextStep:
        "La photo doit mesurer au moins 600 pixels de haut ? Si un fichier plus lourd est accepté, essayez la limite supérieure.",
      introduction:
        "Choisissez une photo pour un formulaire limité à 100 000 octets. Elle reste sur votre appareil.",
      guide: {
        heading: "Garder les détails lisibles",
        steps: [
          "Partez de la photo originale et choisissez JPEG pour un portrait.",
          "Agrandissez l’aperçu pour examiner les contours et les petits caractères.",
          "Si le texte devient flou, choisissez « Modifier », puis « Recadrer » pour supprimer les marges inutiles, puis « Appliquer ».",
        ],
        questions: [
          {
            question: "Le fichier pèsera-t-il exactement 100 Ko ?",
            answer:
              "100 Ko est un plafond. Un fichier plus léger convient s’il respecte les autres critères du formulaire.",
          },
        ],
      },
    },
    kb200: {
      heading: "Compresser une image à 200 Ko",
      title: "Compresser une image à 200 Ko en ligne",
      description:
        "Réduisez un JPG à 200 Ko dans votre navigateur. Choisissez 190 Ko si le formulaire exige moins de 200 Ko et vérifiez les dimensions en pixels.",
      nextStep: "La photo de profil a sa propre limite de 100 Ko ?",
      introduction:
        "La limite de 200 Ko s’applique à chaque photo. Vous pouvez en choisir jusqu’à 20 à la fois.",
      guide: {
        heading: "Préparer une photo pour un formulaire",
        steps: [
          "Vérifiez les formats acceptés et les dimensions minimales en pixels.",
          "Choisissez la photo et comparez l’aperçu avec l’original.",
          "Enregistrez la copie et vérifiez ses dimensions dans les propriétés du fichier.",
        ],
        questions: [
          {
            question: "Le formulaire exige moins de 200 Ko ?",
            answer:
              "Choisissez une limite personnalisée de 190 Ko pour rester sous le seuil.",
          },
        ],
      },
    },
    mb1: {
      heading: "Compresser une image à 1 Mo",
      title: "Compresser des photos à 1 Mo chacune",
      description:
        "Réduisez jusqu’à 20 images à 1 Mo chacune sur votre appareil. Comparez le résultat à l’original et calculez le poids total des pièces jointes.",
      nextStep: "Deux photos doivent tenir dans 1 Mo au total ?",
      introduction: "Chaque photo est limitée à 1 Mo, soit 1 000 000 d’octets.",
      guide: {
        heading: "Envoyer plusieurs pièces jointes",
        steps: [
          "Vérifiez si la limite concerne chaque fichier ou le message entier.",
          "Choisissez les originaux ensemble pour éviter de compresser deux fois la même photo.",
          "Vérifiez le poids total et prévoyez de la place pour l’encodage du message.",
        ],
        questions: [
          {
            question: "Comment faire tenir deux photos dans 1 Mo ?",
            answer:
              "Essayez 500 Ko par photo. Si la limite porte sur le message entier, prévoyez aussi une marge pour le texte et l’encodage.",
          },
        ],
      },
    },
    png: {
      heading: "Convertir un PNG en JPG",
      title: "Convertir un PNG en JPG sur fond blanc",
      description:
        "Transformez une capture PNG en JPG sur votre appareil. Confirmez le fond blanc pour les zones transparentes et vérifiez la netteté du texte.",
      nextStep: "L’image téléchargée porte l’extension .webp ?",
      introduction:
        "Choisissez un PNG pour créer un JPEG. La limite initiale est de 5 Mo.",
      guide: {
        heading: "Enregistrer une capture en JPG",
        steps: [
          "Sélectionnez le PNG d’origine et gardez le format JPEG.",
          "Si l’image contient des zones transparentes, confirmez le fond blanc.",
          "Examinez les icônes et les petits caractères. Conservez le PNG si les contours deviennent flous.",
        ],
        questions: [
          {
            question: "Le JPG garde-t-il la transparence ?",
            answer:
              "Le format JPEG ne gère pas la transparence. Choisissez PNG ou WebP pour superposer l’image à un autre fond.",
          },
        ],
      },
    },
    webp: {
      heading: "Convertir un WebP en JPG",
      title: "Convertir un WebP en JPG en ligne",
      description:
        "Transformez un WebP en JPG dans le navigateur. Vérifiez l’image fixe extraite d’une animation et ajustez le poids du fichier pour votre formulaire.",
      nextStep:
        "Votre capture d’écran est un PNG avec des zones transparentes ?",
      introduction:
        "Choisissez un fichier WebP. Vous pouvez modifier la limite de 5 Mo prévue pour le JPEG.",
      guide: {
        heading: "Adapter une image WebP à un formulaire",
        steps: [
          "Sélectionnez le fichier .webp téléchargé sans le renommer.",
          "Pour une animation, confirmez l’extraction d’une seule image et vérifiez l’aperçu.",
          "Enregistrez le JPG et réduisez la limite si le fichier est trop lourd.",
        ],
        questions: [
          {
            question: "Pourquoi le JPG est-il plus lourd ?",
            answer:
              "WebP peut stocker la même image avec moins d’octets. Changer l’extension du fichier ne suffit pas à le convertir.",
          },
        ],
      },
    },

    related: "Autres outils",
    compress: {
      heading: "Compresser une image à 500 Ko",
      title: "Réduire un JPG ou un PNG à 500 Ko",
      description:
        "Compressez vos photos à 500 Ko chacune. Vérifiez les petits caractères dans l’aperçu et choisissez PNG ou WebP pour conserver la transparence.",
      nextStep: "Vous disposez de 1 Mo pour cinq photos de même poids ?",
      introduction:
        "La limite de 500 Ko est déjà sélectionnée. Choisissez jusqu’à 20 photos à compresser directement sur votre appareil.",
      guide: {
        heading: "Comment réduire le poids d’une photo à 500 Ko",
        steps: [
          "Choisissez une photo et gardez le format JPEG. Pour conserver un fond transparent, sélectionnez PNG ou WebP.",
          "Comparez l’aperçu à l’original. Vérifiez les détails des visages et la lisibilité des petits caractères.",
          "Enregistrez le résultat. Si le poids et le format de l’original conviennent déjà, joignez-le directement.",
        ],
        questions: [
          {
            question: "500 Ko et 500 × 500 pixels, est-ce la même chose ?",
            answer:
              "Non. La limite de 500 Ko correspond à 500 000 octets par fichier. Pour obtenir une photo carrée, choisissez « Modifier », « Recadrer », puis 1:1 et « Appliquer ». Si le formulaire exige exactement 500 × 500 pixels, vérifiez les dimensions du fichier enregistré. La compression peut les réduire.",
          },
          {
            question: "Comment passer sous les 500 Ko ?",
            answer:
              "La limite accepte exactement 500 Ko. Pour obtenir un fichier plus léger, choisissez « Limite personnalisée » et indiquez 490 Ko.",
          },
        ],
      },
    },
    heic: {
      heading: "Convertir HEIC en JPG",
      title: "Convertir HEIC en JPG pour les photos iPhone",
      description:
        "Transformez vos photos HEIC ou HEIF en JPG dans le navigateur. Vérifiez l’orientation et choisissez une limite de poids avant l’enregistrement.",
      nextStep:
        "Le formulaire exige un JPG de 500 Ko maximum ? Utilisez directement le fichier HEIC avec cette limite.",
      introduction:
        "Choisissez vos fichiers HEIC ou HEIF sur téléphone ou ordinateur. Le format JPEG et la limite de 5 Mo par photo sont présélectionnés.",
      guide: {
        heading: "Comment enregistrer une photo d’iPhone en JPG",
        steps: [
          "Sélectionnez le fichier HEIC d’origine dans Photos ou Fichiers sur iPhone, ou dans un dossier sur votre ordinateur.",
          "Gardez le format JPEG. Si le formulaire impose une limite plus basse, choisissez 2 Mo ou 500 Ko par photo.",
          "Enregistrez chaque JPEG et joignez le nouveau fichier .jpg. Gardez l’original HEIC pour vos prochaines retouches.",
        ],
        questions: [
          {
            question: "Puis-je simplement remplacer .heic par .jpg ?",
            answer:
              "Renommer le fichier ne change pas les données HEIC. La conversion crée une image JPEG lisible par les sites qui demandent un JPG.",
          },
          {
            question: "La conversion modifie-t-elle la qualité ?",
            answer:
              "La compression JPEG peut atténuer les détails. Vérifiez l’aperçu et repartez de l’original pour éviter les compressions successives.",
          },
        ],
      },
    },
  },
  it: {
    home: {
      sizes: "Peso e dimensioni della foto",
      formats: "Il modulo non accetta il formato del file?",
      pdf: "Cosa vuoi fare con il tuo PDF?",
      hint: "Scegli il formato del file originale. Per le pagine di un PDF, usa JPG per le foto e PNG per i caratteri piccoli o i grafici.",
    },
    kb100: {
      heading: "Comprimere una foto a 100 KB",
      title: "Comprimere una foto a 100 KB per un modulo",
      description:
        "Riduci un ritratto a un massimo di 100 KB sul tuo dispositivo. Controlla le dimensioni in pixel e la nitidezza prima di allegare la foto.",
      nextStep:
        "La foto deve essere alta almeno 600 pixel? Se il modulo accetta un file più grande, prova il limite successivo.",
      introduction:
        "Scegli una foto per un modulo con un limite di 100.000 byte. La foto resta sul dispositivo.",
      guide: {
        heading: "Come mantenere leggibili i dettagli",
        steps: [
          "Parti dalla foto originale e scegli JPEG per un ritratto.",
          "Ingrandisci l’anteprima per verificare contorni e testo piccolo.",
          "Se i dettagli sono sfocati, seleziona «Modifica», poi «Ritaglia» per eliminare i margini inutili e premi «Applica».",
        ],
        questions: [
          {
            question: "Il file peserà esattamente 100 KB?",
            answer:
              "100 KB è il massimo. Un file più piccolo va bene se rispetta gli altri requisiti del modulo.",
          },
        ],
      },
    },
    kb200: {
      heading: "Comprimere una foto a 200 KB",
      title: "Comprimere una foto a 200 KB online",
      description:
        "Riduci un JPG a 200 KB nel browser. Se il modulo richiede meno di 200 KB, scegli 190 KB e verifica le dimensioni in pixel prima dell’invio.",
      nextStep: "Per la foto del profilo c’è un limite separato di 100 KB?",
      introduction:
        "Il limite di 200 KB vale per ogni foto. Puoi sceglierne fino a 20 insieme.",
      guide: {
        heading: "Preparare una foto per un modulo",
        steps: [
          "Controlla i formati accettati e le dimensioni minime in pixel.",
          "Seleziona la foto e confronta l’anteprima con l’originale.",
          "Salva la copia e controlla le dimensioni nelle proprietà del file.",
        ],
        questions: [
          {
            question: "Il modulo richiede meno di 200 KB?",
            answer:
              "Imposta un limite personalizzato di 190 KB per restare sotto la soglia.",
          },
        ],
      },
    },
    mb1: {
      heading: "Comprimere una foto a 1 MB",
      title: "Comprimere foto a 1 MB ciascuna",
      description:
        "Riduci fino a 20 immagini a 1 MB ciascuna nel browser. Confronta il risultato con l’originale e calcola il peso totale degli allegati.",
      nextStep: "Due foto devono pesare al massimo 1 MB in totale?",
      introduction: "Ogni foto ha un limite di 1 MB, pari a 1.000.000 di byte.",
      guide: {
        heading: "Allegare più foto a un’email",
        steps: [
          "Verifica se il limite vale per ogni file o per l’intero messaggio.",
          "Seleziona insieme gli originali per evitare di comprimere due volte la stessa foto.",
          "Controlla il peso complessivo e lascia spazio per la codifica dell’email.",
        ],
        questions: [
          {
            question: "Come posso far stare due foto in 1 MB?",
            answer:
              "Prova con 500 KB per foto. Se il limite vale per l’intero messaggio, lascia spazio anche per il testo e la codifica.",
          },
        ],
      },
    },
    png: {
      heading: "Convertire PNG in JPG",
      title: "Convertire PNG in JPG con sfondo bianco",
      description:
        "Trasforma uno screenshot PNG in JPG sul dispositivo. Conferma lo sfondo bianco per le aree trasparenti e verifica la nitidezza del testo.",
      nextStep: "L’immagine scaricata ha l’estensione .webp?",
      introduction:
        "Scegli un PNG per creare un JPEG con un limite iniziale di 5 MB.",
      guide: {
        heading: "Salvare uno screenshot in JPG",
        steps: [
          "Seleziona il PNG originale e mantieni JPEG come formato di uscita.",
          "Se ci sono aree trasparenti, conferma lo sfondo bianco.",
          "Esamina icone e testo piccolo. Conserva il PNG se i bordi appaiono sfocati.",
        ],
        questions: [
          {
            question: "Il JPG mantiene la trasparenza?",
            answer:
              "JPEG non supporta la trasparenza. Per sovrapporre un’immagine a uno sfondo diverso scegli PNG o WebP.",
          },
        ],
      },
    },
    webp: {
      heading: "Convertire WebP in JPG",
      title: "Convertire WebP in JPG online",
      description:
        "Trasforma un WebP in JPG nel browser. Controlla il fotogramma estratto da un’animazione e regola il peso del file per il modulo.",
      nextStep: "Lo screenshot originale è un PNG con aree trasparenti?",
      introduction:
        "Scegli un file WebP. Puoi modificare il limite iniziale di 5 MB per il JPEG.",
      guide: {
        heading: "Adattare un file WebP a un modulo",
        steps: [
          "Seleziona il file .webp scaricato senza rinominarlo.",
          "Per le animazioni conferma l’estrazione di un solo fotogramma e guarda l’anteprima.",
          "Salva il JPG e riduci il limite se il file è troppo grande.",
        ],
        questions: [
          {
            question: "Perché il JPG pesa di più?",
            answer:
              "WebP può rappresentare la stessa immagine con meno byte. Cambiare l’estensione da sola non converte il file.",
          },
        ],
      },
    },

    related: "Altri strumenti",
    compress: {
      heading: "Comprimere una foto a 500 KB",
      title: "Ridurre un JPG o un PNG a 500 KB",
      description:
        "Comprimi le foto a 500 KB ciascuna per un modulo. Controlla il testo piccolo e scegli PNG o WebP per mantenere la trasparenza.",
      nextStep: "Hai a disposizione 1 MB per cinque foto dello stesso peso?",
      introduction:
        "Il limite di 500 KB è già impostato. Scegli fino a 20 foto da comprimere sul tuo dispositivo.",
      guide: {
        heading: "Come ridurre il peso di una foto a 500 KB",
        steps: [
          "Scegli una foto e mantieni il formato JPEG. Per conservare lo sfondo trasparente, seleziona PNG o WebP.",
          "Confronta l’anteprima con l’originale. Controlla i dettagli dei volti e la leggibilità dei caratteri piccoli.",
          "Salva il risultato. Se il formato e il peso dell’originale sono già adatti, allegalo direttamente.",
        ],
        questions: [
          {
            question: "500 KB equivalgono a 500 × 500 pixel?",
            answer:
              "No. Il limite di 500 KB equivale a 500.000 byte per file. Per una foto quadrata, seleziona «Modifica», poi «Ritaglia». Scegli 1:1 e premi «Applica». Se il modulo richiede esattamente 500 × 500 pixel, controlla le dimensioni del file salvato. La compressione può ridurle.",
          },
          {
            question: "Come posso scendere sotto i 500 KB?",
            answer:
              "Il limite ammette anche file di 500 KB esatti. Se il file deve essere più piccolo, scegli “Limite personalizzato” e imposta 490 KB.",
          },
        ],
      },
    },
    heic: {
      heading: "Convertire HEIC in JPG",
      title: "Convertire foto HEIC di iPhone in JPG",
      description:
        "Trasforma le foto HEIC o HEIF in JPG nel browser. Controlla l’orientamento e scegli un limite di peso prima di salvare la foto di iPhone.",
      nextStep:
        "Il JPG deve pesare al massimo 500 KB? Usa direttamente l’originale HEIC con questo limite.",
      introduction:
        "Scegli le immagini HEIC o HEIF dal telefono o dal computer. Il formato iniziale è JPEG con un limite di 5 MB per foto.",
      guide: {
        heading: "Come salvare una foto di iPhone in JPG",
        steps: [
          "Seleziona il file HEIC originale da Foto o File su iPhone oppure da una cartella del computer.",
          "Mantieni JPEG come formato di uscita. Se il modulo accetta file più piccoli, scegli 2 MB o 500 KB per foto.",
          "Salva ogni JPEG e allega il nuovo file .jpg. Conserva l’originale HEIC per le modifiche future.",
        ],
        questions: [
          {
            question: "Basta rinominare il file da .heic a .jpg?",
            answer:
              "Cambiare l’estensione lascia i dati in formato HEIC. La conversione crea un’immagine JPEG leggibile dai siti che richiedono JPG.",
          },
          {
            question: "La qualità rimane identica?",
            answer:
              "La compressione JPEG può ridurre i dettagli. Controlla l’anteprima e riparti dall’originale per evitare compressioni successive.",
          },
        ],
      },
    },
  },
  es: {
    home: {
      sizes: "Peso y dimensiones de la imagen",
      formats: "¿El formulario rechaza el formato del archivo?",
      pdf: "¿Qué quieres hacer con tu PDF?",
      hint: "Elige el formato del archivo original. Para las páginas de un PDF, usa JPG si contienen fotos y PNG si tienen letra pequeña o diagramas.",
    },
    kb100: {
      heading: "Comprimir una imagen a 100 KB",
      title: "Comprimir una foto a 100 KB para un formulario",
      description:
        "Reduce un retrato a un máximo de 100 KB en tu dispositivo. Comprueba las dimensiones en píxeles y la nitidez antes de adjuntar la foto.",
      nextStep:
        "¿La foto debe medir al menos 600 píxeles de alto? Si el formulario admite archivos más grandes, prueba el siguiente límite.",
      introduction:
        "Elige una foto para un formulario con un límite de 100 000 bytes. La imagen se procesa en tu dispositivo.",
      guide: {
        heading: "Cómo conservar los detalles",
        steps: [
          "Usa la foto original y elige JPEG para un retrato.",
          "Amplía la vista previa para revisar los bordes y la letra pequeña.",
          "Si los detalles se ven borrosos, pulsa «Editar» y luego «Recortar» para quitar los márgenes y pulsa «Aplicar».",
        ],
        questions: [
          {
            question: "¿El archivo pesará exactamente 100 KB?",
            answer:
              "100 KB es el máximo. Un archivo más pequeño sirve si cumple los demás requisitos.",
          },
        ],
      },
    },
    kb200: {
      heading: "Comprimir una imagen a 200 KB",
      title: "Comprimir una imagen a 200 KB en línea",
      description:
        "Reduce un JPG a 200 KB en el navegador. Si el formulario pide menos de 200 KB, elige 190 KB y revisa las dimensiones en píxeles antes del envío.",
      nextStep: "¿La foto de perfil tiene un límite aparte de 100 KB?",
      introduction:
        "El límite de 200 KB se aplica a cada foto. Puedes elegir hasta 20 a la vez.",
      guide: {
        heading: "Preparar una foto para un formulario",
        steps: [
          "Comprueba los formatos permitidos y las dimensiones mínimas en píxeles.",
          "Elige la foto y compara la vista previa con el original.",
          "Guarda la copia y revisa las dimensiones en las propiedades del archivo.",
        ],
        questions: [
          {
            question: "¿El formulario pide menos de 200 KB?",
            answer:
              "Elige un límite personalizado de 190 KB para dejar un margen.",
          },
        ],
      },
    },
    mb1: {
      heading: "Comprimir una imagen a 1 MB",
      title: "Comprimir fotos a 1 MB cada una",
      description:
        "Reduce hasta 20 imágenes a 1 MB cada una en tu navegador. Compara el resultado con el original y calcula el tamaño total de los archivos adjuntos.",
      nextStep: "¿Las dos fotos deben sumar como máximo 1 MB?",
      introduction:
        "Cada foto tiene un límite de 1 MB, equivalente a 1 000 000 de bytes.",
      guide: {
        heading: "Cómo adjuntar varias fotos",
        steps: [
          "Comprueba si el límite se aplica a cada archivo o al mensaje completo.",
          "Selecciona los originales juntos para evitar comprimir dos veces una misma foto.",
          "Revisa el tamaño total y deja espacio para la codificación del correo.",
        ],
        questions: [
          {
            question:
              "¿Cómo puedo enviar dos fotos que sumen como máximo 1 MB?",
            answer:
              "Prueba con 500 KB por foto. Si el límite incluye todo el mensaje, deja espacio para el texto y la codificación.",
          },
        ],
      },
    },
    png: {
      heading: "Convertir PNG a JPG",
      title: "Convertir PNG a JPG con fondo blanco",
      description:
        "Convierte una captura PNG a JPG en tu dispositivo. Confirma el fondo blanco para las zonas transparentes y revisa la nitidez del texto.",
      nextStep: "¿La imagen descargada tiene la extensión .webp?",
      introduction:
        "Elige un PNG para generar un JPEG con un límite inicial de 5 MB.",
      guide: {
        heading: "Guardar una captura como JPG",
        steps: [
          "Selecciona el PNG original y mantén JPEG como formato de salida.",
          "Si hay zonas transparentes, confirma el uso de un fondo blanco.",
          "Revisa los iconos y la letra pequeña. Conserva el PNG si los bordes se ven borrosos.",
        ],
        questions: [
          {
            question: "¿El JPG conserva la transparencia?",
            answer:
              "JPEG no admite transparencias. Elige PNG o WebP para colocar la imagen sobre otro fondo.",
          },
        ],
      },
    },
    webp: {
      heading: "Convertir WebP a JPG",
      title: "Convertir WebP a JPG en línea",
      description:
        "Convierte WebP a JPG en el navegador. Revisa el fotograma de una imagen animada y ajusta el tamaño del archivo para tu formulario.",
      nextStep: "¿La captura original es un PNG con zonas transparentes?",
      introduction:
        "Selecciona un archivo WebP. Puedes cambiar el límite inicial de 5 MB para el JPEG.",
      guide: {
        heading: "Preparar una imagen WebP para un formulario",
        steps: [
          "Elige el archivo .webp descargado sin cambiarle el nombre.",
          "Si es una animación, confirma que quieres extraer un solo fotograma y revisa la vista previa.",
          "Guarda el JPG y reduce el límite si el archivo pesa demasiado.",
        ],
        questions: [
          {
            question: "¿Por qué pesa más el JPG?",
            answer:
              "WebP puede guardar la misma imagen en menos bytes. Cambiar solo la extensión del archivo no lo convierte.",
          },
        ],
      },
    },

    related: "Más herramientas",
    compress: {
      heading: "Comprimir una imagen a 500 KB",
      title: "Reducir un JPG o PNG a 500 KB",
      description:
        "Comprime fotos a 500 KB cada una para un formulario. Revisa la letra pequeña en la vista previa y elige PNG o WebP para mantener la transparencia.",
      nextStep: "¿Tienes 1 MB en total para cinco fotos del mismo tamaño?",
      introduction:
        "El límite de 500 KB ya está seleccionado. Elige hasta 20 fotos para comprimirlas en tu dispositivo.",
      guide: {
        heading: "Cómo reducir una foto a 500 KB",
        steps: [
          "Elige la foto y conserva el formato JPEG. Si necesitas un fondo transparente, selecciona PNG o WebP.",
          "Compara la vista previa con el original. Revisa los detalles de los rostros y comprueba que se lea la letra pequeña.",
          "Guarda el resultado. Si el original ya cumple los requisitos de peso y formato, adjúntalo directamente.",
        ],
        questions: [
          {
            question: "¿500 KB equivalen a 500 × 500 píxeles?",
            answer:
              "No. El límite de 500 KB equivale a 500 000 bytes por archivo. Para una foto cuadrada, pulsa «Editar» y luego «Recortar». Elige 1:1 y pulsa «Aplicar». Si el formulario exige exactamente 500 × 500 píxeles, comprueba las dimensiones del archivo guardado. La compresión puede reducirlas.",
          },
          {
            question: "¿Cómo comprimo una foto a menos de 500 KB?",
            answer:
              "El límite admite archivos de 500 KB exactos. Si necesitas un archivo más pequeño, elige «Límite personalizado» y establece 490 KB.",
          },
        ],
      },
    },
    heic: {
      heading: "Convertir HEIC a JPG",
      title: "Convertir fotos HEIC de iPhone a JPG",
      description:
        "Convierte fotos HEIC o HEIF a JPG en el navegador. Revisa la orientación y ajusta el límite de tamaño antes de guardar la foto de tu iPhone.",
      nextStep:
        "¿El JPG debe pesar como máximo 500 KB? Usa el HEIC original directamente con este límite.",
      introduction:
        "Elige archivos HEIC o HEIF del móvil o del ordenador. El formato inicial es JPEG con un límite de 5 MB por foto.",
      guide: {
        heading: "Cómo guardar una foto del iPhone en JPG",
        steps: [
          "Selecciona el original HEIC en Fotos o Archivos en el iPhone o en una carpeta del ordenador.",
          "Mantén el formato JPEG. Si el formulario requiere archivos más pequeños, elige 2 MB o 500 KB por foto.",
          "Guarda cada JPEG y adjunta el nuevo archivo .jpg. Conserva el HEIC original para futuras ediciones.",
        ],
        questions: [
          {
            question: "¿Basta con cambiar la extensión de .heic a .jpg?",
            answer:
              "Cambiar el nombre no modifica los datos HEIC. La conversión crea una imagen JPEG que pueden leer los sitios que requieren JPG.",
          },
          {
            question: "¿Se mantiene la misma calidad?",
            answer:
              "La compresión JPEG puede suavizar detalles. Revisa la vista previa y parte siempre del original para evitar comprimir la misma foto varias veces.",
          },
        ],
      },
    },
  },
  uk: {
    home: {
      sizes: "Розмір файлу та роздільність фото",
      formats: "Форма не приймає формат файлу?",
      pdf: "Що потрібно зробити з PDF?",
      hint: "Обери формат оригіналу. Сторінки PDF з фотографіями збережи у JPG, а з дрібним текстом чи схемами - у PNG.",
    },
    kb100: {
      heading: "Стиснути фото до 100 КБ",
      title: "Стиснути фото до 100 КБ для анкети",
      description:
        "Зменш портрет до 100 КБ на своєму пристрої. Перевір розміри в пікселях і чіткість зображення, перш ніж додати його до анкети.",
      nextStep:
        "Потрібна висота щонайменше 600 пікселів? Якщо форма дозволяє більший файл, спробуй наступний ліміт.",
      introduction:
        "Обери фото для форми з лімітом 100 000 байтів. Обробка відбувається на твоєму пристрої.",
      guide: {
        heading: "Як зберегти чіткість деталей",
        steps: [
          "Обери оригінал фото. Для портрета залиш формат JPEG.",
          "Збільш попередній перегляд і перевір контури та дрібний текст.",
          "Якщо деталі розмиті, натисни «Редагувати», потім «Обрізати», прибери зайві поля й натисни «Застосувати».",
        ],
        questions: [
          {
            question: "Файл важитиме рівно 100 КБ?",
            answer:
              "100 КБ — це верхня межа. Менший файл також підійде, якщо відповідає іншим вимогам анкети.",
          },
        ],
      },
    },
    kb200: {
      heading: "Стиснути фото до 200 КБ",
      title: "Стиснути зображення до 200 КБ онлайн",
      description:
        "Зменш JPG до 200 КБ у браузері. Якщо потрібно менше ніж 200 КБ, обери 190 КБ. Перевір розміри в пікселях перед надсиланням анкети.",
      nextStep: "Для фото профілю діє окремий ліміт 100 КБ?",
      introduction:
        "Ліміт 200 КБ діє для кожного фото окремо. Можна обрати до 20 зображень одночасно.",
      guide: {
        heading: "Як підготувати фото для анкети",
        steps: [
          "Перевір дозволені формати та мінімальні розміри в пікселях.",
          "Обери фото й порівняй стиснену копію з оригіналом.",
          "Збережи копію та перевір її розміри у властивостях файлу.",
        ],
        questions: [
          {
            question: "Що робити, якщо потрібно менше ніж 200 КБ?",
            answer: "Обери «Свій ліміт» і вкажи 190 КБ, щоб залишити запас.",
          },
        ],
      },
    },
    mb1: {
      heading: "Стиснути фото до 1 МБ",
      title: "Стиснути фото до 1 МБ для анкети",
      description:
        "Стисни фото до 1 МБ для анкети прямо в браузері. Обери до 20 фото за раз. Ліміт діє на кожен файл окремо, а оригінали залишаються на пристрої.",
      nextStep: "На два фото разом є лише 1\u00a0МБ?",
      introduction:
        "Кожне фото має окремий ліміт 1 МБ, тобто 1 000 000 байтів.",
      guide: {
        heading: "Як зменшити розмір фото до 1\u00a0МБ",
        steps: [
          "Обери оригінал фото для анкети. Ліміт 1\u00a0МБ уже встановлено для кожного файлу.",
          "Порівняй фото з оригіналом і перевір, чи добре видно обличчя та дрібні деталі.",
          "Збережи копію. Якщо анкета вимагає певної ширини й висоти, перевір розміри збереженого фото в пікселях.",
        ],
        questions: [
          {
            question: "Як умістити два фото в 1\u00a0МБ?",
            answer:
              "Обери обидва оригінали й установи ліміт 500\u00a0КБ на кожне фото. Якщо 1\u00a0МБ — це ліміт усього листа, перевір загальний розмір вкладень і залиш запас для тексту й кодування.",
          },
        ],
      },
    },
    png: {
      heading: "Конвертувати PNG у JPG",
      title: "Перетворити PNG на JPG з білим тлом",
      description:
        "Збережи знімок екрана у форматі JPG на своєму пристрої. Підтвердь заміну прозорих ділянок PNG білим тлом і перевір чіткість тексту.",
      nextStep: "Завантажене зображення має розширення .webp?",
      introduction:
        "Обери PNG для перетворення на JPEG. Початковий ліміт — 5 МБ.",
      guide: {
        heading: "Як зберегти знімок екрана у JPG",
        steps: [
          "Обери оригінальний PNG і залиш формат JPEG.",
          "Якщо є прозорі ділянки, підтвердь заміну прозорості білим тлом.",
          "Перевір значки та дрібний текст. Якщо краї розмиті, збережи оригінальний PNG.",
        ],
        questions: [
          {
            question: "Чи залишиться тло прозорим у JPG?",
            answer:
              "JPEG не підтримує прозорість. Якщо плануєш накласти зображення на інше тло, обери PNG або WebP.",
          },
        ],
      },
    },
    webp: {
      heading: "Конвертувати WebP у JPG",
      title: "Перетворити WebP на JPG онлайн",
      description:
        "Конвертуй WebP у JPG у браузері. Перевір окремий кадр анімації та зміни ліміт розміру файлу відповідно до вимог анкети.",
      nextStep: "Маєш знімок екрана у форматі PNG з прозорими ділянками?",
      introduction:
        "Обери файл WebP. Для JPEG встановлено ліміт 5 МБ, який можна змінити.",
      guide: {
        heading: "Як підготувати WebP для анкети",
        steps: [
          "Обери завантажений файл .webp зі збереженим розширенням.",
          "Для анімації підтвердь збереження одного кадру та перевір його у вікні перегляду.",
          "Збережи JPG і зменш ліміт, якщо файл завеликий.",
        ],
        questions: [
          {
            question: "Чому JPG важить більше за WebP?",
            answer:
              "WebP може зберігати те саме зображення в меншій кількості байтів. Зміна розширення файлу сама по собі не змінює формат.",
          },
        ],
      },
    },

    related: "Інші інструменти",
    compress: {
      heading: "Стиснути фото до 500 КБ",
      title: "Зменшити JPG або PNG до 500 КБ",
      description:
        "Стисни фото до 500 КБ кожне для онлайн-форми. Перевір дрібний текст у вікні перегляду й обери PNG або WebP, щоб зберегти прозорість.",
      nextStep: "Треба вмістити п’ять фото однакового розміру в 1 МБ?",
      introduction:
        "Ліміт 500 КБ уже вибрано. Вибери до 20 фото для стиснення на своєму пристрої.",
      guide: {
        heading: "Як зменшити розмір фото до 500 КБ",
        steps: [
          "Вибери фото й залиш формат JPEG. Щоб зберегти прозоре тло, вибери PNG або WebP.",
          "Порівняй результат з оригіналом. Перевір, чи чітко видно обличчя та чи можна прочитати дрібний текст.",
          "Збережи результат. Якщо оригінал уже має потрібний формат і розмір, прикріпи його до форми.",
        ],
        questions: [
          {
            question: "500 КБ і 500 × 500 пікселів — це те саме?",
            answer:
              "Ні. 500 КБ — це 500 000 байтів на файл. Для квадратного фото натисни «Редагувати», потім «Обрізати», вибери 1:1 і натисни «Застосувати». Якщо форма вимагає рівно 500 × 500 пікселів, перевір розміри збереженого фото. Під час стиснення вони можуть зменшитися.",
          },
          {
            question: "Як зробити фото меншим за 500 КБ?",
            answer:
              "Ліміт допускає рівно 500 КБ. Якщо файл має бути меншим, вибери «Свій ліміт» і задай 490 КБ.",
          },
        ],
      },
    },
    heic: {
      heading: "Конвертувати HEIC у JPG",
      title: "Перетворити фото HEIC з iPhone на JPG",
      description:
        "Перетвори HEIC або HEIF на JPG у браузері. Перевір орієнтацію знімка й установи ліміт розміру перед збереженням фото з iPhone.",
      nextStep:
        "Потрібен JPG до 500 КБ? Обери оригінал HEIC одразу з цим лімітом.",
      introduction:
        "Вибери файли HEIC або HEIF на телефоні чи комп’ютері. Уже вибрано JPEG і ліміт 5 МБ для кожного фото.",
      guide: {
        heading: "Як зберегти фото з iPhone у форматі JPG",
        steps: [
          "Вибери оригінал HEIC у програмі «Фото» або «Файли» на iPhone чи в папці на комп’ютері.",
          "Залиш формат JPEG. Якщо форма вимагає менший файл, вибери ліміт 2 МБ або 500 КБ на фото.",
          "Збережи кожен JPEG і прикріпи новий файл .jpg. Залиш оригінал HEIC для подальшого редагування.",
        ],
        questions: [
          {
            question: "Чи достатньо змінити розширення .heic на .jpg?",
            answer:
              "Після перейменування дані залишаються у форматі HEIC. Конвертація створює зображення JPEG, яке можна відкрити на сайті з вимогою JPG.",
          },
          {
            question: "Чи збережеться якість фото?",
            answer:
              "Стиснення JPEG може погіршити чіткість деталей. Переглянь результат і для нової спроби вибери оригінал, щоб уникнути повторного стиснення.",
          },
        ],
      },
    },
  },
};
