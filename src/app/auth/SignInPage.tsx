import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'
import { LanguageSelect } from '../../shared/LanguageSelect'
import { useAuth } from './AuthProvider'

export const SignInPage = () => {
  const { t } = useTranslation()
  const { session } = useAuth()
  const location = useLocation()

  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn')
  const [email, setEmail] = useState<string>('')
  const [password, setPassword] = useState<string>('')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState<boolean>(false)

  if (session) {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()

    if (!supabase) return

    setBusy(true)
    setMessage(null)

    const { error } =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/app/` },
          })

    setBusy(false)

    if (error) setMessage(error.message)
    else if (mode === 'signUp') setMessage(t('auth.checkEmail'))
  }

  const input = `mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100`

  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-4">
      <div className="mb-8 flex items-center justify-between">
        <span className="flex items-center gap-2 font-semibold text-brand-800">
          <img src="/favicon.svg" alt="" className="size-8" />
          {t('common.appName')}
        </span>
        <LanguageSelect />
      </div>

      <h1 className="text-2xl font-bold">
        {mode === 'signIn' ? t('auth.signInTitle') : t('auth.signUpTitle')}
      </h1>

      {!isSupabaseConfigured ? (
        <p role="alert" className="mt-6 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          {t('auth.notConfigured')}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium">
            {t('auth.email')}{' '}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={input}
            />
          </label>
          <label className="block text-sm font-medium">
            {t('auth.password')}
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={input}
            />
          </label>
          {message && (
            <p className="text-sm text-slate-700" role="status">
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand-700 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
          >
            {mode === 'signIn' ? t('auth.signIn') : t('auth.signUp')}
          </button>
          <button
            type="button"
            onClick={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
            className="w-full text-sm text-brand-700 hover:underline"
          >
            {mode === 'signIn' ? t('auth.signUp') : t('auth.signIn')}
          </button>
        </form>
      )}
    </div>
  )
}
