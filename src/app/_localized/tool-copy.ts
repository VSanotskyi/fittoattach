import type { Dictionary } from "./dictionaries";
import type { Locale, Tool } from "./locales";

type ToolCopy = Pick<
  Dictionary,
  "heading" | "description" | "introduction" | "guide"
>;

export const toolCopy: Record<
  Locale,
  { related: string } & Record<Tool, ToolCopy>
> = {
  en: {
    related: "More photo tools",
    compress: {
      heading: "Compress an image to 500 KB",
      description:
        "Reduce a JPG, PNG or iPhone photo to 500 KB or less for an online form. Process up to 20 photos on your device and check each file before saving.",
      introduction:
        "The 500 KB limit is already selected. Choose up to 20 photos to compress on your device.",
      guide: {
        heading: "How to reduce a photo to 500 KB",
        steps: [
          "Choose a photo and keep JPEG for a smaller file. If you need a transparent background, select PNG or WebP instead.",
          "Compare the result with the original. Zoom in on faces or small print to check that important details are clear.",
          "Save the new file. If the original already meets the size and format requirements, attach it directly.",
        ],
        questions: [
          {
            question: "Does 500 KB mean 500 × 500 pixels?",
            answer:
              "No. The limit is 500,000 bytes per file. A form that also asks for a square photo needs a separate crop or resize to those dimensions.",
          },
          {
            question: "What if my file must be under 500 KB?",
            answer:
              "The preset allows exactly 500 KB. For a strict cutoff, choose Custom limit and enter 490 KB.",
          },
        ],
      },
    },
    heic: {
      heading: "Convert HEIC to JPG",
      description:
        "Convert up to 20 iPhone HEIC or HEIF photos to JPG in your browser. Choose a file size limit and save each JPEG without uploading photos to a server.",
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
    related: "Weitere Fotowerkzeuge",
    compress: {
      heading: "Bild auf 500 KB verkleinern",
      description:
        "Verkleinere JPG-, PNG- oder iPhone-Fotos für ein Formular auf höchstens 500 KB pro Datei. Bis zu 20 Bilder bleiben bei der Verarbeitung auf deinem Gerät.",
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
              "Nein. Das Limit beträgt 500.000 Byte pro Datei. Verlangt das Formular auch ein quadratisches Bild mit bestimmten Maßen, passe den Bildausschnitt und die Pixelmaße separat an.",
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
      description:
        "Wandle bis zu 20 HEIC- oder HEIF-Fotos vom iPhone im Browser in JPG um. Lege die Dateigröße fest und speichere jedes JPEG ohne Upload auf einen Server.",
      introduction:
        "Wähle HEIC- oder HEIF-Dateien vom Handy oder Computer. JPEG und ein Limit von 5 MB pro Foto sind voreingestellt.",
      guide: {
        heading: "So speicherst du iPhone-Fotos als JPG",
        steps: [
          "Wähle die HEIC-Originale auf dem iPhone aus „Fotos“ oder „Dateien“ oder öffne sie aus einem Ordner auf dem Computer.",
          "Lass JPEG ausgewählt. Für kleinere Anhänge kannst du das Limit auf 2 MB oder 500 KB pro Bild setzen.",
          "Speichere jedes JPEG und hänge die neue JPG-Datei an. Bewahre das HEIC-Original für spätere Änderungen auf.",
        ],
        questions: [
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
    related: "Autres outils photo",
    compress: {
      heading: "Compresser une image à 500 Ko",
      description:
        "Réduisez le poids de vos photos JPG, PNG ou HEIC à 500 Ko maximum par fichier pour un formulaire. Traitez jusqu’à 20 images sur votre appareil.",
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
              "Non. La limite est de 500 000 octets par fichier. Si le formulaire exige aussi une image carrée de dimensions précises, recadrez-la et ajustez ses dimensions séparément.",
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
      description:
        "Convertissez jusqu’à 20 photos HEIC ou HEIF d’un iPhone en JPG dans votre navigateur. Choisissez le poids maximal de chaque JPEG sans envoyer vos photos à un serveur.",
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
    related: "Altri strumenti per le foto",
    compress: {
      heading: "Comprimere una foto a 500 KB",
      description:
        "Riduci il peso di foto JPG, PNG o HEIC a un massimo di 500 KB per file. Comprimi fino a 20 immagini sul tuo dispositivo per allegarle a un modulo.",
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
              "No. Il limite è di 500.000 byte per file. Se il modulo richiede anche una foto quadrata con misure precise, ritagliala e regola le dimensioni separatamente.",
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
      description:
        "Converti fino a 20 foto HEIC o HEIF di iPhone in JPG nel browser. Scegli il peso massimo di ogni JPEG senza inviare le immagini a un server.",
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
    related: "Más herramientas para fotos",
    compress: {
      heading: "Comprimir una imagen a 500 KB",
      description:
        "Reduce el peso de fotos JPG, PNG o HEIC a un máximo de 500 KB por archivo para un formulario. Comprime hasta 20 imágenes en tu dispositivo.",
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
              "No. El límite es de 500 000 bytes por archivo. Si el formulario también exige una imagen cuadrada con medidas concretas, recórtala y ajusta sus dimensiones por separado.",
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
      description:
        "Convierte hasta 20 fotos HEIC o HEIF del iPhone a JPG en tu navegador. Elige el peso máximo de cada JPEG sin subir las fotos a un servidor.",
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
    related: "Інші інструменти для фото",
    compress: {
      heading: "Стиснути фото до 500 КБ",
      description:
        "Зменш розмір фото JPG, PNG або HEIC до 500 КБ для онлайн-форми. Обробляй до 20 зображень за раз на своєму пристрої.",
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
              "Ліміт 500 КБ означає 500 000 байтів на файл. Якщо форма також вимагає квадратне фото певної ширини й висоти, окремо обріж зображення та зміни розміри в пікселях.",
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
      description:
        "Перетвори до 20 фото HEIC або HEIF з iPhone на JPG у браузері. Вибери граничний розмір кожного JPEG без надсилання фото на сервер.",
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
