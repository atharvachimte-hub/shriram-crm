import { useState } from 'react';
import { 
  Plus, 
  MoreVertical, 
  Trash2,
  Edit2,
  IndianRupee,
  Calendar,
  User,
  CheckCircle2,
  Clock,
  XCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { motion } from 'motion/react';
import { Payment, Lead } from '../types';
import { PaymentForm } from './PaymentForm';
import { ConfirmationDialog } from './ConfirmationDialog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';
import { cn } from '../lib/utils';

interface PaymentsListProps {
  payments: Payment[];
  leads: Lead[];
}

export function PaymentsList({ payments, leads }: PaymentsListProps) {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<string | null>(null);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const handleAddPayment = () => {
    setEditingPayment(null);
    setIsFormOpen(true);
  };

  const handleEditPayment = (payment: Payment) => {
    setEditingPayment(payment);
    setIsFormOpen(true);
  };

  const handleDeletePayment = (id: string) => {
    setPaymentToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeletePayment = async () => {
    if (!paymentToDelete) return;
    try {
      await deleteDoc(doc(db, 'payments', paymentToDelete));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `payments/${paymentToDelete}`);
    } finally {
      setPaymentToDelete(null);
    }
  };

  const handleFormSubmit = async (data: Partial<Payment>) => {
    if (!user) return;

    try {
      if (editingPayment) {
        await updateDoc(doc(db, 'payments', editingPayment.id), data);
      } else {
        await addDoc(collection(db, 'payments'), {
          ...data,
          ownerId: user.uid,
        });
      }
    } catch (error) {
      handleFirestoreError(error, editingPayment ? OperationType.UPDATE : OperationType.CREATE, 'payments');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
          <p className="text-muted-foreground">Track your revenue and pending invoices.</p>
        </div>
        <Button onClick={handleAddPayment} className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Record Payment
        </Button>
      </div>

      <div className="grid gap-4">
        {payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((payment, i) => {
          const lead = leads.find(l => l.id === payment.leadId);
          
          return (
            <motion.div 
              key={payment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group flex items-center gap-4 p-5 bg-card rounded-3xl border border-border/50 shadow-sm hover:shadow-md transition-all"
            >
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center",
                payment.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" :
                payment.status === 'pending' ? "bg-amber-500/10 text-amber-500" :
                "bg-red-500/10 text-red-500"
              )}>
                <IndianRupee className="w-6 h-6" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-lg">₹{payment.amount.toLocaleString()}</h3>
                  <span className={cn(
                    "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1",
                    payment.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" :
                    payment.status === 'pending' ? "bg-amber-500/10 text-amber-500" :
                    "bg-red-500/10 text-red-500"
                  )}>
                    {payment.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                    {payment.status === 'pending' && <Clock className="w-3 h-3" />}
                    {payment.status === 'failed' && <XCircle className="w-3 h-3" />}
                    {payment.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {lead ? lead.name : 'Unknown Client'}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(payment.date).toLocaleDateString()}
                  </div>
                  <div className="font-mono bg-muted px-1.5 py-0.5 rounded text-[10px]">
                    {payment.invoiceNumber}
                  </div>
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl">
                  <DropdownMenuItem onClick={() => handleEditPayment(payment)} className="gap-2">
                    <Edit2 className="w-4 h-4" /> Edit Record
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDeletePayment(payment.id)} className="gap-2 text-destructive">
                    <Trash2 className="w-4 h-4" /> Delete Record
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </motion.div>
          );
        })}

        {payments.length === 0 && (
          <div className="p-12 text-center bg-card rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <IndianRupee className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No payment records</h3>
            <p className="text-muted-foreground">Start tracking your business revenue here.</p>
            <Button onClick={handleAddPayment} variant="outline" className="mt-4 rounded-xl">
              Record Payment
            </Button>
          </div>
        )}
      </div>

      <PaymentForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleFormSubmit}
        initialData={editingPayment}
        leads={leads}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDeletePayment}
        title="Delete Payment Record"
        description="Are you sure you want to delete this payment record? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}
