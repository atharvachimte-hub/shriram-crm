import { useState } from 'react';
import { 
  Plus, 
  MoreVertical, 
  Trash2,
  Edit2,
  FileText,
  Calendar,
  User,
  CheckCircle2,
  Clock,
  XCircle,
  Send
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { motion } from 'motion/react';
import { Quotation, Lead } from '../types';
import { QuotationForm } from './QuotationForm';
import { ConfirmationDialog } from './ConfirmationDialog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';
import { cn } from '../lib/utils';

interface QuotationsListProps {
  quotations: Quotation[];
  leads: Lead[];
}

export function QuotationsList({ quotations, leads }: QuotationsListProps) {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [quotationToDelete, setQuotationToDelete] = useState<string | null>(null);
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);

  const handleAddQuotation = () => {
    setEditingQuotation(null);
    setIsFormOpen(true);
  };

  const handleEditQuotation = (quotation: Quotation) => {
    setEditingQuotation(quotation);
    setIsFormOpen(true);
  };

  const handleDeleteQuotation = (id: string) => {
    setQuotationToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteQuotation = async () => {
    if (!quotationToDelete) return;
    try {
      await deleteDoc(doc(db, 'quotations', quotationToDelete));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `quotations/${quotationToDelete}`);
    } finally {
      setQuotationToDelete(null);
    }
  };

  const handleFormSubmit = async (data: Partial<Quotation>) => {
    if (!user) return;

    try {
      if (editingQuotation) {
        await updateDoc(doc(db, 'quotations', editingQuotation.id), data);
      } else {
        await addDoc(collection(db, 'quotations'), {
          ...data,
          ownerId: user.uid,
        });
      }
    } catch (error) {
      handleFirestoreError(error, editingQuotation ? OperationType.UPDATE : OperationType.CREATE, 'quotations');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Quotations</h2>
          <p className="text-muted-foreground">Manage and track your business proposals.</p>
        </div>
        <Button onClick={handleAddQuotation} className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          New Quotation
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {quotations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((quotation, i) => {
          const lead = leads.find(l => l.id === quotation.leadId);
          
          return (
            <motion.div 
              key={quotation.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-card rounded-3xl p-6 border border-border/50 shadow-sm hover:shadow-xl transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1",
                    quotation.status === 'accepted' ? "bg-emerald-500/10 text-emerald-500" :
                    quotation.status === 'sent' ? "bg-blue-500/10 text-blue-500" :
                    quotation.status === 'rejected' ? "bg-red-500/10 text-red-500" :
                    "bg-muted text-muted-foreground"
                  )}>
                    {quotation.status}
                  </span>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem onClick={() => handleEditQuotation(quotation)} className="gap-2">
                        <Edit2 className="w-4 h-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDeleteQuotation(quotation.id)} className="gap-2 text-destructive">
                        <Trash2 className="w-4 h-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-bold">₹{quotation.amount.toLocaleString()}</h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <User className="w-4 h-4" />
                    {lead ? lead.name : 'Unknown Client'}
                  </div>
                </div>

                <div className="p-4 bg-muted/30 rounded-2xl text-sm text-muted-foreground min-h-[60px]">
                  <p className="line-clamp-2">{quotation.items || 'No description provided.'}</p>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    {new Date(quotation.date).toLocaleDateString()}
                  </div>
                  <Button variant="outline" size="sm" className="rounded-xl gap-2">
                    <Send className="w-3 h-3" />
                    Send
                  </Button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {quotations.length === 0 && (
          <div className="col-span-full p-12 text-center bg-card rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No quotations found</h3>
            <p className="text-muted-foreground">Create your first proposal to get started.</p>
            <Button onClick={handleAddQuotation} variant="outline" className="mt-4 rounded-xl">
              New Quotation
            </Button>
          </div>
        )}
      </div>

      <QuotationForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleFormSubmit}
        initialData={editingQuotation}
        leads={leads}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDeleteQuotation}
        title="Delete Quotation"
        description="Are you sure you want to delete this quotation? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}
