import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('[Zenvora UI Error]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="wrap narrow">
          <div className="empty">
            <h2>Something went wrong</h2>
            <p>An unexpected display error occurred. Please reload the page.</p>
            <button type="button" className="btn" onClick={() => window.location.assign('/')}>
              RETURN HOME
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
