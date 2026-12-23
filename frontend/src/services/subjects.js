// The picture and address of each subject. Colours are in index.css (.subject-chemistry and so on).
import biology from '../assets/photos/biology.webp'
import chemistry from '../assets/photos/chemistry.webp'
import computer from '../assets/photos/computer.webp'
import english from '../assets/photos/english.webp'
import general from '../assets/photos/general.webp'
import maths from '../assets/photos/maths.webp'
import physics from '../assets/photos/physics.webp'
import { TASK_SUBJECTS } from './options.js'

const photos = { chemistry, physics, biology, maths, english, computer, general }

export const subjectPhoto = (subject) => photos[subject.toLowerCase()]
export const subjectClass = (subject) => `subject-${subject.toLowerCase()}`

// Every subject has its own page, for example #subject/physics
export const subjectPage = (subject) => `subject/${subject.toLowerCase()}`
export const subjectFromPage = (page) => TASK_SUBJECTS.find((subject) => subjectPage(subject) === page)
