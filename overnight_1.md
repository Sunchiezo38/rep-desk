cd E:/rep_desk_project/rep-desk
npx tsc --noEmit 2>&1 | tail -3 && npm run build 2>&1 | tail -3
Прочитай src/board/Board.tsx и src/board/BoardState.ts и src/board/types.ts ПОЛНОСТЬЮ. Потом делай 8 блоков. После каждого: npx tsc --noEmit && git commit -am "описание".

БЛОК 1: CONNECTOR LABELS (15 мин)
Стрелки-коннекторы между объектами должны поддерживать текстовые подписи. В ConnectorObject добавь label?: string. При рендере: Konva.Text на середине стрелки (midpoint между from и to). Double-click на connector → textarea для ввода label. Используется для блок-схем: "Да"/"Нет" на стрелках из ромба.
git commit -am "Connector labels: text on arrows"

БЛОК 2: SHAPE RESIZE HANDLES (20 мин)
В select mode, когда shape выделен → показать 4 квадратика-handles на углах bounding box. Drag handle → resize shape. Для rect: меняется width/height. Для circle: меняется radius. Для line/arrow: меняется endpoint. Handles: маленькие Konva.Rect 8×8, fill white, stroke blue, cursor nwse-resize.
git commit -am "Shape resize: drag corner handles"

БЛОК 3: TEXT RESIZE (15 мин)
В select mode, когда text выделен → handles для resize. Drag → меняется fontSize пропорционально. Или: один handle справа-снизу, drag → scale text.
git commit -am "Text resize: drag handle to scale"

БЛОК 4: LATEX RESIZE (15 мин)
LaTeX объекты на доске → при select → handles для resize. Сохранять scale factor в LatexObject: scale?: number (default 1). При рендере: style={{transform: `scale(${obj.scale || 1})`}}.
git commit -am "LaTeX resize: scale factor with handles"

БЛОК 5: IMAGE RESIZE (15 мин)
Images на доске → при select → handles для resize. Drag corner → меняется width/height. Shift → сохранять aspect ratio. В updateImagePosition: обновлять width/height.
git commit -am "Image resize: corner handles with aspect ratio"

БЛОК 6: NOTEBOOK RESIZE (15 мин)
NotebookObject (тетрадка) → при select → handles для resize. Меняется width/height. Grid внутри перерисовывается при resize.
git commit -am "Notebook resize: handles with grid redraw"

БЛОК 7: RULER ROTATION HANDLE (15 мин)
Линейка и транспортир → rotation handle (кружок на краю). Drag → вращение. Angle в градусах. Snap к 0, 45, 90, 135, 180 при зажатом Shift.
git commit -am "Ruler rotation: handle with shift snap"

БЛОК 8: ФИНАЛ
npx tsc --noEmit && npm run build && git push origin main
