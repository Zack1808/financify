const FEATURES = [
  {
    title: 'Track spending',
    text: 'Add expenses in seconds or import a CSV from your bank. No bank login needed.',
  },
  {
    title: 'Split your paycheck',
    text: 'Give every euro a job with the 50/30/20 rule or your own split.',
  },
  {
    title: 'Learn as you go',
    text: 'Short lessons on budgeting, saving and debt, tied to your own numbers.',
  },
]

export function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <a href="/" className="flex items-center gap-2 font-semibold text-brand-800">
          <img src="/favicon.svg" alt="" className="size-8" />
          Financify
        </a>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 pt-12 pb-16 sm:pt-20">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Take control of your money
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Financify is a free app that helps you track your spending, split every paycheck with a
            plan, and learn how to save along the way.
          </p>
        </section>

        <section className="bg-brand-50">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="text-2xl font-bold">What you can do</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="rounded-2xl bg-white p-6 shadow-sm">
                  <h3 className="font-semibold text-brand-800">{f.title}</h3>
                  <p className="mt-2 text-slate-600">{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 py-8 text-sm text-slate-500">
        © {new Date().getFullYear()} Financify. Free and open source.
      </footer>
    </div>
  )
}
