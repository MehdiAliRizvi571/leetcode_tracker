'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/components/ui/use-toast'
import { Toaster } from '@/components/ui/toaster'
import { Calendar, CheckCircle2, XCircle, AlertCircle, ExternalLink, RefreshCw } from 'lucide-react'
import { format } from 'date-fns'

type Person = {
  id: string
  name: string
  isActive: boolean
}

type Question = {
  id: string
  title: string
  url: string
  difficulty: string | null
  poolStatus: string
  owner: Person | null
  explainedOn: string | null
  solvedOn: string | null
  lastReviewedOn: string | null
}

type DayTask = {
  id: string
  taskType: string
  status: string
  notes: string | null
  question: Question
  assignee: Person | null
}

type ReviewCompletion = {
  id: string
  isDone: boolean
  person: Person
  question: Question
}

type Penalty = {
  id: string
  reason: string
  isSettled: boolean
  question: Question
  defaulter: Person
  recipient: Person | null
}

type DayPlan = {
  id: string
  planDate: string
  reviewQuestion: Question | null
  dayTasks: DayTask[]
  reviewCompletions: ReviewCompletion[]
  penalties: Penalty[]
}

export default function HomePage() {
  const [dayPlan, setDayPlan] = useState<DayPlan | null>(null)
  const [allQuestions, setAllQuestions] = useState<Question[]>([])
  const [allPeople, setAllPeople] = useState<Person[]>([])
  const [allPenalties, setAllPenalties] = useState<Penalty[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('main')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [todayRes, questionsRes, peopleRes] = await Promise.all([
        fetch('/api/day/today'),
        fetch('/api/questions'),
        fetch('/api/people')
      ])

      const todayData = await todayRes.json()
      const questionsData = await questionsRes.json()
      const peopleData = await peopleRes.json()

      setDayPlan(todayData.dayPlan)
      setAllQuestions(questionsData.questions || [])
      setAllPeople(peopleData.people || [])
      
      if (todayData.dayPlan?.penalties) {
        setAllPenalties(todayData.dayPlan.penalties)
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch data',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleStartNewDay = async () => {
    try {
      const response = await fetch('/api/day/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'MANUAL_RECOVERY' })
      })

      const data = await response.json()
      
      if (data.success) {
        toast({
          title: 'Success',
          description: data.message
        })
        fetchData()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to start new day',
        variant: 'destructive'
      })
    }
  }

  const handleReviewToggle = async (completionId: string, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/review-completions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: completionId, isDone: !currentStatus })
      })

      if (response.ok) {
        fetchData()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update review status',
        variant: 'destructive'
      })
    }
  }

  const handleTaskStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Task marked as ${newStatus}`
        })
        fetchData()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update task',
        variant: 'destructive'
      })
    }
  }

  const handlePenaltySettle = async (penaltyId: string, isSettled: boolean) => {
    try {
      const response = await fetch(`/api/penalties/${penaltyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isSettled })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: isSettled ? 'Penalty marked as settled' : 'Penalty reopened'
        })
        fetchData()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update penalty',
        variant: 'destructive'
      })
    }
  }

  const handleQuestionUpdate = async (questionId: string, field: string, value: any) => {
    try {
      const response = await fetch(`/api/questions/${questionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value })
      })

      if (response.ok) {
        fetchData()
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update question',
        variant: 'destructive'
      })
    }
  }

  const explainTasks = dayPlan?.dayTasks.filter(t => t.taskType === 'EXPLAIN') || []
  const unsolvedQuestions = allQuestions.filter(q => q.poolStatus === 'UNSOLVED' || q.poolStatus === 'EXPLAINED_PENDING')
  const solvedQuestions = allQuestions.filter(q => q.poolStatus === 'SOLVED')

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Toaster />
      
      <header className="border-b border-slate-700 bg-slate-800">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-orange-500">LeetCode Tracker</h1>
            <div className="flex items-center gap-4">
              <span className="text-slate-400 text-sm">
                {format(new Date(), 'MMMM dd, yyyy')}
              </span>
              <Button
                onClick={handleStartNewDay}
                variant="outline"
                size="sm"
                className="border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Start New Day
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="main" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Main Dashboard
            </TabsTrigger>
            <TabsTrigger value="unsolved" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Unsolved Pool
            </TabsTrigger>
            <TabsTrigger value="solved" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              Solved Pool
            </TabsTrigger>
            <TabsTrigger value="people" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              People
            </TabsTrigger>
          </TabsList>

          <TabsContent value="main" className="space-y-6">
            {!dayPlan && (
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-yellow-500 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    No Day Plan
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    Click "Start New Day" to create today's plan
                  </CardDescription>
                </CardHeader>
              </Card>
            )}

            {dayPlan && (
              <>
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-orange-500 flex items-center gap-2">
                      <Calendar className="w-5 h-5" />
                      Today's Plan
                    </CardTitle>
                    <CardDescription className="text-slate-400">
                      {format(new Date(dayPlan.planDate), 'EEEE, MMMM dd, yyyy')}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {dayPlan.reviewQuestion && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg text-white flex items-center gap-2">
                          <CheckCircle2 className="w-5 h-5 text-green-500" />
                          Review Question (Everyone)
                        </h3>
                        <div className="bg-slate-700 rounded-lg p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <a
                              href={dayPlan.reviewQuestion.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 flex items-center gap-2 font-medium"
                            >
                              {dayPlan.reviewQuestion.title}
                              <ExternalLink className="w-4 h-4" />
                            </a>
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              dayPlan.reviewQuestion.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                              dayPlan.reviewQuestion.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                              'bg-red-900 text-red-300'
                            }`}>
                              {dayPlan.reviewQuestion.difficulty}
                            </span>
                          </div>
                          <div className="space-y-2">
                            <p className="text-sm text-slate-400">Completion Status:</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                              {dayPlan.reviewCompletions.map(completion => (
                                <div
                                  key={completion.id}
                                  className="flex items-center gap-2 bg-slate-600 rounded p-2"
                                >
                                  <Checkbox
                                    checked={completion.isDone}
                                    onCheckedChange={() => handleReviewToggle(completion.id, completion.isDone)}
                                  />
                                  <span className="text-sm">{completion.person.name}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {explainTasks.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg text-white">Explanation Tasks</h3>
                        <div className="space-y-3">
                          {explainTasks.map(task => (
                            <div key={task.id} className="bg-slate-700 rounded-lg p-4 space-y-3">
                              <div className="flex items-center justify-between">
                                <a
                                  href={task.question.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:text-blue-300 flex items-center gap-2 font-medium"
                                >
                                  {task.question.title}
                                  <ExternalLink className="w-4 h-4" />
                                </a>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                  task.question.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                                  task.question.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                                  'bg-red-900 text-red-300'
                                }`}>
                                  {task.question.difficulty}
                                </span>
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="text-sm text-slate-400">
                                  Assigned to: <span className="text-white font-medium">{task.assignee?.name || 'Unassigned'}</span>
                                </span>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant={task.status === 'DONE' ? 'default' : 'outline'}
                                    onClick={() => handleTaskStatusChange(task.id, 'DONE')}
                                    className={task.status === 'DONE' ? 'bg-green-600 hover:bg-green-700' : 'border-green-600 text-green-600 hover:bg-green-600 hover:text-white'}
                                  >
                                    <CheckCircle2 className="w-4 h-4 mr-1" />
                                    Done
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant={task.status === 'MISSED' ? 'destructive' : 'outline'}
                                    onClick={() => handleTaskStatusChange(task.id, 'MISSED')}
                                    className={task.status === 'MISSED' ? '' : 'border-red-600 text-red-600 hover:bg-red-600 hover:text-white'}
                                  >
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Missed
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {allPenalties.length > 0 && (
                  <Card className="bg-slate-800 border-slate-700">
                    <CardHeader>
                      <CardTitle className="text-red-500">Penalty Board</CardTitle>
                      <CardDescription className="text-slate-400">
                        Outstanding sandwich debts
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {allPenalties.map(penalty => (
                          <div
                            key={penalty.id}
                            className={`p-4 rounded-lg border ${
                              penalty.isSettled
                                ? 'bg-slate-700 border-slate-600 opacity-60'
                                : 'bg-red-900/20 border-red-700'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="space-y-1">
                                <p className="text-sm">
                                  <span className="font-semibold text-red-400">{penalty.defaulter.name}</span>
                                  {' owes sandwich to '}
                                  <span className="font-semibold text-green-400">
                                    {penalty.recipient?.name || 'TBD'}
                                  </span>
                                </p>
                                <p className="text-xs text-slate-400">
                                  Reason: {penalty.reason} - {penalty.question.title}
                                </p>
                              </div>
                              <Checkbox
                                checked={penalty.isSettled}
                                onCheckedChange={(checked) => handlePenaltySettle(penalty.id, checked as boolean)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-white">Master Question Sheet</CardTitle>
                    <CardDescription className="text-slate-400">
                      All {allQuestions.length} questions
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-700">
                            <th className="text-left py-3 px-2 text-slate-400 font-semibold">#</th>
                            <th className="text-left py-3 px-2 text-slate-400 font-semibold">Title</th>
                            <th className="text-left py-3 px-2 text-slate-400 font-semibold">Difficulty</th>
                            <th className="text-left py-3 px-2 text-slate-400 font-semibold">Status</th>
                            <th className="text-left py-3 px-2 text-slate-400 font-semibold">Owner</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allQuestions.map((question, idx) => (
                            <tr key={question.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                              <td className="py-3 px-2 text-slate-400">{idx + 1}</td>
                              <td className="py-3 px-2">
                                <a
                                  href={question.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                                >
                                  {question.title}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </td>
                              <td className="py-3 px-2">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                  question.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                                  question.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                                  question.difficulty === 'HARD' ? 'bg-red-900 text-red-300' :
                                  'bg-slate-700 text-slate-400'
                                }`}>
                                  {question.difficulty || 'N/A'}
                                </span>
                              </td>
                              <td className="py-3 px-2">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                  question.poolStatus === 'SOLVED' ? 'bg-green-900 text-green-300' :
                                  question.poolStatus === 'EXPLAINED_PENDING' ? 'bg-blue-900 text-blue-300' :
                                  'bg-slate-700 text-slate-400'
                                }`}>
                                  {question.poolStatus}
                                </span>
                              </td>
                              <td className="py-3 px-2 text-slate-300">
                                {question.owner?.name || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          <TabsContent value="unsolved" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-orange-500">Unsolved Questions</CardTitle>
                <CardDescription className="text-slate-400">
                  {unsolvedQuestions.length} questions remaining
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">#</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Title</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Difficulty</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {unsolvedQuestions.map((question, idx) => (
                        <tr key={question.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                          <td className="py-3 px-2 text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-2">
                            <a
                              href={question.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                            >
                              {question.title}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              question.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                              question.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                              question.difficulty === 'HARD' ? 'bg-red-900 text-red-300' :
                              'bg-slate-700 text-slate-400'
                            }`}>
                              {question.difficulty || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              question.poolStatus === 'EXPLAINED_PENDING' ? 'bg-blue-900 text-blue-300' :
                              'bg-slate-700 text-slate-400'
                            }`}>
                              {question.poolStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="solved" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-green-500">Solved Questions</CardTitle>
                <CardDescription className="text-slate-400">
                  {solvedQuestions.length} questions completed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">#</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Title</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Difficulty</th>
                        <th className="text-left py-3 px-2 text-slate-400 font-semibold">Last Reviewed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {solvedQuestions.map((question, idx) => (
                        <tr key={question.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                          <td className="py-3 px-2 text-slate-400">{idx + 1}</td>
                          <td className="py-3 px-2">
                            <a
                              href={question.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                            >
                              {question.title}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              question.difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                              question.difficulty === 'MEDIUM' ? 'bg-yellow-900 text-yellow-300' :
                              question.difficulty === 'HARD' ? 'bg-red-900 text-red-300' :
                              'bg-slate-700 text-slate-400'
                            }`}>
                              {question.difficulty || 'N/A'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-slate-300">
                            {question.lastReviewedOn ? format(new Date(question.lastReviewedOn), 'MMM dd, yyyy') : '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="people" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-purple-500">Team Members</CardTitle>
                <CardDescription className="text-slate-400">
                  {allPeople.filter(p => p.isActive).length} active members
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {allPeople.map(person => (
                    <div
                      key={person.id}
                      className={`p-4 rounded-lg border ${
                        person.isActive
                          ? 'bg-slate-700 border-slate-600'
                          : 'bg-slate-700/50 border-slate-600 opacity-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-white">{person.name}</p>
                          <p className="text-xs text-slate-400">
                            {person.isActive ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
