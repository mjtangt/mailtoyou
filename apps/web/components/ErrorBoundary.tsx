"use client";

/**
 * Error Boundary component to catch and handle React errors
 */
import React, { Component, ReactNode } from 'react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div style={{ padding: '2rem', textAlign: 'center' }}>
                    <h2>出错了</h2>
                    <p>应用遇到了一个错误，请刷新页面重试。</p>
                    {this.state.error && (
                        <details style={{ marginTop: '1rem', textAlign: 'left' }}>
                            <summary>错误详情</summary>
                            <pre style={{ fontSize: '0.875rem' }}>{this.state.error.message}</pre>
                        </details>
                    )}
                    <button
                        onClick={() => window.location.reload()}
                        style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
                    >
                        刷新页面
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

export default ErrorBoundary;
