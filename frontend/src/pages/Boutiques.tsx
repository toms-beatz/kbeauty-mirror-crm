import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { Plus, Trash2 } from 'lucide-react';
import type { Paginated, Boutique } from '@/lib/types';

export default function Boutiques() {
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['boutiques', page],
    queryFn: () => api<Paginated<Boutique>>('boutiques', { params: { page: String(page) } }),
  });

  const handleDelete = async (b: Boutique) => {
    if (!confirm(`Supprimer la boutique "${b.nom}" ?`)) return;
    await api(`boutiques/${b.id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['boutiques'] });
  };

  return (
    <div>
      <PageHeader
        title="Boutiques"
        subtitle="Administration"
        actions={<button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" /> Nouvelle</button>}
      />

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 font-medium">Nom</th>
              <th className="pb-3 font-medium">Email contact</th>
              <th className="pb-3 font-medium">Shopify</th>
              <th className="pb-3 font-medium">Stats</th>
              <th className="pb-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-400">Chargement…</td></tr>
            ) : data?.data.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-400">Aucune boutique</td></tr>
            ) : (
              data?.data.map((b: Boutique) => (
                <tr key={b.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3 font-medium">{b.nom}</td>
                  <td className="py-3 text-gray-600">{b.email_contact || '—'}</td>
                  <td className="py-3 text-gray-600">{b.shopify_domain || '—'}</td>
                  <td className="py-3 text-xs text-gray-500">
                    {b.clientes_count ?? '?'} clientes · {b.miroirs_count ?? '?'} miroirs · {b.seances_count ?? '?'} séances
                  </td>
                  <td className="py-3">
                    <button onClick={() => handleDelete(b)} className="p-2 text-gray-400 hover:text-danger">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && <Pagination page={page} lastPage={data.last_page} onPageChange={setPage} />}

      <CreateBoutiqueModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); qc.invalidateQueries({ queryKey: ['boutiques'] }); }} />
    </div>
  );
}

function CreateBoutiqueModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ nom: '', email_contact: '', shopify_domain: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api('boutiques', { method: 'POST', body: JSON.stringify(form) });
      setForm({ nom: '', email_contact: '', shopify_domain: '' });
      onCreated();
    } catch {}
    setLoading(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Nouvelle boutique">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nom *</label>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email contact</label>
          <input type="email" value={form.email_contact} onChange={(e) => setForm({ ...form, email_contact: e.target.value })} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Domaine Shopify</label>
          <input value={form.shopify_domain} onChange={(e) => setForm({ ...form, shopify_domain: e.target.value })} className="input" placeholder="mon-shop.myshopify.com" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Création…' : 'Créer'}</button>
        </div>
      </form>
    </Modal>
  );
}
