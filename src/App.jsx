import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import './App.css';
import Main from './components/Main.jsx';
import Header from './components/Header.jsx';
import React from 'react';
import { getFirestore, doc, writeBatch, getDoc } from 'firebase/firestore';
import Footer from './components/Footer.jsx';

const firebaseConfig = {
  apiKey: import.meta.env.REACT_APP_API_KEY,
  authDomain: import.meta.env.REACT_APP_AUTH_DOMAIN,
  projectId: import.meta.env.REACT_APP_PROJECT_ID,
  storageBucket: import.meta.env.REACT_APP_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.REACT_APP_MESSAGING_SENDER_ID,
  appId: import.meta.env.REACT_APP_APP_ID,
  measurementId: import.meta.env.REACT_APP_MEASUREMENT_ID
};

const themeStorageKey = 'dnd-spell-list-theme';

function initializeFirebase() {
  try {
    const firebaseApp = initializeApp(firebaseConfig);
    return {auth: getAuth(firebaseApp), db: getFirestore(firebaseApp), error: null};
  } catch (error) {
    return {auth: null, db: null, error};
  }
}

function readTheme() {
  try {
    const storedTheme = window.localStorage.getItem(themeStorageKey);
    if (storedTheme === 'light' || storedTheme === 'dark') return storedTheme;
    if (storedTheme !== null) console.warn('Ignoring an invalid saved theme.');
  } catch (error) {
    console.warn('Unable to read the saved theme.', error);
  }
  return 'light';
}

function App() {
  const [{auth, db, error: firebaseError}] = React.useState(initializeFirebase);
  const [userUID, setUserUID] = React.useState(false);
  const [authLoading, setAuthLoading] = React.useState(!!auth);
  const [authError, setAuthError] = React.useState(null);
  const [cloudDataError, setCloudDataError] = React.useState(null);
  const [loadAttempt, setLoadAttempt] = React.useState(0);
  const [saveAttempt, setSaveAttempt] = React.useState(0);
  const [loadedUserUID, setLoadedUserUID] = React.useState(null);
  const loadedSpells = React.useRef(null);
  const [userDataLoading, setUserDataLoading] = React.useState(false);
  const [showOverlay, setShowOverlay] = React.useState(false);
  const [savedSpells, setSavedSpells] = React.useState([]);
  const [preparedSpells, setPreparedSpells] = React.useState([]);
  const [theme, setTheme] = React.useState(readTheme);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch (error) {
      console.warn('Unable to save the theme.', error);
    }
  }, [theme]);

  React.useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(
      auth,
      user => {
        setUserUID(user ? user.uid : false);
        setAuthError(null);
        setAuthLoading(false);
      },
      error => {
        setAuthError(error);
        setAuthLoading(false);
      }
    );
  }, [auth]);

  React.useEffect(() => {
    if (!userUID) {
      setSavedSpells([]);
      setPreparedSpells([]);
      setLoadedUserUID(null);
      loadedSpells.current = null;
      setUserDataLoading(false);
      setCloudDataError(null);
      return undefined;
    }

    let cancelled = false;
    setLoadedUserUID(null);
    setCloudDataError(null);
    setUserDataLoading(true);

    async function loadUserSpells() {
      try {
        const savedRef = doc(db, userUID, 'saved-spells');
        const preparedRef = doc(db, userUID, 'prepared-spells');
        const [savedSnapshot, preparedSnapshot] = await Promise.all([
          getDoc(savedRef),
          getDoc(preparedRef)
        ]);
        const saved = savedSnapshot.exists() ? savedSnapshot.data().spells : [];
        const prepared = preparedSnapshot.exists() ? preparedSnapshot.data().prepared : [];

        if (!Array.isArray(saved) || !Array.isArray(prepared)) {
          throw new Error('The saved spell data has an unexpected format.');
        }

        if (!cancelled) {
          loadedSpells.current = {userUID, saved, prepared};
          setSavedSpells(saved);
          setPreparedSpells(prepared);
          setLoadedUserUID(userUID);
        }
      } catch (error) {
        if (!cancelled) setCloudDataError(error);
      } finally {
        if (!cancelled) setUserDataLoading(false);
      }
    }

    loadUserSpells();
    return () => {
      cancelled = true;
    };
  }, [db, userUID, loadAttempt]);

  React.useEffect(() => {
    if (!userUID || loadedUserUID !== userUID) return undefined;
    if (loadedSpells.current &&
        loadedSpells.current.userUID === userUID &&
        loadedSpells.current.saved === savedSpells &&
        loadedSpells.current.prepared === preparedSpells) return undefined;

    let cancelled = false;
    const batch = writeBatch(db);
    batch.set(doc(db, userUID, 'saved-spells'), {spells: savedSpells});
    batch.set(doc(db, userUID, 'prepared-spells'), {prepared: preparedSpells});
    batch.commit()
      .then(() => {
        if (!cancelled) setCloudDataError(null);
      })
      .catch(error => {
        if (!cancelled) setCloudDataError(error);
      });

    return () => {
      cancelled = true;
    };
  }, [db, userUID, loadedUserUID, savedSpells, preparedSpells, saveAttempt]);

  function toggleVisibility() {
    setShowOverlay(previous => !previous);
  }

  function addSavedSpell(spellName) {
    setSavedSpells(previous =>
      previous.includes(spellName) ? previous : [...previous, spellName]
    );
  }

  function removeSavedSpell(spellName) {
    setSavedSpells(previous => previous.filter(item => item !== spellName));
  }

  function addPreparedSpell(spellName) {
    setPreparedSpells(previous =>
      previous.includes(spellName) ? previous : [...previous, spellName]
    );
  }

  function removePreparedSpell(spellName) {
    setPreparedSpells(previous => previous.filter(item => item !== spellName));
  }

  const canEditSavedSpells = !authLoading && !userDataLoading &&
    (!userUID || loadedUserUID === userUID);

  return (
    <div data-theme={theme} id='main-container'>
      <Header
        showOverlay={showOverlay}
        toggleOverlay={toggleVisibility}
        auth={auth}
        setUserUID={setUserUID}
        userUID={userUID}
        authLoading={authLoading}
        theme={theme}
        setTheme={setTheme}
      />
      {(firebaseError || authError || cloudDataError) && <p className='app-error' role='alert'>
        {firebaseError
          ? 'Account services are unavailable. You can still use spells as a guest. Check the Firebase configuration.'
          : authError
            ? 'Unable to check your sign-in status.'
            : `Unable to load or save your spells: ${cloudDataError.message}`}
        {cloudDataError && userUID &&
          <button type='button' onClick={() => {
            if (loadedUserUID !== userUID) {
              setLoadAttempt(attempt => attempt + 1);
            } else {
              setSaveAttempt(attempt => attempt + 1);
            }
          }}>
            {loadedUserUID !== userUID ? 'Retry loading' : 'Retry saving'}
          </button>}
      </p>}
      <Main
        savedSpells={savedSpells}
        addSavedSpell={addSavedSpell}
        removeSavedSpell={removeSavedSpell}
        preparedSpells={preparedSpells}
        addPreparedSpell={addPreparedSpell}
        removePreparedSpell={removePreparedSpell}
        showOverlay={showOverlay}
        setShowOverlay={setShowOverlay}
        canEditSavedSpells={canEditSavedSpells}
      />
      <Footer />
    </div>
  );
}

export default App;
