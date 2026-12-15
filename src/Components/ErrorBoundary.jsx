import React from "react";
import ErrorPage from "../pages/Errorpage";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "A rendering error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("Uncaught UI error:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          code="UI_CRASH"
          title="The page ran into an error"
          message={this.state.errorMessage}
          onRetry={this.handleReset}
          onGoHome={() => {
            this.handleReset();
            window.location.assign("/");
          }}
        />
      );
    }

    return this.props.children;
  }
}