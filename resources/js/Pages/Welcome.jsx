import { Head, Link, usePage } from "@inertiajs/react";

const FEATURES = [
    {
        title: "Order management",
        body: "Catat pesanan masuk, status pengiriman, dan pembayaran dalam satu layar — tanpa bolak-balik spreadsheet.",
    },
    {
        title: "Inventory real-time",
        body: "Stok berkurang otomatis setiap ada transaksi, jadi angka di gudang dan di layar selalu sama.",
    },
    {
        title: "Laporan keuangan",
        body: "Laba rugi, arus kas, dan rekap penjualan tersaji otomatis — tinggal export saat dibutuhkan.",
    },
    {
        title: "Multi-user & role",
        body: "Beri akses berbeda untuk kasir, gudang, dan owner — setiap orang hanya lihat yang relevan.",
    },
    {
        title: "Produksi & bahan baku",
        body: "Lacak biaya produksi dan pemakaian bahan baku sampai ke harga pokok penjualan.",
    },
    {
        title: "Satu dashboard",
        body: "Inertia + React di atas Laravel — semua modul terhubung, tanpa API terpisah untuk dipelihara.",
    },
];

const WORKFLOW = [
    {
        label: "Catat",
        color: "#0a72ef",
        title: "Input transaksi",
        body: "Order, pembelian, dan produksi dicatat begitu terjadi.",
    },
    {
        label: "Pantau",
        color: "#de1d8d",
        title: "Stok & kas real-time",
        body: "Setiap catatan langsung memperbarui stok dan saldo kas.",
    },
    {
        label: "Laporkan",
        color: "#ff5b4f",
        title: "Laporan siap pakai",
        body: "Tutup buku bulanan tanpa rekap manual dari nol.",
    },
];

const METRICS = [
    { value: "3x", body: "Lebih cepat tutup buku bulanan" },
    { value: "50%", body: "Lebih sedikit input data manual" },
    { value: "1", body: "Dashboard untuk seluruh operasional" },
];

