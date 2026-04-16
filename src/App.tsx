/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { DashboardLayout } from './components/DashboardLayout';
import { Dashboard } from './components/Dashboard';
import { LeadsList } from './components/LeadsList';
import { TasksList } from './components/TasksList';
import { MeetingsList } from './components/MeetingsList';
import { PaymentsList } from './components/PaymentsList';
import { QuotationsList } from './components/QuotationsList';
import { LogIn, Loader2, LayoutDashboard } from 'lucide-react';
import { useAuth } from './lib/AuthContext';
import { Button } from './components/ui/button';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { Lead, Task, Payment, Meeting, Quotation } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const { user, loading, login } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    const qLeads = query(collection(db, 'leads'), where('ownerId', '==', user.uid), orderBy('lastContacted', 'desc'));
    const qTasks = query(collection(db, 'tasks'), where('ownerId', '==', user.uid), orderBy('dueDate', 'asc'));
    const qPayments = query(collection(db, 'payments'), where('ownerId', '==', user.uid), orderBy('date', 'desc'));
    const qMeetings = query(collection(db, 'meetings'), where('ownerId', '==', user.uid), orderBy('date', 'desc'));
    const qQuotations = query(collection(db, 'quotations'), where('ownerId', '==', user.uid), orderBy('date', 'desc'));

    const unsubLeads = onSnapshot(qLeads, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'leads'));

    const unsubTasks = onSnapshot(qTasks, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'tasks'));

    const unsubPayments = onSnapshot(qPayments, (snapshot) => {
      setPayments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'payments'));

    const unsubMeetings = onSnapshot(qMeetings, (snapshot) => {
      setMeetings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Meeting)));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'meetings'));

    const unsubQuotations = onSnapshot(qQuotations, (snapshot) => {
      setQuotations(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Quotation)));
      setDataLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'quotations'));

    return () => {
      unsubLeads();
      unsubTasks();
      unsubPayments();
      unsubMeetings();
      unsubQuotations();
    };
  }, [user]);

  if (loading || (user && dataLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-medium animate-pulse">Initializing ShriRam CRM...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full space-y-8 p-10 rounded-[2.5rem] bg-card shadow-2xl border border-border/50 text-center"
        >
          <div className="space-y-2">
            <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 rotate-3 hover:rotate-0 transition-transform duration-500">
              <LayoutDashboard className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-4xl font-black tracking-tight">ShriRam CRM</h1>
            <p className="text-muted-foreground text-lg">Premium Digital Solutions for your Business</p>
          </div>
          
          <div className="space-y-4 pt-4">
            <Button 
              onClick={login} 
              className="w-full py-7 rounded-2xl text-lg font-bold gap-3 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <LogIn className="w-6 h-6" />
              Sign in with Google
            </Button>
            <p className="text-xs text-muted-foreground">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard leads={leads} tasks={tasks} payments={payments} />;
      case 'leads':
        return <LeadsList leads={leads} />;
      case 'tasks':
        return <TasksList tasks={tasks} leads={leads} />;
      case 'meetings':
        return <MeetingsList meetings={meetings} leads={leads} />;
      case 'payments':
        return <PaymentsList payments={payments} leads={leads} />;
      case 'quotations':
        return <QuotationsList quotations={quotations} leads={leads} />;
      default:
        return <Dashboard leads={leads} tasks={tasks} payments={payments} />;
    }
  };

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </DashboardLayout>
  );
}


