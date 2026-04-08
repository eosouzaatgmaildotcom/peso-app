import React from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { useAuth } from '../contexts/AuthContext';

interface GoogleCredentialResponse {
  credential?: string;
}

interface DecodedToken {
  sub: string;
  name: string;
  email: string;
  picture: string;
}

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [error, setError] = React.useState<string>('');

  const handleLoginSuccess = (credentialResponse: GoogleCredentialResponse) => {
    try {
      if (!credentialResponse.credential) {
        setError('Falha na autenticação. Tente novamente.');
        return;
      }

      const decoded = jwtDecode<DecodedToken>(credentialResponse.credential);
      
      const user = {
        id: decoded.sub,
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture,
      };

      login(user, credentialResponse.credential);
    } catch (err) {
      console.error('Erro ao decodificar token:', err);
      setError('Erro ao fazer login. Tente novamente.');
    }
  };

  const handleLoginError = () => {
    setError('Falha ao fazer login com Google. Tente novamente.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Controle de Peso</h1>
          <p className="text-gray-600">Acompanhe sua evolução de peso com facilidade</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-center mb-8">
          <GoogleLogin
            onSuccess={handleLoginSuccess}
            onError={handleLoginError}
            text="signin_with"
            theme="filled_blue"
            size="large"
          />
        </div>

        <div className="text-center text-sm text-gray-600">
          <p>Faça login com sua conta Google para continuar</p>
        </div>
      </div>
    </div>
  );
};
