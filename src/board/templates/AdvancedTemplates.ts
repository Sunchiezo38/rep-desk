import type { ShapeObject, TextObject } from '../types'

interface TemplateData { shapes: ShapeObject[]; texts: TextObject[]; gridType?: 'grid' | 'blank' }

function line(x1: number, y1: number, x2: number, y2: number, color = '#333', width = 1): ShapeObject {
  return { id: crypto.randomUUID(), shapeType: 'line', params: { x1, y1, x2, y2 }, color, width }
}
function circle(cx: number, cy: number, radius: number, color = '#333', width = 1): ShapeObject {
  return { id: crypto.randomUUID(), shapeType: 'circle', params: { cx, cy, radius }, color, width }
}
function label(text: string, x: number, y: number, size = 12, color = '#333'): TextObject {
  return { id: crypto.randomUUID(), text, x, y, fontSize: size, color, fontFamily: 'sans-serif' }
}

// ── Geometry ──
export function triangle(): TemplateData {
  const ax=200,ay=500,bx=600,by=500,cx2=400,cy2=200
  return { shapes: [line(ax,ay,bx,by),line(bx,by,cx2,cy2),line(cx2,cy2,ax,ay)], texts: [label('A',ax-15,ay+10),label('B',bx+5,by+10),label('C',cx2-5,cy2-15)], gridType: 'blank' }
}
export function rightTriangle(): TemplateData {
  const ax=200,ay=500,bx=600,by=500,cx2=200,cy2=200
  return { shapes: [line(ax,ay,bx,by),line(bx,by,cx2,cy2),line(cx2,cy2,ax,ay),line(ax,ay-20,ax+20,ay-20),line(ax+20,ay-20,ax+20,ay)], texts: [label('A',ax-15,ay+10),label('B',bx+5,by+10),label('C',cx2-15,cy2-15),label('a',400,510),label('b',180,350),label('c',420,340)], gridType: 'blank' }
}
export function cube(): TemplateData {
  const s=150,d=60,cx2=400,cy2=400
  const A={x:cx2-s/2,y:cy2+s/2},B={x:cx2+s/2,y:cy2+s/2},C={x:cx2+s/2,y:cy2-s/2},D={x:cx2-s/2,y:cy2-s/2}
  const o=d*0.6
  const A1={x:A.x+o,y:A.y-o},B1={x:B.x+o,y:B.y-o},C1={x:C.x+o,y:C.y-o},D1={x:D.x+o,y:D.y-o}
  return { shapes: [
    line(A.x,A.y,B.x,B.y),line(B.x,B.y,C.x,C.y),line(C.x,C.y,D.x,D.y),line(D.x,D.y,A.x,A.y),
    line(A1.x,A1.y,B1.x,B1.y),line(B1.x,B1.y,C1.x,C1.y),
    line(A.x,A.y,A1.x,A1.y),line(B.x,B.y,B1.x,B1.y),line(C.x,C.y,C1.x,C1.y),
  ], texts: [label('A',A.x-15,A.y+5),label('B',B.x+5,B.y+5),label('C',C.x+5,C.y-10),label('D',D.x-15,D.y-10),
    label('A₁',A1.x-15,A1.y+5),label('B₁',B1.x+5,B1.y+5),label('C₁',C1.x+5,C1.y-10),label('D₁',D1.x-15,D1.y-10)], gridType: 'blank' }
}
export function pyramid(): TemplateData {
  const s=200,cx2=400,base=500,top=200
  const A={x:cx2-s/2,y:base},B={x:cx2+s/2,y:base},C={x:cx2+s/2-40,y:base-60},_D={x:cx2-s/2-40,y:base-60},S={x:cx2,y:top}
  void _D
  return { shapes: [line(A.x,A.y,B.x,B.y),line(B.x,B.y,C.x,C.y),line(A.x,A.y,S.x,S.y),line(B.x,B.y,S.x,S.y),line(C.x,C.y,S.x,S.y)],
    texts: [label('A',A.x-15,A.y+10),label('B',B.x+5,B.y+10),label('S',S.x-5,S.y-15)], gridType: 'blank' }
}
export function cone(): TemplateData {
  const cx2=400,cy2=450,r=120,h=250
  return { shapes: [circle(cx2,cy2,r,'#333',1),line(cx2,cy2-h,cx2-r,cy2),line(cx2,cy2-h,cx2+r,cy2),line(cx2,cy2-h,cx2,cy2,'#999',1)],
    texts: [label('h',cx2+8,cy2-h/2),label('r',cx2+r/2,cy2+10)], gridType: 'blank' }
}
export function cylinder(): TemplateData {
  const cx2=400,cy2=450,r=100,h=200
  return { shapes: [circle(cx2,cy2,r),circle(cx2,cy2-h,r),line(cx2-r,cy2,cx2-r,cy2-h),line(cx2+r,cy2,cx2+r,cy2-h),line(cx2,cy2-h,cx2,cy2,'#999',1)],
    texts: [label('h',cx2+8,cy2-h/2),label('r',cx2+r/2,cy2+10)], gridType: 'blank' }
}
export function sinGraph(): TemplateData {
  const shapes: ShapeObject[] = []
  const texts: TextObject[] = []
  const ox=100,oy=300,w=600,scale=80
  shapes.push(line(ox,oy,ox+w,oy)) // x axis
  shapes.push(line(ox+w/2,oy-150,ox+w/2,oy+150)) // y axis
  texts.push(label('0',ox+w/2-10,oy+15),label('π',ox+w*3/4,oy+15),label('-π',ox+w/4-10,oy+15),label('1',ox+w/2+10,oy-scale-5),label('-1',ox+w/2+10,oy+scale-5))
  return { shapes, texts, gridType: 'blank' }
}
export function isometric(): TemplateData {
  const shapes: ShapeObject[] = []
  // Isometric grid lines (60° angles)
  for (let x = 0; x < 800; x += 40) {
    shapes.push(line(x, 0, x + 400, 800, '#e2e8f0', 0.3))
    shapes.push(line(x, 0, x - 400, 800, '#e2e8f0', 0.3))
  }
  for (let y = 0; y < 3000; y += 23) {
    shapes.push(line(0, y, 800, y, '#e2e8f0', 0.3))
  }
  return { shapes, texts: [], gridType: 'blank' }
}
export function polar(): TemplateData {
  const shapes: ShapeObject[] = []
  const cx2=400,cy2=400
  for (let r = 40; r <= 200; r += 40) shapes.push(circle(cx2,cy2,r,'#e2e8f0',0.5))
  for (let a = 0; a < 360; a += 30) {
    const rad = a*Math.PI/180
    shapes.push(line(cx2,cy2,cx2+200*Math.cos(rad),cy2+200*Math.sin(rad),'#e2e8f0',0.5))
  }
  return { shapes, texts: [], gridType: 'blank' }
}
export function millimeter(): TemplateData {
  const shapes: ShapeObject[] = []
  for (let x = 0; x < 800; x += 5) {
    const w = x%50===0?0.8:x%10===0?0.4:0.2
    const c = x%50===0?'#94a3b8':x%10===0?'#cbd5e1':'#e2e8f0'
    shapes.push(line(x,0,x,3000,c,w))
  }
  for (let y = 0; y < 3000; y += 5) {
    const w = y%50===0?0.8:y%10===0?0.4:0.2
    const c = y%50===0?'#94a3b8':y%10===0?'#cbd5e1':'#e2e8f0'
    shapes.push(line(0,y,800,y,c,w))
  }
  return { shapes, texts: [], gridType: 'blank' }
}

