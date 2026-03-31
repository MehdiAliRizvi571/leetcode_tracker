'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ExternalLink, RefreshCw, CheckCircle2, Clock, ArrowRight, ArrowLeft } from 'lucide-react'
import { toast } from '@/components/ui/use-toast'
import { useState } from 'react'

type Question = {
  id: string
  title: string
  url: string
  category: string | null
  difficulty: string | null
  poolStatus: string
  sourceOrder: number | null
  assignedPerson: { name: string } | null
  owner: { name: string } | null
  solvedOn: string | null
}

type GrindPlanProps = {
  questions: Question[]
  onUpdate: () => void
}

export function GrindPlan({ questions, onUpdate }: GrindPlanProps) {
  const [loading, setLoading] = useState(false)

  const sortedQuestions = [...questions].sort((a, b) => {
    const orderA = a.sourceOrder ?? 9999
    const orderB = b.sourceOrder ?? 9999
    return orderA - orderB
  })

  const handleReassign = async () => {
    if (!confirm('This will randomly reassign all unsolved questions to active members. Continue?')) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/assignments/reassign', {
        method: 'POST'
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Questions reassigned successfully'
        })
        onUpdate()
      } else {
        toast({
          title: 'Error',
          description: 'Failed to reassign questions',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to reassign questions',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (questionId: string, currentStatus: string, questionTitle: string) => {
    const newStatus = currentStatus === 'SOLVED' ? 'UNSOLVED' : 'SOLVED'
    const action = newStatus === 'SOLVED' ? 'mark as solved' : 'mark as unsolved'
    
    if (!confirm(`${action.charAt(0).toUpperCase() + action.slice(1)}: "${questionTitle}"?`)) {
      return
    }

    setLoading(true)
    try {
      const updateData: any = { poolStatus: newStatus }
      if (newStatus === 'SOLVED') {
        updateData.solvedOn = new Date().toISOString()
      } else {
        updateData.solvedOn = null
      }

      const response = await fetch(`/api/questions/${questionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Question ${action}`
        })
        onUpdate()
      } else {
        toast({
          title: 'Error',
          description: `Failed to ${action}`,
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${action}`,
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const solvedCount = questions.filter(q => q.poolStatus === 'SOLVED').length
  const currentQuestion = sortedQuestions.find(q => q.poolStatus !== 'SOLVED')
  const currentIndex = currentQuestion ? sortedQuestions.indexOf(currentQuestion) : -1

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-orange-500 flex items-center gap-2">
              LeetCode Grind Plan
            </CardTitle>
            <CardDescription className="text-slate-400 mt-2">
              Complete roadmap: {solvedCount} of {questions.length} solved
              {currentQuestion && ` • Currently on: ${currentQuestion.title}`}
            </CardDescription>
          </div>
          <Button
            onClick={handleReassign}
            disabled={loading}
            variant="outline"
            size="sm"
            className="border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reassign All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-800">
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">#</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Title</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Category</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Difficulty</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Status</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Assigned To</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Solved By</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Solved Date</th>
                <th className="text-left py-3 px-2 text-slate-400 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedQuestions.map((question, idx) => {
                const isCurrent = idx === currentIndex
                const isUpcoming = idx > currentIndex && currentIndex !== -1
                
                return (
                  <tr 
                    key={question.id} 
                    className={`border-b border-slate-700 ${
                      isCurrent ? 'bg-orange-900/30 border-orange-500' :
                      question.poolStatus === 'SOLVED' ? 'opacity-60' :
                      isUpcoming ? 'opacity-40' :
                      'hover:bg-slate-700/50'
                    }`}
                  >
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        {isCurrent && <Clock className="w-4 h-4 text-orange-500" />}
                        {question.poolStatus === 'SOLVED' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                        <span className={isCurrent ? 'text-orange-400 font-bold' : 'text-slate-400'}>
                          {idx + 1}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <a
                        href={question.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1 ${
                          isCurrent ? 'text-orange-400 hover:text-orange-300 font-semibold' :
                          'text-blue-400 hover:text-blue-300'
                        }`}
                      >
                        {question.title}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="py-3 px-2 text-slate-300 text-xs">
                      {question.category || '-'}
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
                        isCurrent ? 'bg-orange-900 text-orange-300' :
                        'bg-slate-700 text-slate-400'
                      }`}>
                        {question.poolStatus === 'SOLVED' ? 'SOLVED' :
                         question.poolStatus === 'EXPLAINED_PENDING' ? 'PENDING' :
                         isCurrent ? 'IN PROGRESS' : 'UNSOLVED'}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <span className={`${
                        isCurrent ? 'text-orange-400 font-semibold' : 'text-slate-300'
                      }`}>
                        {question.assignedPerson?.name || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-slate-300">
                      {question.owner?.name || '-'}
                    </td>
                    <td className="py-3 px-2 text-slate-400 text-xs">
                      {question.solvedOn ? new Date(question.solvedOn).toLocaleDateString() : '-'}
                    </td>
                    <td className="py-3 px-2">
                      {question.poolStatus === 'SOLVED' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleStatus(question.id, question.poolStatus, question.title)}
                          disabled={loading}
                          className="border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white"
                          title="Mark as Unsolved"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleToggleStatus(question.id, question.poolStatus, question.title)}
                          disabled={loading}
                          className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                          title="Mark as Solved"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-4 p-4 bg-slate-700 rounded-lg">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              <span className="text-slate-300">Current Question</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <span className="text-slate-300">Solved</span>
            </div>
            <div className="text-slate-400">
              Progress: {solvedCount}/{questions.length} ({Math.round((solvedCount/questions.length)*100)}%)
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
