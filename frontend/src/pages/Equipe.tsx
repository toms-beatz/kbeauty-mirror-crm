import { useState } from 'react';
import { useBoutiqueUsers, useInvalidate } from '@/lib/hooks';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import { Plus, Trash2 } from 'lucide-react';
import type { BoutiqueUser } from '@/lib/types';

export default function Equipe() {
  const { data: users, isLoading } = useBoutiqueUsers();
  const [showInvite, setShowInvite] = useState(false);
  const invalidate = useInvalidate();

  const handleDelete = async (bu: BoutiqueUser) => {
    if (!confirm(`Retirer ${bu.user?.name || bu.user_id} de la boutique ?`)) return;
    await api(`boutique-users/${bu.id}`, { method: 'DELETE' });
    invalidate('boutique-users');
  };

  const handleRoleChange = async (bu: BoutiqueUser, role: string) => {
    await api(`boutique-users/${bu.id}`, { method: 'PUT', body: JSON.stringify({ role }) });
    invalidate('boutique-users');
  };

  return (
    <div>
      <PageHeader
        title="Équipe"
        subtitle="Gestion des accès collaborateurs"
        actions={<button onClick={() => setShowInvite(true)} className="btn-primary"><Plus className="w-4 h-4" /> Inviter</button>}
      />

      <div className="card">
        {isLoading ? (
          <p className="text-center py-8 text-gray-400">Chargement…</p>
        ) : !users?.length ? (
          <p className="text-center py-8 text-gray-400">Aucun membre</p>
        ) : (
          <div className="divide-y">
            {users.map((bu: BoutiqueUser) => (
              <div key={bu.id} className="flex items-center justify-between py-3">
                <div>
                  <div className="font-medium text-sm">{bu.user?.name || '—'}</div>
                  <div className="text-xs text-gray-500">{bu.user?.email}</div>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={bu.role}
                    onChange={(e) => handleRoleChange(bu, e.target.value)}
                    className="input w-auto text-xs"
                  >
                    <option value="gerant">Gérant</option>
                    <option value="collaborateur">Collaborateur</option>
                  </select>
                  <button onClick={() => handleDelete(bu)} className="p-2 text-gray-400 hover:text-danger">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} onInvited={() => { setShowInvite(false); invalidate('boutique-users'); }} />
    </div>
  );
}

function InviteModal({ open, onClose, onInvited }: { open: boolean; onClose: () => void; onInvited: () => void }) {
  const [form, setForm] = useState({ email: '', role: 'collaborateur' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api('boutique-users', { method: 'POST', body: JSON.stringify(form) });
      setForm({ email: '', role: 'collaborateur' });
      onInvited();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Inviter un collaborateur">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3">{error}</div>}
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Rôle</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="input">
            <option value="collaborateur">Collaborateur (lecture)</option>
            <option value="gerant">Gérant (complet)</option>
          </select>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Envoi…' : 'Inviter'}</button>
        </div>
      </form>
    </Modal>
  );
}
