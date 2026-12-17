import { Component } from 'react'
import ErrorPage from './ErrorPage'

/**
 * Penangkap error rendering React -> menampilkan halaman 500 kustom.
 * Di mode pengembangan ikhtisar error ditampilkan untuk membantu debugging,
 * di produksi hanya pesan aman yang tampil (tanpa stack trace).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // Catat ke konsol pengembang saja, jangan dikirim ke pengguna.
    console.error('ErrorBoundary menangkap error:', error, info?.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    const dev = import.meta.env.DEV
    return (
      <ErrorPage
        kode={500}
        detail={dev ? String(error?.message || error) : undefined}
        aksiUlang={() => this.setState({ error: null })}
      />
    )
  }
}
