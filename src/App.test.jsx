import React from 'react';
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {getAuth, onAuthStateChanged} from 'firebase/auth';
import {doc, getDoc, writeBatch} from 'firebase/firestore';
import App from './App';

vi.mock('firebase/app', () => ({initializeApp: vi.fn(() => ({}))}));
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
  onAuthStateChanged: vi.fn()
}));
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  doc: vi.fn((db, uid, name) => ({uid, name})),
  getDoc: vi.fn(),
  writeBatch: vi.fn()
}));
vi.mock('./components/Header', () => ({default: props => (
  <button type='button' onClick={() => props.setTheme(theme => theme === 'light' ? 'dark' : 'light')}>
    Theme: {props.theme}
  </button>
)}));
vi.mock('./components/Footer', () => ({default: () => null}));
vi.mock('./components/Main', () => ({default: props => (
  <>
    <button type='button' disabled={!props.canEditSavedSpells} onClick={() => props.addSavedSpell('Fireball')}>Save Fireball</button>
    <button type='button' disabled={!props.canEditSavedSpells} onClick={() => props.addSavedSpell('Mage Hand')}>Save Mage Hand</button>
  </>
)}));

beforeEach(() => {
  vi.clearAllMocks();
  getAuth.mockImplementation(() => ({}));
  writeBatch.mockReset();
  window.localStorage.removeItem('dnd-spell-list-theme');
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback({uid: 'user-1'});
    return () => {};
  });
  doc.mockImplementation((db, uid, name) => ({uid, name}));
  getDoc.mockResolvedValue({exists: () => false});
});

test('allows guest use when Firebase initialization fails', () => {
  getAuth.mockImplementation(() => { throw new Error('Invalid API key'); });
  render(<App />);

  expect(screen.getByRole('alert')).toHaveTextContent('Account services are unavailable');
  expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeEnabled();
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  expect(onAuthStateChanged).not.toHaveBeenCalled();
  expect(writeBatch).not.toHaveBeenCalled();
});

test('remembers the selected theme when the app is reopened', () => {
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback(null);
    return () => {};
  });
  const {unmount} = render(<App />);
  fireEvent.click(screen.getByRole('button', {name: 'Theme: light'}));
  expect(window.localStorage.getItem('dnd-spell-list-theme')).toBe('dark');
  unmount();

  const reopened = render(<App />);
  expect(screen.getByRole('button', {name: 'Theme: dark'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name: 'Theme: dark'}));
  expect(window.localStorage.getItem('dnd-spell-list-theme')).toBe('light');
  reopened.unmount();
  render(<App />);
  expect(screen.getByRole('button', {name: 'Theme: light'})).toBeInTheDocument();
});

test('falls back to light when the stored theme is invalid', () => {
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback(null);
    return () => {};
  });
  window.localStorage.setItem('dnd-spell-list-theme', 'invalid');
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    render(<App />);
    expect(screen.getByRole('button', {name: 'Theme: light'})).toBeInTheDocument();
    expect(warning).toHaveBeenCalledWith('Ignoring an invalid saved theme.');
  } finally {
    warning.mockRestore();
  }
});

test('keeps theme controls usable when browser storage is unavailable', () => {
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback(null);
    return () => {};
  });
  const error = new Error('Storage unavailable');
  const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw error; });
  const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw error; });
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    render(<App />);
    fireEvent.click(screen.getByRole('button', {name: 'Theme: light'}));
    expect(screen.getByRole('button', {name: 'Theme: dark'})).toBeInTheDocument();
    expect(warning).toHaveBeenCalledWith('Unable to read the saved theme.', error);
    expect(warning).toHaveBeenCalledWith('Unable to save the theme.', error);
  } finally {
    getItem.mockRestore();
    setItem.mockRestore();
    warning.mockRestore();
  }
});

test('does not rewrite loaded spells until the user makes a change', async () => {
  getDoc.mockImplementation(ref => Promise.resolve({
    exists: () => true,
    data: () => ref.name === 'saved-spells'
      ? {spells: ['Mage Hand']}
      : {prepared: ['Mage Hand']}
  }));
  const batch = {set: vi.fn(), commit: vi.fn().mockResolvedValue()};
  writeBatch.mockReturnValue(batch);
  render(<App />);

  await waitFor(() => expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeEnabled());
  expect(writeBatch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  await waitFor(() => expect(batch.commit).toHaveBeenCalledTimes(1));
  expect(batch.set).toHaveBeenCalledWith(
    {uid: 'user-1', name: 'saved-spells'}, {spells: ['Mage Hand', 'Fireball']}
  );
  expect(batch.set).toHaveBeenCalledWith(
    {uid: 'user-1', name: 'prepared-spells'}, {prepared: ['Mage Hand']}
  );
});

test('an older save cannot clear the error from a newer save', async () => {
  let resolveFirst;
  let rejectSecond;
  const first = new Promise(resolve => { resolveFirst = resolve; });
  const second = new Promise((resolve, reject) => { rejectSecond = reject; });
  writeBatch
    .mockReturnValueOnce({set: vi.fn(), commit: () => first})
    .mockReturnValueOnce({set: vi.fn(), commit: () => second});
  render(<App />);

  await waitFor(() => expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeEnabled());
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  await waitFor(() => expect(writeBatch).toHaveBeenCalledTimes(1));
  fireEvent.click(screen.getByRole('button', {name: 'Save Mage Hand'}));
  await waitFor(() => expect(writeBatch).toHaveBeenCalledTimes(2));
  await act(async () => rejectSecond(new Error('Save failed')));
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed');

  await act(async () => resolveFirst());
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed');
});

test('retries failed cloud loads without writing until the collection changes', async () => {
  getDoc.mockRejectedValueOnce(new Error('Load failed'));
  const batch = {set: vi.fn(), commit: vi.fn().mockResolvedValue()};
  writeBatch.mockReturnValue(batch);
  render(<App />);

  expect(await screen.findByRole('alert')).toHaveTextContent('Load failed');
  expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeDisabled();
  fireEvent.click(screen.getByRole('button', {name: 'Retry loading'}));
  await waitFor(() => expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeEnabled());
  expect(writeBatch).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  await waitFor(() => expect(batch.commit).toHaveBeenCalledTimes(1));
});

test('retries a failed cloud save', async () => {
  const failedBatch = {set: vi.fn(), commit: vi.fn().mockRejectedValue(new Error('Save failed'))};
  const retryBatch = {set: vi.fn(), commit: vi.fn().mockResolvedValue()};
  writeBatch.mockReturnValueOnce(failedBatch).mockReturnValueOnce(retryBatch);
  render(<App />);

  await waitFor(() => expect(screen.getByRole('button', {name: 'Save Fireball'})).toBeEnabled());
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  expect(await screen.findByRole('alert')).toHaveTextContent('Save failed');
  fireEvent.click(screen.getByRole('button', {name: 'Retry saving'}));
  await waitFor(() => expect(retryBatch.commit).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  expect(retryBatch.set).toHaveBeenCalledWith(
    {uid: 'user-1', name: 'saved-spells'}, {spells: ['Fireball']}
  );
});
