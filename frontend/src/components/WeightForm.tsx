import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { PesoResponse } from '../services/pesoApi';

interface WeightFormProps {
  onSave: (data: string, peso: number) => Promise<void>;
  onDelete: (data: string) => Promise<void>;
  onCancel: () => void;
  initialDate?: string;
  initialWeight?: number;
  isLoading?: boolean;
  dados?: PesoResponse[];
}

export const WeightForm: React.FC<WeightFormProps> = ({
  onSave,
  onDelete,
  onCancel,
  initialDate,
  initialWeight,
  isLoading = false,
  dados = [],
}) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    initialDate ? new Date(initialDate) : null
  );
  const [weight, setWeight] = useState<string>(initialWeight ? String(initialWeight).replace('.', ',') : '');
  const [error, setError] = useState<string>('');
  const [saving, setSaving] = useState(false);

  // Auto-fill weight when date is selected
  useEffect(() => {
    if (selectedDate && dados.length > 0) {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const foundRecord = dados.find((d) => d.data === dateStr);
      if (foundRecord) {
        setWeight(String(foundRecord.peso).replace('.', ','));
      }
    }
  }, [selectedDate, dados]);

  useEffect(() => {
    if (initialDate) {
      setSelectedDate(new Date(initialDate));
    }
    if (initialWeight) {
      setWeight(String(initialWeight).replace('.', ','));
    }
  }, [initialDate, initialWeight]);

  const validateForm = (): boolean => {
    setError('');

    if (!selectedDate) {
      setError('Selecione uma data');
      return false;
    }

    if (!weight.trim()) {
      setError('Informe o peso');
      return false;
    }

    // Convert comma to dot for parsing
    const pesoNumerico = parseFloat(weight.replace(',', '.'));

    if (isNaN(pesoNumerico)) {
      setError('Peso inválido. Use ponto ou vírgula como decimal');
      return false;
    }

    if (pesoNumerico <= 0 || pesoNumerico > 500) {
      setError('Peso deve estar entre 0 e 500 kg');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      const dataFormatada = selectedDate!.toISOString().split('T')[0];
      const pesoNumerico = parseFloat(weight.replace(',', '.'));

      await onSave(dataFormatada, pesoNumerico);

      // Clear form after successful save
      setSelectedDate(null);
      setWeight('');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar registro');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDate) {
      setError('Selecione uma data para deletar');
      return;
    }

    if (!window.confirm('Tem certeza que deseja deletar este registro?')) {
      return;
    }

    try {
      setSaving(true);
      const dataFormatada = selectedDate.toISOString().split('T')[0];
      await onDelete(dataFormatada);

      // Clear form after successful delete
      setSelectedDate(null);
      setWeight('');
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao deletar registro');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setSelectedDate(null);
    setWeight('');
    setError('');
  };

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Registro de Peso</h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Data *</label>
            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date)}
              dateFormat="dd/MM/yyyy"
              placeholderText="Selecione a data"
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={saving || isLoading}
              locale="pt-BR"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-sm font-medium text-gray-700 mb-1">Peso (kg) *</label>
            <input
              type="text"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              placeholder="Ex: 82,5"
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={saving || isLoading}
            />
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md shadow disabled:opacity-50"
            disabled={saving || isLoading}
          >
            Salvar
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-md shadow"
            disabled={saving || isLoading || !selectedDate}
          >
            Excluir
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold px-4 py-2 rounded-md shadow"
            disabled={saving || isLoading}
          >
            Limpar
          </button>
        </div>
      </form>
    </div>
  );
};
