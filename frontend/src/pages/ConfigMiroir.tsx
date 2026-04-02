import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import { ArrowLeft, Save } from 'lucide-react';
import type { Miroir, ConfigMiroir as ConfigType } from '@/lib/types';

export default function ConfigMiroir() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();
  const { data: miroir, isLoading } = useQuery({
    queryKey: ['miroir', id],
    queryFn: () => api<Miroir>(`miroirs/${id}`),
  });

  const [form, setForm] = useState({
    couleur_primaire: '#8b5cf6',
    couleur_fond: '#ffffff',
    typographie: 'Inter',
    fond_anime: false,
    theme_fond_anime: '',
    logo_url: '',
    volume: 50,
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (miroir?.config) {
      const c = miroir.config;
      setForm({
        couleur_primaire: c.couleur_primaire || '#8b5cf6',
        couleur_fond: c.couleur_fond || '#ffffff',
        typographie: c.typographie || 'Inter',
        fond_anime: c.fond_anime ?? false,
        theme_fond_anime: c.theme_fond_anime || '',
        logo_url: c.logo_url || '',
        volume: c.volume ?? 50,
      });
    }
  }, [miroir]);

  const handleSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      await api(`miroirs/${id}/config`, { method: 'PATCH', body: JSON.stringify(form) });
      qc.invalidateQueries({ queryKey: ['miroir', id] });
      setMsg('Configuration sauvegardée');
      setTimeout(() => setMsg(''), 3000);
    } catch {
      setMsg('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <div className="text-center py-12 text-gray-400">Chargement…</div>;

  return (
    <div>
      <Link to="/miroirs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-primary mb-4">
        <ArrowLeft className="w-4 h-4" /> Miroirs
      </Link>
      <PageHeader title={`Config — ${miroir?.nom}`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="card space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Couleur primaire</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.couleur_primaire} onChange={(e) => setForm({ ...form, couleur_primaire: e.target.value })} className="w-10 h-10 rounded cursor-pointer border-0" />
                <input value={form.couleur_primaire} onChange={(e) => setForm({ ...form, couleur_primaire: e.target.value })} className="input font-mono" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Couleur de fond</label>
              <div className="flex items-center gap-2">
                <input type="color" value={form.couleur_fond} onChange={(e) => setForm({ ...form, couleur_fond: e.target.value })} className="w-10 h-10 rounded cursor-pointer border-0" />
                <input value={form.couleur_fond} onChange={(e) => setForm({ ...form, couleur_fond: e.target.value })} className="input font-mono" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Typographie</label>
            <select value={form.typographie} onChange={(e) => setForm({ ...form, typographie: e.target.value })} className="input">
              {['Inter', 'Roboto', 'Poppins', 'Montserrat', 'Playfair Display', 'Lora'].map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="fond_anime" checked={form.fond_anime} onChange={(e) => setForm({ ...form, fond_anime: e.target.checked })} className="rounded" />
            <label htmlFor="fond_anime" className="text-sm font-medium">Fond animé</label>
          </div>

          {form.fond_anime && (
            <div>
              <label className="block text-sm font-medium mb-1">Thème fond animé</label>
              <input value={form.theme_fond_anime} onChange={(e) => setForm({ ...form, theme_fond_anime: e.target.value })} className="input" placeholder="particles, gradient, waves…" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">URL du logo</label>
            <input value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} className="input" placeholder="https://…" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Volume : {form.volume}%</label>
            <input type="range" min={0} max={100} value={form.volume} onChange={(e) => setForm({ ...form, volume: Number(e.target.value) })} className="w-full" />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              <Save className="w-4 h-4" /> {saving ? 'Sauvegarde…' : 'Sauvegarder'}
            </button>
            {msg && <span className="text-sm text-emerald-600">{msg}</span>}
          </div>
        </div>

        {/* Preview */}
        <div className="card">
          <h3 className="font-semibold mb-4">Prévisualisation</h3>
          <div
            className="rounded-xl p-8 flex flex-col items-center justify-center min-h-[300px] transition-all"
            style={{ backgroundColor: form.couleur_fond, fontFamily: form.typographie }}
          >
            {form.logo_url && <img src={form.logo_url} alt="Logo" className="max-h-16 mb-6" />}
            <h2 className="text-2xl font-bold mb-2" style={{ color: form.couleur_primaire }}>Bienvenue</h2>
            <p className="text-sm opacity-60" style={{ color: form.couleur_primaire }}>
              Découvrez votre diagnostic beauté
            </p>
            <button className="mt-6 px-6 py-2 rounded-full text-white text-sm font-medium" style={{ backgroundColor: form.couleur_primaire }}>
              Commencer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
