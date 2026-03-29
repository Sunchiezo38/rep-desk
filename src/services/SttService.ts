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

export async function processAudioSTT(
  _audioBlob: Blob,
): Promise<TranscriptResult> {
  await new Promise(r => setTimeout(r, 2000))

  return {
    fullText:
      'Это тестовая расшифровка урока. Сегодня мы разбираем квадратные уравнения. Квадратное уравнение имеет вид ax\u00B2 + bx + c = 0. Дискриминант вычисляется по формуле D = b\u00B2 - 4ac. Если дискриминант больше нуля, уравнение имеет два корня. Корни вычисляются по формуле x = (-b \u00B1 \u221AD) / 2a.',
    segments: [
      { start: 0, end: 3, text: 'Это тестовая расшифровка урока.' },
      {
        start: 3,
        end: 7,
        text: 'Сегодня мы разбираем квадратные уравнения.',
      },
      {
        start: 7,
        end: 13,
        text: 'Квадратное уравнение имеет вид ax\u00B2 + bx + c = 0.',
      },
      {
        start: 13,
        end: 19,
        text: 'Дискриминант вычисляется по формуле D = b\u00B2 - 4ac.',
      },
      {
        start: 19,
        end: 25,
        text: 'Если дискриминант больше нуля, уравнение имеет два корня.',
      },
      {
        start: 25,
        end: 32,
        text: 'Корни вычисляются по формуле x = (-b \u00B1 \u221AD) / 2a.',
      },
    ],
    language: 'ru',
    durationSeconds: 32,
    wordCount: 42,
  }
}
