import { pdfActions } from "./pdf-actions-copy";
import type { Locale } from "./locales";
export const organizeCopy = {
  en: {
    menu: "Organize PDF",
    title: "Organize PDF pages",
    search: "Reorder, rotate and delete PDF pages online",
    description:
      "Move pages, turn sideways scans and remove unwanted pages from a PDF in your browser. Check the order and save a new copy without uploading your file.",
    heading: "How to rearrange pages in a PDF",
    question: "How do I recover a page I removed?",
    answer:
      "Use Undo to bring the page back. The number after # always refers to the original PDF. You can reopen the original if you have already closed the editor.",
    steps: [
      "Choose one PDF with up to 20 pages and 32 MiB.",
      "Drag pages or use the arrows to move them. Rotate scans or remove pages you no longer need.",
      "Prepare the PDF, preview the new order and save the copy.",
    ],
  },
  uk: {
    menu: "Сторінки PDF",
    title: "Упорядкуй сторінки PDF",
    search: "Змінити порядок, повернути або видалити сторінки PDF",
    description:
      "Поміняй сторінки місцями, поверни скани й видали зайві сторінки з PDF у браузері. Перевір порядок і збережи копію без завантаження на сервер.",
    heading: "Як змінити порядок сторінок у PDF",
    question: "Як повернути видалену сторінку?",
    answer:
      "Натисни «Назад», щоб відновити сторінку. Число після # позначає її номер в оригіналі. Якщо редактор уже закрито, відкрий оригінал ще раз.",
    steps: [
      "Вибери один PDF до 20 сторінок і 32 МіБ.",
      "Перетягни сторінки або перемісти їх стрілками. Поверни скани чи видали зайві сторінки.",
      "Підготуй PDF, перевір порядок у попередньому перегляді та збережи копію.",
    ],
  },
  de: {
    menu: "PDF sortieren",
    title: "PDF-Seiten sortieren",
    search: "PDF-Seiten online sortieren, drehen und löschen",
    description:
      "Ordne PDF-Seiten neu, drehe Scans und entferne einzelne Seiten direkt im Browser. Prüfe die Reihenfolge und speichere eine Kopie ohne Upload.",
    heading: "So änderst du die Seitenreihenfolge",
    question: "Wie hole ich eine gelöschte Seite zurück?",
    answer:
      "Mit „Rückgängig“ stellst du die Seite wieder her. Die Zahl hinter # zeigt die ursprüngliche Seitennummer. Nach dem Schließen kannst du das Original erneut öffnen.",
    steps: [
      "Wähle eine PDF mit bis zu 20 Seiten und 32 MiB.",
      "Ziehe die Seiten an die gewünschte Stelle oder nutze die Pfeile. Drehe oder lösche einzelne Seiten.",
      "Erstelle die PDF, prüfe die Vorschau und speichere die Kopie.",
    ],
  },
  fr: {
    menu: "Organiser un PDF",
    title: "Réorganiser les pages d’un PDF",
    search: "Réorganiser, tourner et supprimer des pages PDF",
    description:
      "Déplacez les pages, redressez les scans et supprimez les pages inutiles dans votre navigateur. Vérifiez l’ordre et enregistrez une copie sans envoyer le PDF.",
    heading: "Comment changer l’ordre des pages d’un PDF",
    question: "Comment restaurer une page supprimée ?",
    answer:
      "Annulez la suppression pour récupérer la page. Le numéro après # indique sa place dans le PDF d’origine. Si vous avez fermé l’éditeur, rouvrez le fichier d’origine.",
    steps: [
      "Choisissez un PDF de 20 pages et 32 Mio maximum.",
      "Faites glisser les pages ou utilisez les flèches. Tournez ou supprimez des pages.",
      "Préparez le PDF, vérifiez l’ordre dans l’aperçu et enregistrez la copie.",
    ],
  },
  it: {
    menu: "Organizza PDF",
    title: "Organizza le pagine di un PDF",
    search: "Riordinare, ruotare ed eliminare pagine PDF online",
    description:
      "Sposta le pagine, ruota le scansioni ed elimina le pagine superflue nel browser. Controlla l’ordine e salva una copia senza caricare il file online.",
    heading: "Come cambiare l’ordine delle pagine di un PDF",
    question: "Come recupero una pagina eliminata?",
    answer:
      "Annulla l’eliminazione per recuperare la pagina. Il numero dopo # indica la posizione originale. Se hai chiuso l’editor, riapri il PDF originale.",
    steps: [
      "Scegli un PDF di massimo 20 pagine e 32 MiB.",
      "Trascina le pagine o usa le frecce. Ruota le scansioni ed elimina le pagine superflue.",
      "Prepara il PDF, controlla l’anteprima e salva la copia.",
    ],
  },
  es: {
    menu: "Organizar PDF",
    title: "Organizar las páginas de un PDF",
    search: "Ordenar, girar y eliminar páginas de un PDF en línea",
    description:
      "Mueve páginas, gira documentos escaneados y elimina páginas de un PDF en tu navegador. Revisa el orden y guarda una copia sin subir el archivo.",
    heading: "Cómo cambiar el orden de las páginas de un PDF",
    question: "¿Cómo recupero una página eliminada?",
    answer:
      "Deshaz la eliminación para recuperar la página. El número tras # indica su posición original. Si has cerrado el editor, vuelve a abrir el PDF original.",
    steps: [
      "Elige un PDF de hasta 20 páginas y 32 MiB.",
      "Arrastra las páginas o usa las flechas. Gira los escaneos o elimina páginas.",
      "Prepara el PDF, revisa el orden en la vista previa y guarda la copia.",
    ],
  },
};

export function organizerLabels(locale: Locale) {
  const { title, description } = organizeCopy[locale];
  const { prepare, replace, confirm } = pdfActions[locale];
  return { title, description, prepare, replace, confirm };
}