export function regularPrism(): TemplateData {
  // Regular hexagonal prism: front face (hexagon) + back face (offset) + connecting lines
  const cx = 400, cy = 400, r = 80, h = 150, offset = 50
  const shapes: ShapeObject[] = []
  for (let i = 0; i < 6; i++) {
    const a1 = (Math.PI / 3) * i - Math.PI / 2
    const a2 = (Math.PI / 3) * ((i + 1) % 6) - Math.PI / 2
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1)
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2)
    shapes.push(line(x1, y1, x2, y2))
    // Back face (offset)
    shapes.push(line(x1 + offset, y1 - h, x2 + offset, y2 - h, '#999', 1))
    // Vertical edges (only visible ones)
    if (i < 4) shapes.push(line(x1, y1, x1 + offset, y1 - h))
  }
  return { shapes, texts: [label('Правильная призма', cx - 50, cy + r + 30)], gridType: 'blank' }
}

export function truncatedPyramid(): TemplateData {
  // Frustum shape
  const shapes: ShapeObject[] = []
  const bw = 200, tw = 100, h = 180, cx = 400, cy = 450
  shapes.push(line(cx - bw/2, cy, cx + bw/2, cy)) // bottom
  shapes.push(line(cx - tw/2, cy - h, cx + tw/2, cy - h)) // top
  shapes.push(line(cx - bw/2, cy, cx - tw/2, cy - h)) // left
  shapes.push(line(cx + bw/2, cy, cx + tw/2, cy - h)) // right
  // Height line
  shapes.push(line(cx, cy, cx, cy - h, '#999', 1))
  return { shapes, texts: [label('h', cx + 5, cy - h/2), label('a', cx, cy + 15), label('b', cx, cy - h - 15)], gridType: 'blank' }
}

