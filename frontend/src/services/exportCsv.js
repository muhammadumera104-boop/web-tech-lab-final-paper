import { statusOf } from './dates.js'

const columns = [
  ['Title', (task) => task.title],
  ['Description', (task) => task.description],
  ['Subject', (task) => task.subject],
  ['Category', (task) => task.category],
  ['Tags', (task) => task.tags.join(', ')],
  ['Priority', (task) => task.priority],
  ['Due date', (task) => task.dueDate],
  ['Due time', (task) => task.dueTime],
  ['Status', statusOf],
]

function cell(value) {
  let text = String(value ?? '')
  // Excel runs text that starts with = + - @ as a formula. A quote mark stops that.
  if (/^[=+\-@]/.test(text)) text = `'${text}`
  return `"${text.replaceAll('"', '""')}"`
}

export function toCsv(tasks) {
  const rows = [columns.map(([name]) => cell(name)), ...tasks.map((task) => columns.map(([, read]) => cell(read(task))))]
  return rows.map((row) => row.join(',')).join('\r\n')
}

export function downloadCsv(tasks, fileName) {
  // \uFEFF tells Excel that the file is UTF-8.
  const file = new Blob(['\uFEFF' + toCsv(tasks)], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = fileName
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
