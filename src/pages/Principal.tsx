import React from 'react';

import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon
} from '@ionic/react';

import {
  scanOutline,
  logOutOutline
} from 'ionicons/icons';

import './Home.css';

interface Props {
  nombre: string;
  onReconocimiento: () => void;
  onSalir: () => void;
}

const Principal: React.FC<Props> = ({
  nombre,
  onReconocimiento,
  onSalir
}) => {

  return (
    <IonPage>
      <IonContent className="login-content">

        <div className="login-container">
          <div className="login-card">

            <IonIcon
              icon={scanOutline}
              className="login-icon"
            />

            <h1>¡Hola, {nombre}!</h1>

            <p>
              Realiza una verificación facial
              para continuar.
            </p>

            <IonButton
              expand="block"
              onClick={onReconocimiento}
            >
              Iniciar verificación
            </IonButton>

            <IonButton
              expand="block"
              fill="outline"
              onClick={onSalir}
            >
              <IonIcon
                slot="start"
                icon={logOutOutline}
              />
              Cerrar sesión
            </IonButton>

          </div>
        </div>

      </IonContent>
    </IonPage>
  );
};

export default Principal;