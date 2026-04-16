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
import { Textarea } from './ui/textarea';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { Meeting, Lead } from '../types';
import { ChevronDown } from 'lucide-react';

interface MeetingFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (meeting: Partial<Meeting>) => void;
  initialData?: Meeting | null;
  leads: Lead[];
}

export function MeetingForm({ open, onOpenChange, onSubmit, initialData, leads }: MeetingFormProps) {
  const [formData, setFormData] = useState<Partial<Meeting>>({
    title: '',
    date: new Date().toISOString().slice(0, 16),
    notes: '',
    leadId: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        title: '',
        date: new Date().toISOString().slice(0, 16),
        notes: '',
        leadId: '',
      });
    }
  }, [initialData, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Ensure date is full ISO string
    const date = formData.date ? new Date(formData.date).toISOString() : new Date().toISOString();
    onSubmit({ ...formData, date });
    onOpenChange(false);
  };

  const selectedLead = leads.find(l => l.id === formData.leadId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            {initialData ? 'Edit Meeting' : 'Schedule Meeting'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Meeting Title</Label>
              <Input 
                id="title" 
                required 
                placeholder="Initial Consultation" 
                className="rounded-xl"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date & Time</Label>
              <Input 
                id="date" 
                type="datetime-local" 
                required 
                className="rounded-xl"
                value={formData.date ? formData.date.slice(0, 16) : ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Link to Lead</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-xl">
                    {selectedLead ? selectedLead.name : 'Select a lead'}
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[300px] max-h-[300px] overflow-y-auto rounded-xl">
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
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea 
                id="notes" 
                placeholder="Discuss project requirements..." 
                className="rounded-xl min-h-[100px]"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl px-8 shadow-lg shadow-primary/20">
              {initialData ? 'Update Meeting' : 'Schedule'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
