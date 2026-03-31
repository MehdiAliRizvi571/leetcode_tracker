import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function assignQuestionsToActivePeople() {
  const activePeople = await prisma.person.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' }
  })

  if (activePeople.length === 0) {
    console.log('No active people to assign questions')
    return
  }

  const unsolvedQuestions = await prisma.question.findMany({
    where: { poolStatus: { not: 'SOLVED' } },
    orderBy: { sourceOrder: 'asc' }
  })

  const shuffledPeople = [...activePeople].sort(() => Math.random() - 0.5)
  
  for (let i = 0; i < unsolvedQuestions.length; i++) {
    const assignedPerson = shuffledPeople[i % shuffledPeople.length]
    
    await prisma.question.update({
      where: { id: unsolvedQuestions[i].id },
      data: { assignedPersonId: assignedPerson.id }
    })
  }

  console.log(`Assigned ${unsolvedQuestions.length} questions to ${activePeople.length} people`)
}

export async function reassignUnsolvedQuestions() {
  await assignQuestionsToActivePeople()
}
