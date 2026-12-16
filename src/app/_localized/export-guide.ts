import type { Locale } from "./locales";

type Guide = { heading: string; steps: readonly [string, string, string] };
export const exportGuides: Record<
  Locale,
  Record<"remove-exif" | "remove-background", Guide>
> = {
  en: {
    "remove-exif": {
      heading: "How to remove location data before sharing a photo",
      steps: [
        "Choose a JPG, PNG or WebP. The EXIF check looks for a GPS tag without displaying your coordinates.",
        "Select Remove EXIF. Compare the PNG with the original to check that the photo is the right way up.",
        "Save photo.png and share that copy. Street signs and house numbers in the picture are still visible.",
      ],
    },
    "remove-background": {
      heading: "How to make a photo background transparent",
      steps: [
        "Choose a photo with a clear subject. A plain background helps with fine edges such as hair.",
        "Select Remove background. The first run downloads the model, then your browser processes the photo on your device.",
        "Zoom in on the edges. The checkerboard marks transparent areas. Save the PNG to keep them transparent.",
      ],
    },
  },
  de: {
    "remove-exif": {
      heading: "Standortdaten vor dem Teilen eines Fotos entfernen",
      steps: [
        "Wähle eine JPG-, PNG- oder WebP-Datei. Die EXIF-Prüfung erkennt das GPS-Tag, ohne deine Koordinaten anzuzeigen.",
        "Wähle „EXIF entfernen“. Vergleiche die PNG-Kopie mit dem Original und prüfe die Ausrichtung.",
        "Speichere photo.png und teile diese Kopie. Straßenschilder und Hausnummern im Bild bleiben sichtbar.",
      ],
    },
    "remove-background": {
      heading: "So machst du den Bildhintergrund transparent",
      steps: [
        "Wähle ein Foto mit einem klar erkennbaren Motiv. Bei feinen Konturen wie Haaren hilft ein ruhiger Hintergrund.",
        "Wähle „Hintergrund entfernen“. Beim ersten Mal lädt der Browser das Modell herunter und verarbeitet das Foto auf deinem Gerät.",
        "Vergrößere die Ränder. Das Schachbrettmuster zeigt transparente Bereiche. Speichere das Bild als PNG, um die Transparenz zu erhalten.",
      ],
    },
  },
  fr: {
    "remove-exif": {
      heading: "Retirer la géolocalisation avant de partager une photo",
      steps: [
        "Choisissez un fichier JPG, PNG ou WebP. La vérification des données EXIF repère la balise GPS sans afficher vos coordonnées.",
        "Sélectionnez « Retirer les EXIF ». Comparez le PNG à l’original pour vérifier l’orientation.",
        "Enregistrez photo.png et partagez cette copie. Les noms de rues et les numéros de maison sur la photo restent visibles.",
      ],
    },
    "remove-background": {
      heading: "Comment rendre le fond d’une photo transparent",
      steps: [
        "Choisissez une photo où le sujet se détache bien du fond. Un fond uni facilite le détourage des cheveux.",
        "Sélectionnez « Supprimer le fond ». Le navigateur télécharge le modèle à la première utilisation et traite la photo sur votre appareil.",
        "Zoomez sur les contours. Le damier indique les zones transparentes. Enregistrez le PNG pour conserver la transparence.",
      ],
    },
  },
  it: {
    "remove-exif": {
      heading: "Come rimuovere la posizione prima di condividere una foto",
      steps: [
        "Scegli un file JPG, PNG o WebP. Il controllo dei dati EXIF rileva il tag GPS senza mostrare le coordinate.",
        "Seleziona «Rimuovi EXIF». Confronta il PNG con l’originale per controllare l’orientamento.",
        "Salva photo.png e condividi questa copia. I nomi delle vie e i numeri civici nella foto restano visibili.",
      ],
    },
    "remove-background": {
      heading: "Come rendere trasparente lo sfondo di una foto",
      steps: [
        "Scegli una foto in cui il soggetto si distingua bene. Uno sfondo uniforme aiuta a separare i dettagli fini come i capelli.",
        "Seleziona «Rimuovi sfondo». Al primo utilizzo il browser scarica il modello ed elabora la foto sul dispositivo.",
        "Ingrandisci i contorni. La scacchiera indica le aree trasparenti. Salva il PNG per conservare la trasparenza.",
      ],
    },
  },
  es: {
    "remove-exif": {
      heading: "Cómo quitar la ubicación antes de compartir una foto",
      steps: [
        "Elige un archivo JPG, PNG o WebP. La comprobación de los datos EXIF detecta la etiqueta GPS sin mostrar tus coordenadas.",
        "Selecciona «Eliminar EXIF». Compara el PNG con el original para comprobar la orientación.",
        "Guarda photo.png y comparte esa copia. Los nombres de calles y los números de las casas que aparecen en la foto siguen siendo visibles.",
      ],
    },
    "remove-background": {
      heading: "Cómo hacer transparente el fondo de una foto",
      steps: [
        "Elige una foto en la que el sujeto se distinga bien del fondo. Un fondo uniforme ayuda a separar detalles como el pelo.",
        "Selecciona «Quitar fondo». La primera vez, el navegador descarga el modelo y procesa la foto en tu dispositivo.",
        "Amplía los bordes. El patrón de cuadros indica las zonas transparentes. Guarda el PNG para conservar la transparencia.",
      ],
    },
  },
  uk: {
    "remove-exif": {
      heading: "Як прибрати геолокацію з фото перед публікацією",
      steps: [
        "Вибери JPG, PNG або WebP. Під час перевірки EXIF браузер шукає тег GPS без показу координат.",
        "Натисни «Видалити EXIF». Порівняй PNG з оригіналом і перевір, чи правильно повернуте фото.",
        "Збережи photo.png і поділися саме цією копією. Назви вулиць і номери будинків на знімку залишаються видимими.",
      ],
    },
    "remove-background": {
      heading: "Як зробити фон фото прозорим",
      steps: [
        "Вибери фото, на якому об’єкт добре відрізняється від тла. На однотонному фоні легше відокремити дрібні деталі, наприклад волосся.",
        "Натисни «Видалити фон». Під час першого запуску браузер завантажить модель і обробить фото на твоєму пристрої.",
        "Збільш зображення й перевір краї. Шахова сітка позначає прозорі ділянки. Для прозорого фону завантаж PNG.",
      ],
    },
  },
};
