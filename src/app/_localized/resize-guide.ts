import type { Locale } from "./locales";
export const resizeGuide = {
  en: {
    title: "Resize Images Online in Pixels or Percent",
    description:
      "Resize up to 20 photos to exact dimensions or scale them by percentage. Set a file size limit and save as JPG, PNG or WebP in your browser.",
    heading: "How to resize a photo to 600 × 600 pixels",
    steps: [
      "Select your photo. For a square image without borders, crop it to a square first.",
      "Choose Exact size, enter 600 for both width and height and keep proportions on.",
      "If your form also requires a file of up to 200 KB, set the limit to 200 KB. Check the preview and file size before saving.",
    ],
    questions: [
      {
        question: "Why does a 600 × 600 photo still exceed 200 KB?",
        answer:
          "Pixels describe dimensions. File size also depends on detail and format. Try JPEG for photos. If the limit still cannot be met, the tool warns you and keeps the requested dimensions.",
      },
      {
        question: "How can I resize a photo without cropping it?",
        answer:
          "Set only the width or height to preserve the entire frame. For an exact size with different proportions, the extra space is white in JPG and transparent in PNG and WebP.",
      },
      {
        question: "Can I enlarge a photo without losing sharpness?",
        answer:
          "At 200%, an 800 × 600 photo becomes 1600 × 1200 pixels. Enlarging cannot restore missing detail. Start with the highest resolution original and check the preview at full size.",
      },
    ],
  },
  de: {
    title: "Bildgröße online ändern in Pixeln oder Prozent",
    description:
      "Bis zu 20 Bilder auf genaue Maße oder prozentual skalieren. Dateigröße begrenzen und direkt im Browser als JPG, PNG oder WebP speichern.",
    heading: "So bringst du ein Foto auf 600 × 600 Pixel",
    steps: [
      "Wähle ein Foto aus. Wenn du keine Ränder möchtest, schneide es zuerst quadratisch zu.",
      "Wähle „Exakte Größe“, gib für Breite und Höhe jeweils 600 ein und behalte die Proportionen bei.",
      "Erlaubt das Formular höchstens 200 KB, stelle das Limit auf 200 KB. Prüfe vor dem Speichern die Vorschau und die Dateigröße.",
    ],
    questions: [
      {
        question: "Warum ist ein Bild mit 600 × 600 Pixeln größer als 200 KB?",
        answer:
          "Die Pixel bestimmen die Maße. Die Dateigröße hängt auch von den Bilddetails und dem Format ab. Probiere bei Fotos JPEG. Reicht das nicht aus, erscheint ein Hinweis und die Maße bleiben erhalten.",
      },
      {
        question: "Wie ändere ich die Bildgröße ohne Zuschnitt?",
        answer:
          "Gib nur die Breite oder die Höhe an. Bei festen Maßen mit anderem Seitenverhältnis entstehen mit beibehaltenen Proportionen weiße Ränder bei JPG und transparente bei PNG und WebP.",
      },
      {
        question:
          "Wie kann ich ein Foto vergrößern, ohne dass es unscharf wird?",
        answer:
          "Bei 200 % werden aus 800 × 600 Pixeln 1600 × 1200 Pixel. Fehlende Details lassen sich so nicht wiederherstellen. Verwende das Original mit der höchsten Auflösung und prüfe die Vorschau in voller Größe.",
      },
    ],
  },
  fr: {
    title: "Redimensionner une image en ligne en pixels ou en %",
    description:
      "Redimensionnez jusqu’à 20 photos en pixels ou en pourcentage. Fixez un poids maximal et enregistrez en JPG, PNG ou WebP dans votre navigateur.",
    heading: "Comment obtenir une photo de 600 × 600 pixels",
    steps: [
      "Sélectionnez la photo. Pour éviter les marges, recadrez-la d’abord en carré.",
      "Choisissez « Taille exacte », saisissez 600 pour la largeur et la hauteur et conservez les proportions.",
      "Si le formulaire accepte 200 Ko au maximum, fixez cette limite. Vérifiez l’aperçu et le poids du fichier avant de l’enregistrer.",
    ],
    questions: [
      {
        question:
          "Pourquoi ma photo de 600 × 600 pixels dépasse-t-elle 200 Ko ?",
        answer:
          "Les pixels indiquent les dimensions. Le poids dépend aussi des détails et du format. Essayez le JPEG pour les photos. Si la limite reste impossible à respecter, un message vous avertit et les dimensions sont conservées.",
      },
      {
        question: "Comment redimensionner une image sans la recadrer ?",
        answer:
          "Indiquez seulement la largeur ou la hauteur. Si vous imposez deux dimensions de proportions différentes tout en conservant le cadrage, les marges sont blanches en JPG et transparentes en PNG et WebP.",
      },
      {
        question: "Comment agrandir une photo en gardant une image nette ?",
        answer:
          "À 200 %, une photo de 800 × 600 pixels passe à 1600 × 1200 pixels. L’agrandissement ne recrée pas les détails manquants. Choisissez l’original de meilleure résolution et vérifiez la netteté en plein écran.",
      },
    ],
  },
  it: {
    title: "Ridimensiona immagini online in pixel o percentuale",
    description:
      "Ridimensiona fino a 20 foto in pixel o in percentuale. Imposta un limite per ogni file e salva in JPG, PNG o WebP direttamente nel browser.",
    heading: "Come ottenere una foto di 600 × 600 pixel",
    steps: [
      "Seleziona la foto. Per evitare i bordi, ritagliala prima in un quadrato.",
      "Scegli «Dimensioni esatte», inserisci 600 sia per la larghezza sia per l’altezza e mantieni le proporzioni.",
      "Se il modulo accetta al massimo 200 KB, imposta questo limite. Controlla l’anteprima e il peso del file prima di salvarlo.",
    ],
    questions: [
      {
        question: "Perché una foto di 600 × 600 pixel supera i 200 KB?",
        answer:
          "I pixel indicano le dimensioni. Il peso dipende anche dai dettagli e dal formato. Prova JPEG per le foto. Se il limite resta irraggiungibile, vedrai un avviso e le dimensioni richieste resteranno invariate.",
      },
      {
        question: "Come ridimensionare una foto senza ritagliarla?",
        answer:
          "Imposta solo la larghezza o l’altezza. Se scegli misure esatte con un rapporto diverso e mantieni le proporzioni, i margini saranno bianchi in JPG e trasparenti in PNG e WebP.",
      },
      {
        question: "Come posso ingrandire una foto mantenendo la nitidezza?",
        answer:
          "Al 200%, una foto di 800 × 600 pixel diventa di 1600 × 1200 pixel. Ingrandirla non recupera i dettagli mancanti. Parti dall’originale con la risoluzione più alta e controlla l’anteprima a schermo intero.",
      },
    ],
  },
  es: {
    title: "Cambiar el tamaño de una imagen en píxeles o en %",
    description:
      "Ajusta hasta 20 fotos a medidas exactas o cambia su tamaño por porcentaje. Limita el peso de cada archivo y guarda en JPG, PNG o WebP en tu navegador.",
    heading: "Cómo obtener una foto de 600 × 600 píxeles",
    steps: [
      "Selecciona la foto. Si no quieres márgenes, recórtala primero en forma de cuadrado.",
      "Elige «Tamaño exacto», introduce 600 tanto en el ancho como en el alto y mantén las proporciones.",
      "Si el formulario admite hasta 200 KB, fija ese límite. Revisa la vista previa y el peso del archivo antes de guardarlo.",
    ],
    questions: [
      {
        question: "¿Por qué una foto de 600 × 600 píxeles supera los 200 KB?",
        answer:
          "Los píxeles indican las dimensiones. El peso también depende de los detalles y del formato. Prueba JPEG para las fotos. Si no se puede cumplir el límite, verás un aviso y se mantendrán las dimensiones.",
      },
      {
        question: "¿Cómo cambio el tamaño sin recortar la foto?",
        answer:
          "Indica solo el ancho o el alto. Si fijas ambas medidas con otra relación de aspecto y mantienes las proporciones, los márgenes serán blancos en JPG y transparentes en PNG y WebP.",
      },
      {
        question: "¿Cómo puedo ampliar una foto sin perder nitidez?",
        answer:
          "Al 200 %, una foto de 800 × 600 píxeles pasa a 1600 × 1200. La ampliación no recupera los detalles que faltan. Usa el original de mayor resolución y revisa la vista previa a pantalla completa.",
      },
    ],
  },
  uk: {
    title: "Змінити розмір фото онлайн у пікселях або відсотках",
    description:
      "Задай точні розміри або зміни масштаб до 20 фото у відсотках. Встанови ліміт для кожного файлу та збережи у JPG, PNG чи WebP у браузері.",
    heading: "Як зробити фото розміром 600 × 600 пікселів",
    steps: [
      "Вибери фото. Якщо хочеш квадратне зображення без полів, спершу обріж його до квадрата.",
      "Вибери «Точний розмір», введи 600 для ширини й висоти і збережи пропорції.",
      "Якщо форма приймає файли до 200 КБ, встанови такий ліміт. Перед збереженням перевір вигляд фото й розмір файлу.",
    ],
    questions: [
      {
        question: "Чому фото 600 × 600 пікселів може займати понад 200 КБ?",
        answer:
          "Пікселі визначають ширину й висоту. Розмір файлу залежить також від деталізації та формату. Спробуй JPEG для фото. Якщо вкластися в ліміт не вдасться, з’явиться попередження, а задані розміри збережуться.",
      },
      {
        question: "Як змінити розмір фото без обрізання?",
        answer:
          "Задай лише ширину або висоту. Якщо вкажеш обидва розміри з іншим співвідношенням сторін і збережеш пропорції, у JPG з’являться білі поля, а в PNG і WebP — прозорі.",
      },
      {
        question: "Як збільшити фото й зберегти чіткість?",
        answer:
          "За масштабу 200% фото 800 × 600 пікселів стане зображенням 1600 × 1200 пікселів. Збільшення не відновить втрачені деталі. Вибери оригінал із найвищою роздільною здатністю й перевір результат на весь екран.",
      },
    ],
  },
} satisfies Record<
  Locale,
  {
    title: string;
    description: string;
    heading: string;
    steps: string[];
    questions: { question: string; answer: string }[];
  }
>;
