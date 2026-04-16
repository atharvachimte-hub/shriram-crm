import React, { useState, useEffect } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { Task, Lead } from '../types';
import { ChevronDown } from 'lucide-react';

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (task: Partial<Task>) => void;
  initialData?: Task | null;
  leads: Lead[];
}

export function TaskForm({ open, onOpenChange, onSubmit, initialData, leads }: TaskFormProps) {
  const [formData, setFormData] = useState<Partial<Task>>({
    title: '',
    dueDate: new Date().toISOString().split('T')[0],
    completed: false,
    priority: 'medium',
    leadId: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        title: '',
        dueDate: new Date().toISOString().split('T')[0],
        completed: false,
        priority: 'medium',
        leadId: '',
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Ensure dueDate is full ISO string
    const dueDate = formData.dueDate ? new Date(formData.dueDate).toISOString() : new Date().toISOString();
    onSubmit({ ...formData, dueDate });
    onOpenChange(false);
  };

  const selectedLead = leads.find(l => l.id === formData.leadId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {initialData ? 'Edit Task' : 'Add New Task'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Task Title</Label>
              <Input 
                id="title" 
                required 
                placeholder="Follow up with client" 
                className="rounded-xl"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input 
                id="dueDate" 
                type="date" 
                required 
                className="rounded-xl"
                value={formData.dueDate ? formData.dueDate.split('T')[0] : ''}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-xl capitalize">
                    {formData.priority}
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[200px] rounded-xl">
                  {['low', 'medium', 'high'].map((p) => (
                    <DropdownMenuItem 
                      key={p} 
                      className="capitalize"
                      onClick={() => setFormData({ ...formData, priority: p as any })}
                    >
                      {p}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="space-y-2">
              <Label>Link to Lead (Optional)</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-xl">
                    {selectedLead ? selectedLead.name : 'Select a lead'}
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[300px] max-h-[300px] overflow-y-auto rounded-xl">
                  <DropdownMenuItem onClick={() => setFormData({ ...formData, leadId: '' })}>
                    None
                  </DropdownMenuItem>
                  {leads.map((lead) => (
                    <DropdownMenuItem 
                      key={lead.id} 
                      onClick={() => setFormData({ ...formData, leadId: lead.id })}
                    >
                      {lead.name} ({lead.company})
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl px-8 shadow-lg shadow-primary/20">
              {initialData ? 'Update Task' : 'Save Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