function MeshGradient() {
    return (
        <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] overflow-hidden"
        >
            <div
                className="absolute inset-0 opacity-40 blur-3xl"
                style={{
                    background:
                        "radial-gradient(40% 50% at 20% 20%, #007cf0 0%, transparent 100%), " +
                        "radial-gradient(40% 50% at 80% 10%, #7928ca 0%, transparent 100%), " +
                        "radial-gradient(35% 45% at 60% 40%, #ff0080 0%, transparent 100%), " +
                        "radial-gradient(35% 45% at 90% 50%, #f9cb28 0%, transparent 100%), " +
                        "radial-gradient(30% 40% at 10% 60%, #50e3c2 0%, transparent 100%)",
                }}
            />
        </div>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="twigs.id" />

            <div className="bg-canvas font-sans text-ink">
                <nav className="flex items-center justify-between border-b border-hairline px-6 py-3">
                    <Link href="/" className="text-[14px] font-medium text-ink">
                        twigs.id
                    </Link>

                    <div className="flex items-center gap-2">
                        {auth.user ? (
                            <Link
                                href={route("dashboard")}
                                className="inline-flex h-9 items-center rounded-md bg-ink px-4 text-[14px] font-medium text-white hover:bg-ink/90"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route("login")}
                                    className="inline-flex h-9 items-center rounded-md bg-canvas-elevated px-4 text-[14px] font-medium text-ink shadow-border hover:bg-hairline-soft"
                                >
                                    Log In
                                </Link>
                                <Link
                                    href={route("register")}
                                    className="inline-flex h-9 items-center rounded-md bg-ink px-4 text-[14px] font-medium text-white hover:bg-ink/90"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </nav>

                <section className="relative px-6 py-32 text-center">
                    <MeshGradient />

                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        twigs.id — ERP untuk bisnis Anda
                    </p>
                    <h1 className="mx-auto mt-4 max-w-2xl text-[48px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                        Jalankan bisnis, bukan spreadsheet
                    </h1>
                    <p className="mx-auto mt-6 max-w-lg text-[16px] leading-6 text-body">
                        twigs.id menyatukan order, stok, produksi, dan laporan
                        keuangan dalam satu tempat — tim Anda berhenti
                        mengetik angka yang sama berulang kali.
                    </p>

                    <div className="mt-8 flex justify-center gap-3">
                        <Link
                            href={route(auth.user ? "dashboard" : "register")}
                            className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-[16px] font-medium text-white hover:bg-ink/90"
                        >
                            Get Started
                        </Link>
                        <a
                            href="#features"
                            className="inline-flex h-10 items-center rounded-md bg-canvas-elevated px-4 text-[16px] font-medium text-ink shadow-border hover:bg-hairline-soft"
                        >
                            Learn More
                        </a>
                    </div>
                </section>

                <section className="border-y border-hairline px-6 py-8">
                    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-3">
                        {["Retail", "F&B", "Distribusi", "Manufaktur", "Jasa"].map(
                            (tag) => (
                                <span
                                    key={tag}
                                    className="rounded-pill bg-link-soft px-[10px] py-1 text-[12px] font-medium text-link-deep"
                                >
                                    {tag}
                                </span>
                            ),
                        )}
                    </div>
                </section>

                <section id="features" className="px-6 py-24">
                    <div className="mx-auto max-w-5xl text-center">
                        <h2 className="text-[40px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                            Semua yang dibutuhkan operasional harian
                        </h2>
                        <p className="mx-auto mt-4 max-w-lg text-[18px] leading-7 text-body">
                            Dari pesanan masuk sampai laporan keuangan, semua
                            modul terhubung otomatis.
                        </p>
                    </div>

                    <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
                        {FEATURES.map((feature) => (
                            <div
                                key={feature.title}
                                className="rounded-lg bg-canvas-elevated p-6 shadow-card"
                            >
                                <h3 className="text-[20px] font-semibold leading-7 tracking-[-0.4px] text-ink">
                                    {feature.title}
                                </h3>
                                <p className="mt-2 text-[14px] leading-5 text-body">
                                    {feature.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="border-t border-hairline px-6 py-24">
                    <div className="mx-auto max-w-5xl text-center">
                        <h2 className="text-[40px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                            Alur kerja yang sederhana
                        </h2>
                    </div>

                    <div className="mx-auto mt-12 grid max-w-4xl gap-8 sm:grid-cols-3">
                        {WORKFLOW.map((step) => (
                            <div key={step.label}>
                                <p
                                    className="font-mono text-[12px] font-medium uppercase tracking-normal"
                                    style={{ color: step.color }}
                                >
                                    {step.label}
                                </p>
                                <h3 className="mt-2 text-[24px] font-semibold leading-8 tracking-[-0.96px] text-ink">
                                    {step.title}
                                </h3>
                                <p className="mt-2 text-[16px] leading-6 text-body">
                                    {step.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="border-t border-hairline px-6 py-24">
                    <div className="mx-auto grid max-w-4xl gap-6 text-center sm:grid-cols-3">
                        {METRICS.map((metric) => (
                            <div
                                key={metric.body}
                                className="rounded-lg bg-canvas-elevated p-8 shadow-card"
                            >
                                <p className="text-[48px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                                    {metric.value}
                                </p>
                                <p className="mt-3 text-[14px] leading-5 text-body">
                                    {metric.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="px-6 py-24 text-center">
                    <h2 className="mx-auto max-w-xl text-[48px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                        Siap mulai?
                    </h2>
                    <p className="mx-auto mt-4 max-w-md text-[16px] leading-6 text-body">
                        Buat akun dan lihat sendiri bagaimana twigs.id
                        merapikan operasional bisnis Anda.
                    </p>
                    <div className="mt-8">
                        <Link
                            href={route(auth.user ? "dashboard" : "register")}
                            className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-[16px] font-medium text-white hover:bg-ink/90"
                        >
                            Buat akun
                        </Link>
                    </div>
                </section>

                <footer className="border-t border-hairline px-6 py-16 text-center text-[14px] text-body">
                    twigs.id
                </footer>
            </div>
        </>
    );
}
