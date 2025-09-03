export function extractTasks(content: string): Array<{content: string, completed: boolean}> {
  const taskRegex = /^[\s]*[-*]\s*\[([x\s])\]\s*(.+)$/gm
  const tasks: Array<{content: string, completed: boolean}> = []
  
  let match
  while ((match = taskRegex.exec(content)) !== null) {
    const completed = match[1].toLowerCase() === 'x'
    const taskContent = match[2].trim()
    
    if (taskContent) {
      tasks.push({
        content: taskContent,
        completed
      })
    }
  }

  return tasks
}

export function generatePreview(content: string, maxLength: number = 120): string {
  return content
    .replace(/#{1,6}\s*/g, '') // Remove markdown headers
    .replace(/\[([x\s])\]/g, '') // Remove task checkboxes
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold formatting
    .replace(/\*(.*?)\*/g, '$1') // Remove italic formatting
    .split('\n')
    .filter(line => line.trim())
    .join(' ')
    .substring(0, maxLength)
}

export function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length
}

export function estimateReadingTime(text: string): number {
  const words = countWords(text)
  const wordsPerMinute = 200
  return Math.ceil(words / wordsPerMinute)
}