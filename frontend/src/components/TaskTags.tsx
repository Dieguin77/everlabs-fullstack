import React, { useCallback, useEffect, useState } from 'react';
import { Tag, tagsApi } from '../services/api';

interface TaskTagsProps {
  taskId: number;
  /** Admins and the person responsible for the task. */
  canEdit: boolean;
  /** Only admins create new tags. */
  isAdmin: boolean;
}

const TaskTags: React.FC<TaskTagsProps> = ({ taskId, canEdit, isAdmin }) => {
  const [tags, setTags] = useState<Tag[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [mine, all] = await Promise.all([tagsApi.listByTask(taskId), tagsApi.list()]);
      setTags(mine.data);
      setAllTags(all.data);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (action: () => Promise<unknown>) => {
    setError('');
    setIsBusy(true);
    try {
      await action();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      await load();
      setIsBusy(false);
    }
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;

    run(async () => {
      const existing = allTags.find((tag) => tag.name.toLowerCase() === name.toLowerCase());
      const id = existing ? existing.id : (await tagsApi.create(name)).data.id;
      await tagsApi.addToTask(taskId, id);
      setNewName('');
    });
  };

  const available = allTags.filter((tag) => !tags.some((mine) => mine.id === tag.id));

  return (
    <div className="modal-section">
      <h3>🏷️ Etiquetas</h3>

      {error && <p className="section-error" role="alert">{error}</p>}

      <div className="tag-list">
        {tags.length === 0 && <span className="section-hint">Nenhuma etiqueta</span>}
        {tags.map((tag) => (
          <span key={tag.id} className="tag-chip">
            {tag.name}
            {canEdit && (
              <button
                type="button"
                onClick={() => run(() => tagsApi.removeFromTask(taskId, tag.id))}
                disabled={isBusy}
                aria-label={`Remover a etiqueta ${tag.name}`}
              >
                ×
              </button>
            )}
          </span>
        ))}
      </div>

      {canEdit && (
        <div className="tag-actions">
          {available.length > 0 && (
            <select
              value=""
              onChange={(e) => {
                const tagId = Number(e.target.value);
                if (tagId) run(() => tagsApi.addToTask(taskId, tagId));
              }}
              disabled={isBusy}
              aria-label="Adicionar uma etiqueta existente"
            >
              <option value="">Adicionar etiqueta...</option>
              {available.map((tag) => (
                <option key={tag.id} value={tag.id}>{tag.name}</option>
              ))}
            </select>
          )}

          {isAdmin && (
            <form onSubmit={create}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nova etiqueta"
                maxLength={40}
                aria-label="Nome da nova etiqueta"
              />
              <button type="submit" disabled={isBusy || !newName.trim()}>Criar</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskTags;
