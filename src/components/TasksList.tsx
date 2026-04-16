import { useState } from 'react';
import { 
  Plus, 
  MoreVertical, 
  Trash2,
  Edit2,
  CheckCircle2,
  Circle,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { motion } from 'motion/react';
import { Task, Lead } from '../types';
import { TaskForm } from './TaskForm';
import { ConfirmationDialog } from './ConfirmationDialog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';
import { cn } from '../lib/utils';

interface TasksListProps {
  tasks: Task[];
  leads: Lead[];
}

export function TasksList({ tasks, leads }: TasksListProps) {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleAddTask = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await deleteDoc(doc(db, 'tasks', taskToDelete));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${taskToDelete}`);
    } finally {
      setTaskToDelete(null);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        completed: !task.completed
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${task.id}`);
    }
  };

  const handleFormSubmit = async (data: Partial<Task>) => {
    if (!user) return;

    try {
      if (editingTask) {
        await updateDoc(doc(db, 'tasks', editingTask.id), data);
      } else {
        await addDoc(collection(db, 'tasks'), {
          ...data,
          ownerId: user.uid,
          completed: false,
        });
      }
    } catch (error) {
      handleFirestoreError(error, editingTask ? OperationType.UPDATE : OperationType.CREATE, 'tasks');
    }
  };

  const isOverdue = (date: string) => {
    return new Date(date) < new Date() && !tasks.find(t => t.dueDate === date)?.completed;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
          <p className="text-muted-foreground">Stay on top of your follow-ups and reminders.</p>
        </div>
        <Button onClick={handleAddTask} className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Add Task
        </Button>
      </div>

      <div className="grid gap-4">
        {tasks.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((task, i) => {
          const lead = leads.find(l => l.id === task.leadId);
          const overdue = isOverdue(task.dueDate);

          return (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                "group flex items-center gap-4 p-4 bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-all",
                task.completed && "opacity-60"
              )}
            >
              <button 
                onClick={() => toggleTaskStatus(task)}
                className={cn(
                  "p-1 rounded-full transition-colors",
                  task.completed ? "text-emerald-500" : "text-muted-foreground hover:text-primary"
                )}
              >
                {task.completed ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6" />}
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className={cn(
                    "font-semibold truncate",
                    task.completed && "line-through"
                  )}>
                    {task.title}
                  </h3>
                  <span className={cn(
                    "text-[10px] uppercase font-bold px-2 py-0.5 rounded-full",
                    task.priority === 'high' ? "bg-red-500/10 text-red-500" :
                    task.priority === 'medium' ? "bg-amber-500/10 text-amber-500" :
                    "bg-blue-500/10 text-blue-500"
                  )}>
                    {task.priority}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <div className={cn(
                    "flex items-center gap-1",
                    overdue && "text-red-500 font-medium"
                  )}>
                    <Calendar className="w-3 h-3" />
                    {new Date(task.dueDate).toLocaleDateString()}
                    {overdue && <AlertCircle className="w-3 h-3" />}
                  </div>
                  {lead && (
                    <div className="flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                      {lead.name}
                    </div>
                  )}
                </div>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="rounded-xl">
                  <DropdownMenuItem onClick={() => handleEditTask(task)} className="gap-2">
                    <Edit2 className="w-4 h-4" /> Edit Task
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDeleteTask(task.id)} className="gap-2 text-destructive">
                    <Trash2 className="w-4 h-4" /> Delete Task
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </motion.div>
          );
        })}

        {tasks.length === 0 && (
          <div className="p-12 text-center bg-card rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">All caught up!</h3>
            <p className="text-muted-foreground">No tasks scheduled at the moment.</p>
            <Button onClick={handleAddTask} variant="outline" className="mt-4 rounded-xl">
              Create your first task
            </Button>
          </div>
        )}
      </div>

      <TaskForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleFormSubmit}
        initialData={editingTask}
        leads={leads}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDeleteTask}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}
