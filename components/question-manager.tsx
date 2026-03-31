'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from '@/components/ui/use-toast'
import { Plus, ExternalLink, Trash2, CheckCircle2 } from 'lucide-react'

type Question = {
  id: string
  title: string
  url: string
  category: string | null
  difficulty: string | null
  poolStatus: string
  owner: { name: string } | null
  explainedOn: string | null
  solvedOn: string | null
  lastReviewedOn: string | null
}

type QuestionManagerProps = {
  questions: Question[]
  onUpdate: () => void
}

export function QuestionManager({ questions, onUpdate }: QuestionManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [newQuestion, setNewQuestion] = useState({
    title: '',
    url: '',
    category: '',
    difficulty: 'MEDIUM'
  })
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [loading, setLoading] = useState(false)
  
  const categories = ['ALL', ...Array.from(new Set(questions.map(q => q.category).filter(Boolean) as string[]))]
  const filteredQuestions = categoryFilter === 'ALL' 
    ? questions 
    : questions.filter(q => q.category === categoryFilter)

  const handleAddQuestion = async () => {
    if (!newQuestion.title.trim() || !newQuestion.url.trim()) {
      toast({
        title: 'Error',
        description: 'Please fill in all fields',
        variant: 'destructive'
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newQuestion)
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Question added successfully'
        })
        setNewQuestion({ title: '', url: '', category: '', difficulty: 'MEDIUM' })
        setIsAddDialogOpen(false)
        onUpdate()
      } else {
        const data = await response.json()
        toast({
          title: 'Error',
          description: data.error || 'Failed to add question',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add question',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleMarkAsSolved = async (questionId: string, questionTitle: string) => {
    if (!confirm(`Mark "${questionTitle}" as solved?`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/questions/${questionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          poolStatus: 'SOLVED',
          solvedOn: new Date().toISOString()
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Question marked as solved'
        })
        onUpdate()
      } else {
        toast({
          title: 'Error',
          description: 'Failed to update question',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update question',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteQuestion = async (questionId: string, questionTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${questionTitle}"?`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/questions/${questionId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Question deleted successfully'
        })
        onUpdate()
      } else {
        toast({
          title: 'Error',
          description: 'Failed to delete question',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete question',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Question Pool</h3>
          <p className="text-sm text-slate-400">
            {filteredQuestions.length} of {questions.length} questions
          </p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2">
            <Label className="text-slate-400 text-sm">Filter:</Label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="bg-slate-700 border-slate-600 text-white w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-700 border-slate-600">
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-orange-500 hover:bg-orange-600 text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Question
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white">
              <DialogHeader>
                <DialogTitle>Add New Question</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Add a new LeetCode question to the pool
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Question Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Two Sum"
                    value={newQuestion.title}
                    onChange={(e) => setNewQuestion({ ...newQuestion, title: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">LeetCode URL</Label>
                  <Input
                    id="url"
                    placeholder="https://leetcode.com/problems/..."
                    value={newQuestion.url}
                    onChange={(e) => setNewQuestion({ ...newQuestion, url: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    placeholder="e.g., Arrays & Hashing"
                    value={newQuestion.category}
                    onChange={(e) => setNewQuestion({ ...newQuestion, category: e.target.value })}
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select
                    value={newQuestion.difficulty}
                    onValueChange={(value) => setNewQuestion({ ...newQuestion, difficulty: value })}
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="EASY">Easy</SelectItem>
                      <SelectItem value="MEDIUM">Medium</SelectItem>
                      <SelectItem value="HARD">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="border-slate-600 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddQuestion}
                  disabled={loading}
                  className="bg-orange-500 hover:bg-orange-600 text-white"
                >
                  {loading ? 'Adding...' : 'Add Question'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700">
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">#</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Title</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Category</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Difficulty</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Status</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Owner</th>
              <th className="text-left py-3 px-2 text-slate-400 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQuestions.map((question, idx) => (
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
                    'bg-slate-700 text-slate-400'
                  }`}>
                    {question.poolStatus}
                  </span>
                </td>
                <td className="py-3 px-2 text-slate-300">
                  {question.owner?.name || '-'}
                </td>
                <td className="py-3 px-2">
                  <div className="flex gap-2">
                    {question.poolStatus !== 'SOLVED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMarkAsSolved(question.id, question.title)}
                        disabled={loading}
                        className="border-green-600 text-green-600 hover:bg-green-600 hover:text-white"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteQuestion(question.id, question.title)}
                      disabled={loading}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
