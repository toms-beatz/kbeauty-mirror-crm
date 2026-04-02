import { useState } from 'react';
import { useProduits, useInvalidate } from '@/lib/hooks';
import { useAuth } from '@/lib/auth';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import Pagination from '@/components/Pagination';
import { Plus, RefreshCw, Star, StarOff } from 'lucide-react';
import type { Produit } from '@/lib/types';

export default function Produits() {
  const { isGerant } = useAuth();
  const [page, setPage] = useState(1);
  const { data, isLoading } = useProduits(page);
  const [showCreate, setShowCreate] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const invalidate = useInvalidate();

  const toggleMisEnAvant = async (p: Produit) => {
    await api(`produits/${p.id}`, { method: 'PUT', body: JSON.stringify({ mis_en_avant: !p.mis_en_avant }) });
    invalidate('produits');
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await api('produits/sync-shopify', { method: 'POST', body: JSON.stringify({}) });
    } catch {}
    setSyncing(false);
    invalidate('produits');
  };

  return (
    <div>
      <PageHeader
        title="Produits"
        subtitle={`${data?.total ?? 0} produits`}
        actions={
          isGerant && (
            <div className="flex gap-2">
              <button onClick={handleSync} disabled={syncing} className="btn-outline">
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} /> Sync Shopify
              </button>
              <button onClick={() => setShowCreate(true)} className="btn-primary">
                <Plus className="w-4 h-4" /> Ajouter
              </button>
            </div>
          )
        }
      />

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left text-gray-500">
              <th className="pb-3 font-medium">Produit</th>
              <th className="pb-3 font-medium">Prix</th>
              <th className="pb-3 font-medium">Tags</th>
              <th className="pb-3 font-medium">Mis en avant</th>
              <th className="pb-3 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-400">Chargement…</td></tr>
            ) : data?.data.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-400">Aucun produit</td></tr>
            ) : (
              data?.data.map((p: Produit) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      {p.image_url && <img src={p.image_url} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                      <div>
                        <div className="font-medium">{p.nom}</div>
                        {p.shopify_id && <div className="text-xs text-gray-400">Shopify #{p.shopify_id}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3">{p.prix ? `${p.prix.toFixed(2)} €` : '—'}</td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1">
                      {p.tags?.map((t: string) => <span key={t} className="badge-gray">{t}</span>)}
                    </div>
                  </td>
                  <td className="py-3">
                    {isGerant ? (
                      <button onClick={() => toggleMisEnAvant(p)} className="text-amber-500 hover:text-amber-600">
                        {p.mis_en_avant ? <Star className="w-5 h-5 fill-current" /> : <StarOff className="w-5 h-5" />}
                      </button>
                    ) : (
                      p.mis_en_avant ? <Star className="w-5 h-5 text-amber-500 fill-current" /> : null
                    )}
                  </td>
                  <td className="py-3">
                    <span className={p.actif ? 'badge-success' : 'badge-gray'}>{p.actif ? 'Actif' : 'Inactif'}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && <Pagination page={page} lastPage={data.last_page} onPageChange={setPage} />}

      <CreateProduitModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); invalidate('produits'); }} />
    </div>
  );
}

function CreateProduitModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ nom: '', description: '', prix: '', url_produit: '', image_url: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api('produits', { method: 'POST', body: JSON.stringify({ ...form, prix: form.prix ? Number(form.prix) : null, actif: true }) });
      setForm({ nom: '', description: '', prix: '', url_produit: '', image_url: '' });
      onCreated();
    } catch {}
    setLoading(false);
  };

  return (
    <Modal open={open} onClose={onClose} title="Ajouter un produit">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nom *</label>
          <input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} className="input" required />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" rows={3} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Prix (€)</label>
          <input type="number" step="0.01" value={form.prix} onChange={(e) => setForm({ ...form, prix: e.target.value })} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">URL produit</label>
          <input value={form.url_produit} onChange={(e) => setForm({ ...form, url_produit: e.target.value })} className="input" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">URL image</label>
          <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input" />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Ajout…' : 'Ajouter'}</button>
        </div>
      </form>
    </Modal>
  );
}
