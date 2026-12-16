import React, { useCallback, useEffect, useState } from 'react';
import { Attachment, filesApi } from '../services/api';

interface TaskFilesProps {
  taskId: number;
  /** Admins and the person responsible for the task. */
  canUpload: boolean;
  userId?: number;
  isAdmin: boolean;
}

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = '.jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv';

const TaskFiles: React.FC<TaskFilesProps> = ({ taskId, canUpload, userId, isAdmin }) => {
  const [files, setFiles] = useState<Attachment[]>([]);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await filesApi.listByTask(taskId);
      setFiles(response.data);
    } catch (err) {
      setError((err as Error).message);
    }
  }, [taskId]);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    setError('');
    if (file.size > MAX_BYTES) {
      setError('O arquivo passa do limite de 10 MB.');
      input.value = '';
      return;
    }

    setIsUploading(true);
    try {
      await filesApi.upload(taskId, file);
      await load();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsUploading(false);
      input.value = '';
    }
  };

  const download = async (file: Attachment) => {
    setError('');
    try {
      const url = URL.createObjectURL(await filesApi.download(file.id));
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const remove = async (file: Attachment) => {
    if (!window.confirm(`Excluir o anexo "${file.name}"?`)) return;

    setError('');
    try {
      await filesApi.delete(file.id);
      await load();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return (
    <div className="modal-section">
      <h3>📎 Anexos</h3>

      {error && <p className="section-error" role="alert">{error}</p>}

      {files.length === 0 ? (
        <p className="section-hint">Nenhum anexo</p>
      ) : (
        <ul className="file-list">
          {files.map((file) => (
            <li key={file.id}>
              <button type="button" className="file-name" onClick={() => download(file)} title="Baixar">
                {file.name}
              </button>
              {(isAdmin || file.userId === userId) && (
                <button type="button" className="delete-comment" onClick={() => remove(file)}>
                  Excluir
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canUpload && (
        <label className="file-upload">
          <span>{isUploading ? 'Enviando...' : '+ Anexar arquivo'}</span>
          <input type="file" accept={ACCEPT} onChange={upload} disabled={isUploading} />
        </label>
      )}

      <p className="section-hint">
        Imagem, PDF, Word, Excel, TXT ou CSV, até 10 MB. Na demo gratuita os anexos somem quando o
        servidor reinicia.
      </p>
    </div>
  );
};

export default TaskFiles;
