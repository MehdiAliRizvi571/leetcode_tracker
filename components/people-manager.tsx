'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/components/ui/use-toast'
import { UserPlus, UserMinus, UserCheck, Edit2 } from 'lucide-react'

type Person = {
  id: string
  name: string
  isActive: boolean
  joinedAt: string
  leftAt: string | null
}

type PeopleManagerProps = {
  people: Person[]
  onUpdate: () => void
}

export function PeopleManager({ people, onUpdate }: PeopleManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newPersonName, setNewPersonName] = useState('')
  const [editingPerson, setEditingPerson] = useState<Person | null>(null)
  const [editedName, setEditedName] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAddPerson = async () => {
    if (!newPersonName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a name',
        variant: 'destructive'
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch('/api/people', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newPersonName.trim() })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `${newPersonName} has been added`
        })
        setNewPersonName('')
        setIsAddDialogOpen(false)
        
        await fetch('/api/assignments/reassign', { method: 'POST' })
        
        onUpdate()
      } else {
        const data = await response.json()
        toast({
          title: 'Error',
          description: data.error || 'Failed to add person',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add person',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEditPerson = async () => {
    if (!editedName.trim() || !editingPerson) {
      toast({
        title: 'Error',
        description: 'Please enter a name',
        variant: 'destructive'
      })
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/people/${editingPerson.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editedName.trim() })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `Name updated to ${editedName}`
        })
        setEditedName('')
        setEditingPerson(null)
        setIsEditDialogOpen(false)
        onUpdate()
      } else {
        const data = await response.json()
        toast({
          title: 'Error',
          description: data.error || 'Failed to update name',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update name',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleActive = async (personId: string, currentStatus: boolean, personName: string) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/people/${personId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isActive: !currentStatus,
          leftAt: currentStatus ? new Date().toISOString() : null
        })
      })

      if (response.ok) {
        toast({
          title: 'Success',
          description: `${personName} is now ${!currentStatus ? 'active' : 'inactive'}`
        })
        onUpdate()
      } else {
        toast({
          title: 'Error',
          description: 'Failed to update person',
          variant: 'destructive'
        })
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update person',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold text-white">Team Members</h3>
          <p className="text-sm text-slate-400">
            {people.filter(p => p.isActive).length} active, {people.filter(p => !p.isActive).length} inactive
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600 text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              Add Person
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle>Add New Person</DialogTitle>
              <DialogDescription className="text-slate-400">
                Add a new team member to the tracker
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Enter name"
                  value={newPersonName}
                  onChange={(e) => setNewPersonName(e.target.value)}
                  className="bg-slate-700 border-slate-600 text-white"
                />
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
                onClick={handleAddPerson}
                disabled={loading}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                {loading ? 'Adding...' : 'Add Person'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle>Edit Person Name</DialogTitle>
            <DialogDescription className="text-slate-400">
              Update the name for {editingPerson?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                placeholder="Enter new name"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false)
                setEditingPerson(null)
                setEditedName('')
              }}
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditPerson}
              disabled={loading}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              {loading ? 'Updating...' : 'Update Name'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="space-y-3">
        {people.map(person => (
          <Card
            key={person.id}
            className={`${
              person.isActive
                ? 'bg-slate-700 border-slate-600'
                : 'bg-slate-700/50 border-slate-600 opacity-60'
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white text-lg">{person.name}</p>
                    {person.isActive && (
                      <span className="px-2 py-0.5 bg-green-900 text-green-300 text-xs rounded-full font-semibold">
                        Active
                      </span>
                    )}
                    {!person.isActive && (
                      <span className="px-2 py-0.5 bg-slate-600 text-slate-400 text-xs rounded-full font-semibold">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Joined: {new Date(person.joinedAt).toLocaleDateString()}
                    {person.leftAt && ` • Left: ${new Date(person.leftAt).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingPerson(person)
                      setEditedName(person.name)
                      setIsEditDialogOpen(true)
                    }}
                    disabled={loading}
                    className="border-slate-600 text-slate-300 hover:bg-slate-600"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant={person.isActive ? 'destructive' : 'default'}
                    onClick={() => handleToggleActive(person.id, person.isActive, person.name)}
                    disabled={loading}
                    className={person.isActive ? '' : 'bg-green-600 hover:bg-green-700'}
                  >
                    {person.isActive ? (
                      <>
                        <UserMinus className="w-4 h-4 mr-1" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4 mr-1" />
                        Reactivate
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
