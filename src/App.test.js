import React from 'react';
import {act, fireEvent, render, screen, waitFor} from '@testing-library/react';
import {onAuthStateChanged} from 'firebase/auth';
import {doc, getDoc, writeBatch} from 'firebase/firestore';
import App from './App';

jest.mock('firebase/app', () => ({initializeApp: jest.fn(() => ({}))}));
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({})),
  onAuthStateChanged: jest.fn()
}));
jest.mock('firebase/firestore', () => ({
  getFirestore: jest.fn(() => ({})),
  doc: jest.fn((db, uid, name) => ({uid, name})),
  getDoc: jest.fn(),
  writeBatch: jest.fn()
}));
jest.mock('./components/Header', () => () => null);
jest.mock('./components/Footer', () => () => null);
jest.mock('./components/Main', () => props => (
  <button type='button' onClick={() => props.addSavedSpell('Fireball')}>Save Fireball</button>
));

beforeEach(() => {
  jest.clearAllMocks();
  onAuthStateChanged.mockImplementation((auth, callback) => {
    callback({uid: 'user-1'});
    return () => {};
  });
  doc.mockImplementation((db, uid, name) => ({uid, name}));
  getDoc.mockResolvedValue({exists: () => false});
});

test('writes saved and prepared spells in one batch', async () => {
  const batch = {set: jest.fn(), commit: jest.fn().mockResolvedValue()};
  writeBatch.mockReturnValue(batch);
  render(<App />);

  await waitFor(() => expect(batch.commit).toHaveBeenCalledTimes(1));
  expect(batch.set).toHaveBeenCalledWith(
    {uid: 'user-1', name: 'saved-spells'}, {spells: []}
  );
  expect(batch.set).toHaveBeenCalledWith(
    {uid: 'user-1', name: 'prepared-spells'}, {prepared: []}
  );
});

test('an older save cannot clear the error from a newer save', async () => {
  let resolveFirst;
  let rejectSecond;
  const first = new Promise(resolve => { resolveFirst = resolve; });
  const second = new Promise((resolve, reject) => { rejectSecond = reject; });
  writeBatch
    .mockReturnValueOnce({set: jest.fn(), commit: () => first})
    .mockReturnValueOnce({set: jest.fn(), commit: () => second});
  render(<App />);

  await waitFor(() => expect(writeBatch).toHaveBeenCalledTimes(1));
  fireEvent.click(screen.getByRole('button', {name: 'Save Fireball'}));
  await waitFor(() => expect(writeBatch).toHaveBeenCalledTimes(2));
  await act(async () => rejectSecond(new Error('Save failed')));
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed');

  await act(async () => resolveFirst());
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed');
});
