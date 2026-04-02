import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMiroirs, useInvalidate } from '@/lib/hooks';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { Plus, Settings, Trash2 } from 'lucide-react';
import type { Miroir } from '@/lib/types';

export default function Miroirs() {
  const { data: miroirs, isLoading } = useMiroirs();
  const [showCreate, setShowCreate] = useState(false);
  const invalidate = useInvalidate();

  const handleDelete = async (m: Miroir) => {
    if (!confirm(`Supprimer le miroir "${m.nom}" ?`)) return;
    await api(`miroirs/${m.id}`, { method: 'DELETE' });
    invalidate('miroirs');
  };

  return (
    <div>
      <PageHeader
        title="Miroirs"
        subtitle={`${miroirs?.length ?? 0} miroirs — polling 30s`}
        actions={<button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" /> Ajouter</button>}
      />

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {miroirs?.map((m: Miroir) => (
            <div key={m.id} className="card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{m.nom}</h3>
                <StatusBadge online={m.en_ligne} />
              </div>
              <div className="text-sm text-gray-500 space-y-1 mb-4">
                <div>MAC : <span className="font-mono">{m.adresse_mac}</span></div>
                {m.version_app && <div>Version : {m.version_app}</div>}
                {m.derniere_activite && <div>Dernière activité : {new Date(m.derniere_activite).toLocaleString('fr-FR')}</div>}
              </div>
              <div className="flex gap-2">
                <Link to={`/miroirs/${m.id}/config`} className="btn-outline text-xs flex-1">
                  <Settings className="w-3 h-3" /> Config
                </Link>
                <button onClick={() => handleDelete(m)} className="btn-danger text-xs">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateMiroirModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); invalidate('miroirs'); }} />
    </div>
  );
}

function CreateMiroirModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ nom: '', adresse_mac: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api('miroirs', { method: 'POST', body: JSON.stringify(form) });
      setForm({ nom: '', adresse_mac: '' });
      onCreated();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un miroir">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg p-3">{error}</div>}
        <div>
          <label className="block text-sm font-medium mb-1">Nom *</label>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Adresse MAC *</label>
          <input value={form.adresse_mac} onChange={(e) => setForm({ ...form, adresse_mac: e.target.value })} className="input font-mono" placeholder="AA:BB:CC:DD:EE:FF" required />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Ajout…' : 'Ajouter'}</button>
        </div>
      </form>
    </Modal>
  );
}
