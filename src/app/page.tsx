import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold tracking-tight">Ilg'or</span>
        <nav className="flex items-center gap-6 text-sm">
          <Link href="/news" className="text-muted-foreground hover:text-foreground">Yangiliklar</Link>
          <Link href="/knowledge" className="text-muted-foreground hover:text-foreground">Bilimlar</Link>
          <Link href="/developers" className="text-muted-foreground hover:text-foreground">Dasturchilar</Link>
          <Link href="/login" className="rounded-md bg-foreground text-background px-4 py-1.5 text-sm font-medium hover:opacity-90">
            Kirish
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24 gap-6">
        <h1 className="text-5xl font-bold tracking-tight max-w-2xl leading-tight">
          Markaziy Osiyoning asosiy dasturchilar ekotizimi
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl">
          G'oyangizni professional dasturchilar bilan bog'laymiz — 14 viloyat,
          30 000+ dasturchi, mentor nazorati ostida.
        </p>
        <div className="flex gap-4">
          <Link
            href="/register"
            className="rounded-md bg-foreground text-background px-6 py-3 font-semibold hover:opacity-90"
          >
            Ro'yxatdan o'tish
          </Link>
          <Link
            href="/about/how-it-works"
            className="rounded-md border px-6 py-3 font-semibold hover:bg-muted"
          >
            Qanday ishlaydi?
          </Link>
        </div>

        {/* Stats */}
        <div className="mt-16 grid grid-cols-3 gap-12 text-center">
          <div>
            <div className="text-4xl font-bold">30 000+</div>
            <div className="text-muted-foreground mt-1">Dasturchi</div>
          </div>
          <div>
            <div className="text-4xl font-bold">10 000+</div>
            <div className="text-muted-foreground mt-1">Mijoz</div>
          </div>
          <div>
            <div className="text-4xl font-bold">14</div>
            <div className="text-muted-foreground mt-1">Viloyat</div>
          </div>
        </div>
      </main>

      <footer className="border-t px-6 py-4 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Ilg'or. Barcha huquqlar himoyalangan.
      </footer>
    </div>
  );
}
