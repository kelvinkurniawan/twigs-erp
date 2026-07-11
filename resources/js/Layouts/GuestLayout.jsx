import { Link } from "@inertiajs/react";

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6">
            <div className="w-full sm:max-w-sm rounded-lg bg-canvas-elevated p-8 shadow-card">
                <Link href="/" className="text-[14px] font-medium text-ink">
                    twigs.id
                </Link>

                <div className="mt-6">{children}</div>
            </div>
        </div>
    );
}
