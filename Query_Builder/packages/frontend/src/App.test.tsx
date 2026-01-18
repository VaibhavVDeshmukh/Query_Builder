import { render, screen } from '@testing-library/react';
import App from './App';

describe('App Component', () => {
  it('renders the main heading', () => {
    render(<App />);
    const heading = screen.getByText('Query Builder Platform');
    expect(heading).toBeInTheDocument();
  });

  it('renders the welcome message', () => {
    render(<App />);
    const welcomeMessage = screen.getByText(
      'Welcome to Query Builder Platform'
    );
    expect(welcomeMessage).toBeInTheDocument();
  });

  it('renders the placeholder content', () => {
    render(<App />);
    const placeholderText = screen.getByText(
      'The application is being built. Check back soon!'
    );
    expect(placeholderText).toBeInTheDocument();
  });
});
