import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface DateRangeFilterProps {
  dataInicio: Date | null;
  dataFim: Date | null;
  onFilterChange: (dataInicio: Date | null, dataFim: Date | null) => void;
}

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  dataInicio,
  dataFim,
  onFilterChange,
}) => {
  const handleInicioChange = (date: Date | null) => {
    onFilterChange(date, dataFim);
  };

  const handleFimChange = (date: Date | null) => {
    onFilterChange(dataInicio, date);
  };

  const handleLimparFiltros = () => {
    onFilterChange(null, null);
  };

  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Filtro de Data</h3>
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Data Início</label>
          <DatePicker
            selected={dataInicio}
            onChange={handleInicioChange}
            dateFormat="dd/MM/yyyy"
            placeholderText="Selecione a data inicial"
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxDate={dataFim || undefined}
            locale="pt-BR"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-sm font-medium text-gray-700 mb-1">Data Fim</label>
          <DatePicker
            selected={dataFim}
            onChange={handleFimChange}
            dateFormat="dd/MM/yyyy"
            placeholderText="Selecione a data final"
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            minDate={dataInicio || undefined}
            locale="pt-BR"
          />
        </div>

        <button
          onClick={handleLimparFiltros}
          className="px-4 py-2 bg-gray-300 text-gray-800 rounded-md hover:bg-gray-400 transition-colors font-medium"
        >
          Limpar Filtros
        </button>

        {dataInicio && (
          <span className="text-sm text-gray-600">
            De {dataInicio.toLocaleDateString('pt-BR')}
            {dataFim && ` até ${dataFim.toLocaleDateString('pt-BR')}`}
          </span>
        )}
      </div>
    </div>
  );
};
