import { useState } from 'react';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import { Download, ShoppingBag } from 'lucide-react';

export default function ExportPage() {
  const [exporting, setExporting] = useState(false);
  const [msg, setMsg] = useState('');
  const apiUrl = import.meta.env.VITE_API_URL || '';

  const handleExportCsv = (type: string) => {
    window.open(`${apiUrl}/api/export/csv?type=${type}`, '_blank');
  };

  const handleExportShopify = async () => {
    setExporting(true);
    setMsg('');
    try {
      await api('export/shopify', { method: 'POST', body: JSON.stringify({}) });
      setMsg('Export Shopify lancé avec succès');
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : 'Erreur export');
    }
    setExporting(false);
  };

  return (
    <div>
      <PageHeader title="Export" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="card text-center space-y-4">
          <Download className="w-10 h-10 mx-auto text-primary" />
          <h3 className="font-semibold">Export Clientes CSV</h3>
          <p className="text-sm text-gray-500">Télécharger la liste des clientes au format CSV</p>
          <button onClick={() => handleExportCsv('clientes')} className="btn-primary w-full">Télécharger</button>
        </div>
        <div className="card text-center space-y-4">
          <Download className="w-10 h-10 mx-auto text-primary" />
          <h3 className="font-semibold">Export Séances CSV</h3>
          <p className="text-sm text-gray-500">Télécharger l'historique des séances</p>
          <button onClick={() => handleExportCsv('seances')} className="btn-primary w-full">Télécharger</button>
        </div>
        <div className="card text-center space-y-4">
          <ShoppingBag className="w-10 h-10 mx-auto text-accent" />
          <h3 className="font-semibold">Export Shopify</h3>
          <p className="text-sm text-gray-500">Envoyer les fiches clientes vers Shopify</p>
          <button onClick={handleExportShopify} disabled={exporting} className="btn-primary w-full bg-accent hover:bg-pink-600">
            {exporting ? 'Export…' : 'Envoyer vers Shopify'}
          </button>
          {msg && <p className="text-sm text-emerald-600">{msg}</p>}
        </div>
      </div>
    </div>
  );
}
