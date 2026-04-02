import { useState, useCallback } from 'react';
import { useMedias, useInvalidate } from '@/lib/hooks';
import { api } from '@/lib/api';
import PageHeader from '@/components/PageHeader';
import { Upload, Trash2, GripVertical, Image, Video } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import type { Media } from '@/lib/types';

export default function Mediatheque() {
  const { data: medias, isLoading } = useMedias();
  const invalidate = useInvalidate();
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append('fichier', file);
      fd.append('type', file.type.startsWith('video') ? 'video' : 'image');
      await api('medias', { method: 'POST', body: fd });
    }
    setUploading(false);
    invalidate('medias');
    e.target.value = '';
  };

  const handleDelete = async (m: Media) => {
    if (!confirm(`Supprimer "${m.nom_affichage}" ?`)) return;
    await api(`medias/${m.id}`, { method: 'DELETE' });
    invalidate('medias');
  };

  const handleToggle = async (m: Media) => {
    await api(`medias/${m.id}`, { method: 'PUT', body: JSON.stringify({ actif: !m.actif }) });
    invalidate('medias');
  };

  const handleDragEnd = useCallback(async (result: DropResult) => {
    if (!result.destination || !medias) return;
    const items = Array.from(medias);
    const [moved] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, moved);
    await api('medias/reorder', { method: 'PATCH', body: JSON.stringify({ ids: items.map((m) => m.id) }) });
    invalidate('medias');
  }, [medias, invalidate]);

  const apiUrl = import.meta.env.VITE_API_URL || '';

  return (
    <div>
      <PageHeader
        title="Médiathèque"
        subtitle={`${medias?.length ?? 0} médias`}
        actions={
          <label className={`btn-primary cursor-pointer ${uploading ? 'opacity-50' : ''}`}>
            <Upload className="w-4 h-4" /> {uploading ? 'Upload…' : 'Ajouter'}
            <input type="file" multiple accept="image/*,video/*" onChange={handleUpload} className="hidden" />
          </label>
        }
      />

      {isLoading ? (
        <div className="text-center py-12 text-gray-400">Chargement…</div>
      ) : !medias?.length ? (
        <div className="card text-center py-16 text-gray-400">
          <Image className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Aucun média. Uploadez des images ou vidéos.</p>
        </div>
      ) : (
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="medias">
            {(provided) => (
              <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
                {medias.map((m: Media, i: number) => (
                  <Draggable key={m.id} draggableId={m.id} index={i}>
                    {(prov, snap) => (
                      <div
                        ref={prov.innerRef}
                        {...prov.draggableProps}
                        className={`card flex items-center gap-4 !p-3 ${snap.isDragging ? 'shadow-lg' : ''}`}
                      >
                        <div {...prov.dragHandleProps} className="text-gray-300 cursor-grab">
                          <GripVertical className="w-5 h-5" />
                        </div>
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          {m.type === 'image' ? (
                            <img src={`${apiUrl}/storage/${m.chemin_fichier}`} alt={m.nom_affichage} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center"><Video className="w-6 h-6 text-gray-400" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-sm truncate">{m.nom_affichage}</div>
                          <div className="text-xs text-gray-500">{m.type} — ordre {m.ordre_affichage}</div>
                        </div>
                        <button onClick={() => handleToggle(m)} className={`badge cursor-pointer ${m.actif ? 'badge-success' : 'badge-gray'}`}>
                          {m.actif ? 'Actif' : 'Inactif'}
                        </button>
                        <button onClick={() => handleDelete(m)} className="p-2 text-gray-400 hover:text-danger">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}
    </div>
  );
}
