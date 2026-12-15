import type { Locale } from "./locales";

type Labels = {
  edit: string;
  adjust: string;
  brightness: string;
  contrast: string;
  saturation: string;
  warmth: string;
  flipX: string;
  flipY: string;
  compare: string;
  crop: string;
  undo: string;
  redo: string;
  reset: string;
  rotate: string;
  apply: string;
  zoom: string;
  ratio: string;
  help: string;
  width: string;
  height: string;
  frame: string;
  cancel: string;
};
export const cropLabels: Record<Locale, Labels> = {
  en: {
    edit: "Edit",
    adjust: "Adjust",
    brightness: "Brightness",
    contrast: "Contrast",
    saturation: "Saturation",
    warmth: "Warmth",
    flipX: "Flip horizontally",
    flipY: "Flip vertically",
    compare: "Hold to see the original",
    crop: "Crop",
    undo: "Undo",
    redo: "Redo",
    reset: "Reset",
    rotate: "Rotate 90°",
    apply: "Apply",
    zoom: "Zoom",
    ratio: "Aspect ratio",
    help: "Drag a corner to resize or drag inside to move. Pinch or use the slider to zoom.",
    width: "Width",
    height: "Height",
    frame: "Crop area",
    cancel: "Cancel",
  },
  de: {
    edit: "Bearbeiten",
    adjust: "Anpassen",
    brightness: "Helligkeit",
    contrast: "Kontrast",
    saturation: "Sättigung",
    warmth: "Wärme",
    flipX: "Horizontal spiegeln",
    flipY: "Vertikal spiegeln",
    compare: "Gedrückt halten für das Original",
    crop: "Zuschneiden",
    undo: "Rückgängig",
    redo: "Wiederholen",
    reset: "Zurücksetzen",
    rotate: "90° drehen",
    apply: "Anwenden",
    zoom: "Zoom",
    ratio: "Seitenverhältnis",
    help: "Ziehe an einer Ecke, um die Größe zu ändern. Ziehe innen zum Verschieben. Zoome mit zwei Fingern oder dem Regler.",
    width: "Breite",
    height: "Höhe",
    frame: "Bildausschnitt",
    cancel: "Abbrechen",
  },
  fr: {
    edit: "Modifier",
    adjust: "Réglages",
    brightness: "Luminosité",
    contrast: "Contraste",
    saturation: "Saturation",
    warmth: "Chaleur",
    flipX: "Retourner horizontalement",
    flipY: "Retourner verticalement",
    compare: "Maintenir pour voir l’original",
    crop: "Recadrer",
    undo: "Annuler la modification",
    redo: "Rétablir",
    reset: "Réinitialiser",
    rotate: "Pivoter de 90°",
    apply: "Appliquer",
    zoom: "Zoom",
    ratio: "Proportions",
    help: "Tirez un coin pour redimensionner le cadre ou faites-le glisser pour le déplacer. Zoomez avec deux doigts ou le curseur.",
    width: "Largeur",
    height: "Hauteur",
    frame: "Zone de recadrage",
    cancel: "Annuler",
  },
  it: {
    edit: "Modifica",
    adjust: "Regola",
    brightness: "Luminosità",
    contrast: "Contrasto",
    saturation: "Saturazione",
    warmth: "Calore",
    flipX: "Rifletti in orizzontale",
    flipY: "Rifletti in verticale",
    compare: "Tieni premuto per vedere l’originale",
    crop: "Ritaglia",
    undo: "Annulla modifica",
    redo: "Ripeti",
    reset: "Ripristina",
    rotate: "Ruota di 90°",
    apply: "Applica",
    zoom: "Zoom",
    ratio: "Proporzioni",
    help: "Trascina un angolo per ridimensionare o l’interno per spostare il riquadro. Usa due dita o il cursore per lo zoom.",
    width: "Larghezza",
    height: "Altezza",
    frame: "Area di ritaglio",
    cancel: "Annulla",
  },
  es: {
    edit: "Editar",
    adjust: "Ajustes",
    brightness: "Brillo",
    contrast: "Contraste",
    saturation: "Saturación",
    warmth: "Calidez",
    flipX: "Voltear horizontalmente",
    flipY: "Voltear verticalmente",
    compare: "Mantén pulsado para ver el original",
    crop: "Recortar",
    undo: "Deshacer",
    redo: "Rehacer",
    reset: "Restablecer",
    rotate: "Girar 90°",
    apply: "Aplicar",
    zoom: "Zoom",
    ratio: "Proporción",
    help: "Arrastra una esquina para cambiar el tamaño o el interior para mover el marco. Usa dos dedos o el control para el zoom.",
    width: "Ancho",
    height: "Alto",
    frame: "Área de recorte",
    cancel: "Cancelar",
  },
  uk: {
    edit: "Редагувати",
    adjust: "Корекція",
    brightness: "Яскравість",
    contrast: "Контраст",
    saturation: "Насиченість",
    warmth: "Теплота",
    flipX: "Віддзеркалити горизонтально",
    flipY: "Віддзеркалити вертикально",
    compare: "Утримуй, щоб побачити оригінал",
    crop: "Обрізати",
    undo: "Назад",
    redo: "Повторити",
    reset: "Скинути",
    rotate: "Повернути на 90°",
    apply: "Застосувати",
    zoom: "Масштаб",
    ratio: "Пропорції",
    help: "Потягни за кут, щоб змінити розмір, або за середину, щоб перемістити рамку. Змінюй масштаб двома пальцями чи повзунком.",
    width: "Ширина",
    height: "Висота",
    frame: "Область обрізання",
    cancel: "Скасувати",
  },
};
