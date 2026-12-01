export type ChapterId = 'garden' | 'waterfall' | 'mountain'

export type Question =
  | {
      id: string
      chapter: ChapterId
      prompt: string
      type: 'typed'
      acceptedAnswers: string[]
      hint: string
      placeholder?: string
    }
  | {
      id: string
      chapter: ChapterId
      prompt: string
      type: 'choice'
      choices: string[]
      correctChoice: string
      hint: string
    }

export const CHAPTERS: Record<
  ChapterId,
  { title: string; subtitle: string }
> = {
  garden: {
    title: 'Enchanted Garden',
    subtitle: 'Where flowers lean in to listen',
  },
  waterfall: {
    title: 'Waterfall Valley',
    subtitle: 'Where soft mist keeps our secrets',
  },
  mountain: {
    title: 'Mountain Cloud Garden',
    subtitle: 'Where the path leads closer to Ram',
  },
}

export const QUESTIONS: Question[] = [
  {
    id: 'cricket-player',
    chapter: 'garden',
    prompt: 'Who is my fav cricket player?',
    type: 'typed',
    acceptedAnswers: ['sanju samson', 'sanjusamson', 'sanju'],
    hint: 'Hint: Rajasthan Royals… a Sanju!',
    placeholder: 'Type the name…',
  },
  {
    id: 'comfort-food',
    chapter: 'garden',
    prompt: 'What is my fav comfort food?',
    type: 'typed',
    acceptedAnswers: [
      'daal chawal',
      'dal chawal',
      'daal chaawal',
      'dal chaawal',
      'daalchawal',
      'dalchawal',
    ],
    hint: 'Hint: simple, warm, and always hits the spot — lentils + rice.',
    placeholder: 'Type the dish…',
  },
  {
    id: 'atacama',
    chapter: 'garden',
    prompt: 'If I had to take DP to a place in the world, where would it be?',
    type: 'typed',
    acceptedAnswers: [
      'atacama desert',
      'atacama dessert',
      'atacama',
      'the atacama desert',
      'atacama dessert',
    ],
    hint: 'Hint: a dreamy desert in Chile… Atacama!',
    placeholder: 'Type the place…',
  },
  {
    id: 'free-time',
    chapter: 'waterfall',
    prompt: 'What would I do in free time?',
    type: 'choice',
    choices: ['sleep', 'watch movies', 'play cricket', 'talk to DP'],
    correctChoice: 'play cricket',
    hint: 'Hint: bat, ball, and pure joy.',
  },
  {
    id: 'love-amount',
    chapter: 'waterfall',
    prompt: 'How much Ram loves DP?',
    type: 'choice',
    choices: ['100%', '200%', 'infinite%'],
    correctChoice: 'infinite%',
    hint: 'Hint: numbers are not enough…',
  },
  {
    id: 'become',
    chapter: 'waterfall',
    prompt: 'If given an option, who would Ram want to become?',
    type: 'typed',
    acceptedAnswers: ['spiderman', 'spider man', 'spider-man', 'spidey'],
    hint: 'Hint: friendly neighborhood vibes, swinging between buildings…',
    placeholder: 'Type the hero…',
  },
  {
    id: 'bestfriend',
    chapter: 'mountain',
    prompt: "Name Ram's bestfriend?",
    type: 'typed',
    acceptedAnswers: ['deepshree', 'dp', 'deep shree', 'deepshri'],
    hint: 'Hint: she is playing this game right now.',
    placeholder: 'Type the name…',
  },
  {
    id: 'color',
    chapter: 'mountain',
    prompt: "Ram's favourite color?",
    type: 'typed',
    acceptedAnswers: ['navy blue', 'navy', 'navyblue', 'dark blue'],
    hint: 'Hint: deep, calm, and classic — like the evening sea.',
    placeholder: 'Type the color…',
  },
  {
    id: 'heroine',
    chapter: 'mountain',
    prompt: "Ram's favourite heroine?",
    type: 'typed',
    acceptedAnswers: ['deepshree', 'dp', 'deep shree', 'deepshri'],
    hint: 'Hint: not from Bollywood… from his heart.',
    placeholder: 'Type the name…',
  },
]

export type TimePhase = 'night' | 'dawn' | 'morning'

export function timePhaseFor(questionIndex: number): TimePhase {
  if (questionIndex <= 3) return 'night'
  if (questionIndex <= 6) return 'dawn'
  return 'morning'
}

export const STORAGE_KEY = 'dippie-journey-progress'
export const FINAL_MESSAGE =
  'You made it to me, DP. No matter how long the journey, nobody compares to you.'