export function sphereTemplate(): TemplateData {
  const cx = 400, cy = 400, r = 120
  return {
    shapes: [circle(cx, cy, r), circle(cx, cy, r * 0.3, '#999', 0.5)],
    texts: [label('R', cx + 5, cy - r/2), label('O', cx - 8, cy + 5)],
    gridType: 'blank',
  }
}

export function cubeNet(): TemplateData {
  // Cube net (cross shape: 4 squares in column, 1 left, 1 right of second)
  const s = 80, x0 = 320, y0 = 200
  const shapes: ShapeObject[] = []
  // 4 vertical squares
  for (let i = 0; i < 4; i++) {
    const y = y0 + i * s
    shapes.push(line(x0, y, x0 + s, y))
    shapes.push(line(x0, y, x0, y + s))
    shapes.push(line(x0 + s, y, x0 + s, y + s))
  }
  shapes.push(line(x0, y0 + 4 * s, x0 + s, y0 + 4 * s)) // bottom
  // Left square (attached to 2nd)
  const ly = y0 + s
  shapes.push(line(x0 - s, ly, x0, ly))
  shapes.push(line(x0 - s, ly, x0 - s, ly + s))
  shapes.push(line(x0 - s, ly + s, x0, ly + s))
  // Right square
  shapes.push(line(x0 + s, ly, x0 + 2 * s, ly))
  shapes.push(line(x0 + 2 * s, ly, x0 + 2 * s, ly + s))
  shapes.push(line(x0 + s, ly + s, x0 + 2 * s, ly + s))
  return { shapes, texts: [label('Развёртка куба', x0 - 20, y0 - 20)], gridType: 'blank' }
}

export function cylinderNet(): TemplateData {
  // Cylinder net: rectangle + 2 circles
  const cx = 400, w = 200, h = 120, r = w / (2 * Math.PI) * 1.5 // approximate
  const shapes: ShapeObject[] = []
  // Rectangle (lateral surface)
  shapes.push(line(cx - w/2, 300, cx + w/2, 300))
  shapes.push(line(cx - w/2, 300 + h, cx + w/2, 300 + h))
  shapes.push(line(cx - w/2, 300, cx - w/2, 300 + h))
  shapes.push(line(cx + w/2, 300, cx + w/2, 300 + h))
  // Top circle
  shapes.push(circle(cx, 300 - r - 10, r))
  // Bottom circle
  shapes.push(circle(cx, 300 + h + r + 10, r))
  return { shapes, texts: [label('Развёртка цилиндра', cx - 60, 250 - r)], gridType: 'blank' }
}

export const ADVANCED_TEMPLATES = [
  { name: 'Треугольник ABC', category: 'Геометрия', generate: triangle },
  { name: 'Прямоугольный треугольник', category: 'Геометрия', generate: rightTriangle },
  { name: 'Куб', category: 'Стереометрия', generate: cube },
  { name: 'Пирамида', category: 'Стереометрия', generate: pyramid },
  { name: 'Конус', category: 'Стереометрия', generate: cone },
  { name: 'Цилиндр', category: 'Стереометрия', generate: cylinder },
  { name: 'y = sin(x)', category: 'Тригонометрия', generate: sinGraph },
  { name: 'Изометрическая сетка', category: 'Сетки', generate: isometric },
  { name: 'Полярная сетка', category: 'Сетки', generate: polar },
  { name: 'Миллиметровка', category: 'Сетки', generate: millimeter },
  { name: 'Правильная призма', category: 'Стереометрия', generate: regularPrism },
  { name: 'Усечённая пирамида', category: 'Стереометрия', generate: truncatedPyramid },
  { name: 'Сфера', category: 'Стереометрия', generate: sphereTemplate },
  { name: 'Развёртка куба', category: 'Стереометрия', generate: cubeNet },
  { name: 'Развёртка цилиндра', category: 'Стереометрия', generate: cylinderNet },
]
