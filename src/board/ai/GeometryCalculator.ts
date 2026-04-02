export interface GeometryResult {
  shape: string
  results: { name: string; formula: string; value: number }[]
}

export interface ShapeConfig {
  id: string
  name: string
  params: { key: string; label: string }[]
}

export const SHAPES: ShapeConfig[] = [
  { id: 'rectangle', name: 'Прямоугольник', params: [{ key: 'a', label: 'Сторона a' }, { key: 'b', label: 'Сторона b' }] },
  { id: 'triangle', name: 'Треугольник', params: [{ key: 'a', label: 'Сторона a' }, { key: 'b', label: 'Сторона b' }, { key: 'c', label: 'Сторона c' }] },
  { id: 'right_triangle', name: 'Прямоугольный треугольник', params: [{ key: 'a', label: 'Катет a' }, { key: 'b', label: 'Катет b' }] },
  { id: 'circle', name: 'Окружность', params: [{ key: 'r', label: 'Радиус r' }] },
  { id: 'trapezoid', name: 'Трапеция', params: [{ key: 'a', label: 'Основание a' }, { key: 'b', label: 'Основание b' }, { key: 'h', label: 'Высота h' }] },
  { id: 'parallelogram', name: 'Параллелограмм', params: [{ key: 'a', label: 'Сторона a' }, { key: 'h', label: 'Высота h' }] },
  { id: 'cube', name: 'Куб', params: [{ key: 'a', label: 'Ребро a' }] },
  { id: 'sphere', name: 'Шар', params: [{ key: 'r', label: 'Радиус r' }] },
  { id: 'cylinder', name: 'Цилиндр', params: [{ key: 'r', label: 'Радиус r' }, { key: 'h', label: 'Высота h' }] },
  { id: 'cone', name: 'Конус', params: [{ key: 'r', label: 'Радиус r' }, { key: 'h', label: 'Высота h' }] },
  { id: 'hexagon', name: 'Правильный шестиугольник', params: [{ key: 'a', label: 'Сторона a' }] },
  { id: 'sector', name: 'Сектор', params: [{ key: 'r', label: 'Радиус r' }, { key: 'angle', label: 'Угол (градусы)' }] },
  { id: 'segment', name: 'Сегмент', params: [{ key: 'r', label: 'Радиус r' }, { key: 'angle', label: 'Угол (градусы)' }] },
  { id: 'truncated_cone', name: 'Усечённый конус', params: [{ key: 'R', label: 'Радиус R (большой)' }, { key: 'r', label: 'Радиус r (малый)' }, { key: 'h', label: 'Высота h' }] },
  { id: 'regular_pyramid', name: 'Правильная пирамида', params: [{ key: 'a', label: 'Сторона основания a' }, { key: 'n', label: 'Число сторон n' }, { key: 'h', label: 'Высота h' }] },
]

function round4(n: number): number {
  const s = n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')
  return Number(s)
}

