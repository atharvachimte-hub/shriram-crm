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
import { Quotation, Lead } from '../types';
import { ChevronDown } from 'lucide-react';

interface QuotationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (quotation: Partial<Quotation>) => void;
  initialData?: Quotation | null;
  leads: Lead[];
}

export function QuotationForm({ open, onOpenChange, onSubmit, initialData, leads }: QuotationFormProps) {
  const [formData, setFormData] = useState<Partial<Quotation>>({
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    status: 'draft',
    items: '',
    leadId: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        status: 'draft',
        items: '',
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
            {initialData ? 'Edit Quotation' : 'Create Quotation'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Total Amount (₹)</Label>
              <Input 
                id="amount" 
                type="number" 
                required 
                placeholder="15000" 
                className="rounded-xl"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label>Client</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-xl">
                    {selectedLead ? selectedLead.name : 'Select a client'}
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
              <Label>Status</Label>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-full justify-between rounded-xl capitalize">
                    {formData.status}
                    <ChevronDown className="w-4 h-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-[200px] rounded-xl">
                  {['draft', 'sent', 'accepted', 'rejected'].map((s) => (
                    <DropdownMenuItem 
                      key={s} 
                      className="capitalize"
                      onClick={() => setFormData({ ...formData, status: s as any })}
                    >
                      {s}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="space-y-2">
              <Label htmlFor="items">Items / Description</Label>
              <Textarea 
                id="items" 
                placeholder="Web Development - 1 Page, Hosting - 1 Year..." 
                className="rounded-xl min-h-[100px]"
                value={formData.items}
                onChange={(e) => setFormData({ ...formData, items: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl px-8 shadow-lg shadow-primary/20">
              {initialData ? 'Update Quotation' : 'Save Quotation'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
