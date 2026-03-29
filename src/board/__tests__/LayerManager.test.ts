import { describe, it, expect } from 'vitest'
import { LayerManager } from '../layers/LayerManager'

describe('LayerManager', () => {
  it('starts with one default layer', () => {
    const lm = new LayerManager()
    expect(lm.getLayers()).toHaveLength(1)
    expect(lm.getLayers()[0].id).toBe('default')
  })

  it('adds a layer', () => {
    const lm = new LayerManager()
    lm.addLayer('Test')
    expect(lm.getLayers()).toHaveLength(2)
  })

  it('cannot remove default layer', () => {
    const lm = new LayerManager()
    expect(lm.removeLayer('default')).toBe(false)
  })

  it('removes non-default layer', () => {
    const lm = new LayerManager()
    const layer = lm.addLayer('Test')
    expect(lm.removeLayer(layer.id)).toBe(true)
    expect(lm.getLayers()).toHaveLength(1)
  })

  it('toggles visibility', () => {
    const lm = new LayerManager()
    expect(lm.getLayers()[0].visible).toBe(true)
    lm.toggleVisibility('default')
    expect(lm.getLayers()[0].visible).toBe(false)
  })

  it('serialize/deserialize', () => {
    const lm = new LayerManager()
    lm.addLayer('Layer 2')
    const data = lm.serialize()
    const lm2 = new LayerManager()
    lm2.deserialize(data)
    expect(lm2.getLayers()).toHaveLength(2)
  })
})
