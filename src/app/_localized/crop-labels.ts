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
  free: string;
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
    free: "Free",
    full: "Original",
    help: "Drag or use the arrow keys to move the frame. Pinch or use the slider to zoom.",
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
    free: "Frei",
    full: "Original",
    help: "Ziehe den Rahmen oder nutze die Pfeiltasten. Zoome mit zwei Fingern oder dem Regler.",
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
    free: "Libre",
    full: "Original",
    help: "Déplacez le cadre avec le doigt, la souris ou les flèches. Zoomez avec deux doigts ou le curseur.",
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
    free: "Libero",
    full: "Originale",
    help: "Trascina il riquadro o usa i tasti freccia. Regola lo zoom con due dita o con il cursore.",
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
    free: "Libre",
    full: "Original",
    help: "Arrastra el marco o usa las flechas para moverlo. Ajusta el zoom con dos dedos o con el control.",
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
    free: "Вільно",
    full: "Оригінал",
    help: "Перетягни рамку або рухай її стрілками. Змінюй масштаб двома пальцями чи повзунком.",
    width: "Ширина",
    height: "Висота",
    frame: "Область обрізання",
    cancel: "Скасувати",
  },
};
