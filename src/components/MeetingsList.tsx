import { useState } from 'react';
import { 
  Plus, 
  MoreVertical, 
  Trash2,
  Edit2,
  Calendar,
  Clock,
  User,
  FileText
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from './ui/dropdown-menu';
import { motion } from 'motion/react';
import { Meeting, Lead } from '../types';
import { MeetingForm } from './MeetingForm';
import { ConfirmationDialog } from './ConfirmationDialog';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../lib/AuthContext';

interface MeetingsListProps {
  meetings: Meeting[];
  leads: Lead[];
}

export function MeetingsList({ meetings, leads }: MeetingsListProps) {
  const { user } = useAuth();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [meetingToDelete, setMeetingToDelete] = useState<string | null>(null);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

  const handleAddMeeting = () => {
    setEditingMeeting(null);
    setIsFormOpen(true);
  };

  const handleEditMeeting = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    setIsFormOpen(true);
  };

  const handleDeleteMeeting = (id: string) => {
    setMeetingToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteMeeting = async () => {
    if (!meetingToDelete) return;
    try {
      await deleteDoc(doc(db, 'meetings', meetingToDelete));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `meetings/${meetingToDelete}`);
    } finally {
      setMeetingToDelete(null);
    }
  };

  const handleFormSubmit = async (data: Partial<Meeting>) => {
    if (!user) return;

    try {
      if (editingMeeting) {
        await updateDoc(doc(db, 'meetings', editingMeeting.id), data);
      } else {
        await addDoc(collection(db, 'meetings'), {
          ...data,
          ownerId: user.uid,
        });
      }
    } catch (error) {
      handleFirestoreError(error, editingMeeting ? OperationType.UPDATE : OperationType.CREATE, 'meetings');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Meetings</h2>
          <p className="text-muted-foreground">Keep track of your client consultations.</p>
        </div>
        <Button onClick={handleAddMeeting} className="rounded-xl gap-2 shadow-lg shadow-primary/20">
          <Plus className="w-4 h-4" />
          Schedule Meeting
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {meetings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((meeting, i) => {
          const lead = leads.find(l => l.id === meeting.leadId);
          const meetingDate = new Date(meeting.date);

          return (
            <motion.div 
              key={meeting.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-card rounded-3xl p-6 border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <Calendar className="w-6 h-6" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="rounded-xl">
                    <DropdownMenuItem onClick={() => handleEditMeeting(meeting)} className="gap-2">
                      <Edit2 className="w-4 h-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDeleteMeeting(meeting.id)} className="gap-2 text-destructive">
                      <Trash2 className="w-4 h-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <h3 className="text-lg font-bold mb-2 line-clamp-1">{meeting.title}</h3>
              
              <div className="space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  {meetingDate.toLocaleDateString()} at {meetingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  {lead ? `${lead.name} (${lead.company})` : 'Unknown Client'}
                </div>
                {meeting.notes && (
                  <div className="flex items-start gap-2 pt-2 border-t border-border/50">
                    <FileText className="w-4 h-4 text-primary mt-0.5" />
                    <p className="line-clamp-2 italic">{meeting.notes}</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {meetings.length === 0 && (
          <div className="col-span-full p-12 text-center bg-card rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">No meetings scheduled</h3>
            <p className="text-muted-foreground">Start by scheduling your first client meeting.</p>
            <Button onClick={handleAddMeeting} variant="outline" className="mt-4 rounded-xl">
              Schedule Meeting
            </Button>
          </div>
        )}
      </div>

      <MeetingForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        onSubmit={handleFormSubmit}
        initialData={editingMeeting}
        leads={leads}
      />

      <ConfirmationDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={confirmDeleteMeeting}
        title="Delete Meeting"
        description="Are you sure you want to delete this meeting? This action cannot be undone."
        confirmText="Delete"
        variant="destructive"
      />
    </div>
  );
}
