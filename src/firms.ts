// Щоб зробити демо під іншу фірму: скопіюйте блок, змініть назву, колір, телефон і ціни.
// Відкривається за адресою ?f=ключ, наприклад /steli-demo/?f=nazva

export type FinishId = 'matt' | 'satin' | 'gloss' | 'fabric'

export type Finish = { id: FinishId; name: string; hint: string; price: number }

export type Firm = {
  name: string
  city: string
  phone?: string
  /** Колір кнопок і акцентів. Текст на ньому білий, тож беріть темний відтінок. */
  accent: string
  /** Той самий колір для темної теми: світліший, текст на ньому чорний. */
  accentDark: string
  finishes: Finish[]
  rates: {
    light: number // точковий світильник, шт
    chandelier: number // люстра, шт
    cornice: number // карниз для штор, м
    pipe: number // обхід труби, шт
  }
  priceNote: string
}

export const firms: Record<string, Firm> = {
  demo: {
    name: 'Ваша компанія',
    city: 'Ваше місто',
    accent: '#0f5c4d',
    accentDark: '#6fd3bd',
    finishes: [
      { id: 'matt', name: 'Матова', hint: 'Як рівна побілка', price: 350 },
      { id: 'satin', name: 'Сатинова', hint: 'Легкий м’який блиск', price: 380 },
      { id: 'gloss', name: 'Глянцева', hint: 'Відбиває кімнату', price: 390 },
      { id: 'fabric', name: 'Тканинна', hint: 'Без шва до 5 м', price: 900 },
    ],
    rates: { light: 150, chandelier: 250, cornice: 275, pipe: 100 },
    priceNote: 'Ціни для прикладу. Підставимо ваші.',
  },
}

export function currentFirm(): Firm {
  const key = new URLSearchParams(location.search).get('f') ?? 'demo'
  return Object.hasOwn(firms, key) ? firms[key] : firms.demo
}
