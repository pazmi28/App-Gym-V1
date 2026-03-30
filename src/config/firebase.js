// src/config/firebase.js
// ⚠️ IMPORTANTE: Reemplaza estos valores con tu configuración de Firebase

// Import the functions you need from the SDKs you need

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDcBpbrK0Htk5ecv8gr3mxKtET9q34jkKk",
  authDomain: "app-gym-d237f.firebaseapp.com",
  projectId: "app-gym-d237f",
  storageBucket: "app-gym-d237f.firebasestorage.app",
  messagingSenderId: "240248844704",
  appId: "1:240248844704:web:24126ddb68d495ce54b4c5",
  measurementId: "G-PGB0NDHGQS",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Exportar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);

// ======================================================
// INSTRUCCIONES PARA OBTENER TU CONFIGURACIÓN:
// ======================================================
//
// 1. Ve a https://console.firebase.google.com/
// 2. Crea un nuevo proyecto o selecciona uno existente
// 3. Click en el ícono de engranaje ⚙️ → "Configuración del proyecto"
// 4. En la sección "Tus apps", click en </> (Web)
// 5. Registra tu app con un nombre
// 6. Copia el objeto firebaseConfig
// 7. Pégalo arriba reemplazando los valores de ejemplo
//
// 8. HABILITAR AUTENTICACIÓN:
//    - Ve a "Authentication" en el menú lateral
//    - Click en "Get started"
//    - En "Sign-in method", habilita "Email/Password"
//
// 9. CREAR BASE DE DATOS FIRESTORE:
//    - Ve a "Firestore Database" en el menú lateral
//    - Click en "Crear base de datos"
//    - Selecciona "Comenzar en modo de prueba"
//    - Elige la ubicación más cercana
//
// 10. REGLAS DE SEGURIDAD (importante):
//     - En Firestore, ve a la pestaña "Reglas"
//     - Pega las siguientes reglas:
//
/*
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /categories/{categoryId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    match /activities/{activityId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
*/
