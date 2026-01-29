import React, { Component } from "react";
import AppContent from "./AppContent.jsx"; // this will be your full dashboard

class App extends Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 50, color: "red" }}>
          <h1>Something went wrong!</h1>
          <pre>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return <AppContent />;
  }
}

export default App;












