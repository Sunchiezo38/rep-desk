export interface UnitCategory {
  id: string
  name: string
  units: { id: string; name: string; factor: number }[]
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    name: 'Длина',
    units: [
      { id: 'mm', name: 'мм', factor: 0.001 },
      { id: 'cm', name: 'см', factor: 0.01 },
      { id: 'm', name: 'м', factor: 1 },
      { id: 'km', name: 'км', factor: 1000 },
      { id: 'inch', name: 'дюйм', factor: 0.0254 },
      { id: 'ft', name: 'фут', factor: 0.3048 },
    ],
  },
  {
    id: 'area',
    name: 'Площадь',
    units: [
      { id: 'mm2', name: 'мм²', factor: 1e-6 },
      { id: 'cm2', name: 'см²', factor: 1e-4 },
      { id: 'm2', name: 'м²', factor: 1 },
      { id: 'km2', name: 'км²', factor: 1e6 },
      { id: 'ha', name: 'га', factor: 1e4 },
      { id: 'sotka', name: 'сотка', factor: 100 },
    ],
  },
  {
    id: 'volume',
    name: 'Объём',
    units: [
      { id: 'ml', name: 'мл', factor: 0.001 },
      { id: 'l', name: 'л', factor: 1 },
      { id: 'm3', name: 'м³', factor: 1000 },
      { id: 'gal', name: 'галлон', factor: 3.78541 },
    ],
  },
  {
    id: 'mass',
    name: 'Масса',
    units: [
      { id: 'mg', name: 'мг', factor: 1e-6 },
      { id: 'g', name: 'г', factor: 0.001 },
      { id: 'kg', name: 'кг', factor: 1 },
      { id: 'ton', name: 'тонна', factor: 1000 },
      { id: 'lb', name: 'фунт', factor: 0.453592 },
    ],
  },
  {
    id: 'speed',
    name: 'Скорость',
    units: [
      { id: 'ms', name: 'м/с', factor: 1 },
      { id: 'kmh', name: 'км/ч', factor: 1 / 3.6 },
      { id: 'mph', name: 'миль/ч', factor: 0.44704 },
    ],
  },
  {
    id: 'angle',
    name: 'Углы',
    units: [
      { id: 'deg', name: 'градусы', factor: Math.PI / 180 },
      { id: 'rad', name: 'радианы', factor: 1 },
    ],
  },
]

export function convert(
  value: number,
  fromUnitId: string,
  toUnitId: string,
  categoryId: string,
): number {
  const category = UNIT_CATEGORIES.find(c => c.id === categoryId)
  if (!category) throw new Error(`Категория "${categoryId}" не найдена`)

  const fromUnit = category.units.find(u => u.id === fromUnitId)
  const toUnit = category.units.find(u => u.id === toUnitId)
  if (!fromUnit) throw new Error(`Единица "${fromUnitId}" не найдена`)
  if (!toUnit) throw new Error(`Единица "${toUnitId}" не найдена`)

  return (value * fromUnit.factor) / toUnit.factor
}
