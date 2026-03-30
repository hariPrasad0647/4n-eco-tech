import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { useApp } from "@/hooks/useAppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Modal, useModal } from "@/components/Modal";
import { Plus, Edit2, Trash2, Clock } from "lucide-react";
import type { EventType } from "@/hooks/useAppState";

export default function EventTypesPage() {
  const { eventTypes, addEventType, updateEventType, deleteEventType } = useApp();
  const createModal = useModal();
  const editModal = useModal();
  const [form, setForm] = useState({ title: "", duration: 30, description: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const resetForm = () => { setForm({ title: "", duration: 30, description: "" }); setError(""); };

  const handleCreate = () => {
    if (!form.title.trim()) { setError("Title is required."); return; }
    addEventType(form);
    resetForm();
    createModal.onClose();
  };

  const handleEdit = (et: EventType) => {
    setEditId(et.id);
    setForm({ title: et.title, duration: et.duration, description: et.description });
    editModal.onOpen();
  };

  const handleUpdate = () => {
    if (!form.title.trim()) { setError("Title is required."); return; }
    if (editId) updateEventType(editId, form);
    resetForm();
    editModal.onClose();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Event Types</h1>
            <p className="text-muted-foreground text-sm mt-1">Manage your scheduling event types.</p>
          </div>
          <Button onClick={() => { resetForm(); createModal.onOpen(); }} size="sm">
            <Plus className="h-4 w-4 mr-1" /> New
          </Button>
        </div>

        <div className="space-y-3">
          {eventTypes.map((et) => (
            <Card key={et.id}>
              <CardContent className="flex items-center justify-between pt-5 pb-5">
                <div>
                  <h3 className="font-medium text-foreground">{et.title}</h3>
                  <p className="text-sm text-muted-foreground mt-0.5">{et.description}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                    <Clock className="h-3 w-3" /> {et.duration} min
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(et)} className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground">
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button onClick={() => deleteEventType(et.id)} className="p-1.5 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create Modal */}
        <Modal open={createModal.open} onClose={createModal.onClose} title="Create Event Type">
          <div className="space-y-4">
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Quick Call" />
            </div>
            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <div className="flex gap-2">
                {[15, 30, 60].map((d) => (
                  <button key={d} onClick={() => setForm({ ...form, duration: d })} className={`px-3 py-1.5 rounded-md border text-sm ${form.duration === d ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                    {d} min
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description..." rows={2} />
            </div>
            <Button onClick={handleCreate} className="w-full">Create</Button>
          </div>
        </Modal>

        {/* Edit Modal */}
        <Modal open={editModal.open} onClose={editModal.onClose} title="Edit Event Type">
          <div className="space-y-4">
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Duration (minutes)</Label>
              <div className="flex gap-2">
                {[15, 30, 60].map((d) => (
                  <button key={d} onClick={() => setForm({ ...form, duration: d })} className={`px-3 py-1.5 rounded-md border text-sm ${form.duration === d ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}>
                    {d} min
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} />
            </div>
            <Button onClick={handleUpdate} className="w-full">Update</Button>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}