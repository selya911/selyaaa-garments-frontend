import { Component } from 'react';

class StorefrontErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Something went wrong while rendering the storefront.',
    };
  }

  componentDidCatch(error) {
    console.error('Storefront render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[linear-gradient(180deg,_#fff7fa_0%,_#ffeef4_55%,_#fffafb_100%)] px-4 py-12">
          <div className="mx-auto max-w-3xl rounded-[2rem] border border-[#f3ccd5] bg-white p-8 text-center shadow-sm">
            <h1 className="text-2xl font-black text-[#5d4450]">The website hit a rendering issue.</h1>
            <p className="mt-4 text-[#7c6770]">{this.state.message}</p>
            <p className="mt-2 text-sm text-[#a17d8a]">Refreshing the page should now show this message instead of a blank screen.</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default StorefrontErrorBoundary;
