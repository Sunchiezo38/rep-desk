cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Если ошибки -- ПОЧИНИ ВСЕ до начала. Потом 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание". В конце: npm run build && git push.

БЛОК 1: Shape resize handles. В select mode когда shape выделен -- показать 4 квадратика Konva.Rect 8x8 на углах bounding box. Drag handle -- resize shape. Для rect: width/height. Для circle: radius. Handles: fill white, stroke #3b82f6, cursor nwse-resize.
git commit -am "Shape resize handles"

БЛОК 2: Text resize. В select mode когда text выделен -- handle снизу-справа. Drag -- fontSize меняется пропорционально расстоянию drag.
git commit -am "Text resize handle"

БЛОК 3: LaTeX resize. В LatexObject добавь scale?:number (default 1). В select mode -- handle. Drag -- scale меняется. Рендер: style transform scale(obj.scale||1).
git commit -am "LaTeX resize with scale"

БЛОК 4: Image resize. Images на доске -- corner handles при select. Drag -- width/height. Shift -- сохранять aspect ratio.
git commit -am "Image resize handles"

БЛОК 5: Connector labels. В ConnectorObject добавь label?:string. Рендер: Konva.Text на midpoint стрелки. Double-click connector -- textarea для ввода label. Для блок-схем: Да/Нет на стрелках.
git commit -am "Connector labels on arrows"

БЛОК 6: Ruler rotation. Линейка и транспортир -- rotation handle (кружок на краю). Drag -- вращение. Shift -- snap к 0, 45, 90, 135, 180 градусов.
git commit -am "Ruler rotation handle"

БЛОК 7: Page reorder. В page panel: HTML drag and drop для изменения порядка страниц. onDragStart/onDragOver/onDrop. boardState.reorderPages(from, to). Visual: drop indicator синяя линия.
git commit -am "Page drag to reorder"

БЛОК 8: Board background color. В page panel context menu: Фон -- presets белый, кремовый FFF8E7, голубой E3F2FD, зеленый E8F5E9, серый ECEFF1. pageBackgroundColor? в Page. Board fill из этого поля.
git commit -am "Page background color"
