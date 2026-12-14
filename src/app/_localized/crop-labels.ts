import type { Locale } from "./locales";

type Labels = {
  crop: string;
  undo: string;
  redo: string;
  reset: string;
  rotate: string;
  apply: string;
  zoom: string;
  ratio: string;
  full: string;
  help: string;
  width: string;
  height: string;
  frame: string;
  cancel: string;
};
export const cropLabels: Record<Locale, Labels> = {
  en: {
    crop: "Crop",
    undo: "Undo",
    redo: "Redo",
    reset: "Reset",
    rotate: "Rotate 90°",
    apply: "Apply",
    zoom: "Zoom",
    ratio: "Aspect ratio",
    full: "Original",
    help: "Drag a corner to resize or drag inside to move. Pinch or use the slider to zoom.",
    width: "Width",
    height: "Height",
    frame: "Crop area",
    cancel: "Cancel",
  },
  de: {
    crop: "Zuschneiden",
    undo: "Rückgängig",
    redo: "Wiederholen",
    reset: "Zurücksetzen",
    rotate: "90° drehen",
    apply: "Anwenden",
    zoom: "Zoom",
    ratio: "Seitenverhältnis",
    full: "Original",
    help: "Ziehe an einer Ecke, um die Größe zu ändern. Ziehe innen zum Verschieben. Zoome mit zwei Fingern oder dem Regler.",
    width: "Breite",
    height: "Höhe",
    frame: "Bildausschnitt",
    cancel: "Abbrechen",
  },
  fr: {
    crop: "Recadrer",
    undo: "Annuler la modification",
    redo: "Rétablir",
    reset: "Réinitialiser",
    rotate: "Pivoter de 90°",
    apply: "Appliquer",
    zoom: "Zoom",
    ratio: "Proportions",
    full: "Original",
    help: "Tirez un coin pour redimensionner le cadre ou faites-le glisser pour le déplacer. Zoomez avec deux doigts ou le curseur.",
    width: "Largeur",
    height: "Hauteur",
    frame: "Zone de recadrage",
    cancel: "Annuler",
  },
  it: {
    crop: "Ritaglia",
    undo: "Annulla modifica",
    redo: "Ripeti",
    reset: "Ripristina",
    rotate: "Ruota di 90°",
    apply: "Applica",
    zoom: "Zoom",
    ratio: "Proporzioni",
    full: "Originale",
    help: "Trascina un angolo per ridimensionare o l’interno per spostare il riquadro. Usa due dita o il cursore per lo zoom.",
    width: "Larghezza",
    height: "Altezza",
    frame: "Area di ritaglio",
    cancel: "Annulla",
  },
  es: {
    crop: "Recortar",
    undo: "Deshacer",
    redo: "Rehacer",
    reset: "Restablecer",
    rotate: "Girar 90°",
    apply: "Aplicar",
    zoom: "Zoom",
    ratio: "Proporción",
    full: "Original",
    help: "Arrastra una esquina para cambiar el tamaño o el interior para mover el marco. Usa dos dedos o el control para el zoom.",
    width: "Ancho",
    height: "Alto",
    frame: "Área de recorte",
    cancel: "Cancelar",
  },
  uk: {
    crop: "Обрізати",
    undo: "Назад",
    redo: "Повторити",
    reset: "Скинути",
    rotate: "Повернути на 90°",
    apply: "Застосувати",
    zoom: "Масштаб",
    ratio: "Пропорції",
    full: "Оригінал",
    help: "Потягни за кут, щоб змінити розмір, або за середину, щоб перемістити рамку. Змінюй масштаб двома пальцями чи повзунком.",
    width: "Ширина",
    height: "Висота",
    frame: "Область обрізання",
    cancel: "Скасувати",
  },
};
