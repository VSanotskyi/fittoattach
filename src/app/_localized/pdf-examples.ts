import type { Locale } from "./locales";

type ExampleTask = "pdf" | "images-to-pdf" | "compress-pdf" | "organize-pdf";

export const pdfExamples: Record<Locale, Record<ExampleTask, string>> = {
  en: {
    pdf: "Need just the table on page 3? Select that page, import it and crop around the table. Save it as PNG and zoom in to check the smallest numbers.",
    "images-to-pdf":
      "For a two-sided scan, put the photo of the front first and the back second. Choose A4 and check that the preview shows two pages with no edges cut off.",
    "compress-pdf":
      "For a scanned invoice, try lossless compression first. If the PDF is still too large, try balanced compression and compare the invoice number and total with the original.",
    "organize-pdf":
      "If page 2 is blank and page 3 is sideways, remove page 2 and rotate the page marked #3. It should now be second in the preview.",
  },
  de: {
    pdf: "Du brauchst nur die Tabelle auf Seite 3? Importiere nur diese Seite und schneide die Tabelle aus. Speichere sie als PNG und prüfe die kleinsten Zahlen in der Vergrößerung.",
    "images-to-pdf":
      "Bei einem beidseitig bedruckten Blatt kommt das Foto der Vorderseite zuerst, dann das der Rückseite. Wähle A4 und prüfe in der Vorschau, ob beide Seiten vollständig zu sehen sind.",
    "compress-pdf":
      "Komprimiere eine gescannte Rechnung zuerst verlustfrei. Ist die PDF noch zu groß, wähle die ausgewogene Komprimierung und vergleiche Rechnungsnummer und Gesamtbetrag mit dem Original.",
    "organize-pdf":
      "Ist Seite 2 leer und Seite 3 verdreht? Entferne Seite 2 und drehe die mit #3 markierte Seite. In der Vorschau sollte sie jetzt an zweiter Stelle stehen.",
  },
  fr: {
    pdf: "Vous voulez seulement le tableau de la page 3 ? Importez cette page, puis recadrez-la autour du tableau. Enregistrez le résultat en PNG et zoomez pour vérifier les plus petits chiffres.",
    "images-to-pdf":
      "Pour un document recto verso, placez la photo du recto avant celle du verso. Choisissez le format A4 et vérifiez que les deux pages apparaissent en entier dans l'aperçu.",
    "compress-pdf":
      "Pour une facture numérisée, commencez par une compression sans perte. Si le PDF est encore trop lourd, essayez la compression équilibrée et comparez le numéro de facture et le total avec l'original.",
    "organize-pdf":
      "Si la page 2 est blanche et la page 3 de travers, supprimez la page 2 et faites pivoter la page marquée #3. Elle doit maintenant apparaître en deuxième position dans l'aperçu.",
  },
  it: {
    pdf: "Ti serve solo la tabella a pagina 3? Importa soltanto quella pagina e ritaglia la tabella. Salvala in PNG e ingrandisci l'immagine per controllare le cifre più piccole.",
    "images-to-pdf":
      "Per un documento fronte e retro, metti prima la foto del fronte e poi quella del retro. Scegli il formato A4 e controlla che entrambe le pagine siano intere nell'anteprima.",
    "compress-pdf":
      "Per una fattura scansionata, prova prima la compressione senza perdita. Se il PDF è ancora troppo grande, prova quella bilanciata e confronta il numero della fattura e il totale con l'originale.",
    "organize-pdf":
      "Se la pagina 2 è vuota e la pagina 3 è di lato, elimina la pagina 2 e ruota quella contrassegnata con #3. Ora dovrebbe essere la seconda nell'anteprima.",
  },
  es: {
    pdf: "¿Solo necesitas la tabla de la página 3? Importa esa página y recorta la tabla. Guárdala en PNG y amplía la imagen para comprobar las cifras más pequeñas.",
    "images-to-pdf":
      "Para un documento a doble cara, coloca primero la foto del anverso y luego la del reverso. Elige A4 y comprueba que ambas páginas se vean completas en la vista previa.",
    "compress-pdf":
      "Para una factura escaneada, prueba primero la compresión sin pérdida. Si el PDF aún ocupa demasiado, prueba la compresión equilibrada y compara el número de factura y el total con el original.",
    "organize-pdf":
      "Si la página 2 está en blanco y la 3 está de lado, elimina la página 2 y gira la que lleva la marca #3. Ahora debería aparecer en segundo lugar en la vista previa.",
  },
  uk: {
    pdf: "Потрібна лише таблиця зі сторінки 3? Імпортуй цю сторінку й обріж зображення по краях таблиці. Збережи у PNG, збільш зображення та перевір найдрібніші цифри.",
    "images-to-pdf":
      "Для двостороннього документа спочатку додай фото лицьового боку, потім зворотного. Вибери A4 і перевір у попередньому перегляді, чи видно обидві сторінки повністю.",
    "compress-pdf":
      "Для скану рахунку спершу вибери стиснення без втрат. Якщо PDF досі завеликий, спробуй збалансоване стиснення та звір номер рахунку й загальну суму з оригіналом.",
    "organize-pdf":
      "Якщо сторінка 2 порожня, а сторінка 3 лежить боком, видали другу й поверни сторінку з позначкою #3. У попередньому перегляді вона тепер має бути другою.",
  },
};
