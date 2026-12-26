import { Component } from "react";

import { SITE } from "@/config/site";

/** Shows a recovery screen instead of a blank page, for example if a code chunk fails to load. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <div role="alert" className="container-site grid min-h-[70vh] place-content-center text-center">
        <h1 className="heading-lg">Something went wrong</h1>
        <p className="lead mt-4">Reload the page to try again, or email {SITE.email}.</p>
        <div className="mt-8">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
