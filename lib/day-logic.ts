import { prisma } from './db'
import { startOfDay } from 'date-fns'

export async function startNewDay(date: Date = new Date(), source: 'CRON' | 'MANUAL_RECOVERY' = 'MANUAL_RECOVERY') {
  const planDate = startOfDay(date)
  
  const existingPlan = await prisma.dayPlan.findUnique({
    where: { planDate }
  })
  
  if (existingPlan) {
    return { success: true, message: 'Day plan already exists', dayPlan: existingPlan }
  }

  const yesterday = new Date(planDate)
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStart = startOfDay(yesterday)

  await prisma.question.updateMany({
    where: {
      poolStatus: 'EXPLAINED_PENDING',
      explainedOn: { lt: planDate }
    },
    data: {
      poolStatus: 'SOLVED',
      solvedOn: planDate
    }
  })

  const solvedQuestions = await prisma.question.findMany({
    where: { poolStatus: 'SOLVED' }
  })

  const yesterdayPlan = await prisma.dayPlan.findUnique({
    where: { planDate: yesterdayStart },
    include: { reviewQuestion: true }
  })

  let reviewQuestionId: string | null = null
  if (solvedQuestions.length > 0) {
    const candidateQuestions = yesterdayPlan?.reviewQuestionId
      ? solvedQuestions.filter(q => q.id !== yesterdayPlan.reviewQuestionId)
      : solvedQuestions
    
    const pool = candidateQuestions.length > 0 ? candidateQuestions : solvedQuestions
    reviewQuestionId = pool[Math.floor(Math.random() * pool.length)].id
  }

  const dayPlan = await prisma.dayPlan.create({
    data: {
      planDate,
      reviewQuestionId,
      generationSource: source
    }
  })

  if (reviewQuestionId) {
    await prisma.question.update({
      where: { id: reviewQuestionId },
      data: { lastReviewedOn: planDate }
    })

    const activeMembers = await prisma.person.findMany({
      where: { isActive: true }
    })

    for (const member of activeMembers) {
      await prisma.reviewCompletion.create({
        data: {
          dayPlanId: dayPlan.id,
          questionId: reviewQuestionId,
          personId: member.id,
          isDone: false
        }
      })
    }

    await prisma.dayTask.create({
      data: {
        dayPlanId: dayPlan.id,
        taskType: 'REVIEW',
        questionId: reviewQuestionId,
        status: 'PENDING'
      }
    })
  }

  const unsolvedQuestions = await prisma.question.findMany({
    where: { poolStatus: 'UNSOLVED' },
    take: 2
  })

  const activeMembers = await prisma.person.findMany({
    where: { isActive: true }
  })

  for (const question of unsolvedQuestions) {
    const assignee = activeMembers.length > 0
      ? activeMembers[Math.floor(Math.random() * activeMembers.length)]
      : null

    await prisma.dayTask.create({
      data: {
        dayPlanId: dayPlan.id,
        taskType: 'EXPLAIN',
        questionId: question.id,
        assigneePersonId: assignee?.id,
        status: 'PENDING'
      }
    })
  }

  return { success: true, message: 'New day started successfully', dayPlan }
}

export async function getTodaysPlan() {
  const today = startOfDay(new Date())
  
  const dayPlan = await prisma.dayPlan.findUnique({
    where: { planDate: today },
    include: {
      reviewQuestion: {
        include: {
          owner: true
        }
      },
      dayTasks: {
        include: {
          question: true,
          assignee: true
        }
      },
      reviewCompletions: {
        include: {
          person: true
        }
      },
      penalties: {
        include: {
          question: true,
          defaulter: true,
          recipient: true
        }
      }
    }
  })

  return dayPlan
}

export async function selectRandomPenaltyRecipient(defaulterId: string): Promise<string | null> {
  const candidates = await prisma.person.findMany({
    where: {
      isActive: true,
      id: { not: defaulterId }
    }
  })

  if (candidates.length === 0) {
    return null
  }

  return candidates[Math.floor(Math.random() * candidates.length)].id
}
