import React, { useState } from 'react';

interface CSVImportProps {
  onImport: (file: File) => Promise<void>;
  isLoading?: boolean;
}

export const CSVImport: React.FC<CSVImportProps> = ({ onImport, isLoading = false }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
      setMessage(null);
    } else {
      setMessage({ type: 'error', text: 'Selecione um arquivo CSV válido' });
      setSelectedFile(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) {
      setMessage({ type: 'error', text: 'Selecione um arquivo' });
      return;
    }

    try {
      setImporting(true);
      await onImport(selectedFile);
      setMessage({ type: 'success', text: 'Arquivo importado com sucesso!' });
      setSelectedFile(null);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao importar arquivo',
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Importar CSV</h3>

      <div className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={importing || isLoading}
            className="hidden"
            id="csv-input"
          />
          <label
            htmlFor="csv-input"
            className="cursor-pointer text-gray-600 hover:text-blue-500 transition-colors"
          >
            <div className="text-4xl mb-2">📁</div>
            <p>Clique para selecionar ou arraste um arquivo CSV</p>
            <p className="text-xs text-gray-500 mt-1">
              Formato esperado: data (YYYY-MM-DD), peso (número)
            </p>
          </label>
        </div>

        {selectedFile && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-sm text-gray-700">
              Arquivo selecionado: <strong>{selectedFile.name}</strong>
            </p>
          </div>
        )}

        {message && (
          <div
            className={`p-3 rounded-md text-sm ${
              message.type === 'success'
                ? 'bg-green-100 border border-green-400 text-green-700'
                : 'bg-red-100 border border-red-400 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          onClick={handleImport}
          disabled={!selectedFile || importing || isLoading}
          className="w-full px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 disabled:bg-gray-400 transition-colors font-medium"
        >
          {importing ? 'Importando...' : 'Importar'}
        </button>
      </div>
    </div>
  );
};
