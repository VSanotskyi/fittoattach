import type { Locale } from "./locales";

type Dictionary = {
  title: string;
  description: string;
  heading: string;
  introduction: string;
  status: string;
  languageNavigation: string;
  suggestion: string;
  dismiss: string;
};

export const dictionaries = {
  en: {
    title: "Fit to Attach - Prepare photos for online forms",
    description:
      "Prepare JPG and PNG photos to fit an online form's file size limit, right in your browser.",
    heading: "Prepare your photo for the form's size limit",
    introduction:
      "You'll be able to choose a JPG or PNG, set a maximum file size and save the result. Your browser will process the photo without uploading it to a server.",
    status: "This tool is still in development.",
    languageNavigation: "Choose a language",
    suggestion: "Switch to English",
    dismiss: "Dismiss",
  },
  de: {
    title: "Fit to Attach - Fotos für Onlineformulare vorbereiten",
    description:
      "JPG- und PNG-Fotos direkt im Browser an die maximale Dateigröße eines Onlineformulars anpassen.",
    heading: "Passe dein Foto an die Dateigrößenvorgabe des Formulars an",
    introduction:
      "Du kannst künftig ein JPG- oder PNG-Foto auswählen, die maximale Dateigröße festlegen und das Ergebnis speichern. Dein Browser verarbeitet das Foto, ohne es an einen Server zu senden.",
    status: "Das Tool ist noch in Entwicklung.",
    languageNavigation: "Sprache auswählen",
    suggestion: "Zu Deutsch wechseln",
    dismiss: "Schließen",
  },
  fr: {
    title: "Fit to Attach - Préparer des photos pour les formulaires en ligne",
    description:
      "Adaptez vos photos JPG et PNG à la taille maximale autorisée par un formulaire en ligne, directement dans votre navigateur.",
    heading:
      "Adaptez votre photo à la taille maximale autorisée par le formulaire",
    introduction:
      "Vous pourrez choisir une photo JPG ou PNG, fixer une taille maximale et enregistrer le résultat. Votre navigateur traitera la photo sans l'envoyer à un serveur.",
    status: "L'outil est encore en cours de développement.",
    languageNavigation: "Choisir la langue",
    suggestion: "Passer au français",
    dismiss: "Fermer",
  },
  it: {
    title: "Fit to Attach - Preparare foto per i moduli online",
    description:
      "Adatta le foto JPG e PNG alla dimensione massima consentita dal modulo online, direttamente nel browser.",
    heading: "Adatta la tua foto al limite di dimensione del modulo",
    introduction:
      "Potrai scegliere una foto JPG o PNG, impostare una dimensione massima e salvare il risultato. Il browser elaborerà la foto senza inviarla a un server.",
    status: "Lo strumento è ancora in fase di sviluppo.",
    languageNavigation: "Scegli la lingua",
    suggestion: "Passa all'italiano",
    dismiss: "Chiudi",
  },
  es: {
    title: "Fit to Attach - Prepara fotos para formularios en línea",
    description:
      "Ajusta tus fotos JPG y PNG al tamaño máximo permitido por un formulario en línea, directamente en tu navegador.",
    heading: "Ajusta tu foto al tamaño máximo del formulario",
    introduction:
      "Podrás elegir una foto JPG o PNG, indicar el tamaño máximo y guardar el resultado. El navegador procesará la foto sin enviarla a un servidor.",
    status: "La herramienta todavía está en desarrollo.",
    languageNavigation: "Elige el idioma",
    suggestion: "Cambiar a español",
    dismiss: "Cerrar",
  },
  uk: {
    title: "Fit to Attach - Підготовка фото для онлайн-форм",
    description:
      "Підготовка фото JPG і PNG під ліміт розміру онлайн-форми прямо в браузері.",
    heading: "Підготуй фото під ліміт форми",
    introduction:
      "Ти зможеш обрати JPG або PNG, задати максимальний розмір і зберегти готове фото. Обробка відбуватиметься в браузері без надсилання файлів на сервер.",
    status: "Інструмент ще готується.",
    languageNavigation: "Обрати мову",
    suggestion: "Перейти на українську",
    dismiss: "Закрити",
  },
} satisfies Record<Locale, Dictionary>;
