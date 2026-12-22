import { test, expect } from "vitest";
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App.jsx';

/**
 * Basic sanity test to ensure the main application mounts correctly and
 * includes at least one element styled as a primary button.
 */
test('App renders and contains a primary button', () => {
  render(<App />);
  // Look for any element that has the Tailwind class used for primary buttons.
  const primaryButton = document.querySelector('.btn-primary');
  expect(primaryButton).toBeInTheDocument();
});
