import { useState, useEffect, useRef } from 'react';
import { useDashboardStats } from '@/lib/hooks';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import StatusBadge from '@/components/StatusBadge';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Users, Activity, Monitor, AlertTriangle, ChevronDown, FlaskConical, Loader2 } from 'lucide-react';

// Theme-based palette
const THEME = {
  primary: '#d4a38e',
  primaryLight: '#e8c9b5',
  primaryDark: '#c5907b',
  primaryDeeper: '#a67b66',
  accent: '#c5907b',
  success: '#10b981',
  danger: '#ef4444',
};
const COLORS = [THEME.primary, THEME.primaryDark, THEME.primaryDeeper, THEME.primaryLight, THEME.accent, THEME.success];
const GENDER_COLORS: Record<string, string> = { F: THEME.primary, M: THEME.primaryDeeper, 'Non précisé': THEME.primaryLight };

function KpiCard({ icon: Icon, label, value, color }: { icon: typeof Users; label: string; value: string | number; color: string }) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm text-gray-500">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data: stats } = useDashboardStats();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      clearInterval(timerRef.current);
      timerRef.current = undefined;
      setCountdown(null);
      setTestMsg({ ok: true, text: 'Webhook envoy\u00e9 !' });
      return;
    }
  }, [countdown]);

  useEffect(() => () => { clearInterval(timerRef.current); }, []);

  // Gender label mapping
  const genderLabels: Record<string, string> = { F: 'Femme', M: 'Homme', 'Non précisé': 'Non précisé' };
  const genderData = (stats?.gender_distribution || []).map((g) => ({
    ...g,
    label: genderLabels[g.sexe] || g.sexe,
    fill: GENDER_COLORS[g.sexe] || '#6366f1',
  }));

  // Weekly bar chart from backend data
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    const count = stats?.weekly_seances?.[key] ?? 0;
    return { label, count };
  });

  const offlineMiroirs = stats?.offline_miroirs || [];

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Toutes les boutiques" />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <KpiCard icon={Users} label="Total clients" value={stats?.total_clients ?? 0} color="bg-primary" />
        <KpiCard icon={Activity} label="Séances aujourd'hui" value={stats?.seances_today ?? 0} color="bg-accent" />
        <KpiCard icon={Monitor} label="Miroirs en ligne" value={`${stats?.miroirs_online ?? 0}/${stats?.miroirs_total ?? 0}`} color="bg-success" />
        <KpiCard icon={AlertTriangle} label="Alertes" value={offlineMiroirs.length} color={offlineMiroirs.length > 0 ? 'bg-danger' : 'bg-gray-400'} />
      </div>

      {/* Miroirs offline alert – accordion */}
      {offlineMiroirs.length > 0 && (
        <div className="card border-amber-200 bg-amber-50 mb-6">
          <button
            onClick={() => setAlertsOpen(!alertsOpen)}
            className="w-full flex items-center justify-between"
          >
            <h3 className="font-semibold text-amber-800 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Miroirs hors ligne ({offlineMiroirs.length})
            </h3>
            <ChevronDown className={`w-5 h-5 text-amber-600 transition-transform ${alertsOpen ? 'rotate-180' : ''}`} />
          </button>
          {alertsOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {offlineMiroirs.map((m) => (
                <div key={m.id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                  <div>
                    <div className="font-medium text-sm">{m.nom}</div>
                    <div className="text-xs text-gray-500">{m.adresse_mac}</div>
                  </div>
                  <StatusBadge online={false} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


        {/* Bar chart – Clients par boutique */}
        <div className="card">
          <h3 className="font-semibold mb-4">Clients par boutique</h3>
          {stats?.clients_per_boutique && stats.clients_per_boutique.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.clients_per_boutique}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="nom" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Clients" fill={THEME.primaryDark} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
              Pas encore de données
            </div>
          )}
        </div>

        {/* Bar chart – séances semaine */}
        <div className="card">
          <h3 className="font-semibold mb-4">Séances — 7 derniers jours</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill={THEME.primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart – Âge des clients */}
        <div className="card">
          <h3 className="font-semibold mb-4">Répartition par âge</h3>
          {stats?.age_distribution && stats.age_distribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.age_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="tranche" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Clients" fill={THEME.primaryDeeper} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
              Pas encore de données d'âge
            </div>
          )}
        </div>

        {/* Pie chart – Sexe des clients */}
        <div className="card">
          <h3 className="font-semibold mb-4">Répartition par sexe</h3>
          {genderData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={genderData} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={80} label>
                  {genderData.map((g, i) => (
                    <Cell key={i} fill={g.fill} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-gray-400 text-sm">
              Pas encore de données
            </div>
          )}
        </div>

      </div>

      {/* Test séance webhook */}
      <div className="card mt-6">
        <h3 className="font-semibold mb-2 flex items-center gap-2"><FlaskConical className="w-4 h-4" /> Test webhook séance</h3>
        <p className="text-sm text-gray-500 mb-3">Crée une séance test pour thomas.mazeau@icloud.com. Si le QR n'est pas scanné dans 1 min, le webhook nocodeur sera déclenché.</p>
        <div className="flex items-center gap-3">
          <button
            disabled={testLoading}
            onClick={async () => {
              setTestLoading(true);
              setTestMsg(null);
              try {
                const res = await api<{ message: string }>('seances/test', { method: 'POST' });
                setTestMsg({ ok: true, text: res.message });
                setCountdown(60);
                clearInterval(timerRef.current);
                timerRef.current = setInterval(() => setCountdown(prev => prev !== null ? prev - 1 : null), 1000);
              } catch (e: any) {
                setTestMsg({ ok: false, text: e.message || 'Erreur' });
              } finally {
                setTestLoading(false);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white transition-colors"
            style={{ backgroundColor: 'var(--color-primary-dark)' }}
          >
            {testLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FlaskConical className="w-4 h-4" />}
            Lancer séance test
          </button>
          {testMsg && (
            <span className={`text-sm ${testMsg.ok ? 'text-green-600' : 'text-red-600'}`}>{testMsg.text}</span>
          )}
          {countdown !== null && countdown > 0 && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium tabular-nums" style={{ color: 'var(--color-primary-deeper)' }}>
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: 'var(--color-primary)' }} /><span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: 'var(--color-primary-deeper)' }} /></span>
              Webhook dans {countdown}s
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
