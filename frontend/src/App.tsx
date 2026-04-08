import React, { useState, useEffect } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { pesoApi, PesoResponse } from './services/pesoApi';
import { WeightForm } from './components/WeightForm';
import { Grafico } from './components/Grafico';
import { DateRangeFilter } from './components/DateRangeFilter';
import { CSVImport } from './components/CSVImport';
import { UserProfileButton } from './components/UserProfileButton';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';

type TipoAjuste = 'nenhum' | 'linear' | 'quadratica' | 'cubica' | 'arima' | 'prophet';

const Dashboard = () => {
  const { user } = useAuth();
  // Initialize with last 6 months
  const getDefaultDateRange = () => {
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    return { inicio: sixMonthsAgo, fim: today };
  };

  const defaultRange = getDefaultDateRange();

  const [dados, setDados] = useState<PesoResponse[]>([]);
  const [filteredDados, setFilteredDados] = useState<PesoResponse[]>([]);
  const [tipoAjuste, setTipoAjuste] = useState<TipoAjuste>('nenhum');
  const [dataInicio, setDataInicio] = useState<Date | null>(defaultRange.inicio);
  const [dataFim, setDataFim] = useState<Date | null>(defaultRange.fim);
  const [loading, setLoading] = useState(true);
  const [selectedData, setSelectedData] = useState<string | undefined>();
  const [selectedPeso, setSelectedPeso] = useState<number | undefined>();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'import'>('dashboard');

  // Load data on mount and when filters change
  useEffect(() => {
    loadData();
  }, [dataInicio, dataFim]);

  // Filter data when filters change
  useEffect(() => {
    let filtered = [...dados];

    if (dataInicio) {
      const ini = dataInicio.toISOString().split('T')[0];
      filtered = filtered.filter((d) => d.data >= ini);
    }

    if (dataFim) {
      const fim = dataFim.toISOString().split('T')[0];
      filtered = filtered.filter((d) => d.data <= fim);
    }

    filtered.sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime());
    setFilteredDados(filtered);
  }, [dados]);

  const loadData = async () => {
    try {
      setLoading(true);
      const dataInStr = dataInicio ? dataInicio.toISOString().split('T')[0] : undefined;
      const dataFimStr = dataFim ? dataFim.toISOString().split('T')[0] : undefined;

      const response = await pesoApi.getDados(dataInStr, dataFimStr);
      setDados(response);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRegistro = async (data: string, peso: number) => {
    try {
      await pesoApi.salvarRegistro(data, peso);
      await loadData();
      setSelectedData(undefined);
      setSelectedPeso(undefined);
    } catch (error) {
      throw error;
    }
  };

  const handleDeleteRegistro = async (data: string) => {
    try {
      await pesoApi.deletarRegistro(data);
      await loadData();
      setSelectedData(undefined);
      setSelectedPeso(undefined);
    } catch (error) {
      throw error;
    }
  };

  const handleClickPonto = (data: string, peso: number) => {
    setSelectedData(data);
    setSelectedPeso(peso);
    setActiveTab('dashboard');
  };

  const handleFilterChange = (inicio: Date | null, fim: Date | null) => {
    setDataInicio(inicio);
    setDataFim(fim);
  };

  const handleImportCSV = async (file: File) => {
    try {
      // Check if there's existing data
      if (dados.length > 0) {
        const confirmDelete = window.confirm(
          `Você tem ${dados.length} registro(s) existente(s).\n\n` +
          `Deseja deletar todos os registros e importar os novos dados?\n\n` +
          `Esta ação não pode ser desfeita.`
        );

        if (!confirmDelete) {
          return; // User cancelled
        }

        // Delete all existing records
        setLoading(true);
        for (const record of dados) {
          await pesoApi.deletarRegistro(record.data);
        }
      }

      // Import CSV
      const result = await pesoApi.importarCSV(file);
      alert(`${result.importados} registros importados com sucesso!`);
      await loadData();
    } catch (error) {
      throw error;
    }
  };

  const handleCancelForm = () => {
    setSelectedData(undefined);
    setSelectedPeso(undefined);
  };

  const handleExportCSV = () => {
    if (dados.length === 0) {
      alert('Nenhum dado para exportar');
      return;
    }

    // Create CSV content with semicolon separator (since comma is used for decimals)
    const csvContent = dados
      .map((record) => `${record.data};${record.peso.toString().replace('.', ',')}`)
      .join('\n');

    // Create a Blob with the CSV content
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create a temporary link element
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // Generate filename with current date
    const today = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `peso_data_${today}.csv`);
    link.style.visibility = 'hidden';
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Show success message
    alert(`Dados exportados com sucesso! (${dados.length} registros)`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-start mb-2">
            <h1 className="text-3xl font-bold">Controle de Peso</h1>
            <UserProfileButton />
          </div>
          <p className="text-blue-100">Acompanhe sua evolução de peso</p>
        </div>
      </header>

      {/* Welcome Message */}
      <div className="bg-blue-50 border-b border-blue-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <p className="text-gray-700">
            <span className="font-semibold text-blue-700">Bem-vindo, {user?.name}!</span> Acompanhe seu peso aqui.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('import')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'import'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-800 hover:bg-gray-100 border border-gray-300'
            }`}
          >
            Importar CSV
          </button>
        </div>

        {activeTab === 'dashboard' ? (
          <>
            {/* Filters */}
            <DateRangeFilter
              dataInicio={dataInicio}
              dataFim={dataFim}
              onFilterChange={handleFilterChange}
            />

            <div className="grid grid-cols-3 gap-6 items-stretch">
              {/* Left Column - Form */}
              <div className="col-span-1 h-full">
                <WeightForm
                  onSave={handleSaveRegistro}
                  onDelete={handleDeleteRegistro}
                  onCancel={handleCancelForm}
                  initialDate={selectedData}
                  initialWeight={selectedPeso}
                  isLoading={loading}
                  dados={dados}
                />

                {/* Curve Fitting Options */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Tipo de Ajuste</h3>
                  <select
                    value={tipoAjuste}
                    onChange={(e) => setTipoAjuste(e.target.value as TipoAjuste)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="nenhum">Nenhum</option>
                    <option value="linear">Linear</option>
                    <option value="quadratica">Quadrática</option>
                    <option value="cubica">Cúbica</option>
                    <option value="arima">ARIMA</option>
                    <option value="prophet">Prophet</option>
                  </select>
                </div>

                {/* Statistics */}
                {filteredDados.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6 mt-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Estatísticas</h3>
                    <table className="w-full text-sm">
                      <tbody>
                        <tr className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-700 font-medium">Total</td>
                          <td className="px-4 py-2 text-gray-900 font-semibold">{filteredDados.length} registros</td>
                        </tr>
                        <tr className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-700 font-medium">Mínimo</td>
                          <td className="px-4 py-2 text-gray-900 font-semibold">
                            {(Math.min(...filteredDados.map((d) => d.peso))).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-700 font-medium">Máximo</td>
                          <td className="px-4 py-2 text-gray-900 font-semibold">
                            {(Math.max(...filteredDados.map((d) => d.peso))).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                          </td>
                        </tr>
                        <tr className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-gray-700 font-medium">Média</td>
                          <td className="px-4 py-2 text-gray-900 font-semibold">
                            {(
                              filteredDados.reduce((sum, d) => sum + d.peso, 0) / filteredDados.length
                            ).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} kg
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Right Column - Graph */}
              <div className="col-span-2 h-full">
                {loading ? (
                  <div className="flex items-center justify-center h-full bg-white rounded-lg shadow">
                    <div className="text-gray-500">Carregando dados...</div>
                  </div>
                ) : (
                  <Grafico
                    dados={filteredDados}
                    tipoAjuste={tipoAjuste}
                    onClickPonto={handleClickPonto}
                  />
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Import Tab */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <CSVImport onImport={handleImportCSV} isLoading={loading} />
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Formato do CSV</h3>
                <p className="text-sm text-gray-700 mb-4">
                  O arquivo CSV deve conter duas colunas separadas por ponto e vírgula (;):
                </p>
                <div className="bg-gray-100 p-4 rounded-md text-sm font-mono text-gray-800">
                  <p>2024-01-15;82,5</p>
                  <p>2024-01-16;82,3</p>
                  <p>2024-01-17;82,1</p>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Data: YYYY-MM-DD | Separador: ; (ponto e vírgula) | Peso: com vírgula (82,5)
                </p>
                
                {/* Export Button */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <button
                    onClick={handleExportCSV}
                    disabled={loading || dados.length === 0}
                    className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-2 px-4 rounded-md shadow transition-colors"
                  >
                    📥 Exportar Dados em CSV
                  </button>
                  <p className="text-xs text-gray-500 mt-2">
                    Exporta {dados.length} registro(s) para download
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID || ''}>
      {isAuthenticated ? <Dashboard /> : <LoginPage />}
    </GoogleOAuthProvider>
  );
}

export default function AppWithAuth() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}
