import React, { useState } from 'react';

import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonIcon,
  IonText,
  IonSpinner
} from '@ionic/react';

import {
  scanOutline
} from 'ionicons/icons';

import { login } from '../services/authService';

import Principal from './Principal';
import FaceLiveness from './FaceLiveness';

import './Home.css';

const Home: React.FC = () => {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const [usuario, setUsuario] =
    useState<string | null>(null);

  const [token, setToken] =
    useState<string | null>(null);

  const [mostrarLiveness, setMostrarLiveness] =
    useState(false);

  // Iniciar sesión
  const iniciarSesion = async () => {

    if (!email.trim() || !password) {
      setMensaje('Ingresa tu correo y contraseña');
      return;
    }

    setLoading(true);
    setMensaje('');

    try {

      const resultado = await login(
        email.trim(),
        password
      );

      // Validar el rol del usuario
      if (
        resultado.rol !== 'ADMINISTRADOR' &&
        resultado.rol !== 'CENSISTA'
      ) {
        throw new Error('Rol de usuario no autorizado');
      }

      // Validar el token JWT
      if (!resultado.token) {
        throw new Error('No se recibió el token de acceso');
      }

      setUsuario(resultado.nombre ?? 'Usuario');
      setToken(resultado.token);
      setPassword('');
      setMensaje('');

    } catch (error) {

      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el servidor'
      );

    } finally {

      setLoading(false);

    }
  };

  // Cerrar sesión
  const cerrarSesion = () => {

    setUsuario(null);
    setToken(null);
    setMostrarLiveness(false);
    setEmail('');
    setPassword('');
    setMensaje('');

  };

  // Pantalla de reconocimiento facial
  if (mostrarLiveness && usuario && token) {
    return (
      <FaceLiveness
        token={token}
        onVolver={() => {
          setMostrarLiveness(false);
        }}
      />
    );
  }

  // Pantalla principal
  if (usuario && token) {
    return (
      <Principal
        nombre={usuario}
        onReconocimiento={() => {
          setMostrarLiveness(true);
        }}
        onSalir={cerrarSesion}
      />
    );
  }

  // Pantalla de inicio de sesión
  return (
    <IonPage>

      <IonContent
        fullscreen
        className="login-content"
      >

        <div className="login-container">

          <div className="login-card">

            <IonIcon
              icon={scanOutline}
              className="login-icon"
            />

            <h1>Hola, de nuevo.</h1>

            <p>
              Inicia sesión para continuar.
            </p>

            <IonInput
              label="Correo electrónico"
              labelPlacement="stacked"
              type="email"
              fill="outline"
              placeholder="correo@ejemplo.com"
              value={email}
              disabled={loading}
              onIonInput={(e) => {
                setEmail(e.detail.value ?? '');
              }}
            />

            <IonInput
              label="Contraseña"
              labelPlacement="stacked"
              type="password"
              fill="outline"
              placeholder="Ingresa tu contraseña"
              value={password}
              disabled={loading}
              onIonInput={(e) => {
                setPassword(e.detail.value ?? '');
              }}
            />

            <IonButton
              expand="block"
              onClick={iniciarSesion}
              disabled={loading}
            >
              {loading
                ? <IonSpinner name="crescent" />
                : 'Iniciar sesión'}
            </IonButton>

            

            

            {mensaje && (
              <IonText color="danger">
                <p>{mensaje}</p>
              </IonText>
            )}

          </div>

        </div>

      </IonContent>

    </IonPage>
  );
};

export default Home;
