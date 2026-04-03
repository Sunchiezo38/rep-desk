import { describe, it, expect } from 'vitest'
import { BoardState } from '../board/BoardState'

// Add + remove for every remaining object type not covered in critical-fixes.test.ts
describe('BoardState: all 19 object types CRUD', () => {
  // Already covered: stroke, text, latex, shape, annotation, image, graph, sticker, gif, stickyNote, connector, ruler, notebook, table, flowchartBlock
  // This file adds: voiceNote, frame + undo coverage for ruler/connector/stickyNote

  it('addVoiceNote + removeVoiceNote', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addVoiceNote(pid, { id: 'vn1', x: 0, y: 0, audioDataUrl: 'data:audio/wav;base64,abc', duration: 10 })
    expect(bs.getPage(pid)!.voiceNotes).toHaveLength(1)
    bs.removeVoiceNote(pid, 'vn1')
    expect(bs.getPage(pid)!.voiceNotes).toHaveLength(0)
  })

  it('addFrame + removeFrame', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addFrame(pid, { id: 'fr1', frameType: 'important', x: 0, y: 0, width: 200, height: 100, text: 'Important!' })
    expect(bs.getPage(pid)!.frames).toHaveLength(1)
    bs.removeFrame(pid, 'fr1')
    expect(bs.getPage(pid)!.frames).toHaveLength(0)
  })

  it('undo addRuler', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addRuler(pid, { id: 'r1', x: 0, y: 0, width: 300, type: 'ruler', rotation: 0 })
    expect(bs.getPage(pid)!.rulers).toHaveLength(1)
    bs.undo(pid)
    expect(bs.getPage(pid)!.rulers).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.rulers).toHaveLength(1)
  })

  it('undo addConnector', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addConnector(pid, { id: 'c1', fromId: 'a', toId: 'b', color: '#000', width: 1 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.connectors).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.connectors).toHaveLength(1)
  })

  it('undo addStickyNote', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStickyNote(pid, { id: 'sn1', text: 'note', x: 0, y: 0, color: '#ff0', width: 180, height: 120 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.stickyNotes).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.stickyNotes).toHaveLength(1)
  })

  it('undo addFlowchartBlock', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addFlowchartBlock(pid, { id: 'fb1', blockType: 'terminal', text: 'End', x: 0, y: 0, width: 120, height: 60, color: '#f00' })
    bs.undo(pid)
    expect(bs.getPage(pid)!.flowchartBlocks).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.flowchartBlocks).toHaveLength(1)
  })

  it('undo addTable', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addTable(pid, { id: 't1', x: 0, y: 0, rows: 2, cols: 2, cells: [['a','b'],['c','d']], width: 160, height: 60, color: '#000' })
    bs.undo(pid)
    expect(bs.getPage(pid)!.tables).toHaveLength(0)
    bs.redo(pid)
    expect(bs.getPage(pid)!.tables).toHaveLength(1)
  })

  it('undo addVoiceNote', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addVoiceNote(pid, { id: 'vn2', x: 0, y: 0, audioDataUrl: 'data:,', duration: 5 })
    bs.undo(pid)
    expect(bs.getPage(pid)!.voiceNotes).toHaveLength(0)
  })

  it('undo addFrame', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addFrame(pid, { id: 'fr2', frameType: 'tip', x: 0, y: 0, width: 200, height: 100, text: 'Tip' })
    bs.undo(pid)
    expect(bs.getPage(pid)!.frames).toHaveLength(0)
  })

  it('serialize round-trip with ALL types', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0,0,10,10], color: '#000', width: 2 })
    bs.addText(pid, { id: 't1', text: 'hi', x: 0, y: 0, fontSize: 20, color: '#000', fontFamily: 'sans' })
    bs.addLatex(pid, { id: 'l1', latex: 'x', x: 0, y: 0 })
    bs.addShape(pid, { id: 'sh1', shapeType: 'rect', params: { x:0, y:0, w:100, h:50 }, color: '#f00', width: 2 })
    bs.addImage(pid, { id: 'i1', dataUrl: 'data:,', x:0, y:0, width: 50, height: 50 })
    bs.addAnnotation(pid, { id: 'a1', type: 'check', x: 10, y: 10, size: 30 })
    bs.addGraph(pid, { id: 'g1', expression: 'x', x:0, y:0, width:200, height:150, xMin:-5, xMax:5, yMin:-5, yMax:5, color:'#00f', showAxes:true, showGrid:true })
    bs.addSticker(pid, { id: 'stk1', emoji: '⭐', x: 0, y: 0, size: 60 })
    bs.addGif(pid, { id: 'gif1', gifUrl: 'http://a.gif', x: 0, y: 0, width: 200, height: 150 })
    bs.addStickyNote(pid, { id: 'sn1', text: 'n', x: 0, y: 0, color: '#ff0', width: 180, height: 120 })
    bs.addConnector(pid, { id: 'c1', fromId: 'a', toId: 'b', color: '#000', width: 1 })
    bs.addRuler(pid, { id: 'r1', x: 0, y: 0, width: 300, type: 'ruler', rotation: 0 })
    bs.addNotebook(pid, { id: 'nb1', x: 0, y: 0, width: 600, height: 800, background: 'grid' })
    bs.addTable(pid, { id: 'tbl1', x: 0, y: 0, rows: 2, cols: 2, cells: [['',''],['','']], width: 160, height: 60, color: '#000' })
    bs.addFlowchartBlock(pid, { id: 'fb1', blockType: 'process', text: 'Do', x: 0, y: 0, width: 120, height: 60, color: '#00f' })
    bs.addVoiceNote(pid, { id: 'vn1', x: 0, y: 0, audioDataUrl: 'data:,', duration: 5 })
    bs.addFrame(pid, { id: 'fr1', frameType: 'note', x: 0, y: 0, width: 200, height: 100, text: 'Note' })

    const json = bs.serialize()
    const bs2 = new BoardState()
    bs2.deserialize(json)
    const p = bs2.getPages()[0]
    expect(p.strokes).toHaveLength(1)
    expect(p.texts).toHaveLength(1)
    expect(p.latexObjects).toHaveLength(1)
    expect(p.shapes).toHaveLength(1)
    expect(p.images).toHaveLength(1)
    expect(p.annotations).toHaveLength(1)
    expect(p.graphs).toHaveLength(1)
    expect(p.stickers).toHaveLength(1)
    expect(p.gifs).toHaveLength(1)
    expect(p.stickyNotes).toHaveLength(1)
    expect(p.connectors).toHaveLength(1)
    expect(p.rulers).toHaveLength(1)
    expect(p.notebooks).toHaveLength(1)
    expect(p.tables).toHaveLength(1)
    expect(p.flowchartBlocks).toHaveLength(1)
    expect(p.voiceNotes).toHaveLength(1)
    expect(p.frames).toHaveLength(1)
  })

  it('clearPage resets ALL arrays', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStroke(pid, { id: 's1', points: [0,0], color: '#000', width: 1 })
    bs.addText(pid, { id: 't1', text: 'x', x:0, y:0, fontSize:20, color:'#000', fontFamily:'sans' })
    bs.addAnnotation(pid, { id: 'a1', type: 'check', x:0, y:0, size:30 })
    bs.clearPage(pid)
    const p = bs.getPage(pid)!
    expect(p.strokes).toHaveLength(0)
    expect(p.texts).toHaveLength(0)
    expect(p.annotations).toHaveLength(0)
    expect(p.shapes).toHaveLength(0)
    expect(p.images).toHaveLength(0)
  })

  it('position updates work', () => {
    const bs = new BoardState()
    const pid = bs.getPages()[0].id
    bs.addStickyNote(pid, { id: 'sn1', text: 'n', x: 10, y: 20, color: '#ff0', width: 180, height: 120 })
    bs.updateStickyNotePosition(pid, 'sn1', 100, 200)
    expect(bs.getPage(pid)!.stickyNotes[0].x).toBe(100)

    bs.addNotebook(pid, { id: 'nb1', x: 0, y: 0, width: 600, height: 800, background: 'grid' })
    bs.updateNotebookPosition(pid, 'nb1', 50, 60)
    expect(bs.getPage(pid)!.notebooks[0].x).toBe(50)

    bs.addGif(pid, { id: 'g1', gifUrl: 'http://a.gif', x: 0, y: 0, width: 200, height: 150 })
    bs.updateGifPosition(pid, 'g1', 30, 40)
    expect(bs.getPage(pid)!.gifs[0].x).toBe(30)

    bs.addRuler(pid, { id: 'r1', x: 0, y: 0, width: 300, type: 'ruler', rotation: 0 })
    bs.updateRulerPosition(pid, 'r1', 70, 80, 45)
    expect(bs.getPage(pid)!.rulers[0].rotation).toBe(45)
  })
})
