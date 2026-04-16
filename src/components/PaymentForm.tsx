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
import { Payment, Lead } from '../types';
import { ChevronDown } from 'lucide-react';

interface PaymentFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payment: Partial<Payment>) => void;
  initialData?: Payment | null;
  leads: Lead[];
}

export function PaymentForm({ open, onOpenChange, onSubmit, initialData, leads }: PaymentFormProps) {
  const [formData, setFormData] = useState<Partial<Payment>>({
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    status: 'pending',
    invoiceNumber: '',
    leadId: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 9000)}`,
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
            {initialData ? 'Edit Payment' : 'Record Payment'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹)</Label>
              <Input 
                id="amount" 
                type="number" 
                required 
                placeholder="5000" 
                className="rounded-xl"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceNumber">Invoice Number</Label>
              <Input 
                id="invoiceNumber" 
                required 
                placeholder="INV-1234" 
                className="rounded-xl"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Payment Date</Label>
              <Input 
                id="date" 
                type="date" 
                required 
                className="rounded-xl"
                value={formData.date ? formData.date.split('T')[0] : ''}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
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
                  {['pending', 'completed', 'failed'].map((s) => (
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
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl">
              Cancel
            </Button>
            <Button type="submit" className="rounded-xl px-8 shadow-lg shadow-primary/20">
              {initialData ? 'Update Record' : 'Save Payment'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
