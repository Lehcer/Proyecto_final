import React, { useState } from 'react';

import {
  IonPage,
  IonContent,
  IonButton,
  IonSpinner,
  IonIcon
} from '@ionic/react';

import {
  cameraOutline,
  scanOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  arrowBackOutline,
  refreshOutline
} from 'ionicons/icons';

import {
  Camera,
  CameraResultType,
  CameraSource,
  CameraDirection
} from '@capacitor/camera';

import {
  FaceLivenessDetectorCore
} from '@aws-amplify/ui-react-liveness';

import '@aws-amplify/ui-react/styles.css';
import './FaceLiveness.css';

import {
  crearSesion,
  obtenerCredenciales,
  obtenerResultado,
  compararRostros,
  type LivenessCredentials,
  type LivenessResult,
  type ComparisonResult
} from '../services/livenessService';

interface Props {
  token: string;
  onVolver: () => void;
}

const FaceLiveness: React.FC<Props> = ({
  token,
  onVolver
}) => {

  const [fotoBase, setFotoBase] = useState('');

  const [sessionId, setSessionId] = useState('');

  const [credenciales, setCredenciales] =
    useState<LivenessCredentials | null>(null);

  const [resultado, setResultado] =
    useState<LivenessResult | null>(null);

  const [comparacion, setComparacion] =
    useState<ComparisonResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const vidaAprobada =
    resultado?.status === 'SUCCEEDED' &&
    typeof resultado.confidence === 'number' &&
    resultado.confidence >= 90;

  // Capturar fotografia de referencia

  const tomarFoto = async () => {

    setMensaje('');
    setLoading(true);

    try {

      const photo = await Camera.getPhoto({
        quality: 70,
        width: 720,
        height: 720,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: CameraSource.Camera,
        direction: CameraDirection.Front,
        saveToGallery: false,
        correctOrientation: true
      });

      if (!photo.base64String) {
        throw new Error('No se obtuvo la fotografia');
      }

      if (photo.base64String.length > 1000000) {
        throw new Error('La fotografia es demasiado grande');
      }

      setFotoBase(
        `data:image/${photo.format};base64,${photo.base64String}`
      );

      setResultado(null);
      setComparacion(null);

    } catch (error) {

      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo capturar la fotografia'
      );

    } finally {
      setLoading(false);
    }
  };

  // Iniciar Face Liveness

  const iniciar = async () => {

    if (!fotoBase) {
      setMensaje('Primero debes capturar una fotografia');
      return;
    }

    setLoading(true);
    setMensaje('');
    setResultado(null);
    setComparacion(null);
    setSessionId('');
    setCredenciales(null);

    try {

      const credentials = await obtenerCredenciales(token);
      const session = await crearSesion(token);

      setCredenciales(credentials);
      setSessionId(session.sessionId);

    } catch (error) {

      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar la verificacion'
      );

    } finally {
      setLoading(false);
    }
  };

  // Consultar resultado y comparar rostros

  const finalizar = async () => {

    setLoading(true);
    setMensaje('');

    try {

      const data = await obtenerResultado(
        token,
        sessionId
      );

      setResultado(data);

      if (
        data.status !== 'SUCCEEDED' ||
        typeof data.confidence !== 'number' ||
        data.confidence < 90
      ) {
        setMensaje('La prueba de vida no fue aprobada');
        return;
      }

      const comparison = await compararRostros(
        token,
        sessionId,
        fotoBase
      );

      setComparacion(comparison);

    } catch (error) {

      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo completar la comparacion'
      );

    } finally {

      setSessionId('');
      setCredenciales(null);
      setLoading(false);
    }
  };

  const reiniciar = () => {

    setFotoBase('');
    setResultado(null);
    setComparacion(null);
    setSessionId('');
    setCredenciales(null);
    setMensaje('');
  };

  return (

    <IonPage>

      <IonContent className="biometric-content">

        <main className="biometric-container">

          <IonButton
            fill="clear"
            disabled={loading || Boolean(sessionId)}
            onClick={onVolver}
          >
            <IonIcon
              slot="start"
              icon={arrowBackOutline}
            />
            Volver
          </IonButton>

          <header className="biometric-header">

            <div className="biometric-logo">
              <IonIcon icon={shieldCheckmarkOutline} />
            </div>

            

            <h1>Validación facial</h1>

            <p>
              Completa la prueba de vida y la
              comparación facial.
            </p>

          </header>

          {!sessionId && (

            <>

              <section className="biometric-card">

                <div className="biometric-card-title">

                  <div className="biometric-step">01</div>

                  <div>
                    <h2>Fotografía de referencia</h2>
                    <p>Captura una imagen de tu rostro.</p>
                  </div>

                </div>

                <div className="biometric-photo">

                  {fotoBase ? (

                    <img
                      src={fotoBase}
                      alt="Fotografia de referencia"
                    />

                  ) : (

                    <div className="biometric-placeholder">
                      <IonIcon icon={cameraOutline} />
                      <span>Sin fotografía</span>
                    </div>

                  )}

                </div>

                <IonButton
                  expand="block"
                  fill={fotoBase ? 'outline' : 'solid'}
                  disabled={loading}
                  onClick={tomarFoto}
                >
                  <IonIcon
                    slot="start"
                    icon={cameraOutline}
                  />

                  {fotoBase
                    ? 'Cambiar fotografía'
                    : 'Tomar fotografía'}

                </IonButton>

              </section>

              <section className="biometric-card">

                <div className="biometric-card-title">

                  <div className="biometric-step">02</div>

                  <div>
                    <h2>Verificación facial</h2>
                    <p>Comprueba tu rostro en tiempo real.</p>
                  </div>

                </div>

                <IonButton
                  expand="block"
                  disabled={!fotoBase || loading}
                  onClick={iniciar}
                >

                  <IonIcon
                    slot="start"
                    icon={scanOutline}
                  />

                  {resultado
                    ? 'Realizar otra verificación'
                    : 'Iniciar verificación'}

                </IonButton>

              </section>

            </>

          )}

          {sessionId && credenciales && (

            <section className="biometric-detector">

              <FaceLivenessDetectorCore

                sessionId={sessionId}

                region="us-east-1"

                config={{
                  credentialProvider: async () => ({
                    accessKeyId: credenciales.accessKeyId,
                    secretAccessKey: credenciales.secretAccessKey,
                    sessionToken: credenciales.sessionToken
                  })
                }}

                onAnalysisComplete={finalizar}

                onUserCancel={() => {
                  setMensaje('Verificación cancelada');
                  setSessionId('');
                  setCredenciales(null);
                }}

                onError={() => {
                  setMensaje(
                    'Error durante la verificación facial'
                  );
                  setSessionId('');
                  setCredenciales(null);
                }}

              />

            </section>

          )}

          {loading && (

            <div className="biometric-loading">

              <IonSpinner name="crescent" />

              <p>Procesando solicitud...</p>

            </div>

          )}

          {resultado && (

            <section className="biometric-card">

              <h2>Resultados biométricos</h2>

              <div className="biometric-status">

                Estado: {resultado.status}

              </div>

              <div className="biometric-metrics">

                <div className="biometric-metric">

                  <span>Prueba de vida</span>

                  <strong
                    className={
                      vidaAprobada
                        ? 'metric-success'
                        : 'metric-error'
                    }
                  >

                    {typeof resultado.confidence === 'number'
                      ? `${resultado.confidence.toFixed(2)}%`
                      : '—'}

                  </strong>

                </div>

                <div className="biometric-metric">

                  <span>Similitud facial</span>

                  <strong
                    className={
                      comparacion
                        ? comparacion.matched
                          ? 'metric-success'
                          : 'metric-error'
                        : ''
                    }
                  >

                    {comparacion
                      ? `${comparacion.similarity.toFixed(2)}%`
                      : '—'}

                  </strong>

                </div>

              </div>

              <div className={
                vidaAprobada
                  ? 'biometric-success'
                  : 'biometric-error'
              }>

                <IonIcon icon={
                  vidaAprobada
                    ? checkmarkCircleOutline
                    : closeCircleOutline
                } />

                {vidaAprobada
                  ? 'Prueba de vida aprobada'
                  : 'Prueba de vida no aprobada'}

              </div>

              {comparacion && (

                <div className={
                  comparacion.approved
                    ? 'biometric-success'
                    : 'biometric-error'
                }>

                  <IonIcon icon={
                    comparacion.approved
                      ? checkmarkCircleOutline
                      : closeCircleOutline
                  } />

                  {comparacion.approved
                    ? 'Rostro coincidente'
                    : 'Rostro no coincidente'}

                </div>

              )}

              <IonButton
                expand="block"
                fill="outline"
                disabled={loading}
                onClick={reiniciar}
              >

                <IonIcon
                  slot="start"
                  icon={refreshOutline}
                />

                Nueva verificación

              </IonButton>

            </section>

          )}

          {mensaje && (

            <div
              className="biometric-error"
              role="alert"
            >
              {mensaje}
            </div>

          )}

          

        </main>

      </IonContent>

    </IonPage>

  );
};

export default FaceLiveness;
