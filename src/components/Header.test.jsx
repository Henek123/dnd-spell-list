import React from 'react';
import {render, screen} from '@testing-library/react';
import Header from './Header';

test('hides login but keeps saved spells available when account services are unavailable', () => {
  render(
    <Header
      auth={null}
      authLoading={false}
      userUID={false}
      showOverlay={false}
      theme='light'
    />
  );

  expect(screen.queryByRole('button', {name: 'Log In'})).not.toBeInTheDocument();
  expect(screen.getByRole('button', {name: 'Show Saved Spells'})).toBeEnabled();
});
