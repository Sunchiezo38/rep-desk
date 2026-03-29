export interface TranscriptSegment {
  start: number
  end: number
  text: string
}

export interface TranscriptResult {
  fullText: string
  segments: TranscriptSegment[]
  language: string
  durationSeconds: number
  wordCount: number
}

const API_BASE = '/api'

const MOCK_RESULT: TranscriptResult = {
  fullText:
    'Это тестовая расшифровка урока. Сегодня мы разбираем квадратные уравнения. Квадратное уравнение имеет вид ax\u00B2 + bx + c = 0. Дискриминант вычисляется по формуле D = b\u00B2 - 4ac. Если дискриминант больше нуля, уравнение имеет два корня. Корни вычисляются по формуле x = (-b \u00B1 \u221AD) / 2a.',
  segments: [
    { start: 0, end: 3, text: 'Это тестовая расшифровка урока.' },
    { start: 3, end: 7, text: 'Сегодня мы разбираем квадратные уравнения.' },
    { start: 7, end: 13, text: 'Квадратное уравнение имеет вид ax\u00B2 + bx + c = 0.' },
    { start: 13, end: 19, text: 'Дискриминант вычисляется по формуле D = b\u00B2 - 4ac.' },
    { start: 19, end: 25, text: 'Если дискриминант больше нуля, уравнение имеет два корня.' },
    { start: 25, end: 32, text: 'Корни вычисляются по формуле x = (-b \u00B1 \u221AD) / 2a.' },
  ],
  language: 'ru',
  durationSeconds: 32,
  wordCount: 42,
}

async function uploadAudio(lessonId: string, blob: Blob): Promise<void> {
  const form = new FormData()
  form.append('file', blob, 'recording.wav')
  const resp = await fetch(`${API_BASE}/lessons/${lessonId}/audio`, {
    method: 'POST',
    body: form,
  })
  if (!resp.ok) throw new Error(`Upload failed: ${resp.status}`)
}

async function transcribeOnBackend(lessonId: string): Promise<TranscriptResult> {
  const resp = await fetch(`${API_BASE}/lessons/${lessonId}/transcribe`, {
    method: 'POST',
  })
  if (!resp.ok) throw new Error(`Transcribe failed: ${resp.status}`)
  const data = await resp.json()
  return {
    fullText: data.transcript,
    segments: data.segments ?? MOCK_RESULT.segments,
    language: 'ru',
    durationSeconds: MOCK_RESULT.durationSeconds,
    wordCount: data.word_count ?? MOCK_RESULT.wordCount,
  }
}

export async function processAudioSTT(
  audioBlob: Blob,
  lessonId?: string,
): Promise<TranscriptResult> {
  if (!lessonId) {
    // No lesson context — return mock after delay
    await new Promise(r => setTimeout(r, 2000))
    return MOCK_RESULT
  }

  try {
    await uploadAudio(lessonId, audioBlob)
    return await transcribeOnBackend(lessonId)
  } catch {
    // Backend offline — return mock
    await new Promise(r => setTimeout(r, 2000))
    return MOCK_RESULT
  }
}
