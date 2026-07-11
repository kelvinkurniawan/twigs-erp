import { Head, Link, usePage } from "@inertiajs/react";

const FEATURES = [
    {
        title: "Deploy in seconds",
        body: "Ship straight from a git push — no pipelines to babysit, no servers to patch.",
    },
    {
        title: "Scales with you",
        body: "From a side project to production traffic, the same setup keeps working.",
    },
    {
        title: "Built on Laravel",
        body: "Inertia + React on top of a Laravel backend — one codebase, no API layer to maintain.",
    },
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
                        twigs.id
                    </p>
                    <h1 className="mx-auto mt-4 max-w-2xl text-[48px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                        Run your business, not your spreadsheets
                    </h1>
                    <p className="mx-auto mt-6 max-w-lg text-[16px] leading-6 text-body">
                        twigs.id brings orders, inventory, and reporting into
                        one place — so your team stops re-typing the same
                        numbers three times.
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

                <section className="border-y border-hairline px-6 py-8 text-center">
                    <p className="text-[14px] text-mute">
                        Trusted by teams running on Laravel, Inertia and React
                    </p>
                </section>

                <section id="features" className="px-6 py-24">
                    <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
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

                <section className="px-6 py-24 text-center">
                    <h2 className="mx-auto max-w-xl text-[48px] font-semibold leading-[48px] tracking-[-2.4px] text-ink">
                        Ready to get started?
                    </h2>
                    <div className="mt-8">
                        <Link
                            href={route(auth.user ? "dashboard" : "register")}
                            className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-[16px] font-medium text-white hover:bg-ink/90"
                        >
                            Create an account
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