export function calculateGeometry(shapeId: string, params: Record<string, number>): GeometryResult {
  const shape = SHAPES.find(s => s.id === shapeId)
  if (!shape) return { shape: shapeId, results: [] }

  const r = (v: number) => round4(v)

  switch (shapeId) {
    case 'rectangle': {
      const { a, b } = params
      const S = a * b
      const P = 2 * (a + b)
      const d = Math.sqrt(a * a + b * b)
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = a \\cdot b', value: r(S) },
          { name: 'Периметр', formula: 'P = 2(a + b)', value: r(P) },
          { name: 'Диагональ', formula: 'd = \\sqrt{a^2 + b^2}', value: r(d) },
        ],
      }
    }

    case 'triangle': {
      const { a, b, c } = params
      const P = a + b + c
      const p = P / 2
      const S = Math.sqrt(p * (p - a) * (p - b) * (p - c))
      return {
        shape: shape.name,
        results: [
          { name: 'Полупериметр', formula: 'p = \\frac{a + b + c}{2}', value: r(p) },
          { name: 'Площадь', formula: 'S = \\sqrt{p(p-a)(p-b)(p-c)}', value: r(S) },
          { name: 'Периметр', formula: 'P = a + b + c', value: r(P) },
        ],
      }
    }

    case 'right_triangle': {
      const { a, b } = params
      const c = Math.sqrt(a * a + b * b)
      const S = (a * b) / 2
      const P = a + b + c
      return {
        shape: shape.name,
        results: [
          { name: 'Гипотенуза', formula: 'c = \\sqrt{a^2 + b^2}', value: r(c) },
          { name: 'Площадь', formula: 'S = \\frac{a \\cdot b}{2}', value: r(S) },
          { name: 'Периметр', formula: 'P = a + b + c', value: r(P) },
        ],
      }
    }

    case 'circle': {
      const rVal = params.r
      const S = Math.PI * rVal * rVal
      const C = 2 * Math.PI * rVal
      const d = 2 * rVal
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = \\pi r^2', value: r(S) },
          { name: 'Длина окружности', formula: 'C = 2\\pi r', value: r(C) },
          { name: 'Диаметр', formula: 'd = 2r', value: r(d) },
        ],
      }
    }

    case 'trapezoid': {
      const { a, b, h } = params
      const S = ((a + b) * h) / 2
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = \\frac{(a + b) \\cdot h}{2}', value: r(S) },
        ],
      }
    }

    case 'parallelogram': {
      const { a, h } = params
      const S = a * h
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = a \\cdot h', value: r(S) },
        ],
      }
    }

    case 'cube': {
      const a = params.a
      const V = a * a * a
      const Sfull = 6 * a * a
      const d = a * Math.sqrt(3)
      return {
        shape: shape.name,
        results: [
          { name: 'Объём', formula: 'V = a^3', value: r(V) },
          { name: 'Площадь поверхности', formula: 'S_{\\text{полн}} = 6a^2', value: r(Sfull) },
          { name: 'Диагональ', formula: 'd = a\\sqrt{3}', value: r(d) },
        ],
      }
    }

    case 'sphere': {
      const rVal = params.r
      const V = (4 / 3) * Math.PI * rVal * rVal * rVal
      const S = 4 * Math.PI * rVal * rVal
      return {
        shape: shape.name,
        results: [
          { name: 'Объём', formula: 'V = \\frac{4}{3}\\pi r^3', value: r(V) },
          { name: 'Площадь поверхности', formula: 'S = 4\\pi r^2', value: r(S) },
        ],
      }
    }

    case 'cylinder': {
      const { r: rVal, h } = params
      const V = Math.PI * rVal * rVal * h
      const Sfull = 2 * Math.PI * rVal * (rVal + h)
      const Sside = 2 * Math.PI * rVal * h
      return {
        shape: shape.name,
        results: [
          { name: 'Объём', formula: 'V = \\pi r^2 h', value: r(V) },
          { name: 'Полная поверхность', formula: 'S_{\\text{полн}} = 2\\pi r(r + h)', value: r(Sfull) },
          { name: 'Боковая поверхность', formula: 'S_{\\text{бок}} = 2\\pi r h', value: r(Sside) },
        ],
      }
    }

    case 'cone': {
      const { r: rVal, h } = params
      const V = (Math.PI * rVal * rVal * h) / 3
      const l = Math.sqrt(rVal * rVal + h * h)
      const Sside = Math.PI * rVal * l
      return {
        shape: shape.name,
        results: [
          { name: 'Объём', formula: 'V = \\frac{\\pi r^2 h}{3}', value: r(V) },
          { name: 'Образующая', formula: 'l = \\sqrt{r^2 + h^2}', value: r(l) },
          { name: 'Боковая поверхность', formula: 'S_{\\text{бок}} = \\pi r l', value: r(Sside) },
        ],
      }
    }

    case 'hexagon': {
      const a = params.a
      const S = (3 * Math.sqrt(3) / 2) * a * a
      const P = 6 * a
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = \\frac{3\\sqrt{3}}{2}\\,a^2', value: r(S) },
          { name: 'Периметр', formula: 'P = 6a', value: r(P) },
        ],
      }
    }

    case 'sector': {
      const { r: rVal, angle } = params
      const S = Math.PI * rVal * rVal * angle / 360
      const arc = 2 * Math.PI * rVal * angle / 360
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = \\frac{\\pi r^2 \\cdot \\alpha}{360°}', value: r(S) },
          { name: 'Длина дуги', formula: 'l = \\frac{2\\pi r \\cdot \\alpha}{360°}', value: r(arc) },
        ],
      }
    }

    case 'segment': {
      const { r: rVal, angle } = params
      const angleRad = (angle * Math.PI) / 180
      const S = (rVal * rVal / 2) * (angleRad - Math.sin(angleRad))
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь', formula: 'S = \\frac{r^2}{2}(\\alpha_{\\text{рад}} - \\sin\\alpha)', value: r(S) },
        ],
      }
    }

    case 'truncated_cone': {
      const { R: bigR, r: smallR, h } = params
      const V = (Math.PI * h / 3) * (bigR * bigR + bigR * smallR + smallR * smallR)
      const l = Math.sqrt(h * h + (bigR - smallR) * (bigR - smallR))
      const Sside = Math.PI * (bigR + smallR) * l
      return {
        shape: shape.name,
        results: [
          { name: 'Объём', formula: 'V = \\frac{\\pi h}{3}(R^2 + Rr + r^2)', value: r(V) },
          { name: 'Образующая', formula: 'l = \\sqrt{h^2 + (R - r)^2}', value: r(l) },
          { name: 'Боковая поверхность', formula: 'S_{\\text{бок}} = \\pi(R + r)l', value: r(Sside) },
        ],
      }
    }

    case 'regular_pyramid': {
      const { a, n, h } = params
      const Sbase = (n * a * a) / (4 * Math.tan(Math.PI / n))
      const V = (Sbase * h) / 3
      return {
        shape: shape.name,
        results: [
          { name: 'Площадь основания', formula: 'S_{\\text{осн}} = \\frac{n \\cdot a^2}{4\\,\\tan(\\pi/n)}', value: r(Sbase) },
          { name: 'Объём', formula: 'V = \\frac{S_{\\text{осн}} \\cdot h}{3}', value: r(V) },
        ],
      }
    }

    default:
      return { shape: shapeId, results: [] }
  }
}
